from PIL import Image,ImageFilter,ImageEnhance,ImageChops
import json,re,glob
O='../out/a/'
def fit(p,w,h=None,out=True):
    m=Image.open(p).convert('RGBA');h=h or round(w*m.height/m.width);a=m.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA')
    rgb=a.convert('RGB');rgb=ImageEnhance.Contrast(rgb).enhance(1.16);rgb=ImageEnhance.Color(rgb).enhance(1.22);rgb=rgb.filter(ImageFilter.UnsharpMask(1,70,1));al=a.getchannel('A');rgb.putalpha(al)
    if not out:return rgb
    d=al.filter(ImageFilter.MaxFilter(3)).point(lambda v:int(v*.8));b=Image.new('RGBA',a.size,(10,12,18,0));b.putalpha(d);return Image.alpha_composite(b,rgb)
ids=re.findall(r"^ (\w+):\{S",open('lib.js').read(),re.M)
C=116;W=Image.new('RGBA',(C*5,C*20))
for i,n in enumerate(ids):
    for k in range(5):W.paste(fit(f'raw/{n}_{k+1}.png',C),(k*C,i*C))
W.save(O+'pl.webp',quality=90,method=4)
P=300;W=Image.new('RGBA',(P*5,P*4))
for i,n in enumerate(ids):W.paste(fit(f'raw/{n}_0.png',P),(i%5*P,i//5*P))
W.save(O+'por.webp',quality=86,method=4)
at={};items=[]
sz=dict(a=104,b=108,c=108,d=100,e=184,f=300,g=124)
for f in sorted(glob.glob('raw/f_*')):
    n=f[6:-4];items.append((n,fit(f,sz[n[0]])))
us=dict(tank=88,tur=95,tur2=92,tur3=120,truck=100,bunk=112,boat=130,dst=300,ht=132,base=228,bb=470,heli=150,rot=150,orb=100,mine=76)
for f in sorted(glob.glob('raw/u_*')):
    n=f[6:-4];items.append((n,fit(f,us[n.split('_')[0]])))
items.sort(key=lambda t:-t[1].height);x=y=rh=0;WW=1500;pl=[]
for n,m in items:
    if x+m.width>WW:x=0;y+=rh+2;rh=0
    pl.append((x,y,m));at[n]=[x,y,m.width,m.height];x+=m.width+2;rh=max(rh,m.height)
W=Image.new('RGBA',(WW,y+rh))
for x,y,m in pl:W.paste(m,(x,y))
W.save(O+'foe.webp',quality=88,method=4)
BS=[[30,24],[18,34],[24,28],[36,22],[26,26],[28,28],[24,36],[28,26],[28,28],[32,32]];bs=[]
for i,(w,h) in enumerate(BS):
    k=min(300/w,262/h);pw=round(w*1.12*k*2);a=[fit(f'raw/b_{i}_{o}.png',pw) for o in(0,1)];W=Image.new('RGBA',(pw*2,a[0].height));W.paste(a[0],(0,0));W.paste(a[1],(pw,0));W.save(O+f'boss{i}.webp',quality=86,method=4);bs.append([pw,a[0].height,round(k*2,2)])
json.dump({'foe':at,'boss':bs,'ids':ids},open('atlas.json','w'));print(bs,W.size)
