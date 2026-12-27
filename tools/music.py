import numpy as np,subprocess,sys
SR=32000
def mk(name,bpm,bars,prog,mel,style,seed=1,arr=None,drums=True):
    r=np.random.default_rng(seed);st=60/bpm/4;n=int(bars*16*st*SR);T=n+SR*2;B={k:np.zeros(T,np.float32) for k in('dr','bs','gt','ld','pd','ar')}
    def put(b,t,s):
        i=int(t*SR)
        if i<T:e=min(T,i+len(s));B[b][i:e]+=s[:e-i]
    f=lambda m:440*2**((m-69)/12);tt=lambda d:np.arange(int(d*SR))/SR
    saw=lambda fr,t:2*((fr*t)%1)-1
    def lp(x,k):
        X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(w/k)**4)**.5,len(x)).astype(np.float32)
    def hp(x,k):
        X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*(w/k)**2/(1+(w/k)**4)**.5,len(x)).astype(np.float32)
    t=tt(.28);kick=np.sin(2*np.pi*(48*t+ 9*(1-np.exp(-t*32))))*np.exp(-t*11)+.35*np.exp(-t*300)
    t=tt(.24);sn=(hp(r.standard_normal(len(t)),1400)*np.exp(-t*17)*.55+np.sin(2*np.pi*190*t)*np.exp(-t*24)*.6)
    t=tt(.06);hh=hp(r.standard_normal(len(t)),7000)*np.exp(-t*70)*.32;t=tt(1.5);cr=hp(r.standard_normal(len(t)),4500)*np.exp(-t*3)*.4;t=tt(.3);tom=lambda fr:np.sin(2*np.pi*(fr*t+5*(1-np.exp(-t*20))))*np.exp(-t*9)
    for b in range(bars):
        sec=(arr or [2]*99)[b//4];root,kind=prog[b%len(prog)];t0=b*16*st;tri=[0,3 if kind=='m' else 4,7]
        if drums and sec>0:
            K=[0,6,8,10] if style=='rock' else [0,4,8,12] if style=='tech' else [0,3,8,11] if style=='boss' else [0,8];
            for k in K:put('dr',t0+k*st,kick*.95)
            if sec>1 or b%4>1:
                for k in(4,12):put('dr',t0+k*st,sn*.8)
            for k in range(0,16,1 if style in('boss','tech') else 2):put('dr',t0+k*st,hh*(1 if k%4==2 else .55))
            if b%4==0:put('dr',t0,cr)
            if b%4==3:
                for j,k in enumerate(range(12,16)):put('dr',t0+k*st,tom(150-22*j)*.6)
                put('dr',t0+15*st,sn*.6)
        for k in range(0,16,2 if style!='boss' else 1):
            t=tt(st*(1.8 if style!='boss' else .9));nn=root-24+(12 if k in(6,14) and style!='slow' else 0);s=(saw(f(nn),t)*.6+np.sign(np.sin(2*np.pi*f(nn)*t))*.3)*np.exp(-t*5);put('bs',t0+k*st,s*.5)
        if style in('rock','boss') and sec>0:
            hits=[(0,3),(3,3),(6,4),(10,2),(12,4)] if style=='rock' else [(0,2),(2,1),(3,3),(6,2),(8,2),(10,1),(11,3),(14,2)]
            for k,l in hits:
                t=tt(l*st*.95);x=sum(saw(f(root-12+i)*d,t) for i in(0,7,12) for d in(.997,1.003));put('gt',t0+k*st,np.tanh(x*1.6)*np.exp(-t*1.6)*.3)
        t=tt(16*st);env=np.minimum(1,t*4)*np.minimum(1,(16*st-t)*5);put('pd',t0,sum(saw(f(root+i)*d,t) for i in tri for d in(.996,1.0,1.005))*env*(.055 if style!='slow' else .1))
        if sec>1 or style=='tech':
            for k in range(16):t=tt(st*.9);nn=root+12+(tri+[12])[[0,1,2,3,2,1,2,3][k%8]];put('ar',t0+k*st,np.sign(np.sin(2*np.pi*f(nn)*t)-.3)*np.exp(-t*14)*.10)
    # melody: list of (step,len,midi)
    L=max(s+l for s,l,_ in mel);L=-(-L//16)*16
    for rep in range(bars*16//L):
        if (arr or [2]*99)[rep*L//64]<1:continue
        for s,l,m in mel:
            t=tt(l*st*.96);vib=np.cumsum(f(m)*(1+.007*np.sin(2*np.pi*5.6*t)*np.minimum(1,t*3)))/SR;x=(2*(vib%1)-1)*.5+(2*((vib*1.005)%1)-1)*.4+np.sign(np.sin(2*np.pi*vib))*.22;put('ld',(rep*L+s)*st,x*np.minimum(1,t*90)*np.minimum(1,(l*st*.96-t)*40)*(.7+.3*np.exp(-t*3))*.34)
    def ech(x,d,g):
        y=x.copy();
        for i in range(1,4):k=int(d*i*SR);y[k:]+=x[:-k]*g**i
        return y
    m=B['dr']*.8+lp(B['bs'],900)*.85+lp(hp(B['gt'],110),4200)*.62+ech(lp(B['ld'],5200),st*3,.36)*.8+lp(B['pd'],2300)*.95+ech(lp(B['ar'],5000),st*3,.3)*.6
    m[:SR*2]+=m[n:n+SR*2];m=m[:n];m=np.tanh(m/np.abs(m).max()*2.1)*.86
    pre=int(.1*SR);o=np.concatenate([m[-pre:],m,m[:SR//2]]);p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','80k',f'../out/a/{name}.mp3'],stdin=subprocess.PIPE);p.communicate(o.astype(np.float32).tobytes());print(name,round(n/SR,4))
def M(s):
    o=[];p=0
    for tok in s.split():
        l=int(tok.split(':')[1]) if ':' in tok else 2;a=tok.split(':')[0]
        if a!='.':
            N='C C# D D# E F F# G G# A A# B'.split();k=a[:-1];o.append((p,l,N.index(k)+12*(int(a[-1])+1)))
        p+=l
    return o
J={
'm0':lambda:mk('m0',152,32,[(57,'m'),(53,'M'),(60,'M'),(55,'M')],M('A4:4 C5:2 E5:6 D5:2 C5:2 A4:4 C5:2 F5:6 E5:2 D5:2 E5:4 G5:4 E5:2 C5:2 D5:4 D5:3 E5:3 D5:2 B4:4 G4:4 A4:4 C5:2 E5:6 G5:2 A5:2 F5:4 E5:2 C5:6 D5:2 E5:2 G5:6 E5:2 C5:4 E5:4 D5:4 B4:4 A4:6 .:2'),'rock',1,[1,2,2,2,1,2,2,2]),
'm1':lambda:mk('m1',140,32,[(50,'m'),(50,'m'),(58,'M'),(57,'M')],M('D5:6 F5:2 E5:4 D5:4 A4:8 .:4 A4:2 C5:2 A#4:6 D5:2 F5:4 D5:4 C#5:6 E5:2 A4:8 D5:6 F5:2 A5:4 G5:4 F5:8 E5:4 D5:4 F5:4 D5:4 A#4:4 F5:4 E5:4 C#5:4 A4:8'),'rock',2,[0,1,2,2,1,2,2,2]),
'm2':lambda:mk('m2',164,32,[(52,'m'),(48,'M'),(50,'M'),(47,'m')],M('E5:2 E5:2 .:2 G5:2 F#5:2 E5:2 B4:4 C5:2 C5:2 .:2 E5:2 G5:4 E5:4 F#5:2 F#5:2 .:2 A5:2 G5:2 F#5:2 D5:4 B4:4 D5:4 F#5:4 B5:4'),'tech',3,[1,2,2,2,1,2,2,2]),
'mb':lambda:mk('mb',172,32,[(52,'m'),(53,'M'),(52,'m'),(58,'M')],M('E5:3 F5:3 E5:2 B4:4 E5:4 F5:3 A5:3 F5:2 C5:4 F5:4 E5:3 G5:3 B5:2 A5:4 G5:4 A#5:4 A5:4 F5:4 D5:4'),'boss',4,[1,2,2,2,2,1,2,2]),
'mt':lambda:mk('mt',96,16,[(57,'m'),(53,'M'),(55,'M'),(52,'M')],M('E5:8 A5:6 G5:2 F5:8 C5:8 D5:6 E5:2 G5:4 D5:4 E5:12 .:4'),'slow',5,[1,2,2,2]),
'me':lambda:mk('me',116,28,[(60,'M'),(55,'M'),(57,'m'),(53,'M')],M('E5:6 D5:2 C5:4 G5:4 D5:8 B4:4 G4:4 C5:6 B4:2 A4:4 E5:4 F5:6 E5:2 C5:4 D5:4 E5:6 F5:2 G5:4 C6:4 B5:8 G5:8 A5:6 G5:2 E5:4 C5:4 F5:4 G5:4 A5:4 B5:4'),'rock',6,[0,1,2,2,2,2,1])}
for a in sys.argv[1:]:J[a]()
