const {serve,launch}=require('./br');const fs=require('fs');(async()=>{const s=await serve(__dirname,8130);const b=await launch();const p=await b.newPage();await p.goto('http://localhost:8130/r1.html');await p.waitForFunction('window.ready');
const e=await p.evaluate(()=>Object.fromEntries(Object.entries(P).map(([k,d])=>[k,(d.noz||[]).flatMap(n=>(n.x?[1,-1]:[1]).map(s=>[+(n.x*s/d.S/1.04).toFixed(3),+(-(n.y-.5)/d.S/1.04).toFixed(3),+(n.r/d.S/1.04).toFixed(3)]))])));
fs.writeFileSync('eng.json',JSON.stringify(e));await b.close();s.close()})()
