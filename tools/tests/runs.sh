run(){ r=$1; shift; for t in "$@"; do o=$(timeout 600 node $t.js $r 2>&1); echo "$(basename $r) $t pass=$(echo "$o"|grep -c PASS) fail=$(echo "$o"|grep -c FAIL)"; done; }
run __TESTDIR__ attach dragat trail sharefall swim morph sexb guppy presets2 orient > g1.out &
run __TESTDIR__ sex2 ui2 lightui evt breed sick poop2 waste tzfull > g2.out &
run __TESTDIR__/nvroot attach dragat trail sharefall swim morph sexb guppy presets2 orient > g3.out &
run __TESTDIR__/nvroot sex2 ui2 lightui evt breed sick poop2 waste tzfull > g4.out &
(timeout 600 node audit2.js __TESTDIR__ 2>&1 | tail -4 > a2.out) &
(timeout 600 node sweep.js __TESTDIR__ 2>&1 | tail -2 > sw1.out) &
wait
