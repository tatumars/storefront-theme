import json,glob,re,io,os,sys,time,urllib.request,urllib.parse,concurrent.futures as cf
from PIL import Image
J,ROOT=sys.argv[1],sys.argv[2]; IMG=f'{ROOT}/img'
LOOKS=[('Warm Chocolate',[1952297521,1917849529,1917850593]),('Warm Black',[1947768393,1947762369,1947776609]),
 ('Light Grey',[1869546945,1917842169,1917847137]),('Velvet Grey',[1939204849,1939207081]),('Voila Grey',[1843493321,1843494641,1844993929]),
 ('Grid Cocoa',[1880217289,1880217793]),('Warm Melange',[1947756657,1947760553]),('Zefir Black',[1895370489,1895371641]),
 ('Warm Graphite',[1917853153,1917853961]),('Dark Blue',[1869551961,1869552065])]
allp={}
for f in glob.glob(f'{J}/*.json'):
    for p in json.load(open(f)).get('products',[]): allp[p['id']]=p
d=json.load(open(f'{ROOT}/data.json')); have={p['id'] for p in d['products']}
def strip(h):
    t=re.sub(r'<br\s*/?>','\n',h or ''); t=re.sub(r'</p>','\n',t); t=re.sub(r'<[^>]+>','',t)
    for a,b in [('&nbsp;',' '),('&laquo;','«'),('&raquo;','»'),('&mdash;','—')]: t=t.replace(a,b)
    return '\n'.join(l.strip() for l in t.split('\n') if l.strip())
cat_of={'Худи':'hoodies-and-sweatshirts','Толстовка':'hoodies-and-sweatshirts','Свитшот':'hoodies-and-sweatshirts','Брюки':'sport-pants','Куртка':'outerwear','Жилет':'outerwear','Юбка':'skirts'}
jobs=[]
for name,ids in LOOKS:
    for pid in ids:
        if pid in have: continue
        p=allp[pid]; vs=p['variants']
        op=vs[0].get('old_price'); op=int(float(op)) if op else None
        d['products'].append({'id':pid,'h':p['permalink'],'t':p['title'],'p':int(float(p['price_min'])),'op':op,
          'cats':[cat_of.get(p['title'].split()[0],'all')],'new':True,'d':strip(p.get('description')),
          'v':[{'id':v['id'],'s':v['title'],'a':v['available']} for v in vs],'img':[f'{pid}_{i}' for i in range(min(5,len(p['images'])))],'hidden':True})
        for i,im in enumerate(p['images'][:5]): jobs.append((im['original_url'],f'{pid}_{i}'))
        have.add(pid)
def get(job):
    u,fn=job
    if os.path.exists(f'{IMG}/{fn}_m.webp'): return None
    for t in range(4):
        try:
            data=urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u,safe=':/'),headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
            im=Image.open(io.BytesIO(data)).convert('RGB')
            for w,s in [(1000,'l'),(600,'m')]:
                x=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im.copy()
                x.save(f'{IMG}/{fn}_{s}.webp','WEBP',quality=74,method=5)
            return None
        except Exception as e: err=e; time.sleep(2+t*3)
    return fn,str(err)
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(get,jobs):
        if r: print('ERR',r)
d['looks']=[{'n':n,'items':ids} for n,ids in LOOKS]
json.dump(d,open(f'{ROOT}/data.json','w'),ensure_ascii=False)
print('products',len(d['products']),'new images',len(jobs))
