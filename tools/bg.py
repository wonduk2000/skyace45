import numpy as np,sys
from PIL import Image
W,H=800,3200
def rs(s):return np.random.default_rng(s)
def noise(s,beta,lo=1,ax=1.0):
    r=rs(s);f=np.fft.rfft2(r.standard_normal((H,W)).astype(np.float32));ky=np.fft.fftfreq(H)[:,None]*H/4*ax;kx=np.fft.rfftfreq(W)[None]*W
    k=np.sqrt(kx**2+ky**2);k[0,0]=1;g=k**-beta;g[k<lo]=0;n=np.fft.irfft2(f*g,(H,W)).astype(np.float32);n-=n.mean();return n/n.std()
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def col(*c):return np.array(c,np.float32)/255
def ramp(x,stops):
    x=np.clip(x,stops[0][0],stops[-1][0]);p=[s[0] for s in stops];return np.stack([np.interp(x,p,[s[1][i]/255 for s in stops]) for i in range(3)],-1).astype(np.float32)
def mix(a,b,m):return a+(b-a)*m[...,None]
def blur(a,n):
    f=np.fft.rfft2(a);ky=np.fft.fftfreq(H)[:,None];kx=np.fft.rfftfreq(W)[None];return np.fft.irfft2(f*np.exp(-2*(np.pi*n)**2*(kx**2+ky**2)),(H,W)).astype(np.float32)
def render(h,al,amb=(.46,.52,.64),sun=(1.0,.93,.8),el=.75,steps=48,nz=1.0,em=None,gain=1.25):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*nz;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*nz
    n=1/np.sqrt(gx*gx+gy*gy+1);L=np.array([-.55,-.55,el]);L/=np.linalg.norm(L);d=np.clip((-gx*L[0]-gy*L[1]+L[2])*n,0,1)
    sh=np.zeros_like(h);t=el/.778
    for s in range(1,steps,1 if steps<40 else 2):
        q=np.roll(np.roll(h,s,0),s,1);q[:,:s]=-99;sh=np.maximum(sh,np.clip((q-h)-s*1.414*t+.8,0,1.2)/1.2)
    ao=np.clip(1-(blur(h,7)-h)*.045,.55,1.12)
    lit=(np.array(amb,np.float32)*(ao[...,None])+np.array(sun,np.float32)*(d*(1-sh*.85))[...,None])*gain*.72
    o=al*lit
    if em is not None:o=o+em
    return o
def rect(h,al,x,y,w,l,hh,c,add=True):
    for yy in((y,) if y+l<H else (y,y-H)):
        a,b=max(0,yy),min(H,yy+l);u,v=max(0,x),min(W,x+w)
        if a<b and u<v:
            h[a:b,u:v]=hh
            if c is not None:al[a:b,u:v]=c
def trees(h,al,mask,n,s,pal,size=(5,11),hgt=9):
    r=rs(s);ys=r.integers(0,H,n);xs=r.integers(0,W,n);o=np.argsort(ys)
    for i in o:
        y,x=ys[i],xs[i]
        if not mask[y,x]:continue
        R=int(r.integers(*size));yy=(np.arange(y-R,y+R+1))%H;xx=np.arange(max(0,x-R),min(W,x+R+1));d=((np.arange(-R,R+1)[:,None])**2+(xx-x)[None]**2)/(R*R+.1);m=d<1
        z=np.sqrt(np.clip(1-d,0,1))*hgt*R/8;b=h[y,x];ix=np.ix_(yy,xx);sub=h[ix];q=m&(b+z>sub);sub[q]=(b+z)[q];h[ix]=sub;c=pal[r.integers(len(pal))]*(.8+r.random()*.4);a=al[ix];a[q]=c;al[ix]=a
