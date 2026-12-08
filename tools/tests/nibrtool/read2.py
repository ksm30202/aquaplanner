import sys,os,glob,re
for f in sorted(glob.glob(sys.argv[1]+'/detail_*.txt')):
    t=open(f,encoding='utf8',errors='replace').read(); n=os.path.basename(f)[7:-4]
    i=t.find('[저작재산권자]'); seg=re.sub(r'\s+',' ',t[max(0,i-520):i]) if i>0 else '(no text)'
    print('##',n,':',seg[-430:])
