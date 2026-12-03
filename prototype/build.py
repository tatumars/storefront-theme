import json
d=json.load(open('data.json'))
s=open('src.html').read().replace('__DATA__',json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
open('index.html','w').write(s)
print(len(s.encode())//1024,'KB index.html')