def craters(h,al,mask,n,s):
    r=rs(s)
    for _ in range(n):
        y,x,R=r.integers(40,H-40),r.integers(0,W),int(r.integers(9,26))
        if not mask[y,x]:continue
        yy=np.arange(max(0,y-2*R),min(H,y+2*R));xx=np.arange(max(0,x-2*R),min(W,x+2*R));d=np.sqrt((yy[:,None]-y)**2+(xx[None]-x)**2)/R;ix=np.ix_(yy,xx)
        h[ix]+=np.where(d<1,(d*d-1)*7+3,3*np.exp(-(d-1)**2*9)).astype(np.float32);al[ix]*=(1-.55*np.exp(-d*d*1.1))[...,None]
def water(s,deep,shal,sh,spark=1.):
    w=noise(s,1.1,14,.8)*.6+noise(s+1,.7,60)*.35;w2=noise(s+2,1.6,3)
    c=mix(np.broadcast_to(col(*deep),(H,W,3)).copy(),np.broadcast_to(col(*shal),(H,W,3)),np.clip(sh+w2*.06,0,1));c=c*(1+w*.10)[...,None]
    g=ss(1.75,2.9,w+w2*.12)*spark;return c+g[...,None]*col(190,215,230)*.55,w
def base_pad(h,al,x,y,w,l,s,z,c=(118,120,116),build=True):
    r=rs(s);rect(h,al,x,y,w,l,z,col(*c));n=al[max(0,y):y+l,max(0,x):x+w]
    n*=(.92+.16*r.random((n.shape[0]//16+1,n.shape[1]//16+1,1)).repeat(16,0).repeat(16,1)[:n.shape[0],:n.shape[1]])
    if build:
        for _ in range(int(w*l/5200)):
            bw,bl=int(r.integers(18,46)),int(r.integers(18,60));bx,by=int(x+r.integers(6,max(7,w-bw-6))),int(y+r.integers(6,max(7,l-bl-6)));bh=z+float(r.integers(8,22));k=r.integers(4);cc=[(134,128,112),(96,106,112),(146,92,70),(104,112,88)][k];rect(h,al,bx,by,bw,bl,bh,col(*cc))
            if k==1:
                for q in range(0,bl-3,6):rect(h,al,bx,by+q,bw,2,bh+1,col(76,86,92))
            else:rect(h,al,bx+4,by+4,8,8,bh+4,col(170,170,165))
def runway(h,al,x,y,w,l,z):
    rect(h,al,x,y,w,l,z,col(70,72,76));al[y:y+l,x:x+w]*=(.9+.2*rs(7).random((l,w,1)))
    for q in range(y+30,y+l-40,46):al[q:q+24,x+w//2-2:x+w//2+2]=col(225,225,215)
    for q in range(6):
        for yy in(y+6,y+l-30):al[yy:yy+22,x+8+q*(w-16)//6:x+8+q*(w-16)//6+5]=col(225,225,215)
    al[y:y+l,x+3:x+5]=col(215,190,90);al[y:y+l,x+w-5:x+w-3]=col(215,190,90)
G=[col(58,92,38),col(74,108,44),col(46,80,36),col(92,118,52)]
def land(n,s,z=1.):
    return np.maximum(n,0)*22*z+noise(s,1.5,8)*1.6
def st(i):
    X=np.arange(W)[None]/W;Y=np.arange(H)[:,None]/H
    if i==0:
        n=noise(101,2.3,1.5,1.6)-.35+.35*np.sin(Y*2*np.pi*2)*(X-.5)*3
        wc,_=water(3,(14,62,104),(60,168,172),ss(-1.0,.0,n));foam=ss(-.13,-.02,n+noise(5,1,30)*.035)*(1-ss(0,.06,n));h=np.where(n>0,land(n,9),0);l=ramp(n+noise(8,1.2,20)*.05,[(0,(222,202,150)),(.12,(206,184,126)),(.2,(116,132,66)),(.7,(88,112,54)),(1.4,(128,118,84))]);al=np.where((n>0)[...,None],l,wc+foam[...,None]*.6);m=(n>.26)&(noise(12,1.8,4)>-.2);trees(h,al,m,15000,4,G);
        rect(h,al,250,1880,250,900,14,col(112,124,72));runway(h,al,330,1900,86,860,15);base_pad(h,al,424,1960,74,300,6,15);return render(h,al)
    if i==1:
        n=noise(140,2.2,2,1.3)-1.75;wc,w=water(33,(9,38,82),(30,110,140),ss(-1.1,.05,n),1.4);h=np.where(n>0,land(n,9,1.6),0);l=ramp(n,[(0,(200,186,150)),(.1,(120,116,100)),(.6,(88,86,80))]);foam=ss(-.16,-.02,n+noise(5,1,30)*.04)*(1-ss(0,.06,n));al=np.where((n>0)[...,None],l,wc+foam[...,None]*.7)
        for (x,y) in((90,420),(560,1500),(150,2500)):
            rect(h,al,x-8,y-8,176,176,2,col(230,240,240)*.55);base_pad(h,al,x,y,160,160,x,22,(128,124,112));rect(h,al,x+50,y+50,60,60,30,col(90,98,104));rect(h,al,x+72,y+72,16,16,52,col(190,60,40))
        return render(h,al,(.42,.52,.7))
    if i==2:
        d=noise(201,1.9,3,1.);rg=noise(202,2.3,1.5);dn=np.sin((X*9+rg*1.1+Y*30)*2*np.pi*.5+0);dn=noise(203,2.0,5,.35);h=dn*5+rg*7+np.abs(d)*3;cv=ss(.75,1.0,noise(206,2.4,1.5));h-=cv*46;al=ramp(rg*.5+noise(8,.9,30)*.09,[(-1.2,(196,150,92)),(0,(216,174,112)),(1.2,(232,198,138))]);al=mix(al,np.broadcast_to(col(150,92,58),(H,W,3)),cv*(.6+.3*np.sin(h*.9)));rx=(330+60*np.sin(Y[:,0]*2*np.pi*2)).astype(int)
        for y in range(H):
            h[y,rx[y]:rx[y]+44]=h[y,rx[y]+22]*.2+2;al[y,rx[y]:rx[y]+44]=col(120,106,88)
            if y//22%2:al[y,rx[y]+21:rx[y]+23]=col(222,206,160)
        craters(h,al,(cv<.1),70,6)
        for (x,y,w,l) in((500,300,220,330),(60,1250,210,300),(520,2300,230,380)):base_pad(h,al,x,y,w,l,x+y,8,(176,150,110))
        trees(h,al,(cv<.1)&(noise(9,1.6,5)>1.2),2600,5,[col(108,112,58),col(92,98,50)],(3,6),6);return render(h,al,(.44,.45,.54),(1.12,.95,.74),.55)
    if i==3:
        r=rs(5);h=np.zeros((H,W),np.float32);al=np.empty((H,W,3),np.float32);al[:]=col(44,46,54);em=np.zeros((H,W,3),np.float32);riv=(n:=np.abs(X-.5-.28*np.sin(Y*2*np.pi)))<.085
        for by in range(0,H,160):
            for bx in range(0,W,160):
                rect(h,al,bx+16,by+16,128,128,1.5,col(70,72,78))
                k=0
                while k<r.integers(3,7):
                    k+=1;w,l=int(r.integers(28,64)),int(r.integers(28,64));x,y=int(bx+18+r.integers(0,124-w)),int(by+18+r.integers(0,124-l));z=float(r.choice([14,22,30,44]));c=col(*[(74,80,96),(92,86,88),(60,70,88),(100,96,90)][r.integers(4)]);rect(h,al,x,y,w,l,z,c);rect(h,al,x+3,y+3,w-6,l-6,z-1.5,c*.82);rect(h,al,x+8,y+8,10,8,z+5,c*1.2)
                    em[y:y+l,x:x+w]=0;lc=[col(255,206,120),col(150,210,255),col(255,120,170)][r.choice(3,p=[.7,.2,.1])]
                    for q in range(int(w*l/130)):
                        a,b=int(y+r.integers(0,l)),int(x+r.integers(0,w));s=r.integers(0,2)
                        (em.__setitem__((slice(y+l-3,y+l),slice(b,b+4)),lc*.95) if s else em.__setitem__((slice(a,a+4),slice(x+w-3,x+w)),lc*.95))
                    if r.random()<.25:em[y+3:y+l-3,x+3:x+5]=lc;em[y+3:y+5,x+3:x+w-3]=lc;em[y+l-5:y+l-3,x+3:x+w-3]=lc;em[y+3:y+l-3,x+w-5:x+w-3]=lc
        for q in range(0,W,160):
            for y in range(0,H,9):
                if r.random()<.45:em[y:y+4,(q+5)%W:(q+5)%W+3]=col(255,240,200)
                if r.random()<.45:em[y:y+4,(q-8)%W:(q-8)%W+3]=col(255,60,40)
        for q in range(0,H,160):
            for x in range(0,W,9):
                if r.random()<.4:em[(q+5)%H:(q+5)%H+3,x:x+4]=col(255,240,200)
        wc,w=water(43,(10,18,38),(14,26,52),n*0,.8);h=np.where(riv,-6,h).astype(np.float32);al=np.where(riv[...,None],wc*1.2,al);em[riv]=0;bl=sum(np.stack([blur(em[...,c],s) for c in range(3)],-1)*g for s,g in((5,1.7),(20,2.2)));em[riv]=0;return render(h,al,(.36,.42,.66),(.4,.48,.72),.7,em=em*.95+bl)
    if i==4:
        n=noise(301,2.6,2);rd=1-np.abs(noise(302,2.7,3));h=np.maximum(rd,-.8)*34+n*14+noise(303,1.9,14)*1.6;al=ramp(rd+noise(4,1,20)*.08,[(-1,(196,214,232)),(.3,(232,240,248)),(1,(250,252,255))]);sl=np.abs(np.roll(h,-2,1)-h)+np.abs(np.roll(h,-2,0)-h);al=mix(al,np.broadcast_to(col(92,96,108),(H,W,3)),ss(1.5,2.5,sl+noise(5,1.4,12)*.35));rv=np.abs(X-.45-.2*np.sin(Y*2*np.pi)-.07*np.sin(Y*6*np.pi))<.075;ice=ramp(noise(6,1.5,6),[(-1.5,(96,156,196)),(0,(150,200,226)),(1.5,(206,232,244))]);ck=ss(.0,.06,np.abs(noise(7,1.5,8)));h=np.where(rv,-26,h);al=np.where(rv[...,None],ice*(.75+.25*ck)[...,None],al);m=(~rv)&(noise(9,1.8,4)>.1)&(sl<2);trees(h,al,m,9000,8,[col(44,70,58),col(56,84,68),col(214,226,234)],(4,9),13)
        for (x,y) in((560,600),(40,1700),(570,2600)):base_pad(h,al,x,y,190,240,x+y,30,(170,178,186))
        return render(h,al,(.5,.6,.8),(1.0,.92,.82),.55)
    if i==5:
        rv=np.abs(X-.5-.24*np.sin(Y*2*np.pi+.6)-.06*np.sin(Y*8*np.pi));wc,w=water(53,(32,66,52),(74,112,74),ss(.1,.03,rv)*.4,.7);n=noise(401,2,2);h=np.where(rv<.09,-3,6+n*9+noise(402,1.4,10)*2);al=np.where((rv<.09)[...,None],wc,ramp(n,[(-1,(82,74,44)),(1,(70,92,40))]));bank=(rv>=.09)&(rv<.105);al[bank]=col(150,126,82);P=[col(38,80,30),col(52,98,36),col(30,66,30),col(76,116,42),col(96,124,40)];trees(h,al,rv>.112,24000,6,P,(7,15),13)
        for (x,y) in((560,500),(70,1500),(580,2450)):
            for k in range(6):rect(h,al,x-90+k*15+0,y-90+k*15,180-k*30,180-k*30,16+k*9.,col(150,142,112)*(.85+.04*k))
            rect(h,al,x-10,y-90,20,180,24,col(128,120,92));rect(h,al,x-15,y-15,30,30,74,col(170,60,40))
        return render(h,al,(.4,.5,.5),(1.05,1.0,.78))
    if i==6:
        a=noise(501,2.3,2,1.);b=noise(502,2.1,5);c=ss(-.5,1.1,a+b*.3);wc,w=water(63,(40,52,104),(190,110,110),X*0+.25+.0*Y,.5);h=c*44+noise(505,2.6,5)*9*c+noise(504,2.3,12)*3.5*c;al=mix(wc*.95,np.broadcast_to(col(255,238,228),(H,W,3)),c);o=render(h,al,(.62,.5,.74),(1.05,.68,.42),.45,steps=60,nz=1.0,gain=1.2);return o*mix(np.broadcast_to(col(255,214,222),(H,W,3)),np.broadcast_to(col(255,248,236),(H,W,3)),c)
    if i==7:
        n=noise(601,2.0,2);rd=np.abs(noise(602,1.9,3));lv=ss(.2,.06,rd);h=n*13+(1-lv)*13+noise(603,1.3,14)*3.2*(1-lv);al=ramp(n+noise(4,1,20)*.12,[(-1.5,(40,34,36)),(0,(62,50,48)),(1.5,(92,72,62))]);al=al*(1-.5*ss(.4,.15,rd))[...,None];f=noise(605,1.3,12);t=lv*(.75+.25*f);em=ramp(t,[(0,(0,0,0)),(.35,(130,16,2)),(.65,(255,88,8)),(1,(255,214,90))]);gl=blur(lv,14);craters(h,al,rd>.5,60,8);em=em+gl[...,None]*col(255,80,20)*.55
        for (x,y) in((540,700),(60,2000)):base_pad(h,al,x,y,200,260,x+y,34,(96,84,80));em[y:y+260,x:x+200]*=.15
        return render(h,al,(.34,.3,.4),(.95,.7,.5),.6,em=em)
    if i==8:
        r=rs(9);h=np.zeros((H,W),np.float32)+2;al=np.empty((H,W,3),np.float32);al[:]=col(104,104,102);em=np.zeros((H,W,3),np.float32)
        for y in range(0,H,40):
            for x in range(0,W,40):al[y:y+39,x:x+39]*=.86+.22*r.random()
        for _ in range(330):
            w,l=int(r.integers(40,130)),int(r.integers(40,150));x,y=int(r.integers(-20,W-20)),int(r.integers(0,H-l));z=float(r.choice([8,14,20,30]));k=r.integers(5);c=col(*[(120,112,100),(86,98,108),(132,82,62),(92,94,84),(150,142,124)][k]);rect(h,al,x,y,w,l,z,c)
            if k in(1,2):
                for q in range(0,l-6,9):rect(h,al,x+2,y+q,max(1,w-4),4,z+2.5,c*.86)
            else:
                for q in range(4):rect(h,al,x+int(r.integers(2,max(3,w-16))),y+int(r.integers(2,l-16)),12,12,z+5,c*1.15)
        yy,xx=np.mgrid[-70:71,-70:71]
        for _ in range(40):
            R=int(r.integers(16,46));x,y=int(r.integers(R,W-R)),int(r.integers(75,H-75));d=np.sqrt(xx**2+yy**2);m=d<R;sx=slice(y-70,y+71);X0,X1=max(0,x-70),min(W,x+71);mm=m[:,X0-x+70:X1-x+70];hh=(24+np.sqrt(np.clip(R*R-d*d,0,None))*.22)[:,X0-x+70:X1-x+70];s=h[sx,X0:X1];s[mm]=hh[mm];a=al[sx,X0:X1];a[mm]=col(*[(176,172,160),(150,96,70),(120,130,132)][r.integers(3)]);rim=(np.abs(d-R*.86)<1.6)[:,X0-x+70:X1-x+70];a[rim]*=.6
        for _ in range(46):
            x=int(r.integers(0,W-20));y=int(r.integers(0,H-900));l=int(r.integers(300,900));c=col(*[(150,80,50),(170,160,130),(90,110,120)][r.integers(3)]);w=int(r.integers(5,10))
            for q in range(w):rect(h,al,x+q,y,1,l,33+4*np.sin((q+.5)/w*np.pi),c)
            yy2=y+l//2;l2=int(r.integers(80,300))
            for q in range(w):rect(h,al,x,yy2+q,l2,1,33+4*np.sin((q+.5)/w*np.pi),c)
        for _ in range(420):
            y,x=int(r.integers(0,H-5)),int(r.integers(0,W-5));em[y:y+4,x:x+4]=[col(255,190,90),col(255,80,50)][int(r.random()<.25)]
        bl=sum(np.stack([blur(em[...,c],s) for c in range(3)],-1)*g for s,g in((4,1.3),(16,2.4)));al*=(1+noise(7,1.6,4)*.09)[...,None];return render(h,al,(.42,.42,.5),(1.0,.8,.58),.6,em=em+bl)
    if i==9:
        r=rs(19);h=np.zeros((H,W),np.float32)+20;al=np.empty((H,W,3),np.float32);al[:]=col(86,92,106);em=np.zeros((H,W,3),np.float32)
        def pan(x,y,w,l,d,z):
            if d==0 or w<26 or l<26:
                c=.72+.4*r.random();zz=z+r.choice([0,0,2,4,7,-4]);rect(h,al,x+1,y+1,w-2,l-2,zz,col(88,94,110)*c)
                if r.random()<.14:em[y+l//2:y+l//2+2,x+3:x+w-3]=[col(70,170,255),col(255,60,60)][int(r.random()<.3)]
                return
            f=r.uniform(.3,.7)
            if w>l:pan(x,y,int(w*f),l,d-1,z);pan(x+int(w*f),y,w-int(w*f),l,d-1,z)
            else:pan(x,y,w,int(l*f),d-1,z);pan(x,y+int(l*f),w,l-int(l*f),d-1,z)
        for y in range(0,H,200):
            for x in range(0,W,200):pan(x,y,200,200,6,18+8*r.integers(0,2))
        rect(h,al,330,0,140,H,-34,col(40,44,54));
        for y in range(0,H,64):rect(h,al,330,y,140,12,-22,col(74,80,94));em[y+30:y+34,345:455]=col(60,150,255)*.9;em[y+4:y+8,336:341]=col(255,70,50);em[y+4:y+8,459:464]=col(255,70,50)
        for y in range(100,H,400):rect(h,al,300,y,200,46,14,col(104,110,126));rect(h,al,300,y+18,200,8,18,col(140,40,44))
        bl=sum(np.stack([blur(em[...,c],s) for c in range(3)],-1)*g for s,g in((4,1.6),(18,2.6)));return render(h,al,(.36,.4,.56),(.86,.86,1.0),.55,em=em+bl)
for i in map(int,sys.argv[1:]):
    o=np.clip(st(i),0,4);o=o/(1+np.maximum(o-.75,0)*.8);g=o.mean(-1,keepdims=True);o=g+(o-g)*1.12
    o=np.clip(o,0,1);im=Image.fromarray((o*255).astype(np.uint8));im.save(f'../out/a/bg{i}.webp',quality=74,method=4)
