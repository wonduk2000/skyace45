import numpy as np
from PIL import Image
def nz(n,s,beta,lo=1):
    r=np.random.default_rng(s);f=np.fft.rfft2(r.standard_normal((n,n)));k=np.sqrt((np.fft.fftfreq(n)[:,None]*n)**2+(np.fft.rfftfreq(n)[None]*n)**2);k[0,0]=1;g=k**-beta;g[k<lo]=0;a=np.fft.irfft2(f*g,(n,n));return a/a.std()
def samp(a,x,y):
    n=len(a);return a[(y.astype(int))%n,(x.astype(int))%n]
def boom(sz,F,seed,puffs):
    r=np.random.default_rng(seed);N=512;A=nz(N,seed+1,1.5,3);B=nz(N,seed+2,1.3,6);yy,xx=((np.mgrid[0:sz,0:sz]+.5)/sz*2-1)*1.62;P=[(r.normal(0,.24),r.normal(0,.24),r.uniform(.3,.52),r.uniform(0,.22),r.integers(0,500,2)) for _ in range(puffs)];P[0]=(0,0,.55,0,(9,9));out=[]
    for i in range(F):
        t=i/(F-1);rgb=np.zeros((sz,sz,3));al=np.zeros((sz,sz))
        for (px,py,pr,d,o) in P:
            q=np.clip((t-d)/(1-d),0,1)
            if t<d:continue
            e=1-(1-q)**3;R=pr*(.35+.85*e);cx,cy=px*(1+.9*e),py*(1+.9*e)-.05*q;dx,dy=(xx-cx)/R,(yy-cy)/R;d2=np.sqrt(dx*dx+dy*dy)
            nn=samp(A,(dx*(1-.25*e)*70+o[0]),(dy*(1-.25*e)*70+o[1]+q*30))*.11+samp(B,dx*120+o[1],dy*120+o[0]-q*40)*.05
            dens=np.clip((1-d2+nn*(1+q))*3.2,0,1);sph=np.sqrt(np.clip(1-d2*d2,0,1));heat=np.clip(1.55-1.75*q-d2*.55+nn*1.3,0,1.6)
            hole=np.clip((q-.45)*2.2+nn*.9-.1,0,1);a=dens*(1-hole)*(1-np.clip((q-.72)/.28,0,1))
            shade=np.clip(.35+.5*(-dx*.5-dy*.6+sph*.6)+nn*.8,.05,1.2)
            smoke=np.stack([shade*.40,shade*.34,shade*.32],-1);fire=np.stack([np.interp(heat,[0,.25,.6,1,1.4],[.1,.75,1,1,1]),np.interp(heat,[0,.25,.6,1,1.4],[.05,.14,.5,.88,1]),np.interp(heat,[0,.25,.6,1,1.4],[.04,.03,.08,.35,.95])],-1)
            m=np.clip(heat*3.2-.25,0,1)[...,None];c=smoke*(1-m)+fire*m*(1+.25*nn[...,None]);rgb=c*a[...,None]+rgb*(1-a[...,None]);al=a+al*(1-a)
        al=al*np.clip((1.6-np.sqrt(xx**2+yy**2))*4,0,1)
        out.append(np.dstack([np.clip(rgb/np.maximum(al,1e-4)[...,None],0,1),al]))
    return out
def sheet(fr,cols,fn):
    s=fr[0].shape[0];R=-(-len(fr)//cols);W=np.zeros((R*s,cols*s,4))
    for i,f in enumerate(fr):W[i//cols*s:i//cols*s+s,i%cols*s:i%cols*s+s]=f
    Image.fromarray((np.clip(W,0,1)*255).astype(np.uint8)).save(fn,quality=82,method=4)
O='../out/a/'
sheet(boom(128,16,3,5)+boom(128,16,14,6),8,O+'ex1.webp');sheet(boom(256,20,27,11),5,O+'ex2.webp')
