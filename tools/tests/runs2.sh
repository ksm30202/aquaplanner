run(){ r=$1; shift; for t in "$@"; do o=$(timeout 600 node $t.js $r 2>&1); echo "$(basename $r) $t pass=$(echo "$o"|grep -c PASS) fail=$(echo "$o"|grep -c FAIL)"; done; }
run __TESTDIR__ same samelight feattest nvtest surftest lighttest orient attach dragat trail > h1.out &
run __TESTDIR__ sharefall fsview topfit swim morph sexb guppy presets2 sex2 ui2 lightui > h2.out &
run __TESTDIR__ evt breed sick poop2 waste tzfull > h3.out &
run __TESTDIR__/nvroot orient attach dragat swim ui2 lightui evt poop2 > h4.out &
(timeout 600 node fstest.js __TESTDIR__ __TESTDIR__ 2>&1 | tail -1 > h5.out; timeout 600 node audit1.js __TESTDIR__ 2>&1 | tail -3 >> h5.out) &
(timeout 600 node sweep.js __TESTDIR__/nvroot 2>&1 | tail -2 > h6.out) &
wait
