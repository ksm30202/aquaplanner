#!/bin/bash
# full regression: bash regress.sh   (prints one line per suite, then failures)
S=__TESTDIR__; cd $S; R=/home/user/aquaplanner
c(){ n=$1; shift; o=$(node "$@" 2>&1); rc=$?; [ $rc -ne 0 ] && o="$o
FAIL $1 crashed (exit $rc): $(echo "$o" | grep -m1 'Error' | cut -c1-200)"; echo "$n pass=$(echo "$o" | grep -c '^PASS') fail=$(echo "$o" | grep -c 'FAIL ') $(echo "$o" | tail -1 | cut -c1-60)"; echo "$o" | grep "^FAIL" | cut -c1-300; }
for t in "$@"; do c extra $t $S $R; done
c biotope biotopetest.js $S; c newfish newfishtest.js $R $S
bash runs3.sh 2>&1 | tail -6 | cut -c1-280; grep -h "^FAIL" out/*.txt | cut -c1-260 | head -40
c bio biotest.js $S; c tpl tpltest.js $S; c native nativetest.js $S; c rawsmoke rawsmoke.js $R $S; c firstlook firstlooktest.js $S; c example exampletest.js $S
c row rowtest.js $S; c compui compui.js $S; c topcheck topcheck.js $S; c exbar exbartest.js $S; c shop shoptest.js $S; c stock stocktest.js $S; c compat compattest.js $S
c native6 native6test.js $R $S; c intro introtest.js $R $S; c fishextra fishextratest.js $R; c guidetips guidetipstest.js $R; c native4 native4test.js $S; c native13 native13test.js $S; c aff afftest.js $S; c cplink cplinktest.js $S; c r263 r263test.js $S; c r264 r264test.js $S; c r161 r161test.js $S $R; c fish fishtest.js $R; c disease diseasetest.js $R $S; c art arttest.js $R $S; c guppy guppy.js $S
echo REGRESS-DONE
