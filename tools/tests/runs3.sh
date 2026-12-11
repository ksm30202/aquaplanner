#!/bin/bash
# full test run. 3 groups side by side (the machine has 4 cores), then the timing-sensitive tests one at a time.
# every test's output is kept in out/<root>_<test>.txt; the summary lists only what failed.
S=__TESTDIR__
cd $S; mkdir -p out; rm -f out/*.txt
# baseline for the "same picture" tests = the last release (origin/master)
(cd /home/user/aquaplanner && git show origin/master:index.html) > old_index.html && python3 mkold.py && sed -i "s/const FIRST_LOOK = true;/const FIRST_LOOK = (() => { try { return localStorage.getItem('aq_test_firstlook') === '1'; } catch (_) { return false; } })();/" siteold/index.html && python3 inline_wood.py siteold/index.html && cp /home/user/aquaplanner/stats.js siteold/
# tests that save and reload run over http (httprun.js): opened as a file, the browser sometimes drops the saved tank
HT=" feattest breed evt lightui sex2 sexb sick waste nvtest "
run(){ r=$1; shift; for t in "$@"; do if [[ "$HT" == *" $t "* ]]; then timeout 600 node httprun.js $t.js $r > out/$(basename $r)_$t.txt 2>&1; else timeout 600 node $t.js $r > out/$(basename $r)_$t.txt 2>&1; fi; done; }
run $S same samelight feattest surftest lighttest orient attach dragat trail sharefall fsview topfit panelfit morph sexb &
run $S guppy presets2 sex2 ui2 lightui evt breed sick poop2 waste tzfull &
run $S/nvroot orient attach dragat ui2 lightui evt poop2 &
wait
timeout 600 node fstest.js $S $S > out/scratchpad_fstest.txt 2>&1
timeout 600 node audit1.js $S > out/scratchpad_audit1.txt 2>&1
timeout 600 node sweep.js $S/nvroot > out/nvroot_sweep.txt 2>&1
# timing-sensitive (frame cost): alone, nothing else running
run $S swim nvtest
run $S/nvroot swim
tp=0; tf=0
for f in out/*.txt; do p=$(grep -c "^PASS" $f); x=$(grep -c "^FAIL\|^ERR\|Error:\|^Node.js v" $f); tp=$((tp+p)); tf=$((tf+x)); if [ "$x" != "0" ] || [ "$p" = "0" ]; then echo "== $(basename $f .txt) pass=$p fail=$x"; grep "^FAIL\|^ERR\|Error:\|^Node.js v" $f | cut -c1-260; fi; done
echo "TOTAL pass=$tp fail=$tf"
