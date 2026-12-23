# run4.sh <script> : the 30 presets in 4 parallel groups
A=starter,starter_live,beginner,beginner_betta,beginner_shrimp,intermediate,intermediate_angel,intermediate_guppy
B=advanced,advanced_apisto,advanced_wildbetta,advanced_monster,n_pond,n_bitterling,n_stream,n_mandarin
C=w_japan,w_pygmy,w_creek,w_europe,w_australia,b_amazon,b_peat
D=b_wafrica,b_malawi,b_rapids,t_starter,t_beginner,t_intermediate,t_advanced
i=0; for g in $A $B $C $D; do i=$((i+1)); node $1 $g > r4_$i.txt 2>&1 & done; wait; cat r4_1.txt r4_2.txt r4_3.txt r4_4.txt
