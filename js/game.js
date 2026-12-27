// 게임 본체. 논리 화면 폭 360, 적의 등장과 움직임은 (판, 시드, 시간)만으로 정해져서 두 기기에서 똑같이 나온다.
const G=(()=>{
const W=360,F=640,BT=90,SCR=42,TH=1600,TAU=Math.PI*2;
let VH=720,cv,cx,K=2,img={},shadow={},sp={};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let S=null; // 진행 중인 판
const inp={dx:0,dy:0,fire:false,bomb:false,keys:{}};

// ---------- 그림 불러오기 ----------
const load=n=>img[n]||(img[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>{img[n]=i;ok(i)};i.onerror=()=>{delete img[n];no(new Error(n))};i.src='a/'+n+'.webp'}));
const mkc=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
function silh(i,k=.5){return mkc(i.width*k|0,i.height*k|0,(x,w,h)=>{x.drawImage(i,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,w,h)})}
async function boot(prog){let n=0;const L=['pl','foe','ex1','ex2','por'];await Promise.all(L.map(k=>load(k).then(()=>prog(++n/L.length))));shadow.pl=silh(img.pl);shadow.foe=silh(img.foe);sprites()}
function glow(r,stops){return mkc(r*2,r*2,(x)=>{const g=x.createRadialGradient(r,r,0,r,r,r);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,r*2,r*2)})}
function capsule(w,h,out,mid,inn){return mkc(w+16,h+16,(x)=>{x.lineCap='round';x.translate(8+w/2,8);const l=(lw,c,b)=>{x.strokeStyle=c;x.lineWidth=lw;x.shadowColor=out;x.shadowBlur=b;x.beginPath();x.moveTo(0,w/2);x.lineTo(0,h-w/2);x.stroke()};l(w,out,8);l(w*.68,mid,0);l(w*.34,inn,0)})}
function sprites(){
  const eb=(c1,c2)=>mkc(36,36,x=>{const g=x.createRadialGradient(18,18,2,18,18,17);g.addColorStop(0,'#fff');g.addColorStop(.3,'#fff');g.addColorStop(.42,c1);g.addColorStop(.66,c2);g.addColorStop(.72,c2+'88');g.addColorStop(1,c2+'00');x.fillStyle=g;x.fillRect(0,0,36,36)});
  sp.e0=eb('#ff9ad0','#ff1f7a');sp.e1=eb('#9fe8ff','#1a7cff');sp.e2=eb('#ffe08a','#ff6a00');sp.e3=capsule(9,30,'#ff2a6a','#ffa0c8','#fff');
  sp.e4=mkc(64,64,x=>{const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffd0f0');g.addColorStop(.6,'#e02aff');g.addColorStop(.75,'#8a10d088');g.addColorStop(1,'#8a10d000');x.fillStyle=g;x.fillRect(0,0,64,64)});
  sp.g_twin=capsule(8,34,'#ff9a1a','#ffe27a','#fff');sp.g_spread=capsule(9,24,'#ff5a2a','#ffc46a','#fff');sp.g_laser=capsule(6,62,'#1fa0ff','#8fe8ff','#fff');sp.g_heavy=capsule(14,36,'#ffb01a','#fff0a0','#fff');
  sp.flame=mkc(24,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#fff');g.addColorStop(.2,'#bfe4ff');g.addColorStop(.45,'#4a9cff');g.addColorStop(1,'#2a40ff00');x.fillStyle=g;x.beginPath();x.moveTo(3,0);x.quadraticCurveTo(0,20,12,64);x.quadraticCurveTo(24,20,21,0);x.fill()});
  sp.flameR=mkc(24,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffe08a');g.addColorStop(.5,'#ff8a1a');g.addColorStop(1,'#ff300000');x.fillStyle=g;x.beginPath();x.moveTo(3,0);x.quadraticCurveTo(0,20,12,64);x.quadraticCurveTo(24,20,21,0);x.fill()});
  sp.gl=glow(64,[[0,'#ffffffff'],[.2,'#ffe8b0cc'],[.5,'#ff9a3055'],[1,'#ff600000']]);sp.gb=glow(64,[[0,'#ffffffff'],[.2,'#b0ecffcc'],[.5,'#30a0ff55'],[1,'#0060ff00']]);sp.gr=glow(64,[[0,'#ffffffff'],[.2,'#ffb0b8cc'],[.5,'#ff304055'],[1,'#ff002000']]);
  sp.puff=glow(24,[[0,'#d8d8d8aa'],[.6,'#a8a8a844'],[1,'#88888800']]);sp.spark=glow(8,[[0,'#fff'],[.4,'#ffd070'],[1,'#ff700000']]);
  sp.ring=mkc(256,256,x=>{const g=x.createRadialGradient(128,128,84,128,128,127);g.addColorStop(0,'#ffffff00');g.addColorStop(.7,'#ffe8c044');g.addColorStop(.88,'#ffffffdd');g.addColorStop(1,'#ffc08000');x.fillStyle=g;x.fillRect(0,0,256,256)});
  sp.shield=mkc(200,200,x=>{const g=x.createRadialGradient(80,74,20,100,100,98);g.addColorStop(0,'#ffffff22');g.addColorStop(.7,'#40c0ff33');g.addColorStop(.9,'#7fe4ffaa');g.addColorStop(.97,'#ffffffee');g.addColorStop(1,'#7fe4ff00');x.fillStyle=g;x.beginPath();x.arc(100,100,99,0,TAU);x.fill();x.strokeStyle='#c8f4ff55';x.lineWidth=1.5;for(let i=-4;i<5;i++)for(let j=-5;j<6;j++){const a=100+i*30+(j%2)*15,b=100+j*17;if(Math.hypot(a-100,b-100)>84)continue;x.beginPath();for(let k=0;k<7;k++){const q=k*TAU/6;x.lineTo(a+Math.sin(q)*10,b+Math.cos(q)*10)}x.stroke()}});
  // 미사일: 단계가 오를수록 커지고 색이 바뀐다
  const ms=(w,h,body,band,nose)=>mkc(w*3+6,h+6,x=>{x.translate(w*1.5+3,3);const g=x.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#fff');g.addColorStop(.35,body);g.addColorStop(1,'#30343c');x.fillStyle='#22262e';x.beginPath();x.moveTo(-w*1.35,h);x.lineTo(0,h*.6);x.lineTo(w*1.35,h);x.lineTo(0,h*.9);x.fill();x.beginPath();x.moveTo(-w,h*.45);x.lineTo(0,h*.28);x.lineTo(w,h*.45);x.fill();x.fillStyle=g;x.beginPath();x.moveTo(-w/2,h);x.lineTo(-w/2,h*.22);x.quadraticCurveTo(-w*.4,h*.06,0,0);x.quadraticCurveTo(w*.4,h*.06,w/2,h*.22);x.lineTo(w/2,h);x.fill();x.fillStyle=nose;x.beginPath();x.moveTo(-w*.46,h*.2);x.quadraticCurveTo(-w*.36,h*.05,0,0);x.quadraticCurveTo(w*.36,h*.05,w*.46,h*.2);x.fill();x.fillStyle=band;x.fillRect(-w/2,h*.5,w,h*.09)});
  sp.m=[0,1,2,3,4,5,6,7,8,9].map(i=>ms(5+i*.45,22+i*2.2,['#d8dde2','#d8dde2','#e8dcc0','#e8dcc0','#c8d8f0','#c8d8f0','#f0c8a0','#f0c8a0','#f8e08a','#ffd23f'][i],['#d0302a','#d0302a','#e08a1a','#e08a1a','#2a6ad0','#2a6ad0','#a02ad0','#a02ad0','#e02020','#e02020'][i],['#d0302a','#d0302a','#e08a1a','#30343c','#2a6ad0','#30343c','#a02ad0','#30343c','#e02020','#ff2a2a'][i]));
  sp.mega=ms(26,104,'#f4d060','#e02020','#e02020');sp.em=ms(6,26,'#c03030','#ffd23f','#30343c');
  const it=(t,c1,c2)=>mkc(72,72,x=>{x.translate(36,36);x.shadowColor=c1;x.shadowBlur=10;const g=x.createLinearGradient(-26,-26,26,26);g.addColorStop(0,'#fff');g.addColorStop(.35,c1);g.addColorStop(1,c2);x.fillStyle=g;x.beginPath();x.roundRect(-25,-25,50,50,13);x.fill();x.shadowBlur=0;x.fillStyle='#0b0f1acc';x.beginPath();x.roundRect(-19,-19,38,38,8);x.fill();x.fillStyle=c1;x.font='30px "Black Han Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,0,2)});
  sp.iM=it('M','#ff8a2a','#a02a10');sp.iB=it('B','#4ac8ff','#1040a0');sp.iH=it('+','#6af07a','#0a7a3a');sp.iS=it('★','#ffe04a','#a07000');
}
const atl=(n)=>ATLAS[n];
function foeName(k,pal){const t=n=>ATLAS[n]?n:null;return t(k+'_'+pal)||t(k+'_'+({bk:'rd',st:'st',rd:'rd',ol:'ol'}[pal]))||t(k+'_ol')||t(k+'_rd')}

// ---------- 판 짜기 ----------
const riv={3:(X,Y)=>Math.abs(X-.5-.28*Math.sin(Y*TAU))<.15,4:(X,Y)=>Math.abs(X-.45-.2*Math.sin(Y*TAU)-.07*Math.sin(Y*3*TAU))<.14,5:(X,Y)=>Math.abs(X-.5-.24*Math.sin(Y*TAU+.6)-.06*Math.sin(Y*4*TAU))<.155};
const isWater=(i,x,wy)=>{const Y=((wy%TH)+TH)%TH/TH,X=(x+20)/400;if(SEA[i])return SEA[i][Y*160|0][clamp(X*40|0,0,39)]==='1';return riv[i]?riv[i](X,Y):false};
function plan(i,seed,diff=2){
  const r=rng(seed*7919+i*104729+17),ev=[],st=STAGES[i],LV=LEVELS[diff],add=(t,k,o)=>{ev.push({t,k,...o})};const pick=a=>a[r()*a.length|0];
  const X=()=>40+r()*280,busy=[];
  // 지상 적: 배는 물 위, 나머지는 땅 위에만. 서로 겹치지 않는 자리를 찾고 없으면 조금 뒤로 미룬다
  const half={bb:[28,112],dst:[17,72],boat:[12,30],base:[44,44],ht:[24,30],bunk:[22,22],truck:[14,22],tank:[16,18]};
  const ground=(t,k,x,vx=0)=>{const h=half[k],ship=k==='bb'||k==='dst'||k==='boat',mix=!!SEA[i]||!!riv[i];if(ship&&!mix)return false;const y0=k==='bb'?-130:-70;
    for(let q=0;q<48;q++){const px=q?h[0]+6+r()*(W-h[0]*2-12):clamp(x,h[0]+6,W-h[0]-6),pt=t+(q>>3)*.6;if(pt>BT-6)return false;let ok=true;const wy=y0-pt*SCR;
      for(const b of busy)if(Math.abs(b.x-px)<b.w+h[0]+4&&Math.abs(b.y-wy)<b.h+h[1]+6){ok=false;break}
      if(ok&&mix)for(let dy=-h[1];dy<=h[1]&&ok;dy+=h[1]/2)for(const s of[-1,0,1])if(isWater(i,px+s*h[0],wy+dy)!==ship){ok=false;break}
      if(ok){busy.push({x:px,y:wy,w:h[0]+(vx?20:0),h:h[1]});add(pt,k,{path:'g',x:px,y0,vx:mix?0:vx,f:.9+r()*.8});return true}}
    return false};
  const waves={
    v(t){const x=90+r()*180;for(let j=0;j<5;j++)add(t+Math.abs(j-2)*.28,'a',{path:'down',x:x+(j-2)*34,v:135,f:j%2===0?.9:0})},
    sine(t){const x=100+r()*160,n=6;for(let j=0;j<n;j++)add(t+j*.34,'a',{path:'sine',x,v:110,am:70,w:2,f:j%3===1?1.1:0})},
    swoop(t){const s=r()<.5?1:-1,n=5+(i>4);for(let j=0;j<n;j++)add(t+j*.3,'c',{path:'swoop',s,y:120+r()*8,f:j%2?1.2:0})},
    cross(t){for(let j=0;j<4;j++){add(t+j*.4,'a',{path:'side',s:1,y:90,v:150,f:j%2?.8:0});add(t+j*.4+.2,'a',{path:'side',s:-1,y:150,v:150,f:j%2?0:.8})}},
    swarm(t){const n=8+i*.5|0;for(let j=0;j<n;j++)add(t+j*.17,'d',{path:'dive',x:30+r()*300,v:150+r()*40,f:0})},
    hover(t){const n=i>3?3:2;for(let j=0;j<n;j++)add(t+j*.25,'b',{path:'hover',x:(j+.5)*W/n+r()*30-15,y:90+r()*60,T:4.6,f:1.1})},
    heli(t){for(const s of i>2?[-1,1]:[pick([-1,1])])add(t,'heli',{path:'hover',x:180+s*85,y:110+r()*60,T:6.5,f:1,sway:38})},
    bomber(t){add(t,'e',{path:'slow',x:80+r()*200,v:46,f:1});add(t+.7,'a',{path:'down',x:40,v:120,f:.9});add(t+.7,'a',{path:'down',x:320,v:120,f:.9})},
    orb(t){for(const s of[-1,1])add(t,'orb',{path:'hover',x:180+s*(60+r()*50),y:120+r()*50,T:6,f:.8,sway:22})},
    mines(t){for(let j=0;j<6+i*.4;j++)add(t+j*.3,'mine',{path:'slow',x:X(),v:62+r()*24,f:0})},
    tanks(t){const x=60+r()*240,v=pick([-7,0,7]);let ok=0;for(let j=0;j<5;j++)ok+=ground(t+j*.5,'tank',x+(j%2?36:-36),v)?1:0;return ok},
    heavyT(t){const x=80+r()*200;const a=ground(t,'ht',x);ground(t+.9,'tank',x-50);ground(t+.9,'tank',x+50);return a},
    trucks(t){let ok=0;for(let j=0;j<3;j++)ok+=ground(t+j*.6,'truck',50+r()*260)?1:0;return ok},
    bunk(t){let ok=0;for(let j=0;j<2;j++)ok+=ground(t+j*1,'bunk',50+r()*260)?1:0;return ok},
    boats(t){let ok=0;for(let j=0;j<4;j++)ok+=ground(t+j*.6,'boat',50+r()*260)?1:0;return ok},
    dst(t){return ground(t,'dst',70+r()*220)?1:waves.boats(t)}};
  // 하늘: 편대가 쉬지 않고 이어진다
  const air=['v','sine','swoop','cross','swarm','hover'],heavy=['heli','bomber'].concat(i>=3?['orb']:[],i>=6?['mines']:[]);
  let t=2.2,n=0,lastA='';
  while(t<BT-5){const mid=t>47&&t<57;let a;do a=pick(air);while(a===lastA);lastA=a;waves[a](t);if(!mid&&n%2===1)waves[pick(heavy)](t+.8);if(!mid&&(n%3===2||i>5&&n%3===0))waves[pick(['v','swarm','cross'])](t+1);
    t+=(Math.max(1.9,3-i*.1-t/BT*.7)+r()*.5+(mid?1.6:0))*LV.gap;n++}
  // 땅과 바다: 큰 적(기지, 전함) 자리를 먼저 잡고 나머지를 채운다
  const big=st.gnd==='sea'?['bb','base','bb']:st.gnd==='land'?['base','bb','base']:i===9?['base','base','base']:[];
  big.forEach((k,j)=>{const at=[13,35,64][j]+r()*4;if(!ground(at,k,60+r()*240)&&!ground(at,k==='bb'?'dst':'base',60+r()*240))waves.bunk(at)});
  const gw=st.gnd==='sea'?['boats','dst','tanks','boats','bunk','dst']:st.gnd==='land'?['tanks','heavyT','trucks','bunk'].concat(riv[i]?['boats','dst']:[]):i===9?['bunk']:[];
  if(gw.length){let q=r()*gw.length|0;for(let t=3.5;t<BT-8;t+=(3.3+r()*1.2)*(1+(LV.gap-1)*.6)){for(let z=0;z<3;z++)if(waves[gw[q++%gw.length]](t))break}}
  else for(let t=8;t<BT-8;t+=7*LV.gap)waves[pick(['orb','heli','bomber'])](t);
  add(47,'f',{path:'mid',x:180,y:130,T:15,f:1});if(i>5)add(74,'f',{path:'mid',x:180,y:130,T:11,f:1});
  const seq=['M','B','M','H','M','S','B','M','H','M'];for(let j=0;j<10;j++)add(6+j*8.2,'g',{path:'side',s:j%2?1:-1,y:110+r()*70,v:78,f:0,it:seq[j]});
  ev.sort((a,b)=>a.t-b.t);ev.forEach((e,q)=>{e.id=q;if(!e.it){const z=r();const F0=FOES[e.k];if(F0.sc>=2000)e.it=e.k==='f'?'MB':e.k==='bb'?'M':e.k==='base'?(z<.5?'B':'H'):'S';else if(F0.sc>=900&&z<.22)e.it=z<.1?'H':'S';else if(z<.03)e.it='S'}});return ev}
function pos(e,a){ // 등장 후 a초의 위치
  const ez=u=>1-(1-u)**3;switch(e.path){
  case'down':return[e.x+Math.sin(a*1.3+e.id)*8,-40+e.v*a];
  case'sine':return[e.x+Math.sin(a*e.w)*e.am,-40+e.v*a];
  case'side':return[e.s>0?-40+e.v*a:W+40-e.v*a,e.y+Math.sin(a*2)*14];
  case'swoop':{const u=a*1.05;if(u<2.2){const q=u/2.2;return[e.s>0?-40+q*270:W+40-q*270,-30+Math.sin(q*Math.PI*.5)*(e.y+150)]}const th=(u-2.2)*1.9;const R=62;const bx=230,by=e.y+120-R;if(th<Math.PI*1.15){const X=bx+Math.sin(th)*R,Y=by+Math.cos(th)*R;return[e.s>0?X:W-X,Y]}const t0=Math.PI*1.15,k=(th-t0)*R;const X=bx+Math.sin(t0)*R+Math.cos(t0)*k,Y=by+Math.cos(t0)*R-Math.sin(t0)*k;return[e.s>0?X:W-X,Y-k*.35]}
  case'dive':return[e.x+Math.sin(a*2.4+e.id)*26,-40+e.v*a*(.7+a*.32)];
  case'hover':{const inT=1.2;if(a<inT)return[e.x,-50+(e.y+50)*ez(a/inT)];const b=a-inT;const x=e.x+Math.sin(b*1.1)*(e.sway||20);if(b<e.T)return[x,e.y+Math.sin(b*1.7)*8];const c=b-e.T;return[x,e.y+Math.sin(b*1.7)*8-c*c*110]}
  case'mid':{const inT=2.2;if(a<inT)return[e.x,-110+(e.y+110)*ez(a/inT)];const b=a-inT;const x=e.x+Math.sin(b*.7)*78;if(b<e.T)return[x,e.y+Math.sin(b*1.1)*16];const c=b-e.T;return[x,e.y-c*c*60]}
  case'slow':return[e.x+Math.sin(a*.8+e.id)*14,-60+e.v*a];
  case'g':return[e.x+e.vx*a,(e.y0||-70)+SCR*a]}
  return[0,-999]}

// ---------- 시작 ----------
const mhp=()=>PLANES[S.me.pl].hp;
function start(o){ // {stage,seed,diff,plane,lv,score,coop,stock}
  o.diff=clamp(o.diff??2,0,4)|0;
  const boss=o.stage,pl=PLANES[o.plane];
  S={bt:0,stage:o.stage,seed:o.seed,diff:o.diff,coop:!!o.coop,t:0,ev:plan(o.stage,o.seed,o.diff),ei:0,en:[],eb:[],pb:[],mi:[],ex:[],pt:[],it:[],tx:[],bm:[],hz:[],shake:0,flash:0,flashC:'#fff',over:0,clear:0,boss:null,bossHp:(8200+3000*boss)*LEVELS[o.diff].boss*(o.coop?1.65:1),myB:0,rem:{},remB:0,myD:new Map(),intro:3.4,warn:0,kills:0,time:0,pause:false,slow:0,
    me:{pl:o.plane,x:o.coop&&!o.host?230:o.coop?130:180,y:F+60,hp:pl.hp,stock:o.stock??LEVELS[o.diff].stock,bombs:o.bombs??3,lv:o.lv||1,score:o.score||0,inv:3.5,sh:0,ch:0,chOn:false,gt:0,mt:0,roll:0,dead:false,rs:0,cn:0,cl:0,bn:0,vx:0,beam:0},
    mate:null,seen:{c:0,b:0,init:false}};
  S.mult=(1+.3*o.stage)*LEVELS[o.diff].hp*(o.coop?1.55:1);S.bs=(88+9*o.stage)*LEVELS[o.diff].bs;S.LV={...LEVELS[o.diff]};{const e=[1.5,1.3,1.2,1.1][o.stage]||1;S.LV.rate*=e;S.mult*=[.62,.75,.9][o.stage]||1} // 앞쪽 판은 조금 순하게
  inp.fire=false;inp.bomb=false;inp.dx=inp.dy=0;
  Snd.music(STAGES[o.stage].mus);return Promise.all([load('bg'+o.stage),load('boss'+o.stage)]).then(()=>{if(!shadow['boss'+o.stage])shadow['boss'+o.stage]=silh(img['boss'+o.stage],.4);if(o.stage<9){for(const k of['bg','boss'])Promise.resolve(load(k+(o.stage+1))).catch(()=>{})}})}

// ---------- 효과 ----------
function boom(x,y,s=1,snd=true){if(S.ex.length<46){S.ex.push({x,y,s,t:0,k:s>=1.8?2:Math.random()<.5?0:1,r:Math.random()*TAU});}
  if(s>=1.4)S.ex.push({x,y,s:s*1.1,t:0,k:9});const n=Math.min(12,4+s*4|0);if(S.pt.length<130)for(let i=0;i<n;i++){const a=Math.random()*TAU,v=60+Math.random()*170*Math.sqrt(s);S.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.35+Math.random()*.45,t:0,k:0})}
  if(s>=2){S.shake=Math.max(S.shake,s*2.4)}if(snd)Snd.play(s>=2?'big':'boom',s>=2?.8:Math.min(.7,.3+s*.22),s<1?1.4:1)}
const puff=(x,y,s=1)=>{if(S.pt.length<150)S.pt.push({x,y,vx:(Math.random()-.5)*14,vy:26,l:.42,t:0,k:1,s})};
const text=(x,y,s,c='#ffe04a',big=0)=>{if(S.tx.length<12)S.tx.push({x,y,s,c,t:0,big})};

// ---------- 적 탄 ----------
const eb=(x,y,a,v,k=0,o)=>{if(S.eb.length<300)S.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k,r:k===4?11:k===3?4:5,t:0,...o})};
const fan=(x,y,a,n,sp0,v,k)=>{for(let i=0;i<n;i++)eb(x,y,a+(i-(n-1)/2)*sp0,v,k)};
const ring=(x,y,n,v,k,o=0)=>{for(let i=0;i<n;i++)eb(x,y,o+i/n*TAU,v,k)};
function targets(){const L=[];if(!S.me.dead)L.push(S.me);if(S.mate&&!S.mate.dead)L.push(S.mate);return L.length?L:[S.me]}
const aim=(q,id=0)=>{const L=targets();if(L.length>1&&Net.on&&!Net.host)L.reverse();const p=L[id%L.length];return ang(q,p)};
const em=(x,y,a,id,v=75)=>{if(S.hz.length<S.LV.em){S.hz.push({x,y,a,v,t:0,k:'em',id});Snd.play('mis',.25,1.3)}};
function foeFire(e,k){const x=e.px,y=e.py,s=S.stage,v=S.bs,hard=S.diff>2?1:0,DN=Math.PI/2;if(y<(e.k==='bb'?-60:8)||y>F*.74||x<0||x>W)return;if(e.k!=='bb'&&e.k!=='base'&&Math.hypot(x-S.me.x,y-S.me.y)<95)return; // 코앞에서는 쏘지 않는다
  const A=aim({x,y},e.id+k);
  switch(e.k){case'a':if((e.id+k)%2===1)em(x,y+12,DN,e.id);else eb(x,y+12,A,v,0);break;case'c':if(k%3===2)em(x,y,DN,e.id);else fan(x,y,A,s>3||hard?2:1,.16,v*1.12,1);break;
  case'b':if(k%3===1){em(x-10,y+10,DN+.5,e.id);em(x+10,y+10,DN-.5,e.id+1)}else fan(x,y+14,A,(s>5?5:3)+hard,.24,v,k%2?1:0);break;
  case'e':if(k%3===2){em(x-24,y+10,DN+.7,e.id);em(x+24,y+10,DN-.7,e.id+1)}else k%3?ring(x,y,10+s,v*.8,2,k*.2):fan(x,y+30,A,s>3?5:3,.18,v*1.1,0);break;
  case'heli':if(k%4===3){em(x-14,y+8,DN+.4,e.id);em(x+14,y+8,DN-.4,e.id+1)}else fan(x,y+20,A,1+(s>4||hard?1:0),.14,v*1.25,3);break;
  case'tank':fan(x,y,A,s>6||hard?2:1,.2,v*.95,2);break;case'ht':if(k%3===2){em(x-14,y,DN+.8,e.id);em(x+14,y,DN-.8,e.id+1)}else fan(x,y,A,3+hard,.16,v*1.05,2);break;
  case'truck':em(x+(k%3-1)*8,y,-DN,e.id+k);break;
  case'bunk':if(k%4===3)em(x,y,A,e.id);else for(let q=0;q<4;q++)eb(x,y,k*.42+q*TAU/4,v*.85,1);break;
  case'base':{const m=(k/6|0)%3;if(m===0)for(const[a,b]of[[-27,-27],[27,-27],[-27,27],[27,27]])eb(x+a,y+b,aim({x:x+a,y:y+b},e.id),v*(1+.12*(k%2)),2);else if(m===1){if(k%2===0)ring(x,y,12+s,v*.8,1,k*.17)}else if(k%3===0){em(x-24,y,DN+1,e.id);em(x+24,y,DN-1,e.id+1)}else fan(x,y,A,5,.18,v,0);break}
  case'boat':if(k%3===2)em(x,y,DN,e.id);else fan(x,y,A,s>6||hard?2:1,.2,v*.95,2);break;
  case'dst':if(k%3===0)fan(x,y+46,A,5,.2,v,0);else if(k%3===1)[-34,46].forEach(d=>fan(x,y+d,aim({x,y:y+d},e.id),2,.14,v*1.1,2));else{em(x-10,y,DN+.9,e.id);em(x+10,y,DN-.9,e.id+1)}break;
  case'bb':{const P=[-72,40,68][k%3];if(k%8<5)fan(x,y+P,aim({x,y:y+P},e.id),3+hard,.15,v*1.1,2);else if(k%8===5)for(const q of[-1,1]){em(x+q*18,y-20,DN+q*.9,e.id);em(x+q*18,y+16,DN+q*.6,e.id+1)}else for(const q of[-1,1])fan(x+q*20,y,q>0?.45:Math.PI-.45,4,.3,v*.9,1);break}
  case'orb':for(let q=0;q<(s>6?4:3);q++)eb(x,y,k*.33+q*TAU/(s>6?4:3),v*.9,1);break;
  case'f':{const m=(k/9|0)%4;if(m===0){fan(x-26,y+40,A,3,.2,v,0);fan(x+26,y+40,A,3,.2,v,0)}else if(m===1){if(k%2===0)ring(x,y,14+s,v*.85,1,k*.13)}else if(m===2){if(k%3===0){em(x-44,y+10,DN+.8,e.id);em(x+44,y+10,DN-.8,e.id+1)}}else for(let q=0;q<5;q++)eb(x,y+20,k*.27+q*TAU/5,v*.95,2)}}}
const FI={ht:2.4,base:1.05,bb:1.15,a:2.6,b:1.7,c:1.3,d:9,e:1.6,heli:.95,tank:2.8,truck:2.4,bunk:1,boat:2.5,dst:1.7,orb:.45,f:.42,g:99,mine:99};

// ---------- 피해 ----------
function hurtFoe(e,d,q){if(e.dead||e.py<-20)return;e.my+=d;e.fl=.07;S.myD.set(e.id,{d:e.my,t:S.time});if(e.my+(S.rem[e.id]||0)>=e.hp)kill(e,true)}
function kill(e,mine){if(e.dead)return;e.dead=true;const f=FOES[e.k];boom(e.px,e.py,f.ex);if(f.ex>=2.5)for(let i=0;i<5;i++)S.bm.push({t:-.12*i,k:'pop',x:e.px+(Math.random()-.5)*f.r*2,y:e.py+(Math.random()-.5)*f.r*1.6,s:1.5,ti:.12*i});
  if(mine){S.me.score+=f.sc*(1+S.stage*.1)|0;S.kills++}if(e.k==='f'){S.eb.forEach(b=>puff(b.x,b.y));S.eb=[];text(e.px,e.py,'중간 보스 격파!','#fff',1)}
  if(e.k==='mine'&&S.stage>4)ring(e.px,e.py,8,S.bs*.8,0);if(e.it)for(const c of e.it)drop(c,e.px+(e.it.length>1?(c==='M'?-20:20):0),e.py)}
const drop=(k,x,y)=>S.it.push({k,x:clamp(x,24,W-24),y,t:0,a:Math.random()*TAU});
function hurtBoss(d,x,y,strong){const b=S.boss;if(!b||b.st!=='fight'||b.tr>0)return;S.myB+=d;b.fl=.06;if(strong&&b.form){S.myB+=d*.6;text(b.x,b.y,'약점 명중!','#ff6a4a',1)}S.me.score+=d*2|0}
function blast(x,y,r,d){for(const e of S.en)if(!e.dead&&Math.hypot(e.px-x,e.py-y)<r+FOES[e.k].r)hurtFoe(e,d);const b=S.boss;if(b&&inBoss(x,y,r))hurtBoss(d*.6,x,y)}
function inBoss(x,y,r=0){const b=S.boss;if(!b||b.st==='die')return false;const q=BOSSBOX[S.stage],w=q[0]/4*(S.stage===1||S.stage===6?.62:.74)+r,h=q[1]/4*.8+r;return((x-b.x)/w)**2+((y-b.y)/h)**2<1}

// ---------- 내 비행기 ----------
const SALVO=[1,2,2,3,3,4,4,5,6,8],MDMG=[9,8,10,10,12,12,14,15,16,17];
function shootGun(p,own){const g=PLANES[p.pl].gun,pw=(.72+PLANES[p.pl].pow*.08)*(1+(p.lv-1)*.09)*(own?1:0),y=p.y-26,B=(x,a,d,v)=>S.pb.push({x:p.x+x,y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,a,d:d*pw,k:'g_'+g,own});
  const hi=p.lv>=5;if(g==='twin'){B(-7,0,1.9,640);B(7,0,1.9,640);if(hi){B(-15,-.03,.8,640);B(15,.03,.8,640)}}
  else if(g==='spread'){const n=p.lv>=7?5:3;for(let i=0;i<n;i++)B((i-(n-1)/2)*5,(i-(n-1)/2)*.14,i===(n-1)/2?1.9:1.25,580)}
  else if(g==='laser'){B(0,0,2.7,860);if(hi){B(-10,0,.9,860);B(10,0,.9,860)}}else{B(-6,0,2.35,560);B(6,0,2.35,560)}}
function shootMis(p,own){const L=p.lv-1,ty=PLANES[p.pl].mis,n=ty==='swarm'?Math.ceil(SALVO[L]*1.6)+1:ty==='cruise'?Math.max(1,Math.ceil(SALVO[L]*.5)):SALVO[L],tot=SALVO[L]*MDMG[L]*(.75+PLANES[p.pl].pow*.07),d=tot/n;
  for(let i=0;i<n;i++){const u=n===1?0:i/(n-1)*2-1;let a=0,v=230,x=u*18;if(ty==='fan')a=u*.55;if(ty==='hom')a=u*.9;if(ty==='swarm')a=u*1.25;if(ty==='rocket')a=u*.05;S.mi.push({x:p.x+x,y:p.y-4,a,v,ty,d:own?d:0,own,t:0,L,r:(ty==='cruise'?26:12)+L*2.6,tg:null})}
  if(own)Snd.play('mis',.22+L*.02,1.25-L*.05)}
function charge(p,own,lv){const L=p.lv,ty=PLANES[p.pl].chg,D=(56+L*34)*[0,.35,.65,1.15][lv]*(.75+PLANES[p.pl].pow*.07)*(own?1:0),k=[0,.6,.8,1][lv];Snd.play('fire',own?.9:.4);S.shake=Math.max(S.shake,3+lv*2);
  if(ty==='mega')S.mi.push({x:p.x,y:p.y-30,a:0,v:200,ty:'mega',d:D,own,t:0,L:9,r:70+L*7*k,k});
  else if(ty==='swarm'){const n=(8+L*1.6)*k|0;for(let i=0;i<n;i++)S.mi.push({x:p.x,y:p.y,a:(i/(n-1)*2-1)*2.2,v:150+Math.random()*140,ty:'swarm',d:D*1.25/n,own,t:0,L:Math.min(9,L+1),r:22,tg:null,strong:1})}
  else if(ty==='beam'){p.beam=.55+.35*lv;S.bm.push({k:'beam',t:0,ti:p.beam,p,w:10+L*2.2*k+lv*4,d:D*1.35/p.beam,own})}
  else S.mi.push({x:p.x,y:p.y-34,a:0,v:190,ty:'nova',d:D*.8,own,t:0,L:9,r:22+L*2.4*k,k})}
function useBomb(p,own){const ty=PLANES[p.pl].bom;S.bm.push({k:'bomb',ty,t:0,ti:3,x:p.x,y:p.y,own,L:p.lv,n:0});Snd.play('bomb',own?1:.6);Snd.play('shield',.7);S.flash=.7;S.flashC='#dff4ff';S.shake=9;S.eb.forEach(b=>puff(b.x,b.y));S.eb=[];S.hz=S.hz.filter(h=>h.k==='laser');if(own){p.sh=5;p.inv=Math.max(p.inv,5)}else{S.me.inv=Math.max(S.me.inv,2.5);S.me.sh=Math.max(S.me.sh,2.5)}text(p.x,p.y-60,BOMN[ty]+'!','#bff0ff',1)}
function hitMe(){const p=S.me;if(p.inv>0||p.dead||S.clear||S.boss&&S.boss.st==='die')return;p.hp--;Snd.play('hurt',.9);S.shake=8;S.flash=.35;S.flashC='#ff3030';
  if(p.hp>0){p.inv=2;boom(p.x,p.y,.8,false);return}
  boom(p.x,p.y,2.2);p.dead=true;p.ch=0;p.chOn=false;inp.fire=false;if(p.lv>1){p.lv=Math.max(1,p.lv-1);drop('M',p.x,p.y-140)}
  if(p.stock>0){p.stock--;p.rs=1.6}else p.rs=-1}
function pick(o){const p=S.me;if(o.k==='M'){if(p.lv<10){p.lv++;text(p.x,p.y-44,p.lv===10?'미사일 최대 단계!':'미사일 '+p.lv+'단계!','#ffb03a',1);Snd.play('up')}else{p.score+=5000;text(p.x,p.y-44,'+5000');Snd.play('item')}}
  else if(o.k==='B'){if(p.bombs<6){p.bombs++;text(p.x,p.y-44,'폭탄 +1','#7fd8ff')}else p.score+=5000;Snd.play('item')}else if(o.k==='H'){if(p.hp<mhp()){p.hp++;text(p.x,p.y-44,'수리 완료','#7af08a')}else p.score+=3000;Snd.play('item')}else{p.score+=3000;text(p.x,p.y-44,'+3000');Snd.play('item')}}
function stepMe(dt){const p=S.me,q=PLANES[p.pl];p.inv=Math.max(0,p.inv-dt);p.sh=Math.max(0,p.sh-dt);p.beam=Math.max(0,p.beam-dt);
  if(p.dead){if(p.rs>0){p.rs-=dt;if(p.rs<=0){p.dead=false;p.hp=mhp();p.bombs=Math.max(p.bombs,2);p.x=180;p.y=F+60;p.inv=3.5;p.ent=.8}}return}
  if(p.ent===undefined)p.ent=1.1;const maxV=230+q.spd*55;let dx=0,dy=0;const k=inp.keys;
  if(p.ent>0){p.ent-=dt;p.y=lerp(p.y,F-110,1-Math.exp(-dt*4.5));inp.dx=inp.dy=0}
  else{dx=clamp(inp.dx,-maxV*dt*1.6,maxV*dt*1.6);dy=clamp(inp.dy,-maxV*dt*1.6,maxV*dt*1.6);inp.dx-=dx;inp.dy-=dy;if(Math.abs(inp.dx)>60)inp.dx=0;if(Math.abs(inp.dy)>60)inp.dy=0;const kx=(k.r?1:0)-(k.l?1:0),ky=(k.d?1:0)-(k.u?1:0);dx+=kx*maxV*.8*dt;dy+=ky*maxV*.8*dt;p.x=clamp(p.x+dx,14,W-14);p.y=clamp(p.y+dy,50,Math.min(VH-30,F+70))}
  p.vx=lerp(p.vx,dx/dt,1-Math.exp(-dt*12));p.roll=lerp(p.roll,clamp(p.vx/150,-2,2),1-Math.exp(-dt*12));
  if(S.clear||p.ent>0)return;
  // 기관포는 자동, 미사일 버튼은 누르면 기 모으기
  p.gt-=dt;if(p.gt<=0&&p.beam<=0){p.gt+=q.gun==='laser'?.085:q.gun==='heavy'?.125:.1;if(p.gt<0)p.gt=0;shootGun(p,true);Snd.play('gun',.16)}
  if(inp.fire){if(!p.chOn){p.chOn=true;p.ch=0;p.snd=null}p.ch+=dt;if(p.ch>.22&&!p.snd)p.snd=Snd.play('chg',.6)||1;if(p.ch>1.55&&!p.full){p.full=true;Snd.play('full',.8)}}
  else if(p.chOn){p.chOn=false;if(p.snd&&p.snd.stop)try{p.snd.stop()}catch(e){}const c=p.ch;p.ch=0;p.full=false;const l=c>1.55?3:c>.95?2:c>.42?1:0;if(l){charge(p,true,l);p.cn++;p.cl=l}else if(p.mt<.32){shootMis(p,true);p.mt=.55}}
  p.mt-=dt;if(!p.chOn&&p.mt<=0){p.mt=.78-p.lv*.022;shootMis(p,true)}
  if(inp.bomb){inp.bomb=false;if(p.bombs>0&&!S.bm.some(b=>b.k==='bomb'&&b.own)){p.bombs--;p.bn++;useBomb(p,true)}}
}
// ---------- 짝꿍 ----------
function stepMate(dt){const d=Net.on?Net.data:null;if(!d||d.stg!==S.stage||d.run!==S.seed){if(S.mate&&!Net.peer)S.mate=null;return}
  let m=S.mate;const n=(v,a,b,z)=>Number.isFinite(+v)?clamp(+v,a,b):z;if(!m){m=S.mate={x:180,y:F,pl:n(d.pl,0,19,0)|0,lv:1,gt:0,mt:0,roll:0,vx:0,beam:0,inv:0};S.seen={c:n(d.cn,0,1e6,0),b:n(d.bn,0,1e6,0)}}
  m.pl=n(d.pl,0,19,0)|0;m.lv=n(d.lv,1,10,1)|0;m.hp=n(d.hp,0,9,0);m.stock=n(d.sk,0,9,0);m.dead=!!d.dd;m.inv=d.iv?1:0;m.sh=d.sh?1:0;m.score=n(d.sc,0,1e9,0);m.ch=n(d.ch,0,3,0);m.out=!!d.out;m.name=String(d.name||'짝꿍').slice(0,8);m.beam=Math.max(0,m.beam-dt);
  const tx=n(d.x,0,W,180),ty=n(d.y,0,900,F),ox=m.x,q=1-Math.exp(-dt*14);m.x=lerp(m.x,tx,q);m.y=lerp(m.y,Math.min(ty,VH-30),q);m.vx=lerp(m.vx,(m.x-ox)/dt,1-Math.exp(-dt*10));m.roll=clamp(m.vx/150,-2,2);
  if(!m.dead&&!S.clear&&d.fr){m.gt-=dt;if(m.gt<=0&&m.beam<=0){m.gt=.1;shootGun(m,false)}m.mt-=dt;if(m.mt<=0&&!m.ch){m.mt=.78-m.lv*.022;shootMis(m,false)}}
  const c=n(d.cn,0,1e6,0),b=n(d.bn,0,1e6,0);if(c>S.seen.c)charge(m,false,n(d.cl,1,3,1)|0);if(b>S.seen.b)useBomb(m,false);S.seen={c,b};
  if(Array.isArray(d.dg))for(const a of d.dg.slice(0,80)){const id=a[0]|0,v=n(a[1],0,1e6,0);if(v>(S.rem[id]||0))S.rem[id]=v}S.remB=Math.max(S.remB,n(d.bd,0,1e7,0));
  const t=n(d.t,0,BT+1,0);if(t>S.t+1.2&&S.t<BT){S.t=t;while(S.ei<S.ev.length&&S.ev[S.ei].t<S.t-6)S.ei++}else if(t>S.t+.12)S.slow=Math.min(.12,t-S.t);else S.slow=0}
function send(){if(!Net.on||!S)return;const p=S.me,dg=[];for(const[id,o]of S.myD){if(S.time-o.t>4)S.myD.delete(id);else if(dg.length<70)dg.push([id,Math.round(o.d)])}
  Net.set({stg:S.stage,run:S.seed,t:+S.t.toFixed(2),x:Math.round(p.x),y:Math.round(p.y),pl:p.pl,lv:p.lv,hp:p.hp,sk:p.stock,dd:p.dead?1:0,out:p.dead&&p.rs<0?1:0,iv:p.inv>0?1:0,sh:p.sh>0?1:0,sc:p.score,ch:p.chOn?+Math.min(3,p.ch).toFixed(1):0,fr:p.ent>0?0:1,cn:p.cn,cl:p.cl,bn:p.bn,dg,bd:Math.round(S.myB),cr:S.clear>0?1:0})}

// ---------- 보스 ----------
function muz(i,k){const b=S.boss,m=BOSSES[S.stage].m[i%5],q=BOSSBOX[S.stage][2]/2;return{x:b.x-m[0]*q,y:b.y+m[1]*q}}
const PAT={
 turrets(b,a,T){if(T(.62))for(let i=1;i<5;i++){const m=muz(i);fan(m.x,m.y,aim(m,i),S.stage>4?2:1,.18,S.bs*1.1,i%2)}},
 fan(b,a,T,n){if(T(1.05)){const m=muz(0);fan(m.x,m.y,aim(m),5+(n%2)*2+(S.stage>5?2:0),.2,S.bs,0)}},
 missiles(b,a,T){if(T(1.25))for(const i of[1,2,3,4].slice(0,S.stage>4?4:2)){const m=muz(i);S.hz.push({k:'em',x:m.x,y:m.y,a:Math.PI/2+(m.x<b.x?.8:-.8),v:80,t:0,id:i});Snd.play('mis',.3,1.2)}},
 ring(b,a,T,n){if(T(1.0))ring(b.x,b.y,18+S.stage,S.bs*.85,n%2?1:2,n*.11)},
 arms(b,a,T,n){if(T(.24)){for(const i of[1,2]){const m=muz(i);eb(m.x,m.y,Math.PI/2+Math.sin(a*1.7)*(i===1?.8:-.8),S.bs*1.3,3)}}if(T(1.7,.8))fan(b.x,b.y,aim(b),3,.3,S.bs*.9,4)},
 spiral(b,a,T,n){if(T(.13)){eb(b.x,b.y,n*.31,S.bs*.95,1);eb(b.x,b.y,n*.31+Math.PI,S.bs*.95,1)}},
 spiral2(b,a,T,n){if(T(.17)){for(let i=0;i<2;i++){eb(b.x,b.y,n*.27+i*Math.PI,S.bs*.9,0);eb(b.x,b.y,-n*.21+i*Math.PI+.7,S.bs*.75,1)}}},
 wall(b,a,T,n){if(T(1.35)){const g=30+((n*97+S.seed)%7)/6*300;for(let x=12;x<W;x+=23)if(Math.abs(x-g)>44)eb(x,b.y+20,Math.PI/2,S.bs*.95,2)}},
 bombs(b,a,T,n){if(T(.95)){const m=muz(1+n%4);eb(m.x,m.y,aim(m),S.bs*.95,4,{fuse:1.35})}},
 flower(b,a,T,n){if(T(.42)){const k=7+(S.stage>7?2:0);for(let i=0;i<k;i++)eb(b.x,b.y,i/k*TAU+Math.sin(n*.5)*1.1,S.bs*(.75+.25*(n%2)),n%2?0:4===1?0:2)}},
 rain(b,a,T,n){if(T(.12)){const x=((n*131+S.seed)%347)+6;eb(x,-8,Math.PI/2+Math.sin(n)*.14,S.bs*(1.05+(n%3)*.16),n%2)}if(T(1.9))fan(b.x,b.y,aim(b),3,.25,S.bs*1.1,2)},
 laser(b,a,T,n){if(T(3.2,.2)){S.hz.push({k:'laser',ox:0,oy:muz(0).y-b.y,t:0,w:34,on:1.1,off:2.3});Snd.play('chg',.5)}if(T(.9,1.6))fan(b.x,b.y,aim(b),S.stage>5?4:2,.62,S.bs,1)},
 laser2(b,a,T,n){if(T(3.4,.2)){const q=muz(1).x-b.x||60;for(const s of[-1,1])S.hz.push({k:'laser',ox:s*Math.max(46,Math.abs(q)*.6),oy:20,t:0,w:28,on:1.1,off:2.5});Snd.play('chg',.5)}if(T(.75,.4))fan(b.x,b.y,Math.PI/2,3,.16,S.bs*1.05,0)}};
function stepBoss(dt){let b=S.boss;const D=BOSSES[S.stage];
  if(!b){if(S.t>=BT-4&&!S.warn){S.warn=4;Snd.music('mb');for(let i=0;i<4;i++)setTimeout(()=>Snd.play('warn',.8),i*1000)}if(S.t<BT)return;b=S.boss={x:180,y:-190,a:0,st:'in',form:0,tr:0,fl:0,pi:0,pa:0,n:{},dt:0}}
  b.a+=dt;b.fl=Math.max(0,b.fl-dt);const hy=BOSSBOX[S.stage][1]/4,home=Math.max(hy+34,150);
  if(b.st==='in'){b.y=lerp(-190,home,1-(1-Math.min(1,b.a/2.8))**3);if(b.a>3){b.st='fight';b.a=0}return}
  if(b.st==='die'){b.dt+=dt;b.y+=dt*9;b.x+=Math.sin(b.dt*40)*.7;if(Math.random()<dt*13){const q=BOSSBOX[S.stage];boom(b.x+(Math.random()-.5)*q[0]*.42,b.y+(Math.random()-.5)*q[1]*.42,1+Math.random()*1.6)}
    if(b.dt>3.2&&!b.gone){b.gone=true;for(let i=0;i<7;i++)boom(b.x+(Math.random()-.5)*160,b.y+(Math.random()-.5)*150,3+Math.random()*2);S.flash=1;S.flashC='#fff';S.shake=16;Snd.play('big',1,.6)}
    if(b.dt>4.6&&!S.clear){S.clear=.01;S.me.score+=30000*(S.stage+1);Snd.music(S.stage===9?'me':'mt')}return}
  const fr=1-(S.myB+S.remB)/S.bossHp;b.fr=Math.max(0,fr);
  b.x=180+Math.sin(b.a*.55)*(S.stage===3||S.stage===0?26:52);b.y=home+Math.sin(b.a*.9)*12;
  if(!b.form&&fr<.55){b.form=1;b.tr=2.2;b.pi=0;b.pa=0;b.n={};S.eb.forEach(q=>puff(q.x,q.y));S.eb=[];S.hz=[];S.shake=12;S.flash=.8;S.flashC='#ffd0a0';Snd.play('big');for(let i=0;i<4;i++)boom(b.x+(Math.random()-.5)*120,b.y+(Math.random()-.5)*100,1.8);text(180,b.y+90,'변신!','#ff5a3a',1);drop(S.me.hp<2?'H':'B',b.x,b.y+60)}
  if(b.tr>0){b.tr-=dt;return}
  if(fr<=0){b.st='die';b.dt=0;S.eb.forEach(q=>puff(q.x,q.y));S.eb=[];S.hz=[];return}
  const L=b.form?D.z:D.a,p0=b.pa;b.pa+=dt;if(b.pa>7){b.pa=0;b.pi++;b.n={};return}if(b.pa>6.2)return;
  const nm=L[b.pi%L.length];let ord=0;const c={};const T=(per,off=.35)=>{const a0=Math.floor((p0-off)/per),a1=Math.floor((b.pa-off)/per);return b.pa>=off&&(a1>a0||p0<off)};
  const per={spiral:.13,spiral2:.17,ring:1,flower:.42,wall:1.35,rain:.12,bombs:.95,fan:1.05}[nm]||1;PAT[nm](b,b.pa,T,Math.floor((b.pa-.35)/per)+b.pi*3);
  // 후반에는 두 번째 공격을 겹친다
  if(b.form&&(fr<.22||S.stage>6)&&nm!=='turrets'&&nm!=='missiles'){const q0=Math.floor(p0/2.1),q1=Math.floor(b.pa/2.1);if(q1>q0){const m=muz(3),k=muz(4);fan(m.x,m.y,aim(m),2,.2,S.bs,2);fan(k.x,k.y,aim(k),2,.2,S.bs,2)}}}

// ---------- 한 프레임 ----------
function step(dt){if(!(dt>0))return; // iPhone 은 같은 시각이 두 번 올 수 있다. 0으로 나누면 비행기가 사라진다
  S.time+=dt;S.intro=Math.max(0,S.intro-dt);S.warn=S.warn>0?Math.max(.001,S.warn-dt):0;S.shake*=Math.exp(-dt*6);S.flash=Math.max(0,S.flash-dt*1.6);
  if(S.boss)S.bt+=dt;else S.t+=dt+S.slow*Math.min(1,dt*3);stepMe(dt);stepMate(dt);const p=S.me;
  while(S.ei<S.ev.length&&S.ev[S.ei].t<=S.t){const v=S.ev[S.ei++];const f=FOES[v.k];S.en.push({...v,hp:f.hp*(v.k==='g'?1+.2*S.stage:S.mult),my:0,fl:0,nf:v.f||1e9,fk:0,px:-99,py:-99,rot:0})}
  for(const e of S.en){const a=S.t+S.bt-e.t,q=pos(e,a),f=FOES[e.k];e.fl=Math.max(0,e.fl-dt);
    if(e.path==='swoop'||e.path==='dive'||e.path==='sine'||e.path==='side'){const z=pos(e,a+.06);e.rot=Math.atan2(z[1]-q[1],z[0]-q[0])-Math.PI/2}e.px=q[0];e.py=q[1];
    if((S.rem[e.id]||0)+e.my>=e.hp&&e.py>-30)kill(e,false);
    if(a>e.nf){foeFire(e,e.fk++);e.nf+=FI[e.k]*S.LV.rate}
    if(a>2&&(e.py>VH+(f.gr?130:70)||e.py<-150||e.px<-90||e.px>W+90))e.gone=true;
    if(!e.dead&&!f.gr&&!p.dead&&p.inv<=0&&Math.hypot(e.px-p.x,e.py-p.y)<f.r*.72+5){hitMe();if(f.hp<200)hurtFoe(e,60)}
    if(!e.dead&&p.sh>0&&!f.gr&&Math.hypot(e.px-p.x,e.py-p.y)<f.r+36)hurtFoe(e,400*dt)}
  S.en=S.en.filter(e=>!e.dead&&!e.gone);stepBoss(dt);
  if(S.boss&&!p.dead&&p.inv<=0&&S.boss.st==='fight'&&inBoss(p.x,p.y,-26))hitMe();
  // 기관포 탄
  for(const b of S.pb){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<-30||b.x<-20||b.x>W+20){b.x=1e4;continue}
    for(const e of S.en){const f=FOES[e.k];const hh=f.hh||f.r;if(!e.dead&&Math.abs(b.x-e.px)<f.r&&Math.abs(b.y-e.py)<hh){if(b.own)hurtFoe(e,b.d);if(Math.random()<.4)S.pt.push({x:b.x,y:b.y,vx:0,vy:0,l:.12,t:0,k:2});if(b.own)Snd.play('hit',.35);b.x=1e4;break}}
    if(b.x<9e3&&inBoss(b.x,b.y,-6)){if(b.own)hurtBoss(b.d);S.pt.push({x:b.x,y:b.y,vx:0,vy:0,l:.12,t:0,k:2});if(b.own)Snd.play('hit',.35);b.x=1e4}}
  S.pb=S.pb.filter(b=>b.x<9e3);
  for(const m of S.mi)stepMis(m,dt);S.mi=S.mi.filter(m=>!m.dead);
  // 적 탄
  for(const b of S.eb){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.fuse&&b.t>b.fuse){const bx=b.x,by=b.y;b.x=1e4;boom(bx,by,.7);ring(bx,by,10+S.stage,S.bs*.9,0,b.t);continue}
    if(b.x<-16||b.x>W+16||b.y<-24||b.y>VH+16){b.x=1e4;continue}
    if(p.dead)continue;const dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy;if(p.sh>0&&d2<46*46){puff(b.x,b.y);b.x=1e4;p.score+=10}else if(d2<(b.r*.62+3.2)**2){b.x=1e4;hitMe()}}
  S.eb=S.eb.filter(b=>b.x<9e3);
  // 적 미사일과 레이저
  for(const h of S.hz){h.t+=dt;if(h.k==='em'){if(h.t<2.6){const a=aim(h,h.id);let d=a-h.a;d=Math.atan2(Math.sin(d),Math.cos(d));h.a+=clamp(d,-1.5*dt,1.5*dt)}h.v=Math.min(h.v+110*dt,S.bs*1.7);h.x+=Math.cos(h.a)*h.v*dt;h.y+=Math.sin(h.a)*h.v*dt;if(Math.random()<dt*28)puff(h.x,h.y,.6);if(h.x<-40||h.x>W+40||h.y>VH+30||h.y<-60)h.dead=true;for(const b of S.pb)if(Math.hypot(b.x-h.x,b.y-h.y)<13){h.dead=true;boom(h.x,h.y,.7);b.x=1e4;break}if(!p.dead&&Math.hypot(h.x-p.x,h.y-p.y)<(p.sh>0?46:11)){h.dead=true;boom(h.x,h.y,.8);hitMe()}}
    else{if(!S.boss||S.boss.st!=='fight'||h.t>h.off)h.dead=true;else{h.x=S.boss.x+h.ox;h.y=S.boss.y+h.oy;if(h.t>h.on){if(!h.sn){h.sn=1;Snd.play('fire',.7,.8);S.shake=6}if(!p.dead&&Math.abs(p.x-h.x)<h.w/2+2&&p.y>h.y)hitMe()}}}}
  S.hz=S.hz.filter(h=>!h.dead);S.pb=S.pb.filter(b=>b.x<9e3);
  for(const b of S.bm){b.t+=dt;if(b.k==='pop'){if(b.t>=0&&!b.d1){b.d1=1;boom(b.x,b.y,b.s)}}else if(b.k==='beam'){const q=b.p;if(q.dead)b.t=99;else if(b.own){for(const e of S.en)if(!e.dead&&Math.abs(e.px-q.x)<b.w/2+FOES[e.k].r&&e.py<q.y)hurtFoe(e,b.d*dt);const o=S.boss;if(o&&Math.abs(o.x-q.x)<BOSSBOX[S.stage][0]/4*.7+b.w/2)hurtBoss(b.d*dt*1.25);}}else if(b.k==='bomb')stepBomb(b,dt)}
  S.bm=S.bm.filter(b=>b.t<b.ti);S.eb=S.eb.filter(b=>b.x<9e3);
  for(const o of S.it){o.t+=dt;o.a+=dt;const near=!p.dead&&Math.hypot(o.x-p.x,o.y-p.y)<72;if(near){const a=ang(o,p);o.x+=Math.cos(a)*230*dt;o.y+=Math.sin(a)*230*dt}else{o.x=clamp(o.x+Math.cos(o.a*1.3)*34*dt,20,W-20);o.y+=(o.y<150?56:30)*dt}if(!p.dead&&Math.hypot(o.x-p.x,o.y-p.y)<27){o.dead=true;pick(o)}if(o.y>VH+30||o.t>18)o.dead=true}S.it=S.it.filter(o=>!o.dead);
  for(const e of S.ex)e.t+=dt;S.ex=S.ex.filter(e=>e.t<(e.k===2?1.05:e.k===9?.45:.72));for(const q of S.pt){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt}S.pt=S.pt.filter(q=>q.t<q.l);for(const q of S.tx)q.t+=dt;S.tx=S.tx.filter(q=>q.t<(q.big?1.5:.9));
  if(S.clear)S.clear+=dt;const out=p.dead&&p.rs<0,mo=S.mate?S.mate.out||(S.mate.dead&&S.mate.out):true;if(out&&mo&&!S.clear&&!(S.boss&&S.boss.st==='die'))S.over+=dt;else S.over=0}
function near(m){let b=null,bd=1e9;for(const e of S.en){if(e.dead||e.py<0||e.py>m.y+80)continue;const d=Math.hypot(e.px-m.x,e.py-m.y)*(e.k==='g'?.6:1);if(d<bd){bd=d;b=e}}if(S.boss&&S.boss.st==='fight'){const d=dist(S.boss,m);if(d<bd)b=S.boss}return b}
function stepMis(m,dt){m.t+=dt;const T=m.ty;
  if(T==='hom'||T==='swarm'||(T==='cruise'&&m.t>.25)){if(m.t>.12){if(!m.tg||m.tg.dead||m.tg.gone||Math.random()<dt*2)m.tg=near(m);if(m.tg){const q={x:m.tg.px??m.tg.x,y:m.tg.py??m.tg.y},want=Math.atan2(q.x-m.x,-(q.y-m.y));let d=want-m.a;d=Math.atan2(Math.sin(d),Math.cos(d));const tr=(T==='cruise'?2:T==='swarm'?8:6.5)*dt;m.a+=clamp(d,-tr,tr)}else m.a*=Math.exp(-dt*3)}}
  m.v=Math.min(m.v+(T==='mega'?520:T==='nova'?60:760)*dt,T==='nova'?270:T==='cruise'?470:620);m.x+=Math.sin(m.a)*m.v*dt;m.y-=Math.cos(m.a)*m.v*dt;
  if(T!=='nova'&&Math.random()<dt*(T==='mega'?70:m.own?24:12))puff(m.x-Math.sin(m.a)*8,m.y+Math.cos(m.a)*10,T==='mega'?2.2:.5+m.L*.05);
  if(m.y<-60||m.x<-60||m.x>W+60||m.y>VH+60||m.t>4){m.dead=true;return}
  if(T==='nova'){for(const e of S.en)if(!e.dead&&Math.hypot(e.px-m.x,e.py-m.y)<m.r+FOES[e.k].r)if(m.own)hurtFoe(e,m.d*1.6*dt);if(inBoss(m.x,m.y,m.r*.4)){if(m.own)hurtBoss(m.d*1.1*dt);m.v=Math.min(m.v,110)}return}
  let h=false;for(const e of S.en){const f=FOES[e.k];if(!e.dead&&Math.abs(m.x-e.px)<f.r+3&&Math.abs(m.y-e.py)<(f.hh||f.r)+3){h=true;if(m.own&&T!=='mega')hurtFoe(e,m.d);break}}
  if(!h&&inBoss(m.x,m.y,-14)){h=true;if(m.own)hurtBoss(m.d,m.x,m.y,T==='mega'&&m.k>=1)}
  if(h){m.dead=true;if(T==='mega'){boom(m.x,m.y,3.4*m.k+.8);S.ex.push({x:m.x,y:m.y,s:4,t:0,k:9});S.flash=.35;S.flashC='#ffe0a0';if(m.own)blast(m.x,m.y,m.r,m.d)}else{boom(m.x,m.y,.42+m.L*.055,m.own&&Math.random()<.5);if(m.own&&m.L>=4)blast(m.x,m.y,m.r,m.d*.35)}}}
function stepBomb(b,dt){const D=(300+b.L*75)/2.4;S.eb.length&&(S.eb.forEach(q=>puff(q.x,q.y)),S.eb=[]);
  if(b.t>.35&&b.t<2.75&&b.own){for(const e of S.en)if(e.py>-20)hurtFoe(e,D*dt*(1+S.stage*.12));if(S.boss)hurtBoss(D*dt*1.5)}
  const every=(p)=>Math.floor(b.t/p)>Math.floor((b.t-dt)/p);
  if(b.ty==='carpet'&&every(.07)){const u=b.t/2.7;boom(30+Math.random()*300,VH*.86-u*VH*.85+(Math.random()-.5)*60,1.5+Math.random())}
  if(b.ty==='nuke'){if(every(.12)&&b.t>.4){const a=Math.random()*TAU,r=b.t*90;boom(180+Math.cos(a)*r*.8,260+Math.sin(a)*r,1.8+Math.random())}if(!b.z&&b.t>.4){b.z=1;for(let i=0;i<5;i++)boom(180+(Math.random()-.5)*90,260+(Math.random()-.5)*90,5);S.flash=1;S.flashC='#fff';S.shake=18}}
  if(b.ty==='squad'&&every(.09)){for(const s of[-1,0,1]){const y=VH+60-b.t*300-Math.abs(s)*50;if(y>40)boom(180+s*100+(Math.random()-.5)*36,y-120-Math.random()*60,1.3)}}
  if(b.ty==='sat'&&every(.08)){const x=180+Math.sin(b.t*2.6)*130;boom(x+(Math.random()-.5)*30,Math.random()*F*.8,1.2);S.shake=6}
  if(b.ty==='storm'&&every(.16)){Snd.play('zap',.6);b.n++;b.pts=[];for(let q=0;q<4;q++){let x=Math.random()*W;const L=[[x,0]];for(let y=40;y<F*.9;y+=34){x+=(Math.random()-.5)*60;L.push([x,y])}b.pts.push(L);boom(x,F*.2+Math.random()*F*.6,1.1,false)}S.flash=.25;S.flashC='#c0d8ff'}}

// ---------- 그리기 ----------
const rot=(i,sx,sy,sw,sh,x,y,w,h,a)=>{if(a){cx.save();cx.translate(x,y);cx.rotate(a);cx.drawImage(i,sx,sy,sw,sh,-w/2,-h/2,w,h);cx.restore()}else cx.drawImage(i,sx,sy,sw,sh,x-w/2,y-h/2,w,h)};
const dot=(i,x,y,w,h=w)=>cx.drawImage(i,x-w/2,y-h/2,w,h);
function plane(p,al=1){const f=clamp(Math.round(p.roll||0)+2,0,4),C=116,s=68,sy=p.pl*C;
  cx.globalAlpha=.34*al;cx.drawImage(shadow.pl,f*C/2,sy/2,C/2,C/2,p.x-s*.36+20,p.y-s*.36+34,s*.72,s*.72);cx.globalAlpha=al;
  const E=ENGINES[p.pl];if(E.length){cx.globalCompositeOperation='lighter';const c=1-Math.abs(f-2)*.13;for(const e of E){const w=Math.max(4,e[2]*s*2.3),h=(11+Math.random()*7)*(PLANES[p.pl].k==='최신'?1.25:.9);cx.drawImage(sp.flame,p.x+e[0]*s*c-w/2,p.y+e[1]*s,w,h)}cx.globalCompositeOperation='source-over'}
  cx.drawImage(img.pl,f*C,sy,C,C,p.x-s/2,p.y-s/2,s,s);cx.globalAlpha=1}
function fxShield(p){if(p.sh>0){const s=92+Math.sin(S.time*9)*4;cx.globalAlpha=p.sh<1&&p===S.me?(Math.sin(S.time*30)>0?.9:.25):.95;cx.save();cx.translate(p.x,p.y);cx.rotate(S.time*.8);cx.drawImage(sp.shield,-s/2,-s/2,s,s);cx.restore();cx.globalAlpha=1}
  const c=p.ch||0;if(c>.2){cx.globalCompositeOperation='lighter';const u=Math.min(1,c/1.55),g=u>=1?sp.gr:u>.6?sp.gl:sp.gb,r=30+u*66+Math.sin(S.time*40)*5*u;dot(g,p.x,p.y-24,r);dot(g,p.x,p.y-24,r*.5);for(let i=0;i<7;i++){const a=i*TAU/7+S.time*3,q=1-((S.time*1.8+i*.37)%1),R=q*(38+u*26);dot(sp.spark,p.x+Math.cos(a)*R,p.y-24+Math.sin(a)*R,5+u*5)}cx.globalCompositeOperation='source-over';if(u>=1){cx.strokeStyle='#ffb0a0';cx.lineWidth=2;cx.globalAlpha=.5+.5*Math.sin(S.time*24);cx.beginPath();cx.arc(p.x,p.y-4,34,0,TAU);cx.stroke();cx.globalAlpha=1}}}
function foe(e){const st=STAGES[S.stage],n=foeName(FOES[e.k].s,st.pal),q=atl(n),w=q[2]/2,h=q[3]/2,f=FOES[e.k];
  if(!f.gr){cx.globalAlpha=.3;rot(shadow.foe,q[0]/2,q[1]/2,q[2]/2,q[3]/2,e.px+22,e.py+36,w*.72,h*.72,e.rot);cx.globalAlpha=1}
  else if(e.k==='boat'||e.k==='dst'||e.k==='bb'){cx.globalAlpha=.35;cx.fillStyle='#dff4ff';cx.beginPath();cx.moveTo(e.px-w*.12,e.py-h*.4);cx.lineTo(e.px+w*.12,e.py-h*.4);cx.lineTo(e.px+w*.3,e.py-h*.75);cx.lineTo(e.px-w*.3,e.py-h*.75);cx.fill();cx.globalAlpha=1}
  if(e.k==='b'||e.k==='a'||e.k==='c'){cx.globalCompositeOperation='lighter';cx.save();cx.translate(e.px,e.py);cx.rotate(e.rot+Math.PI);cx.drawImage(sp.flameR,-4,h*.42,8,12+Math.random()*7);cx.restore();cx.globalCompositeOperation='source-over'}
  const dr=()=>rot(img.foe,q[0],q[1],q[2],q[3],e.px,e.py,w,h,e.rot);dr();
  const tur=(nm,x,y,s)=>{const t=atl(nm)||atl('tur2_ol'),a=aim({x,y},e.id)-Math.PI/2;rot(img.foe,t[0],t[1],t[2],t[3],x,y,t[2]/2*s,t[3]/2*s,a)};
  if(e.k==='tank')tur(foeName('tur',st.pal),e.px,e.py,1);if(e.k==='bunk')tur('tur2_ol',e.px,e.py,1);if(e.k==='dst'){tur('tur2_ol',e.px,e.py+46,.62);tur('tur2_ol',e.px,e.py-34,.62)}if(e.k==='bb')for(const d of[-72,40,68])tur('tur2_ol',e.px,e.py+d,.82);if(e.k==='ht')tur('tur3_ol',e.px,e.py,.62);if(e.k==='base'){for(const a of[-27,27])for(const b of[-27,27])tur('tur2_ol',e.px+a,e.py+b,.5);tur('tur3_ol',e.px,e.py,.68)}if(e.k==='boat')tur('tur2_ol',e.px,e.py+10,.42);
  if(e.k==='heli'){const t=atl('rot_ol');rot(img.foe,t[0],t[1],t[2],t[3],e.px,e.py+4,t[2]/2,t[3]/2,S.time*26)}
  if(e.k==='orb'||e.k==='mine'){cx.globalCompositeOperation='lighter';dot(sp.gr,e.px,e.py,26+Math.sin(S.time*8+e.id)*7);cx.globalCompositeOperation='source-over'}
  if(e.fl>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=.55;dr();cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  const hp=1-(e.my+(S.rem[e.id]||0))/e.hp;if(f.hp>500&&hp<1){const u=e.k==='bunk'?22:40,o=e.k==='f'?86:e.k==='bunk'?34:e.k==='base'?62:20;cx.fillStyle='#0009';cx.fillRect(e.px-u,e.py-o,u*2,5);cx.fillStyle='#ff5a3a';cx.fillRect(e.px-u+1,e.py-o+1,(u*2-2)*Math.max(0,hp),3)}if(hp<.45&&f.hp>80&&Math.random()<.3)puff(e.px+(Math.random()-.5)*f.r,e.py,1.2)}
function drawBoss(){const b=S.boss;if(!b||b.gone)return;const q=BOSSBOX[S.stage],I=img['boss'+S.stage],w=q[0]/2,h=q[1]/2,fm=b.form&&!(b.tr>1.1)?1:0,sx=fm*q[0];const jx=b.tr>0?(Math.random()-.5)*6:0,x=b.x+jx,y=b.y;const gr=[1,2,4,7,8].includes(S.stage);
  cx.globalAlpha=gr?.42:.32;const sh=shadow['boss'+S.stage];cx.drawImage(sh,sx*.4,0,q[0]*.4,q[1]*.4,x-w*(gr?.5:.4)+(gr?9:26),y-h*(gr?.5:.4)+(gr?12:46),w*(gr?1:.8),h*(gr?1:.8));cx.globalAlpha=1;
  const d=()=>cx.drawImage(I,sx,0,q[0],q[1],x-w/2,y-h/2,w,h);d();
  if(S.stage===5){const t=atl('rot_ol');for(const s of[-1,1])rot(img.foe,t[0],t[1],t[2],t[3],x+s*9.4*q[2]/2,y+4,112,112,S.time*22*s)}
  cx.globalCompositeOperation='lighter';if(fm){const r=54+Math.sin(S.time*7)*12;dot(S.stage===4?sp.gb:sp.gr,x,y,r*1.5);dot(S.stage===4?sp.gb:sp.gl,x,y,r*.7)}if(b.fl>0||b.tr>0){cx.globalAlpha=b.tr>0?.5+.5*Math.sin(S.time*50):.34;d();cx.globalAlpha=1}cx.globalCompositeOperation='source-over';
  if(b.fr<.3&&Math.random()<.35)S.ex.length<30&&S.ex.push({x:x+(Math.random()-.5)*w*.5,y:y+(Math.random()-.5)*h*.5,s:.6,t:0,k:Math.random()<.5?0:1,r:0});if(b.st==='fight'&&b.fr<.6&&Math.random()<.3)puff(x+(Math.random()-.5)*w*.5,y,2)}
function draw(){const st=STAGES[S.stage],bg=img['bg'+S.stage];cx.setTransform(K,0,0,K,0,0);cx.globalAlpha=1;const s=S.shake;if(s>.3)cx.translate((Math.random()-.5)*s,(Math.random()-.5)*s);
  const sc=(S.t+S.bt)*SCR;
  if(bg&&bg.width){let y0=((sc%TH)+TH)%TH-TH;for(;y0<VH+10;y0+=TH)if(y0+TH>-10){const a=Math.max(-10,y0),b=Math.min(VH+10,y0+TH);cx.drawImage(bg,0,(a-y0)*2,800,(b-a)*2,-20,a,400,b-a)}}
  cx.fillStyle='#0a1020';cx.globalAlpha=st.dim+.05;cx.fillRect(-20,-20,W+40,VH+40);cx.globalAlpha=1;
  for(const e of S.en)if(FOES[e.k].gr)foe(e);const grB=[1,2,4,7,8].includes(S.stage);if(grB)drawBoss();for(const e of S.en)if(!FOES[e.k].gr)foe(e);if(!grB)drawBoss();
  for(const q of S.pt)if(q.k===1){cx.globalAlpha=.8*(1-q.t/q.l);dot(sp.puff,q.x,q.y,(9+q.t*26)*q.s)}cx.globalAlpha=1;
  // 폭탄 연출(아래층)
  for(const b of S.bm)if(b.k==='bomb')drawBomb(b);
  for(const o of S.it){const z=30+Math.sin(o.t*7)*2.5;cx.globalCompositeOperation='lighter';dot(o.k==='B'?sp.gb:sp.gl,o.x,o.y,56);cx.globalCompositeOperation='source-over';if(o.t<14||Math.sin(o.t*20)>0)dot(sp['i'+o.k],o.x,o.y,z)}
  cx.globalCompositeOperation='lighter';for(const b of S.pb){const i=sp[b.k];cx.globalAlpha=b.own?1:.55;if(b.a)rot(i,0,0,i.width,i.height,b.x,b.y,i.width/2,i.height/2,b.a);else cx.drawImage(i,b.x-i.width/4,b.y-i.height/4,i.width/2,i.height/2)}cx.globalAlpha=1;
  for(const b of S.bm)if(b.k==='beam'){const u=Math.min(1,b.t*9)*Math.min(1,(b.ti-b.t)*7),x=b.p.x,y=b.p.y-26,w=b.w*u*(1+.1*Math.sin(S.time*60));for(const[k,c]of[[2.4,'#1a60ff44'],[1.5,'#3ab0ff88'],[.9,'#b0f0ffcc'],[.45,'#ffffff']]){cx.fillStyle=c;cx.fillRect(x-w*k/2,-10,w*k,y+10)}dot(sp.gb,x,y,w*4)}
  cx.globalCompositeOperation='source-over';
  for(const m of S.mi){if(m.ty==='nova'){cx.globalCompositeOperation='lighter';const r=m.r*3.2;dot(sp.gb,m.x,m.y,r+Math.sin(S.time*50)*6);dot(sp.gb,m.x,m.y,r*.6);cx.strokeStyle='#d0f4ff';cx.lineWidth=1.6;for(let i=0;i<3;i++){cx.beginPath();cx.ellipse(m.x,m.y,m.r*1.1,m.r*.4,S.time*5+i*1.05,0,TAU);cx.stroke()}cx.globalCompositeOperation='source-over';continue}
    const i=m.ty==='mega'?sp.mega:sp.m[m.L],k=m.ty==='mega'?.5*(.7+m.k*.45):.5*(m.ty==='cruise'?1.35:m.ty==='swarm'?.8:1);cx.save();cx.translate(m.x,m.y);cx.rotate(m.a);cx.globalAlpha=m.own?1:.7;cx.globalCompositeOperation='lighter';const h=i.height*k;cx.drawImage(sp.flameR,-h*.14,h*.42,h*.28,h*(.7+Math.random()*.4));cx.globalCompositeOperation='source-over';cx.drawImage(i,-i.width*k/2,-h/2,i.width*k,h);cx.restore()}cx.globalAlpha=1;
  const m=S.mate;if(m&&!m.dead){if(!(m.inv&&!m.sh&&Math.sin(S.time*40)>.2)){plane(m,.92)}fxShield(m);label(m.name,m.x,m.y+40,'#7fe08a')}
  const p=S.me;if(!p.dead){if(!(p.inv>0&&p.sh<=0&&Math.sin(S.time*44)>.25))plane(p);fxShield(p);if(m)label('나',p.x,p.y+40,'#ffd23f')}
  for(const e of S.ex){if(e.k===9){const u=e.t/.45;cx.globalCompositeOperation='lighter';cx.globalAlpha=1-u;dot(sp.ring,e.x,e.y,e.s*(30+u*110));cx.globalAlpha=1;cx.globalCompositeOperation='source-over';continue}
    if(e.k===2){const f=e.t/1.05*20|0;if(f<20)cx.drawImage(img.ex2,f%5*256,(f/5|0)*256,256,256,e.x-e.s*44,e.y-e.s*44,e.s*88,e.s*88)}else{const f=(e.t/.72*16|0);if(f<16){const g=f+e.k*16,z=e.s*88;rot(img.ex1,g%8*128,(g/8|0)*128,128,128,e.x,e.y,z,z,e.r)}}
    if(e.t<.22){cx.globalCompositeOperation='lighter';cx.globalAlpha=1-e.t/.22;dot(sp.gl,e.x,e.y,e.s*110);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}}
  cx.globalCompositeOperation='lighter';for(const q of S.pt)if(q.k!==1){cx.globalAlpha=1-q.t/q.l;dot(q.k===2?sp.gl:sp.spark,q.x,q.y,q.k===2?22:6)}cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
  for(const h of S.hz){if(h.k==='em'){rot(sp.em,0,0,sp.em.width,sp.em.height,h.x,h.y,sp.em.width*.62,sp.em.height*.62,h.a+Math.PI/2);cx.globalCompositeOperation='lighter';dot(sp.gr,h.x-Math.cos(h.a)*10,h.y-Math.sin(h.a)*10,18);cx.globalCompositeOperation='source-over'}
    else if(h.x!==undefined){if(h.t<h.on){cx.fillStyle=Math.sin(S.time*50)>0?'#ff405066':'#ff405022';cx.fillRect(h.x-h.w/2,h.y,h.w,VH);cx.fillStyle='#ff6070';cx.fillRect(h.x-1,h.y,2,VH);cx.globalCompositeOperation='lighter';dot(sp.gr,h.x,h.y,30+h.t*50);cx.globalCompositeOperation='source-over'}else{const w=h.w*Math.min(1,(h.t-h.on)*12)*(1+.08*Math.sin(S.time*70));cx.globalCompositeOperation='lighter';for(const[k,c]of[[1.7,'#ff103044'],[1.15,'#ff4060aa'],[.75,'#ffb0b0dd'],[.42,'#ffffff']]){cx.fillStyle=c;cx.fillRect(h.x-w*k/2,h.y,w*k,VH)}dot(sp.gr,h.x,h.y,w*3.4);cx.globalCompositeOperation='source-over'}}}
  for(const b of S.eb){const i=sp['e'+b.k];if(b.k===3)rot(i,0,0,i.width,i.height,b.x,b.y,i.width/2,i.height/2,Math.atan2(b.vy,b.vx)-Math.PI/2);else dot(i,b.x,b.y,b.k===4?(b.fuse?30+Math.sin(b.t*30)*4:30):17)}
  if(!p.dead&&p.sh<=0){cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,2.4,0,TAU);cx.fill();cx.strokeStyle='#ff2a4a';cx.lineWidth=1.2;cx.stroke()}
  for(const q of S.tx){const u=q.t/(q.big?1.5:.9);cx.globalAlpha=Math.min(1,(1-u)*3);txt(q.s,clamp(q.x,60,W-60),q.y-u*24,q.big?20:14,q.c,'center');cx.globalAlpha=1}
  cx.setTransform(K,0,0,K,0,0);if(S.flash>0){cx.globalAlpha=Math.min(.85,S.flash);cx.fillStyle=S.flashC;cx.fillRect(0,0,W,VH);cx.globalAlpha=1}hud()}
function drawBomb(b){const u=b.t/b.ti;cx.save();if(b.ty==='squad'){for(const s of[-1,0,1]){const y=VH+60-b.t*300-Math.abs(s)*50,q={pl:S.me.pl,x:180+s*100,y,roll:0,beam:0};plane(q)}}
  if(b.ty==='sat'){const x=180+Math.sin(b.t*2.6)*130,w=54*Math.min(1,b.t*3)*Math.min(1,(b.ti-b.t)*4);cx.globalCompositeOperation='lighter';for(const[k,c]of[[2.6,'#20a0ff33'],[1.6,'#40c0ff77'],[1,'#a0ecffcc'],[.5,'#fff']]){cx.fillStyle=c;cx.fillRect(x-w*k/2,-10,w*k,VH+20)}}
  if(b.ty==='storm'&&b.pts){cx.globalCompositeOperation='lighter';for(const L of b.pts)for(const[w,c]of[[9,'#4a70ff55'],[4,'#90c0ffaa'],[1.6,'#fff']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();L.forEach((q,i)=>i?cx.lineTo(...q):cx.moveTo(...q));cx.stroke()}}
  if(b.ty==='nuke'&&b.t>.4){cx.globalCompositeOperation='lighter';cx.globalAlpha=1-u;dot(sp.ring,180,260,(b.t-.4)*420);dot(sp.gl,180,260,420*(1-u));}
  cx.restore();cx.globalAlpha=1}
const FT='"Black Han Sans","Apple SD Gothic Neo",sans-serif';
function txt(s,x,y,z,c='#fff',al='left',o=3){cx.font=z+'px '+FT;cx.textAlign=al;cx.textBaseline='middle';cx.lineJoin='round';cx.strokeStyle='#070b14';cx.lineWidth=o;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
const label=(s,x,y,c)=>txt(s,x,y,10,c,'center',2.5);
let top=0,bottom=0;
function hud(){const p=S.me,y=top+12;txt(p.score.toLocaleString('ko'),12,y+4,20);
  for(let i=0;i<mhp();i++){cx.fillStyle='#070b14';cx.beginPath();cx.roundRect(11+i*17,y+18,15,9,2.5);cx.fill();cx.fillStyle=i<p.hp?(p.hp===1?'#ff4a3a':'#5fe07a'):'#33404f';cx.beginPath();cx.roundRect(12.5+i*17,y+19.5,12,6,1.5);cx.fill()}
  for(let i=0;i<p.stock;i++)cx.drawImage(img.pl,232,p.pl*116,116,116,10+i*18,y+29,19,19);
  // 미사일 단계
  txt('미사일 '+(p.lv===10?'최대':p.lv+'단계'),12,y+61,14,p.lv===10?'#ffd23f':'#ffb87a','left',2.5);for(let i=0;i<10;i++){cx.fillStyle='#070b14';cx.fillRect(11+i*9,y+71,8.5,9);cx.fillStyle=i<p.lv?['#ffd9a0','#ffce8a','#ffc070','#ffb050','#ffa03a','#ff8a2a','#ff7020','#ff5520','#ff3a20','#ff2030'][i]:'#33404f';cx.fillRect(12+i*9,y+72,6.5,7)}
  const b=S.boss;if(b&&b.st!=='in'){const h=b.fr??1;txt(STAGES[S.stage].b,W/2,y+92,15,'#ffd0c0','center');cx.fillStyle='#070b14';cx.beginPath();cx.roundRect(30,y+103,300,10,4);cx.fill();const g=cx.createLinearGradient(32,0,328,0);g.addColorStop(0,'#ff2a3a');g.addColorStop(1,'#ffb03a');cx.fillStyle=g;cx.fillRect(32,y+105,296*h,6);cx.fillStyle='#fff';cx.fillRect(32+296*.55,y+104,1.5,8)}
  else{const x=W-8;cx.fillStyle='#070b14aa';cx.fillRect(x-4,y+78,4,200);cx.fillStyle='#ffd23f';const u=Math.min(1,S.t/BT);cx.fillRect(x-4,y+78+200*(1-u),4,200*u);const l=Math.max(0,Math.ceil(BT-S.t));txt('보스까지 '+(l/60|0)+':'+String(l%60).padStart(2,'0'),W-12,y+68,13,'#ffe9a8','right',3)}
  const m=S.mate;if(m){txt(m.name+(m.out?' (격추)':''),W-58,y+6,13,'#8fe89a','right',3);for(let i=0;i<m.hp;i++){cx.fillStyle='#5fe07a';cx.fillRect(W-65-i*9,y+16,7,6)}}
  if(S.intro>0&&S.t<5){const u=Math.min(1,S.intro)*Math.min(1,(3.4-S.intro)*3);cx.globalAlpha=u;cx.fillStyle='#070b14a0';cx.fillRect(0,F*.36,W,104);txt((S.stage+1)+'판 · '+S.LV.n,W/2,F*.36+32,28,'#ffd23f','center',5);txt(STAGES[S.stage].n,W/2,F*.36+70,28,'#fff','center',5);cx.globalAlpha=1}
  if(S.warn>.01){const o=Math.sin(S.time*11)>0;cx.fillStyle=o?'#ff102055':'#ff102022';cx.fillRect(0,F*.38,W,92);cx.fillStyle='#ffce1a';for(let i=-1;i<20;i++)for(const q of[F*.38,F*.38+84]){const xx=i*24+(S.time*50)%24;cx.beginPath();cx.moveTo(xx,q);cx.lineTo(xx+12,q);cx.lineTo(xx+4,q+8);cx.lineTo(xx-8,q+8);cx.fill()}txt('경고',W/2,F*.38+30,34,o?'#fff':'#ffb0a0','center',6);txt(STAGES[S.stage].b+' 접근 중',W/2,F*.38+65,18,'#ffe0a0','center',4)}
  if(p.dead&&p.rs<0&&S.mate&&!S.mate.out)txt('짝꿍이 싸우는 중! 깨면 부활해요',W/2,F*.55,16,'#fff','center',4)}

function resize(el,w,h,ins){cv=el;const wide=w/h>W/F;const sc=wide?h/F:w/W;VH=wide?F:Math.min(820,h/sc);const cw=Math.round(W*sc),ch=Math.round(VH*sc);K=Math.min(2.2,Math.max(1.5,sc*Math.min(2.5,devicePixelRatio||1)));cv.width=Math.round(W*K);cv.height=Math.round(VH*K);cv.style.width=cw+'px';cv.style.height=ch+'px';cx=cv.getContext('2d',{alpha:false});cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';top=(ins||0)/sc;return{sc,cw,ch}}
return{boot,start,step,draw,resize,send,inp,load,get S(){return S},set S(v){S=v},W,F,get VH(){return VH},img,BT,pos,plan}
})();
