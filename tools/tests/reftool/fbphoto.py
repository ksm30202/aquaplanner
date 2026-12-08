# one FishBase photo per species, for looking at only (never copied into the project).
# usage: python3 -I fbphoto.py <list.tsv> <outdir>
import sys, os, re, time, subprocess
lst, out = sys.argv[1], sys.argv[2]
UA = "fish-art-check/1.0 (generic research client)"
os.makedirs(out, exist_ok=True)
def get(url, f=None):
    cmd = ["curl", "-s", "-L", "-m", "40", "-A", UA]
    if f: cmd += ["-o", f]
    r = subprocess.run(cmd + [url], capture_output=True)
    return r.stdout.decode("utf-8", "replace") if not f else ""
ok = miss = 0
for line in open(lst, encoding="utf-8").read().split("\n"):
    p = line.split("\t")
    if len(p) < 5 or not p[4].strip(): continue
    sid, sci = p[1], p[4].strip()
    f = os.path.join(out, sid + ".jpg")
    if os.path.exists(f) and os.path.getsize(f) > 3000: ok += 1; continue
    html = get("https://www.fishbase.se/summary/" + sci.replace(" ", "-") + ".html")
    m = re.search(r"/images/thumbnails/(?:jpg|gif|png)/tn_([A-Za-z0-9_\-]+\.(?:jpg|gif|png))", html)
    time.sleep(1.0)
    if not m: miss += 1; print("no photo:", sid, sci, flush=True); continue
    get("https://www.fishbase.se/images/species/" + m.group(1), f)
    time.sleep(1.0)
    head = open(f, "rb").read(4) if os.path.exists(f) else b""
    if head[:2] == b"\xff\xd8" or head[:4] == b"\x89PNG" or head[:3] == b"GIF": ok += 1
    else:
        miss += 1; print("bad file:", sid, sci, flush=True)
        try: os.replace(f, f + ".bad")
        except OSError: pass
print("done ok", ok, "missing", miss)
