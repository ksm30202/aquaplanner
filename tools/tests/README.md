# Test tools

Playwright scripts that drive `index.html` in headless Chromium, plus the helpers used for releases
and for turning supplied pictures into the app's transparent WebP files. Nothing here is loaded by the site.

## Set up

The scripts run from a work folder outside the repository (they build test copies of the page there).

```
bash tools/tests/restore.sh /path/to/work-folder
bash /path/to/work-folder/build.sh      # builds the test copies: site3, sitev/site3, nvroot/site3
bash /path/to/work-folder/runs3.sh      # full run, about 10 minutes; prints failures and TOTAL pass= fail=
```

Needs Node with Playwright and Chromium, Python 3 with Pillow and numpy, and the repository at `/home/user/aquaplanner`.

## What is what

- `build.sh` — makes the test copies. `mk3.py`, `hooks.py`, `hk2.py` add `window.__…` hooks so tests can reach the
  app's state; `inline_wood.py` embeds the pictures as data URLs so canvases stay readable.
- `runs3.sh` — the full run. The baseline for the "same picture as the last release" tests is `origin/master`.
  `fstest`, `sweep` and `audit1` print their own summary lines (`fstest pass=38 fail=0`, an empty `[]`).
- `httprun.js` — runs a test over http instead of `file://`. Opened as a file, headless Chromium sometimes drops a
  saved tank on reload (7 of 25 runs; over http 0 of 26), so every test that saves and reloads goes through it
  (the list is `HT` in `runs3.sh`). `lsflush.js` waits until saved data is visible to a second page.
- `bump.py OLD NEW rNNN.json` — version bump plus the devlog rows in ko/en/ja; the `rNN.json` files are the past rows.
- `keying/` — background removal for supplied pictures: `wood_proc.py` / `stone_proc.py` (green screen, also write the
  outline polygon), `plant_proc.py` (magenta screen). Their `SRC` tables and upload paths belong to the session
  that received the pictures and must be edited for new ones.
- `exportart.js` — exports the app's current drawings as PNG files with a list.
- `httpstone.js`, `httpwood.js` — open the shipped page over http and check the pictures load.

Many of the other scripts are one-off checks kept for reference; the ones the full run uses are listed in `runs3.sh`.
