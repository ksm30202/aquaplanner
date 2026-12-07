# r197c: Naturing link address fixed (the old one was an error page); medaka searched as 송사리; analytics ID replaced
R='/home/user/aquaplanner/'
p=R+'index.html'; s=open(p,encoding='utf-8').read()
a="""https://www.naturing.net/search?q=${encodeURIComponent(ko.replace("""
b="""https://www.naturing.net/o/card?observation_name=${encodeURIComponent(id === 'kr_medaka' ? '송사리' : ko.replace("""
assert s.count(a)==1; s=s.replace(a,b); open(p,'w',encoding='utf-8').write(s)
p=R+'stats.js'; s=open(p,encoding='utf-8').read()
assert s.count("'G-CHGEPRF3G1'")==1; s=s.replace("'G-CHGEPRF3G1'","'G-JL4KKCS6N0'"); open(p,'w',encoding='utf-8').write(s)
print('ok')
