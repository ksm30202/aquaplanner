# devlog rows for r177/r178 were written as a python list; turn them into plain text joined by <br>
import re,ast,os
os.chdir('/home/user/aquaplanner')
for f in ['devlog.html','en/devlog.html','ja/devlog.html']:
    d=open(f,encoding='utf-8').read(); n=0
    for m in list(re.finditer(r"<tr><td>(r17[78])</td><td>(\[.*?\])</td></tr>",d)):
        d=d.replace(m.group(0),f"<tr><td>{m.group(1)}</td><td>{'<br>'.join(ast.literal_eval(m.group(2)))}</td></tr>"); n+=1
    open(f,'w',encoding='utf-8').write(d); print(f,n)
