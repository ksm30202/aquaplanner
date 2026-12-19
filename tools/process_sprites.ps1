param(
  [Parameter(Mandatory=$true)][string]$InputPath,
  [Parameter(Mandatory=$true)][string]$OutputPath,
  [ValidateSet('plant', 'substrate')][string]$Mode = 'plant',
  [int]$MaxLong = 480,
  [switch]$NoInnerPunch
)

Add-Type -AssemblyName System.Drawing

$code = @"
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class SpriteProcessor {
  public static string Process(string inPath, string outPath, string mode, int maxLong, bool noInnerPunch) {
    using (var srcRaw = new Bitmap(inPath))
    using (var bmp = new Bitmap(srcRaw.Width, srcRaw.Height, PixelFormat.Format32bppArgb)) {
      using (var g = Graphics.FromImage(bmp)) {
        g.DrawImage(srcRaw, 0, 0, srcRaw.Width, srcRaw.Height);
      }
      int W = bmp.Width, H = bmp.Height;
      var rect = new Rectangle(0, 0, W, H);
      var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
      int stride = data.Stride;
      byte[] buf = new byte[stride * H];
      Marshal.Copy(data.Scan0, buf, 0, buf.Length);

      // Estimate corner background brightness
      Func<int, int, bool> isBg = (x, y) => {
        int off = y * stride + x * 4;
        byte b = buf[off], g2 = buf[off + 1], r = buf[off + 2], a = buf[off + 3];
        if (a < 20) return true;
        int mx = Math.Max(r, Math.Max(g2, b));
        int mn = Math.Min(r, Math.Min(g2, b));
        int lum = (r * 30 + g2 * 59 + b * 11) / 100;
        // Pure/near-white low-saturation studio background
        if (lum >= 224 && (mx - mn) <= 32) return true;
        // Neutral light-gray floor contact shadow on studio backdrop along lower edge of plants
        if (mode == "plant" && y >= (int)(H * 0.68) && lum >= 184 && (mx - mn) <= 26) return true;
        return false;
      };

      // BFS flood-fill from borders (all 4 sides for plants; top edge only for substrate strips)
      byte[] bg = new byte[W * H];
      var q = new Queue<int>();
      Action<int, int> trySeed = (x, y) => {
        int idx = y * W + x;
        if (bg[idx] == 0 && isBg(x, y)) { bg[idx] = 1; q.Enqueue(idx); }
      };

      for (int x = 0; x < W; x++) {
        trySeed(x, 0);
        if (mode != "substrate") trySeed(x, H - 1);
      }
      if (mode != "substrate") {
        for (int y = 0; y < H; y++) { trySeed(0, y); trySeed(W - 1, y); }
      }

      while (q.Count > 0) {
        int cur = q.Dequeue();
        int cx = cur % W, cy = cur / W;
        if (cx > 0) trySeed(cx - 1, cy);
        if (cx + 1 < W) trySeed(cx + 1, cy);
        if (cy > 0) trySeed(cx, cy - 1);
        if (cy + 1 < H) trySeed(cx, cy + 1);
      }

      // Also punch out enclosed pure-white holes inside lacy plants/branches when mode == plant and not noInnerPunch
      if (mode == "plant" && !noInnerPunch) {
        for (int y = 0; y < H; y++) {
          for (int x = 0; x < W; x++) {
            int idx = y * W + x;
            if (bg[idx] == 1) continue;
            int off = y * stride + x * 4;
            byte b = buf[off], g2 = buf[off + 1], r = buf[off + 2];
            int mx = Math.Max(r, Math.Max(g2, b));
            int mn = Math.Min(r, Math.Min(g2, b));
            int lum = (r * 30 + g2 * 59 + b * 11) / 100;
            if (lum >= 242 && (mx - mn) <= 18) bg[idx] = 1;
          }
        }
      }

      // Compute distance (1..2) from background for soft anti-aliased edge un-premultiplication
      byte[] dist = new byte[W * H];
      for (int i = 0; i < W * H; i++) dist[i] = (bg[i] == 1) ? (byte)0 : (byte)9;
      for (int pass = 1; pass <= 2; pass++) {
        for (int y = 0; y < H; y++) {
          for (int x = 0; x < W; x++) {
            int idx = y * W + x;
            if (dist[idx] != 9) continue;
            bool touch = (x > 0 && dist[idx - 1] == pass - 1)
                      || (x + 1 < W && dist[idx + 1] == pass - 1)
                      || (y > 0 && dist[idx - W] == pass - 1)
                      || (y + 1 < H && dist[idx + W] == pass - 1);
            if (touch) dist[idx] = (byte)pass;
          }
        }
      }

      // Apply transparency & white-halo despill on edge pixels
      int minX = W, maxX = -1, minY = H, maxY = -1;
      for (int y = 0; y < H; y++) {
        for (int x = 0; x < W; x++) {
          int idx = y * W + x;
          int off = y * stride + x * 4;
          if (bg[idx] == 1) {
            buf[off] = 0; buf[off + 1] = 0; buf[off + 2] = 0; buf[off + 3] = 0;
            continue;
          }
          byte b = buf[off], g2 = buf[off + 1], r = buf[off + 2], a = buf[off + 3];
          if (dist[idx] <= 2) {
            int mx = Math.Max(r, Math.Max(g2, b));
            int mn = Math.Min(r, Math.Min(g2, b));
            double lum = (r * 0.30 + g2 * 0.59 + b * 0.11);
            // If light low-sat fringe pixel, soften alpha and un-premultiply white
            if (lum > 180 && (mx - mn) < 55) {
              double af = Math.Max(0.0, Math.Min(1.0, (244.0 - lum) / 64.0));
              if (dist[idx] == 1) af *= 0.85;
              if (af < 0.06) {
                buf[off] = 0; buf[off + 1] = 0; buf[off + 2] = 0; buf[off + 3] = 0;
                continue;
              }
              double nr = Math.Max(0, Math.Min(255, (r - 255.0 * (1.0 - af)) / af));
              double ng = Math.Max(0, Math.Min(255, (g2 - 255.0 * (1.0 - af)) / af));
              double nb = Math.Max(0, Math.Min(255, (b - 255.0 * (1.0 - af)) / af));
              buf[off] = (byte)nb; buf[off + 1] = (byte)ng; buf[off + 2] = (byte)nr;
              buf[off + 3] = (byte)(af * a);
            }
          }
          if (buf[off + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      Marshal.Copy(buf, 0, data.Scan0, buf.Length);
      bmp.UnlockBits(data);

      if (maxX < minX || maxY < minY) throw new Exception("Image became empty after keying: " + inPath);

      if (mode == "substrate") {
        // Keep full horizontal width, crop a clean ~6.5:1 strip starting just above the grainy horizon line
        minX = 0; maxX = W - 1;
        minY = Math.Max(0, minY - 6);
        int targetH = Math.Max(80, (int)Math.Round(W / 6.5));
        maxY = Math.Min(H - 1, minY + targetH - 1);
      } else {
        minX = Math.Max(0, minX - 2);
        minY = Math.Max(0, minY - 2);
        maxX = Math.Min(W - 1, maxX + 2);
        maxY = Math.Min(H - 1, maxY + 2);
      }

      int cw = maxX - minX + 1, ch = maxY - minY + 1;
      Bitmap workBmp = null;
      if (mode == "substrate" && cw > 60) {
        // Make horizontally seamless tile: blend last blendW columns onto first blendW columns so left & right edges match adjacent pixels
        int blendW = Math.Max(16, cw / 8);
        int tw = cw - blendW;
        workBmp = new Bitmap(tw, ch, PixelFormat.Format32bppArgb);
        using (var g0 = Graphics.FromImage(workBmp)) {
          g0.DrawImage(bmp, new Rectangle(0, 0, tw, ch), new Rectangle(minX, minY, tw, ch), GraphicsUnit.Pixel);
        }
        var dA = bmp.LockBits(new Rectangle(minX, minY, cw, ch), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var dB = workBmp.LockBits(new Rectangle(0, 0, tw, ch), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        byte[] bA = new byte[dA.Stride * ch];
        byte[] bB = new byte[dB.Stride * ch];
        Marshal.Copy(dA.Scan0, bA, 0, bA.Length);
        Marshal.Copy(dB.Scan0, bB, 0, bB.Length);
        for (int y = 0; y < ch; y++) {
          for (int x = 0; x < blendW; x++) {
            double t = (double)x / blendW;
            int oL = y * dA.Stride + x * 4;
            int oR = y * dA.Stride + (tw + x) * 4;
            int oO = y * dB.Stride + x * 4;
            double aR = bA[oR + 3], aL = bA[oL + 3];
            double wR = aR * (1.0 - t), wL = aL * t, wSum = wR + wL;
            double aOut = wSum;
            if (aOut < 18.0) {
              bB[oO] = 0; bB[oO + 1] = 0; bB[oO + 2] = 0; bB[oO + 3] = 0;
            } else {
              for (int c = 0; c < 3; c++) {
                bB[oO + c] = (byte)Math.Max(0, Math.Min(255, Math.Round((bA[oR + c] * wR + bA[oL + c] * wL) / wSum)));
              }
              // Crisp grain top edge: avoid soft ghost grains sticking above the blended horizon
              double finalA = (aR > 200 && aL > 200) ? aOut : (aOut < 140 ? 0.0 : aOut);
              bB[oO + 3] = (byte)Math.Max(0, Math.Min(255, Math.Round(finalA)));
            }
          }
        }
        Marshal.Copy(bB, 0, dB.Scan0, bB.Length);
        bmp.UnlockBits(dA);
        workBmp.UnlockBits(dB);
        cw = tw;
        minX = 0; minY = 0;
      }

      double scale = Math.Min(1.0, (double)maxLong / Math.Max(cw, ch));
      int nw = Math.Max(1, (int)Math.Round(cw * scale));
      int nh = Math.Max(1, (int)Math.Round(ch * scale));

      using (var outBmp = new Bitmap(nw, nh, PixelFormat.Format32bppArgb)) {
        using (var g = Graphics.FromImage(outBmp)) {
          g.Clear(Color.Transparent);
          g.InterpolationMode = InterpolationMode.HighQualityBicubic;
          g.SmoothingMode = SmoothingMode.HighQuality;
          g.PixelOffsetMode = PixelOffsetMode.HighQuality;
          g.CompositingQuality = CompositingQuality.HighQuality;
          var srcForDraw = workBmp != null ? workBmp : bmp;
          g.DrawImage(srcForDraw, new Rectangle(0, 0, nw, nh), new Rectangle(minX, minY, cw, ch), GraphicsUnit.Pixel);
        }
        outBmp.Save(outPath, ImageFormat.Png);
      }
      if (workBmp != null) workBmp.Dispose();
      return string.Format("{0}x{1} -> {2}x{3}", cw, ch, nw, nh);
    }
  }
}
"@

if (-not ('SpriteProcessor' -as [type])) {
  Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
}
$res = [SpriteProcessor]::Process($InputPath, $OutputPath, $Mode, $MaxLong, [bool]$NoInnerPunch)
$optScript = Join-Path $PSScriptRoot 'optimize_png.mjs'
if (Test-Path $optScript) {
  $null = & node $optScript $OutputPath 2>$null
}
$kb = [Math]::Round((Get-Item $OutputPath).Length / 1024.0, 1)
Write-Output "OK $(Split-Path $OutputPath -Leaf): $res ($kb KB)"
