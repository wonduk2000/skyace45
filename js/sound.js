// 소리: 효과음은 직접 합성, 음악은 mp3 반복 재생
const Snd=(()=>{
  let ac=null,mg,sg,cur=null,curName='',B={},buf={},on={s:true,m:true};
  const D={m0:50.5263,m1:54.8571,m2:46.8293,mb:44.6512,mt:40,me:57.931};
  function init(){if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
    try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    mg=ac.createGain();mg.gain.value=on.m?.42:0;sg=ac.createGain();sg.gain.value=on.s?.55:0;const c=ac.createDynamicsCompressor();mg.connect(c);sg.connect(c);c.connect(ac.destination);synth();if(curName){const n=curName;curName='';music(n)}ac.resume().catch(()=>{})}
  function mk(n,d,f){const sr=ac.sampleRate,b=ac.createBuffer(1,d*sr|0,sr),a=b.getChannelData(0);let s={l:0,p:0};for(let i=0;i<a.length;i++)a[i]=f(i/sr,s,sr);B[n]=b}
  function synth(){const R=()=>Math.random()*2-1,T=Math.PI*2,lp=(s,x,k)=>s.l+=(x-s.l)*k;
    mk('gun',.07,(t,s)=>lp(s,R(),.5)*Math.exp(-t*60)*.35+Math.sin(T*(900-6000*t)*t)*Math.exp(-t*55)*.18);
    mk('mis',.4,(t,s)=>lp(s,R(),.12+t*.3)*Math.exp(-t*7)*.9*Math.min(1,t*60));
    mk('boom',.7,(t,s)=>lp(s,R(),.25*Math.exp(-t*5)+.02)*Math.exp(-t*5.5)*2.2+Math.sin(T*(80*t-30*t*t))*Math.exp(-t*7)*.6);
    mk('big',2,(t,s)=>lp(s,R(),.18*Math.exp(-t*2)+.012)*Math.exp(-t*2)*3+Math.sin(T*(55*t-9*t*t))*Math.exp(-t*2.4)*.8);
    mk('hit',.05,(t,s)=>R()*Math.exp(-t*90)*.25+Math.sin(T*2400*t)*Math.exp(-t*80)*.12);
    mk('item',.4,(t)=>{const n=[660,880,1320][Math.min(2,t/.07|0)];return Math.sin(T*n*t)*Math.exp(-t*6)*.35});
    mk('up',.7,(t)=>{const n=[523,659,784,1047,1319][Math.min(4,t/.06|0)];return(Math.sin(T*n*t)+.4*Math.sign(Math.sin(T*n*t)))*Math.exp(-t*4)*.26});
    mk('chg',1.6,(t)=>Math.sin(T*(180*t+210*t*t))*.2*Math.min(1,t*4)+Math.sin(T*(362*t+420*t*t))*.08);
    mk('full',.3,(t)=>Math.sin(T*1568*t)*Math.exp(-t*12)*.4+Math.sin(T*2093*t)*Math.exp(-t*9)*.25);
    mk('fire',1.1,(t,s)=>lp(s,R(),.5*Math.exp(-t*4)+.03)*Math.exp(-t*3)*1.6+Math.sin(T*(420*t-190*t*t))*Math.exp(-t*4)*.4);
    mk('bomb',2.6,(t,s)=>lp(s,R(),.3*Math.exp(-t*1.4)+.012)*Math.exp(-t*1.5)*3*Math.min(1,t*20)+Math.sin(T*(44*t))*Math.exp(-t*1.3)*.8);
    mk('hurt',.6,(t,s)=>lp(s,R(),.3)*Math.exp(-t*6)+Math.sign(Math.sin(T*(300*t-200*t*t)))*Math.exp(-t*6)*.3);
    mk('warn',1.1,(t)=>Math.sign(Math.sin(T*(t%.55<.28?620:470)*t))*.16*Math.min(1,(1.1-t)*8));
    mk('ui',.09,(t)=>Math.sin(T*980*t)*Math.exp(-t*40)*.4);
    mk('zap',.9,(t,s)=>R()*(Math.sin(T*37*t)>.2?1:.25)*Math.exp(-t*3)*.4+Math.sign(Math.sin(T*90*t))*Math.exp(-t*4)*.2);
    mk('shield',.8,(t)=>(Math.sin(T*(500*t+260*t*t))+Math.sin(T*(752*t+390*t*t)))*Math.exp(-t*3.5)*.22)}
  const last={};
  function play(n,v=1,r=1){if(!ac||!on.s||!B[n]||ac.state!=='running')return null;const t=ac.currentTime;if(t-(last[n]||-9)<(n==='gun'?.085:n==='hit'?.05:.04))return null;last[n]=t;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=B[n];s.playbackRate.value=r*(.95+Math.random()*.1);g.gain.value=v;s.connect(g);g.connect(sg);s.start();return s}
  async function music(n){if(n===curName)return;curName=n;if(cur){const c=cur;cur=null;try{c.g.gain.linearRampToValueAtTime(0,ac.currentTime+.5);c.s.stop(ac.currentTime+.55)}catch(e){}}if(!n||!ac)return;
    try{if(!buf[n]){const r=await fetch('a/'+n+'.mp3');const ab=await r.arrayBuffer();buf[n]=await new Promise((o,x)=>ac.decodeAudioData(ab,o,x))}}catch(e){return}
    if(curName!==n||cur)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.loop=true;s.loopStart=.12;s.loopEnd=.12+D[n];g.gain.setValueAtTime(.001,ac.currentTime);g.gain.linearRampToValueAtTime(1,ac.currentTime+.4);s.connect(g);g.connect(mg);s.start(0,.12);cur={s,g}}
  return{init,play,music,set(k,v){on[k]=v;if(!ac)return;if(k==='m')mg.gain.value=v?.42:0;else sg.gain.value=v?.55:0},suspend(){if(ac)ac.suspend().catch(()=>{})},resume(){if(ac)ac.resume().catch(()=>{})}}
})();
