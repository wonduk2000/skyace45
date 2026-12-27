import * as THREE from './node_modules/three/build/three.module.js';
import {RoomEnvironment} from './node_modules/three/examples/jsm/environments/RoomEnvironment.js';
import {mergeVertices} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE,RoomEnvironment};
const V3=THREE.Vector3;
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// planar uv
function uvs(g,S){const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)/S+.5;u[i*2+1]=p.getY(i)/S+.5}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g}
// loft along y. st:[y,hw,hh,zc=0,xc=0,n=2]
export function loft(st,seg=28,exp=2.3){
  // smooth interpolate
  const S=[];for(let i=0;i<st.length-1;i++){const a=st[Math.max(0,i-1)],b=st[i],c=st[i+1],d=st[Math.min(st.length-1,i+2)];for(let k=0;k<5;k++){const t=k/5;S.push([0,1,2,3,4,5].map(j=>{const B=b[j]||0,C=c[j]||0;if(j===0||j===5)return B+(C-B)*t;const m1=(C-(a[j]||0))*.5*.7,m2=((d[j]||0)-B)*.5*.7,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*B+(t3-2*t2+t)*m1+(-2*t3+3*t2)*C+(t3-t2)*m2}))}}
  S.push([0,1,2,3,4,5].map(j=>st[st.length-1][j]||0));
  const pos=[],idx=[];
  for(const s of S){const n=s[5]||exp;for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),q=Math.sin(a);pos.push(s[4]+Math.max(.001,s[1])*Math.sign(c)*Math.abs(c)**(2/n),s[0],s[3]+Math.max(.001,s[2])*Math.sign(q)*Math.abs(q)**(2/n))}}
  const N=S.length;for(let j=0;j<N-1;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg,c=a+seg,d=b+seg;idx.push(a,c,b,b,c,d)}
  const c0=pos.length/3;pos.push(S[0][4],S[0][0],S[0][3]);const c1=c0+1;pos.push(S[N-1][4],S[N-1][0],S[N-1][3]);
  for(let i=0;i<seg;i++){idx.push(c0,i,(i+1)%seg);idx.push(c1,(N-1)*seg+(i+1)%seg,(N-1)*seg+i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(st[0][0]>st[st.length-1][0]){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]]}g.setIndex(idx);
  // sharpen caps
  const h=g.toNonIndexed();h.computeVertexNormals();g.computeVertexNormals();return g}
