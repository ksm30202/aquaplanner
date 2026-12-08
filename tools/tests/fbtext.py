import sys, re, html
for f in sys.argv[1:]:
    t = open(f, encoding='utf-8', errors='ignore').read()
    t = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', t, flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t)); t = re.sub(r'\s+', ' ', t)
    out = []
    for key in ['Diagnosis', 'Biology', 'Environment / Climate / Range', 'Distribution', 'Size / Weight / Age', 'Short description', 'Morphology']:
        i = t.find(key)
        if i >= 0: out.append(key.upper() + ': ' + t[i + len(key): i + len(key) + 600])
    print('=====', f.split('/')[-1]); print('\n'.join(out)[:2600])
