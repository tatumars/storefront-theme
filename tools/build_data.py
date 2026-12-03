import json,os,sys,re,io,urllib.request,concurrent.futures as cf
from PIL import Image
J=sys.argv[1]; OUT=sys.argv[2]
cats=[('outerwear','Верхняя одежда'),('hoodies-and-sweatshirts','Худи и свитшоты'),('sport-pants','Брюки'),('t-shirts','Футболки'),('tops','Топы'),('shirts','Рубашки'),('skirts','Юбки'),('dresses','Платья'),('accessories','Аксессуары'),('swimwear','Swimwear')]
per={'outerwear':6,'hoodies-and-sweatshirts':6,'sport-pants':4,'t-shirts':4,'tops':4,'shirts':3,'skirts':3,'dresses':3,'accessories':3,'swimwear':2}
newc=json.load(open(f'{J}/new-collection.json'))['products']
newids=[p['id'] for p in newc]
prods={}; order=[]
def strip(h): 
    t=re.sub(r'<br\s*/?>','\n',h or ''); t=re.sub(r'</p>','\n',t); t=re.sub(r'<[^>]+>','',t)
    t=t.replace('&nbsp;',' ').replace('&laquo;','«').replace('&raquo;','»').replace('&mdash;','—')
    return '\n'.join(l.strip() for l in t.split('\n') if l.strip())
for h,name in cats:
    ps=[p for p in json.load(open(f'{J}/{h}.json'))['products'] if p['available'] and len(p['images'])>=2]
    n=0
    for p in ps:
        if n>=per[h]: break
        if p['id'] in prods: prods[p['id']]['cats'].append(h); continue
        prods[p['id']]={'id':p['id'],'h':p['permalink'],'t':p['title'],'p':int(float(p['price_min'])),
          'op':int(float(p['variants'][0]['old_price'])) if p['variants'][0].get('old_price') else None,
          'cats':[h],'new':p['id'] in newids,'d':strip(p.get('description')),
          'v':[{'id':v['id'],'s':v['title'],'a':v['available']} for v in p['variants']],
          'src':[i['original_url'] for i in p['images'][:5]]}
        n+=1; order.append(p['id'])
jobs=[]
for pid in order:
    p=prods[pid]; k=5 if len(jobs)<0 else 5
    p['img']=[]
    for i,u in enumerate(p['src']):
        fn=f'{pid}_{i}'; p['img'].append(fn); jobs.append((u,fn))
banners=['https://cdn.insales-shop.ru/files/1/1129/141493353/original/Пост_5.0_00f8ea98def62f49.png','https://cdn.insales-shop.ru/files/1/7017/140753769/original/Пост_5.0.png','https://cdn.insales-shop.ru/files/1/4921/138154809/original/Истории_4.0_874b5fa7ee2bb75d.png']
for i,u in enumerate(banners): jobs.append((u,f'hero_{i}'))
def get(job):
    u,fn=job
    import os,time
    if os.path.exists(f'{OUT}/{fn}_m.webp'): return fn,0,0
    time.sleep(0.3)
    try:
        q=urllib.parse.quote(u,safe=':/')
        data=urllib.request.urlopen(urllib.request.Request(q,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
        im=Image.open(io.BytesIO(data)).convert('RGB')
        sizes=[(1800,'l'),(900,'m')] if fn.startswith('hero') else [(1000,'l'),(600,'m')]
        for w,s in sizes:
            x=im.copy(); 
            if x.width>w: x=x.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
            x.save(f'{OUT}/{fn}_{s}.webp','WEBP',quality=74,method=5)
        return fn,len(data),im.size
    except Exception as e: return fn,'ERR',str(e)
import urllib.parse
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(get,jobs): 
        if r[1]=='ERR': print(r)
for p in prods.values(): del p['src']
json.dump({'cats':[{'h':h,'n':n} for h,n in cats],'products':[prods[i] for i in order]},open(f'{OUT}/../data.json','w'),ensure_ascii=False)
print(len(order),'products',len(jobs),'images')
