// node t2.js PORT stage...   각 판 후반과 보스
const {serve,launch}=require('./br');const [port,...st]=process.argv.slice(2);(async()=>{const s=await serve(__dirname+'/../out',+port);const b=await launch();const p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:1,hasTouch:true,isMobile:true});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));p.on('requestfailed',r=>{if(!/fonts/.test(r.url()))console.log('fail',r.url())});
await p.goto(`http://localhost:${port}/index.html`);await p.waitForFunction('window.__ui&&__ui.state==="title"&&document.getElementById("load").hidden');
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.run=(sec,god=1,stop)=>{let mx=0;for(let i=0;i<sec*30;i++){const S=G.S,m=S.me;if(god)m.inv=Math.max(m.inv,.5);const tg=S.en.filter(e=>e.py>0&&e.py<m.y-60).sort((a,b)=>b.py-a.py)[0];const x=S.boss?S.boss.x:tg?tg.px:180;if(!m.dead)G.inp.dx=Math.max(-6,Math.min(6,x-m.x));G.inp.fire=(S.time%2.4)<1.8;G.step(1/30);mx=Math.max(mx,S.eb.length);if(stop&&stop(S))return{sec:+(i/30).toFixed(1),mx}}return{sec,mx}}});
for(const i of st){await p.evaluate(i=>__ui.launch({stage:+i,seed:77+ +i,lv:Math.min(10,3+ +i),plane:(+i*2+1)%20}),i);await p.waitForFunction(i=>G.S&&G.S.stage==i&&__ui.state==='play'&&document.getElementById('load').hidden,i);
const o={i};
o.mid=await p.evaluate(()=>{const S=G.S;S.t=120;while(S.ev[S.ei].t<119)S.ei++;const r=run(9);G.draw();return r});await p.screenshot({path:`/tmp/b${i}_a.jpg`,type:'jpeg'});
o.f1=await p.evaluate(()=>{const S=G.S;S.t=295;while(S.ei<S.ev.length&&S.ev[S.ei].t<294)S.ei++;const r=run(14);G.draw();return r});await p.screenshot({path:`/tmp/b${i}_b.jpg`,type:'jpeg'});
o.toForm=await p.evaluate(()=>run(200,1,S=>S.boss&&S.boss.form));o.f2=await p.evaluate(()=>{const r=run(9);G.draw();return r});await p.screenshot({path:`/tmp/b${i}_c.jpg`,type:'jpeg'});
o.die=await p.evaluate(()=>run(300,1,S=>S.boss&&S.boss.st==='die'));o.k=await p.evaluate(()=>{const r=run(3.4);G.draw();return r});await p.screenshot({path:`/tmp/b${i}_d.jpg`,type:'jpeg'});
o.clear=await p.evaluate(()=>{run(5);return +G.S.clear.toFixed(1)});
// 실제로 맞을 때 얼마나 버티나
console.log(JSON.stringify(o))}
await b.close();s.close()})().catch(e=>{console.log(e.message);process.exit(1)})
