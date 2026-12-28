# old and new side by side: bash pair.sh <old root> <ids,comma> <rel> <el> <d>
(SJ_ROOT=$1 node r568p.js old $2 any 1 $3 $4 $5 & node r568p.js new $2 any 1 $3 $4 $5 & wait)|grep -v draws; a=(); for v in old new; do for i in ${2//,/ }; do a+=(../nachat/cmp/${v}_${i}_any00.jpg); done; done; n=$(echo $2 | tr , '\n' | wc -l); python3 -I ../nachat/sheet.py ../strip.png $n "${a[@]}"
