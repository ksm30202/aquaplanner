# par.sh "script args" ... : at most 4 at once (4 cores), short verdicts
cd "$(dirname "$0")"
printf '%s\n' "$@" | xargs -d '\n' -P 4 -I{} bash -c 'f=../aud5/p_$(echo "$1" | tr -c "a-zA-Z0-9\n" _); timeout 114 node $1 > $f 2>&1; echo "== $1 exit $? | $(tail -1 $f | cut -c1-150)"; grep -E "BAD|STOP|fail=[1-9]" $f | head -4 | cut -c1-250' _ {}