// surface: st:[px,pz,yLE,yTE,th], n:[nx,nz]
export function surf(st,n=[0,1],sm=false){
  const C=12,S=[];for(let i=0;i<st.length-1;i++){for(let k=0;k<4;k++){const t=k/4;S.push(st[i].map((v,j)=>v+(st[i+1][j]-v)*t))}}S.push(st[st.length-1]);
  const pos=[],idx=[],R=C*2;const f=c=>2.6*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c**3-.1015*c**4)*2;
  for(const s of S)for(let i=0;i<R;i++){const up=i<C,c=(up?i/C:(R-i)/C);const cc=(1-Math.cos(c*Math.PI))/2;const t=f(cc)*s[4]*(up?1:-1);const y=s[2]+(s[3]-s[2])*cc;pos.push(s[0]+n[0]*t,y,s[1]+n[1]*t)}
  const N=S.length;for(let j=0;j<N-1;j++)for(let i=0;i<R;i++){const a=j*R+i,b=j*R+(i+1)%R,c=a+R,d=b+R;idx.push(a,b,c,b,d,c)}
  for(const [o,fl]of[[0,1],[(N-1)*R,0]])for(let i=1;i<C;i++){const a=o+i,b=o+i+1===o+R?o:o+i+1,c=o+(R-i)%R,d=o+(R-i-1+R)%R;fl?idx.push(a,c,b,c,d,b):idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
export const wing=(st,side=1)=>surf(st.map(s=>[s[0]*side,s[3]||0,s[1],s[2],s[4]??.18]),[0,side]);
export function vtail(x,z,cant,st,side=1){const a=cant*Math.PI/180;const g=surf(st.map(s=>[(x+s[0]*Math.sin(a))*side,z+s[0]*Math.cos(a),s[1],s[2],s[3]??.13]),[-Math.cos(a),Math.sin(a)*side]);return g}
// ---------- paint ----------
export function paint(o){
  const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),r=rng(o.seed||1),b=document.createElement('canvas');b.width=b.height=N;const y=b.getContext('2d');y.fillStyle='#808080';y.fillRect(0,0,N,N);
  x.fillStyle=o.base;x.fillRect(0,0,N,N);
  const blob=(cx,cy,s,col)=>{x.fillStyle=col;x.beginPath();const k=9,pts=[];for(let i=0;i<k;i++){const a=i/k*6.283,q=s*(.55+r()*.8);pts.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q*.8])}for(let i=0;i<k;i++){const p=pts[i],q=pts[(i+1)%k];const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;i?x.quadraticCurveTo(p[0],p[1],mx,my):x.moveTo(mx,my)}x.closePath();x.fill()};
  if(o.camo)for(const col of o.camo)for(let i=0;i<(o.nb||16);i++)blob(r()*N,r()*N,(o.bs||90)*(.6+r()),col);
  if(o.split)for(const s of o.split){x.fillStyle=s[1];for(const m of[0,1]){x.save();if(m){x.translate(N,0);x.scale(-1,1)}x.beginPath();s[0].forEach((p,i)=>{const X=(p[0]/o.S+.5)*N,Y=(.5-p[1]/o.S)*N;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.fill();x.restore()}}
  // tonal wear
  for(let i=0;i<260;i++){x.globalAlpha=.05;blob(r()*N,r()*N,20+r()*50,r()<.5?'#000':'#fff')}x.globalAlpha=1;
  // panels
  const ps=o.panel||54,D=o.dens??.5;x.lineWidth=1.5;
  const ln=(X1,Y1,X2,Y2)=>{for(const m of[0,1]){const f=v=>m?N-v:v;x.globalAlpha=.36;x.strokeStyle='#080c12';x.beginPath();x.moveTo(f(X1),Y1);x.lineTo(f(X2),Y2);x.stroke();x.globalAlpha=.13;x.strokeStyle='#fff';x.beginPath();x.moveTo(f(X1)+1.6,Y1+1.6);x.lineTo(f(X2)+1.6,Y2+1.6);x.stroke();y.strokeStyle='#454545';y.lineWidth=2.4;y.beginPath();y.moveTo(f(X1),Y1);y.lineTo(f(X2),Y2);y.stroke()}};
  for(let Y=0;Y<N;Y+=ps*(.7+r()*.9)){let X=0;const H=ps*(.6+r()*.8);while(X<N/2){const w=ps*(.8+r()*2.4);if(r()<D){const X0=N/2-X-w;if(r()<.4){x.globalAlpha=.1;x.fillStyle=r()<.55?'#000':'#fff';x.fillRect(X0,Y,w,H);x.fillRect(N-X0-w,Y,w,H)}ln(X0,Y,X0+w,Y);if(r()<.5)ln(X0,Y,X0,Y+H);if(r()<.3)ln(X0,Y+H,X0+w,Y+H)}X+=w}}
  x.globalAlpha=.3;x.fillStyle='#0b0f14';for(let i=0;i<500;i++)x.fillRect(r()*N,r()*N,2.4,2.4);
  // streaks backwards
  for(let i=0;i<90;i++){const X=r()*N,Y=r()*N,l=30+r()*90;const g=x.createLinearGradient(0,Y,0,Y+l);g.addColorStop(0,'rgba(10,8,5,.28)');g.addColorStop(1,'rgba(10,8,5,0)');x.globalAlpha=1;x.fillStyle=g;x.fillRect(X,Y,3+r()*4,l)}
  x.globalAlpha=1;
  const U=v=>v/o.S*N;
  for(const m of o.marks||[]){for(const s of(m.one?[1]:[1,-1])){x.save();x.translate((m.x*s/o.S+.5)*N,(.5-m.y/o.S)*N);const R=U(m.r||.7);
    if(m.t==='tg'){x.fillStyle='#eef2f5';x.beginPath();x.arc(0,0,R,0,7);x.fill();const r=R*.8;x.fillStyle='#c8283a';x.beginPath();x.arc(0,0,r,0,7);x.fill();x.fillStyle='#1f4fa8';x.beginPath();x.arc(0,0,r,0,Math.PI);x.arc(-r/2,0,r/2,Math.PI,0);x.arc(r/2,0,r/2,Math.PI,0,true);x.fill()}
    if(m.t==='star'){x.fillStyle=m.c||'#e8eef5';x.beginPath();x.arc(0,0,R,0,7);x.fill();x.fillStyle=m.c2||'#1c3f7a';x.beginPath();x.arc(0,0,R*.82,0,7);x.fill();x.fillStyle=m.c||'#fff';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*.33:R*.8;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill()}
    if(m.t==='wing'){x.fillStyle=m.c||'#ffd23f';x.beginPath();x.moveTo(0,-R);x.lineTo(R*.9,R*.6);x.lineTo(0,R*.15);x.lineTo(-R*.9,R*.6);x.fill()}
    if(m.t==='bar'){x.fillStyle=m.c;x.fillRect(-U(m.w)/2,-U(m.h)/2,U(m.w),U(m.h))}
    if(m.t==='ring'){x.lineWidth=R*.35;x.strokeStyle=m.c;x.beginPath();x.arc(0,0,R*.8,0,7);x.stroke();x.fillStyle=m.c2||'#fff';x.beginPath();x.arc(0,0,R*.4,0,7);x.fill()}
    x.restore()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const bt=new THREE.CanvasTexture(b);return{t,bt}}
export const M=(o)=>new THREE.MeshStandardMaterial({roughness:.5,metalness:.3,...o});
export function skin(o){const p=paint(o);return new THREE.MeshStandardMaterial({map:p.t,bumpMap:p.bt,bumpScale:o.bump??.8,roughness:o.rough??.5,metalness:o.metal??.3,side:THREE.DoubleSide})}
export const mats={dark:()=>M({color:0x15181c,roughness:.6,metalness:.5}),steel:()=>M({color:0x8b949c,roughness:.32,metalness:.9}),burn:()=>M({color:0x5a4a40,roughness:.35,metalness:.95}),glass:(c=0x1d3a55)=>new THREE.MeshPhysicalMaterial({color:c,roughness:.06,metalness:.4,clearcoat:1,envMapIntensity:2.2}),gold:()=>new THREE.MeshPhysicalMaterial({color:0x9a6a1c,roughness:.08,metalness:.75,clearcoat:1,envMapIntensity:2}),glow:(c,i=3)=>new THREE.MeshStandardMaterial({color:0x000000,emissive:c,emissiveIntensity:i})};
export function add(G,g,m,p){const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;G.add(o);return o}
export function buildPlane(d){
  const G=new THREE.Group(),S=d.S;const sk=skin({...d.paint,S}),D=mats.dark(),ST=mats.steel(),B=mats.burn();
  const A=(g,m=sk)=>add(G,uvs(g,S),m);
  for(const f of[].concat(d.fus?[d.fus]:[]))A(loft(f,32,d.fexp||2.3));
  for(const n of d.nac||[])for(const s of(n.one?[1]:[1,-1]))A(loft(n.st.map(q=>[q[0],q[1],q[2],(q[3]||0)+(n.z||0),n.x*s]),24,n.exp||2.2),n.m?mats[n.m]():sk);
  for(const w of d.wings||[])for(const s of[1,-1])A(wing(w,s));
  for(const v of d.vt||[])for(const s of(v.x?[1,-1]:[1]))A(vtail(v.x,v.z,v.c||0,v.st,s));
  if(d.cano)for(const c of[].concat(d.cano.st?[d.cano]:d.cano)){A(loft(c.st,24,2),c.gold?mats.gold():mats.glass(c.c));
    if(c.fr)for(const y of c.fr){const q=c.st.reduce((a,b)=>Math.abs(b[0]-y)<Math.abs(a[0]-y)?b:a);const t=new THREE.TorusGeometry(1,.045/Math.max(.4,q[1]),6,24,Math.PI);t.rotateX(Math.PI/2);t.scale(q[1]*1.02,1,q[2]*1.02);t.translate(0,y,q[3]||0);A(t,D)}}
  for(const n of d.noz||[])for(const s of(n.x?[1,-1]:[1])){const g=new THREE.CylinderGeometry(n.r,n.r*.82,n.l||1,20,1,true);A(g.translate(n.x*s,n.y,n.z||0),B);const e=new THREE.CylinderGeometry(n.r*.8,n.r*.8,.1,20);A(e.translate(n.x*s,n.y,n.z||0),mats.glow(0xff7a20,2.2))}
  for(const q of d.intk||[])for(const s of[1,-1]){const g=new THREE.BoxGeometry(q.w,q.l,q.h);A(g.translate(q.x*s,q.y,q.z||0),D)}
  for(const q of d.mis||[])for(const s of[1,-1]){A(loft([[q.y+q.l/2,.02,.02,q.z,q.x*s],[q.y+q.l*.4,.13,.13,q.z,q.x*s],[q.y-q.l/2,.13,.13,q.z,q.x*s]],10,2),M({color:0xdfe5e8,roughness:.4}));A(new THREE.BoxGeometry(.7,.45,.05).translate(q.x*s,q.y-q.l*.4,q.z),D)}
  for(const q of d.guns||[])for(const s of(q.x?[1,-1]:[1]))A(new THREE.CylinderGeometry(q.r||.06,q.r||.06,q.l,8).translate(q.x*s,q.y,q.z||0),D);
  G.userData.props=[];
  for(const q of d.prop||[])for(const s of(q.x?[1,-1]:[1])){const P=new THREE.Group();P.position.set(q.x*s,q.y,q.z||0);const hub=add(P,uvs(loft([[.75,.03,.03],[.35,.28,.28],[-.1,.36,.36]],20,2),3),M({color:q.c||0xb3231f,roughness:.3}));
    const disk=new THREE.Mesh(new THREE.CylinderGeometry(q.r,q.r,.05,40),new THREE.MeshBasicMaterial({color:0xd8dde2,transparent:true,opacity:.35,depthWrite:false}));P.add(disk);
    for(let i=0;i<(q.n||3);i++){const b=add(P,new THREE.BoxGeometry(.24,.1,q.r).translate(0,0,q.r/2),D);b.rotation.y=i/(q.n||3)*6.283+.4}G.add(P);G.userData.props.push(P)}
  return G}
// ================= 20 player planes =================
const mir=1;
export const PLANES={
 kf21:{S:18,paint:{base:'#8f9aa3',camo:['#7b8790'],nb:7,bs:120,seed:3,metal:.35,marks:[{t:'tg',x:3.7,y:-2.6,r:.75},{t:'bar',x:4.9,y:-1.9,w:.5,h:2.2,c:'#2f6fd0'}]},
  fus:[[8.4,.04,.04],[7.2,.4,.36],[5.4,.72,.6],[3.6,1.0,.72],[2.2,1.65,.75],[-2,1.75,.72],[-5.5,1.5,.55],[-7,1.35,.4]],cano:{st:[[5.7,.05,.05,.45],[4.6,.42,.55,.5],[3.2,.45,.6,.6],[1.4,.12,.1,.75]],gold:1},
  wings:[[[.8,4,-4,.1,.1],[1.6,2.3,-4.2,.05,.24],[5.6,-2.2,-4.4,0,.1]],[[1.3,-4.9,-7.6,0,.12],[3.6,-6.7,-8.1,0,.07]]],vt:[{x:1.35,z:.4,c:25,st:[[0,-2.8,-6.4],[2.9,-5.4,-7]]}],noz:[{x:.62,y:-7.3,r:.56,l:1}],mis:[{x:5.75,y:-3.2,z:0,l:3}],intk:[{x:1.45,y:2.5,w:.6,l:.5,h:.9}]},
 f35:{S:16.5,paint:{base:'#7d858b',camo:['#747c82'],nb:4,seed:5,metal:.4,split:[[[[0,8],[.6,6],[.4,4],[0,4]],'#5f676d'],[[[5.2,-1.4],[5.6,-1.8],[5.6,-4],[4.8,-4]],'#666e74']],marks:[{t:'star',x:3.6,y:-1.9,r:.7,c:'#aab3ba',c2:'#5d666d'}]},
  fus:[[7.8,.04,.04],[6.6,.5,.42],[4.6,.95,.75],[2.8,1.6,.95],[0,1.85,1],[-3,1.7,.9],[-6,1.1,.62],[-6.8,.85,.6]],cano:{st:[[5.4,.05,.05,.5],[4.3,.5,.6,.65],[3,.52,.62,.75],[1.6,.2,.15,1]],gold:1},
  wings:[[[.9,3.8,-3.9,.1,.1],[1.7,2.3,-4,.1,.28],[5.35,-1.9,-3.7,.05,.1]],[[1.1,-4.5,-7.4,0,.12],[3.5,-6.1,-7.7,0,.07]]],vt:[{x:1.35,z:.5,c:22,st:[[0,-2.8,-6],[2.6,-4.9,-6.6]]}],noz:[{x:0,y:-7.2,r:.72,l:1.2}],intk:[{x:1.5,y:2.7,w:.5,l:.5,h:1}]},
 f22:{S:20,paint:{base:'#7e8a96',camo:['#667380','#8e9aa5'],nb:7,bs:110,seed:8,metal:.45,marks:[{t:'star',x:4.2,y:-2.4,r:.75,c:'#b9c3cc',c2:'#4c5a68'}]},
  fus:[[9.4,.04,.04],[8,.45,.38],[6,.8,.6],[4.2,1.5,.75],[2,2.0,.8],[-3,2.0,.75],[-6.5,1.75,.5],[-7.6,1.5,.32]],cano:{st:[[6.6,.05,.05,.4],[5.4,.45,.55,.5],[4,.48,.6,.6],[2.4,.15,.1,.8]],gold:1},
  wings:[[[1,4.4,-5,.1,.1],[1.9,3.4,-5.2,.05,.25],[6.7,-2.2,-4.2,0,.1]],[[1.6,-5,-8.5,0,.13],[4.4,-7.3,-9.1,0,.07]]],vt:[{x:1.9,z:.35,c:28,st:[[0,-3.2,-7],[3.1,-5.8,-7.6]]}],noz:[{x:.75,y:-7.8,r:.6,l:1}],intk:[{x:1.8,y:3.1,w:.6,l:.6,h:.9}]},
 j20:{S:21.5,paint:{base:'#4c545b',camo:['#3c444a','#5a636a'],nb:9,bs:110,seed:12,metal:.4,marks:[{t:'star',x:4.4,y:-3.8,r:.75,c:'#d0b060',c2:'#7c2420'}]},
  fus:[[10.4,.04,.04],[9,.48,.42],[7,.85,.62],[5,1.45,.75],[2.5,1.75,.8],[-4,1.85,.75],[-7.5,1.6,.55],[-8.8,1.4,.4]],cano:{st:[[7.8,.05,.05,.45],[6.6,.45,.55,.52],[5.2,.48,.6,.62],[3.4,.15,.1,.8]],gold:1},
  wings:[[[1.2,1.6,-6,.05,.2],[2,.3,-6.2,.05,.24],[6.5,-4.3,-6.3,0,.1]],[[1.4,4.4,2.2,.3,.1],[3.6,2.4,1.5,.45,.06]]],vt:[{x:1.6,z:.4,c:24,st:[[0,-5.2,-8],[2.4,-7.2,-8.6]]},{x:1.5,z:-.4,c:150,st:[[0,-6,-8],[1.1,-7,-8]]}],noz:[{x:.7,y:-9,r:.62,l:1}],intk:[{x:1.45,y:4.5,w:.6,l:.5,h:.9}]},
 j35:{S:18.5,paint:{base:'#6b7884',camo:['#5b6873'],nb:6,bs:130,seed:15,metal:.4,split:[[[[0,8.6],[.6,7.2],[0,6.6]],'#3f4a54']],marks:[{t:'star',x:3.8,y:-2.6,r:.65,c:'#d8dde2',c2:'#8e2a28'}]},
  fus:[[8.6,.04,.04],[7.2,.46,.4],[5.2,.8,.6],[3.4,1.45,.75],[1,1.75,.8],[-3,1.7,.72],[-6,1.5,.5],[-7.2,1.3,.38]],cano:{st:[[5.9,.05,.05,.45],[4.8,.42,.52,.5],[3.5,.45,.56,.6],[1.8,.14,.1,.78]]},
  wings:[[[.9,3.8,-4.2,.1,.1],[1.7,2.5,-4.4,.05,.25],[5.7,-2.4,-4.2,0,.1]],[[1.4,-5,-7.8,0,.12],[3.7,-6.8,-8.4,0,.07]]],vt:[{x:1.5,z:.4,c:26,st:[[0,-3.2,-6.4],[2.7,-5.5,-7]]}],noz:[{x:.68,y:-7.5,r:.55,l:1}],intk:[{x:1.5,y:2.8,w:.5,l:.5,h:.85}]},
 j36:{S:22,paint:{base:'#59626a',camo:['#4b545b','#68727a'],nb:8,bs:140,seed:18,metal:.45,marks:[{t:'wing',x:5.4,y:-4.6,r:.9,c:'#d8a83c'}]},
  fus:[[10.2,.04,.04],[8.6,.7,.45],[6,1.3,.8],[2,1.9,1.05],[-3,2.1,1],[-7,1.9,.6],[-8,1.6,.3]],cano:{st:[[8,.05,.05,.4],[6.9,.62,.5,.5],[5.4,.7,.56,.7],[3.6,.2,.1,1]],gold:1},
  wings:[[[.6,9,-8,0,.3],[2,4.6,-7.6,0,.55],[4,.6,-6.8,0,.3],[9.4,-5.6,-7.2,0,.08]]],noz:[{x:1.15,y:-8.1,r:.5,l:.8,z:.2},{x:0,y:-8.2,r:.5,l:.8,z:.3}],intk:[{x:1.7,y:3.6,w:.8,l:.5,h:.5,z:.1},{x:0,y:2.6,w:.55,l:.9,h:.4,z:.95}]},
 su57:{S:21,paint:{base:'#8ea3b4',camo:['#5f7488','#a9bccb'],nb:10,bs:100,seed:21,metal:.3,marks:[{t:'star',x:4.6,y:-2.6,r:.75,c:'#f2f2f2',c2:'#c62a2a'}]},
  fus:[[10,.04,.04],[8.4,.46,.42],[6.2,.75,.65],[3.8,.95,.75],[0,1.0,.6],[-5,.7,.45],[-8.6,.35,.3],[-9.6,.1,.1]],nac:[{x:1.65,z:-.15,st:[[2.6,.75,.6],[0,.85,.7],[-5,.8,.7],[-8,.62,.6]]}],cano:{st:[[7,.05,.05,.45],[5.8,.45,.55,.55],[4.5,.48,.6,.65],[2.8,.15,.1,.78]]},
  wings:[[[.7,5.6,-6,.05,.12],[2.2,2.8,-6.2,.05,.3],[7,-3.2,-5.2,0,.1]],[[2.2,-6,-9,0,.12],[5,-8,-9.6,0,.07]]],vt:[{x:2.1,z:.4,c:26,st:[[0,-5,-8],[2.5,-7,-8.6]]}],noz:[{x:1.65,y:-8.4,r:.6,l:1.1,z:-.15}],intk:[{x:1.65,y:2.7,w:1.1,l:.3,h:.8,z:-.15}]},
 b21:{S:42,paint:{base:'#8c949b',camo:['#828a91'],nb:4,seed:25,metal:.35,panel:40,split:[[[[0,9],[21,-6],[21,-7.4],[0,6.6]],'#6d757c']],marks:[{t:'star',x:9.5,y:-1.8,r:1.2,c:'#a4adb4',c2:'#616a72'}]},
  fus:[[8.4,.05,.05],[7,1.5,.6],[4,3.2,1.5],[0,3.4,1.6],[-4,2.6,.9],[-6.6,1.2,.15]],fexp:2,cano:{st:[[6.6,.3,.1,.9],[5.6,1.5,.45,1.05],[4.8,1.6,.5,1.25],[4,1.2,.2,1.6]]},
  wings:[[[.1,8.6,-6.8,0,1.1],[4.4,5.4,-3.6,0,1.2],[9,2,-4.6,0,.7],[14,-1.6,-5,0,.4],[20.4,-6.2,-8,0,.12]]],nac:[{x:4.4,z:.3,st:[[3.4,.8,.4],[1,1.5,1],[-2.6,1.2,.6],[-3.6,.9,.15]]}],intk:[{x:4.4,y:3,w:1.6,l:.8,h:.5,z:.7}],noz:[{x:4.4,y:-3.4,r:.5,l:.6,z:.55}]},
 kaan:{S:22,paint:{base:'#6f7a82',camo:['#5a656d','#838e95'],nb:10,bs:95,seed:28,metal:.35,marks:[{t:'star',x:4.4,y:-2.7,r:.8,c:'#eef2f5',c2:'#c42a35'}]},
  fus:[[10.2,.04,.04],[8.6,.5,.44],[6.4,.9,.7],[4.4,1.6,.85],[1.5,2.05,.9],[-4,2.0,.85],[-7.5,1.8,.6],[-8.8,1.6,.42]],cano:{st:[[7.4,.05,.05,.5],[6.2,.48,.58,.58],[4.8,.5,.62,.7],[3,.15,.1,.92]],gold:1},
  wings:[[[1.1,4.6,-5,.1,.1],[2,3,-5.2,.05,.28],[6.9,-3,-4.9,0,.1]],[[1.8,-5.8,-9,0,.13],[4.6,-7.9,-9.6,0,.07]]],vt:[{x:1.9,z:.45,c:27,st:[[0,-3.8,-7.6],[3.2,-6.4,-8.3]]}],noz:[{x:.82,y:-9,r:.64,l:1.1}],intk:[{x:1.75,y:3.6,w:.65,l:.6,h:1}]},
 f15ex:{S:20.5,paint:{base:'#66717b',camo:['#57626c','#747f89'],nb:9,bs:110,seed:31,metal:.35,marks:[{t:'star',x:4.6,y:-2.4,r:.75,c:'#c4ccd3',c2:'#3e4b58'},{t:'bar',x:2.6,y:-9,w:1.6,h:.35,c:'#e0b93a'}]},
  fus:[[9.8,.04,.04],[8.2,.5,.45],[6.2,.75,.65],[4,.85,.8],[0,.95,.7],[-5,.8,.5],[-7.5,.3,.3]],fexp:2.4,nac:[{x:1.3,exp:4,st:[[4.6,.55,.75],[3,.72,.85],[-3,.85,.8],[-6.6,.75,.68],[-7.6,.66,.62]]},{x:2.1,exp:3,z:-.2,st:[[2.4,.1,.3],[1,.4,.6],[-3.6,.4,.6],[-5,.1,.3]]}],cano:{st:[[7,.05,.05,.5],[5.8,.45,.65,.6],[3.8,.5,.75,.65],[2.2,.2,.15,.9]]},
  wings:[[[1.8,2.6,-4,.35,.26],[5.2,-1.6,-4.2,.3,.16],[6.5,-3.5,-4.6,.3,.08]],[[1.9,-6,-9,0,.12],[4.2,-7.6,-9.6,0,.07]]],vt:[{x:1.9,z:.5,c:2,st:[[0,-5.2,-8.4],[3,-7.6,-9]]}],noz:[{x:1.2,y:-8.1,r:.6,l:1.1}],mis:[{x:3.4,y:-.6,z:-.6,l:3.4},{x:4.2,y:-1.2,z:-.6,l:3.4}],intk:[{x:1.3,y:4.65,w:.95,l:.2,h:1.2}]},
 // ---- classics ----
 p51:{S:11.8,paint:{base:'#b9c0c6',camo:[],seed:41,metal:.85,rough:.3,panel:40,split:[[[[0,5],[.5,5],[.42,1.6],[0,1.6]],'#39432e'],[[[0,4.7],[.7,4.7],[.7,3.9],[0,3.9]],'#d8b422'],[[[4.9,3],[6,3],[6,-3],[4.9,-3]],'#c23028']],marks:[{t:'star',x:3.7,y:.35,r:.55},{t:'bar',x:2.6,y:.4,w:.2,h:2.5,c:'#15181c'},{t:'bar',x:2.3,y:.4,w:.2,h:2.5,c:'#f0f0f0'}]},
  fus:[[4.5,.3,.32],[3.6,.42,.5],[1.5,.46,.6],[-1,.42,.55],[-3.4,.2,.32],[-5,.05,.12]],cano:{st:[[1.5,.05,.05,.5],[.8,.3,.42,.5],[-.2,.32,.45,.5],[-1.6,.08,.08,.5]],fr:[.9]},wings:[[[.3,1.9,-.9,-.2,.18],[1,1.5,-.9,-.15,.17],[5.6,.75,-.55,.25,.07]],[[.1,-3.6,-4.7,.1,.06],[1.9,-3.95,-4.65,.1,.04]]],vt:[{x:0,z:.2,st:[[0,-3,-5],[1.4,-4.2,-5.1]]}],prop:[{x:0,y:4.7,r:1.7,n:4,c:0xc23028}],guns:[{x:2,y:1.5,l:.7},{x:2.3,y:1.45,l:.7}]},
 p38:{S:16.5,paint:{base:'#59613f',camo:['#4a5234'],nb:6,seed:44,panel:44,metal:.25,marks:[{t:'star',x:5.4,y:1,r:.75}],split:[[[[7,3],[8,3],[8,-2],[7,-2]],'#d8c23a']]},
  fus:[[4.6,.05,.05],[3.8,.45,.5],[2,.62,.75],[0,.55,.7],[-1.8,.08,.1]],cano:{st:[[2.6,.05,.05,.55],[1.7,.42,.5,.55],[.6,.42,.45,.6],[-.8,.06,.05,.6]],fr:[1.7,.6]},nac:[{x:2.45,st:[[4.2,.3,.32],[3.2,.5,.55],[.5,.5,.6],[-2,.34,.4],[-6.6,.16,.2]]}],wings:[[[0,1.9,-1.4,0,.26],[2.4,1.7,-1.3,.05,.24],[7.9,.7,-.3,.4,.07]],[[0,-5.6,-6.9,.1,.07],[3,-5.6,-6.9,.1,.06]]],vt:[{x:2.45,z:-.3,st:[[0,-5.2,-7],[1.4,-5.8,-7.1]]}],prop:[{x:2.45,y:4.3,r:1.75,c:0xd8c23a}],guns:[{x:.14,y:4.6,l:1.1},{x:.32,y:4.4,l:1.1}]},
 spit:{S:11.6,paint:{base:'#5d6a45',camo:['#6e5a3c','#6e5a3c'],nb:9,bs:120,seed:47,panel:40,metal:.2,marks:[{t:'ring',x:3.9,y:.2,r:.65,c:'#23386e',c2:'#b22a2a'}],split:[[[[0,-3.1],[.5,-3.1],[.5,-3.6],[0,-3.6]],'#b9d3d8']]},
  fus:[[4.1,.3,.32],[3.2,.42,.48],[1,.44,.58],[-1.4,.36,.48],[-3.6,.16,.26],[-4.8,.04,.1]],cano:{st:[[1.1,.05,.05,.5],[.5,.28,.36,.5],[-.4,.28,.34,.5],[-1.4,.06,.06,.48]],fr:[.5,-.4]},wings:[[[.3,1.7,-1.1,-.15,.16],[1.6,1.6,-1.15,-.02,.15],[3,1.35,-1.02,.12,.12],[4.2,1.0,-.75,.24,.09],[5,.62,-.42,.32,.06],[5.5,.2,.02,.37,.03]],[[.1,-3.4,-4.5,.1,.06],[1.1,-3.5,-4.5,.1,.05],[1.7,-3.95,-4.2,.1,.02]]],vt:[{x:0,z:.2,st:[[0,-3,-4.8],[.8,-3.6,-4.9],[1.3,-4.2,-4.7]]}],prop:[{x:0,y:4.3,r:1.65,n:4,c:0x22262a}],guns:[{x:1.9,y:1.9,l:1,r:.08}]},
 bf109:{S:10.6,paint:{base:'#6d757a',camo:['#565e63','#7f878b'],nb:16,bs:55,seed:50,panel:42,metal:.25,split:[[[[0,4.4],[.5,4.4],[.5,3.4],[0,3.4]],'#e0b422'],[[[4.3,2],[5.2,2],[5.2,-2],[4.3,-2]],'#e0b422']],marks:[{t:'ring',x:3.1,y:.1,r:.5,c:'#111417',c2:'#e8eaec'}]},
  fus:[[3.9,.3,.32],[3,.42,.48],[1,.42,.52],[-1.4,.34,.42],[-3.4,.14,.22],[-4.6,.04,.1]],cano:{st:[[.9,.1,.1,.42],[.5,.28,.38,.45],[-.4,.28,.38,.45],[-1,.12,.12,.45]],fr:[.5,0,-.4]},wings:[[[.3,1.4,-.9,-.2,.16],[3.6,.9,-.6,.2,.09],[4.6,.65,-.4,.32,.05],[4.9,.3,-.1,.36,.03]],[[.1,-3.2,-4.1,.35,.06],[1.45,-3.5,-4.1,.35,.03]]],vt:[{x:0,z:.2,st:[[0,-3,-4.6],[1.2,-3.8,-4.6]]}],prop:[{x:0,y:4.05,r:1.5,c:0x1c1f22}],guns:[{x:.15,y:3.2,z:.45,l:1}]},
 zero:{S:12.2,paint:{base:'#3f5a3c',camo:['#4a6646'],nb:9,seed:53,panel:46,metal:.2,split:[[[[0,4.4],[.7,4.4],[.7,2.6],[0,2.6]],'#1d2126'],[[[1,1.6],[4.4,1.1],[4.4,.75],[1,1.2]],'#d8a52a']],marks:[{t:'wing',x:4,y:.1,r:.6,c:'#e8e4d2'}]},
  fus:[[4.1,.5,.5],[3.4,.58,.58],[2,.5,.56],[0,.42,.52],[-2.6,.2,.3],[-4.8,.03,.06]],cano:{st:[[1.7,.05,.05,.45],[1,.32,.45,.46],[-.6,.3,.42,.44],[-1.8,.05,.05,.4]],fr:[1.2,.6,0,-.6]},wings:[[[.3,1.7,-.9,-.2,.17],[4,1.1,-.5,.15,.09],[5.4,.8,-.2,.3,.05],[5.9,.45,.1,.36,.03]],[[.1,-3.5,-4.5,.15,.06],[2.1,-3.9,-4.45,.15,.03]]],vt:[{x:0,z:.2,st:[[0,-3,-4.9],[1.4,-4,-4.9]]}],prop:[{x:0,y:4.3,r:1.5,c:0x8a2a22}],guns:[{x:2.1,y:1.7,l:.6,r:.08}]},
 shinden:{S:11.8,paint:{base:'#4d5c46',camo:['#5a6a50'],nb:7,seed:56,panel:44,metal:.25,split:[[[[1,-1.4],[4.6,-3],[4.6,-3.35],[1,-1.8]],'#d8a52a']],marks:[{t:'wing',x:4,y:-2.9,r:.55,c:'#e8e4d2'}]},
  fus:[[4.9,.04,.06],[4,.3,.36],[2,.44,.55],[0,.55,.66],[-2.6,.62,.66],[-4,.42,.44]],cano:{st:[[1.6,.05,.05,.45],[.9,.3,.42,.52],[-.2,.3,.42,.58],[-1.4,.06,.05,.62]],fr:[.9,.3,-.3]},wings:[[[.4,-.2,-3.7,-.1,.2],[2.6,-1.6,-3.7,-.05,.14],[5.4,-3.1,-4.2,.05,.06]],[[.15,4,3.2,.05,.06],[1.9,3.7,3.15,.05,.04]]],vt:[{x:2.7,z:-.5,st:[[0,-2.6,-4.6,.08],[1.7,-3.6,-4.6,.05]]}],prop:[{x:0,y:-4.4,r:1.7,n:6,c:0x8a2a22}],guns:[{x:.13,y:4.9,z:.15,l:1.1},{x:.3,y:4.5,z:.1,l:1}],intk:[{x:.62,y:-.2,w:.22,l:.6,h:.6}]},
 f4u:{S:13,paint:{base:'#243a5e',camo:['#1d3152'],nb:5,seed:59,panel:46,metal:.35,rough:.35,split:[[[[0,5],[.8,5],[.8,4.1],[0,4.1]],'#e4e8ec'],[[[5,3],[6.4,3],[6.4,2.2],[5,1.6]],'#e4e8ec']],marks:[{t:'star',x:4.4,y:.3,r:.62}]},
  fus:[[4.8,.62,.62],[4,.7,.7],[2,.6,.68],[-.6,.5,.62],[-3.4,.2,.32],[-5.2,.03,.08]],cano:{st:[[.5,.05,.05,.6],[-.2,.33,.42,.58],[-1.2,.33,.4,.52],[-2.2,.05,.05,.45]],fr:[-.2,-.7,-1.2]},wings:[[[.4,1.8,-1,.05,.2],[1.7,1.7,-1.05,-.6,.2],[4.6,1.2,-.85,.1,.12],[5.7,.8,-.4,.25,.07],[6.2,.35,0,.32,.03]],[[.1,-3.6,-4.8,.25,.06],[2.4,-4,-4.7,.25,.03]]],vt:[{x:0,z:.2,st:[[0,-2.8,-4.6],[1.5,-3.8,-4.8]]}],prop:[{x:0,y:5,r:2,c:0x20262c}],guns:[{x:2.5,y:1.7,l:.6},{x:2.8,y:1.65,l:.6}]},
 mosq:{S:16.6,paint:{base:'#6d7a80',camo:['#4e5e4a','#4e5e4a'],nb:9,bs:120,seed:62,panel:50,metal:.15,marks:[{t:'ring',x:5.8,y:.4,r:.75,c:'#23386e',c2:'#b22a2a'}],split:[[[[0,6],[.8,6],[.8,5],[0,5]],'#2a2f33']]},
  fus:[[6,.1,.1],[5.2,.5,.55],[3,.68,.78],[0,.6,.7],[-3.6,.3,.4],[-6.4,.05,.1]],cano:{st:[[4.2,.08,.08,.55],[3.4,.46,.45,.6],[2.4,.46,.42,.65],[1.4,.08,.05,.65]],fr:[3.4,2.9,2.4]},nac:[{x:2.5,z:-.1,st:[[4.3,.36,.38],[3.4,.55,.6],[.5,.55,.65],[-1.6,.3,.4],[-2.6,.05,.1]]}],wings:[[[.4,2.2,-1.5,0,.28],[2.6,2,-1.4,.05,.26],[7.4,.8,-.4,.35,.08],[8.1,.4,0,.4,.03]],[[.1,-4.7,-6.2,.2,.08],[2.9,-5.2,-6,.2,.04]]],vt:[{x:0,z:.2,st:[[0,-4.4,-6.4],[1.9,-5.6,-6.7]]}],prop:[{x:2.5,y:4.5,r:1.8,c:0x20262c}],guns:[{x:.12,y:6.1,l:.9,r:.05},{x:.3,y:5.9,l:.9,r:.05}]},
 me262:{S:13.2,paint:{base:'#7c8586',camo:['#5a6a4a','#5a6a4a','#69765a'],nb:10,bs:80,seed:65,panel:46,metal:.25,marks:[{t:'ring',x:4.8,y:-.7,r:.55,c:'#111417',c2:'#e8eaec'}],split:[[[[0,-2.6],[.6,-2.6],[.6,-3.3],[0,-3.3]],'#d8a52a']]},
  fus:[[5.4,.04,.04],[4.4,.36,.42],[2.4,.6,.66],[0,.62,.68],[-2.6,.38,.46],[-5.2,.05,.1]],cano:{st:[[1.4,.05,.05,.55],[.7,.33,.42,.6],[-.4,.33,.4,.6],[-1.4,.06,.05,.55]],fr:[.7,.1,-.5]},nac:[{x:2.1,z:-.3,st:[[2.5,.32,.34],[2,.46,.48],[0,.5,.52],[-1.6,.32,.34]]}],wings:[[[.5,1.5,-1.2,-.2,.2],[2.1,1.1,-1.1,-.1,.18],[6,-.45,-1.35,.25,.06]],[[.1,-3.6,-4.8,.5,.06],[1.95,-4.4,-5,.5,.03]]],vt:[{x:0,z:.3,st:[[0,-3.4,-5.2],[1.7,-4.6,-5.4]]}],noz:[{x:2.1,y:-1.7,r:.3,l:.5,z:-.3}],intk:[{x:2.1,y:2.55,w:.4,l:.12,h:.4,z:-.3}],guns:[{x:.14,y:5,z:.2,l:.5}]},
 dr1:{S:7.8,paint:{base:'#b3201c',camo:['#a01a17'],nb:5,seed:68,panel:60,metal:.05,rough:.7,marks:[{t:'wing',x:2.5,y:.8,r:.42,c:'#f2efe6'}]},
  fus:[[2.8,.42,.42],[2.2,.46,.46],[1,.38,.42],[-1,.28,.32],[-2.9,.05,.12]],cano:{st:[[.35,.15,.1,.36],[.1,.2,.14,.36],[-.3,.05,.05,.36]],c:0x3a2a1a},wings:[[[0,1.9,.9,1.0,.08],[3.2,1.85,.95,1.0,.07],[3.6,1.6,1.15,1.0,.04]],[[.2,1.4,.45,.2,.08],[2.9,1.35,.5,.2,.07],[3.2,1.1,.7,.2,.04]],[[.2,1,.05,-.5,.08],[2.6,.95,.1,-.5,.06]],[[.05,-1.9,-2.9,.1,.04],[1.2,-2.3,-3,.1,.03]]],vt:[{x:0,z:.1,st:[[0,-2.5,-3.2,.04],[.8,-2.5,-3.3,.03]]}],prop:[{x:0,y:2.9,r:1.3,n:2,c:0xe8e2d0}],guns:[{x:.13,y:1.3,z:.5,l:.9}],nac:[{x:2.4,m:'steel',st:[[1.65,.03,.6,.25],[1.55,.03,.6,.25]]}]},
};
