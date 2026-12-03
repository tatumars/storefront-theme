import json,sys
from rembg import new_session, remove
from PIL import Image
ROOT=sys.argv[1]; d=json.load(open(f'{ROOT}/data.json')); by={p['id']:p for p in d['products']}
s=new_session('isnet-general-use')
for L in d['looks']:
    best=None
    for pid in L['items']:
        for n in by[pid]['img']:
            im=Image.open(f'{ROOT}/img/{n}_l.webp')
            out=remove(im,session=s,post_process_mask=True)
            a=out.getchannel('A').point(lambda v:255 if v>40 else 0); bb=a.getbbox()
            if not bb: continue
            H=im.height; full=bb[1]>H*0.015 and bb[3]<H*0.985
            area=sum(1 for v in a.resize((50,75)).getdata() if v)
            print(L['n'],n,bb,'full' if full else '', area, flush=True)
            if full:
                best=(n,out.crop(bb)); break
        if best: break
    if not best: print('NO FULL for',L['n']); continue
    n,c=best
    c.thumbnail((700,1400),Image.LANCZOS)
    pad=Image.new('RGBA',(c.width,c.height+0),(0,0,0,0)); pad.alpha_composite(c)
    pad.save(f'{ROOT}/img/cut_{n}.webp','WEBP',quality=80,method=6)
    L['cut']=f'cut_{n}'; L['ratio']=round(c.width/c.height,3)
json.dump(d,open(f'{ROOT}/data.json','w'),ensure_ascii=False)
print('done')
