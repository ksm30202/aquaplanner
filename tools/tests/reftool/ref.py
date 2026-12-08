# downloads up to N reference photos from Wikimedia Commons for a search term (for looking at only; never copied into the project)
# usage: python3 -I ref.py "<search term>" <outdir> [N]
import sys, json, os, re, time, subprocess, urllib.parse
term, out = sys.argv[1], sys.argv[2]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 3
UA = "fish-art-check/1.0 (generic research client)"
os.makedirs(out, exist_ok=True)
q = urllib.parse.urlencode({"action": "query", "generator": "search", "gsrsearch": term + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": n + 3,
                            "prop": "imageinfo", "iiprop": "url", "iiurlwidth": 640, "format": "json"})
r = subprocess.run(["curl", "-s", "-m", "30", "-A", UA, "https://commons.wikimedia.org/w/api.php?" + q], capture_output=True, text=True)
try:
    pages = json.loads(r.stdout).get("query", {}).get("pages", {})
except Exception:
    print("search failed:", r.stdout[:200]); sys.exit(1)
items = sorted(pages.values(), key=lambda p: p.get("index", 99))
got = 0
slug = re.sub(r"[^A-Za-z0-9]+", "_", term).strip("_")
for p in items:
    if got >= n: break
    ii = (p.get("imageinfo") or [{}])[0]
    url = ii.get("thumburl")
    if not url or not re.search(r"\.(jpe?g|png)", url, re.I): continue
    f = os.path.join(out, f"{slug}_{got + 1}.jpg")
    time.sleep(1.2)
    d = subprocess.run(["curl", "-s", "-m", "40", "-A", UA, "-o", f, url])
    if d.returncode == 0 and os.path.exists(f) and os.path.getsize(f) > 3000:
        got += 1; print(f, "<-", p.get("title"))
if not got: print("no photos found for", term)
