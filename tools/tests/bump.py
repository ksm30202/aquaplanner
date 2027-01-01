import re,subprocess,sys
old,new,txt=sys.argv[1:4]
for f in subprocess.check_output(['git','grep','-Il','2027.01.01-'+old]).decode().split():
    s=open(f,newline='').read().replace('2027.01.01-'+old,'2027.01.01-'+new); open(f,'w',newline='').write(s)
for d in ('','en/','ja/'):
    s=open(d+'devlog.html',newline='').read(); n,k=re.subn(r'((?:빌드|build|ビルド) )'+old+r'\b',r'\g<1>'+new,s); assert k==1,d; open(d+'devlog.html','w',newline='').write(n)
f='docs/CHANGELOG.md'; s=open(f).read(); a=f'- **{old}**'; assert s.count(a)==1; open(f,'w').write(s.replace(a,f'- **{new}** {txt}\n{a}'))
