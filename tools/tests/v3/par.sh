# par.sh "script args" ... : each in parallel, short verdicts
cd "$(dirname "$0")"
for a in "$@"; do ( f=../aud5/p_$(echo "$a" | tr -c 'a-zA-Z0-9\n' _); timeout 114 node $a > $f 2>&1; echo "== $a exit $? | $(tail -1 $f | cut -c1-150)"; grep -E "BAD|STOP|fail=[1-9]" $f | head -4 | cut -c1-250 ) & done; wait
