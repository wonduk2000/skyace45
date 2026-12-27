// 2인 플레이: 방 번호로 만나 서로의 상태를 presence 로 주고받는다. 두 기기가 같은 판을 각자 돌리고,
// 각자 준 피해량(누적값)을 합쳐서 적의 체력을 맞춘다.
const BROKERS=window.__mqttUrls||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081'];
async function Relay(){
  if(!window.mqtt)await new Promise((ok,no)=>{const e=document.createElement('script');e.src='js/mqtt.min.js';e.onload=ok;e.onerror=()=>{e.remove();no(new Error('load'))};document.head.appendChild(e)});
  return{async join(name){
    const id=Math.random().toString(36).slice(2,12),topic='skyace45-wd2026/v2/'+name,P=new Map(),heard=new Map(),t0=()=>performance.now();
    let mine={},seq=0,allAt=0,closed=false,ready;const first=new Promise(r=>ready=r);
    const cl=BROKERS.map((u,i)=>{const c=mqtt.connect(u,{clientId:'sa'+Math.random().toString(36).slice(2,12),clean:true,reconnectPeriod:2000,connectTimeout:7000});
      c.on('connect',()=>c.subscribe(topic,{qos:0},e=>{if(!e){c.ok=true;ready(true)}}));c.on('close',()=>{c.ok=false});c.on('error',()=>{});
      c.on('message',(t,b)=>{if(b.length>6000)return;let m;try{m=JSON.parse(b.toString())}catch(e){return}if(!m||typeof m.i!=='string'||m.i===id||m.i.length>16)return;
        if(m.bye){P.delete(m.i);return}if(!m.p||typeof m.p!=='object'||!Number.isFinite(m.s))return;heard.set(i,t0());const o=P.get(m.i);if(o&&m.s<=o.s)return;
        if(!o&&P.size>7)return;P.set(m.i,{s:m.s,at:t0(),peer:m.i,sameTab:false,presence:m.p})});return c});
    const end=()=>{closed=true;cl.forEach(c=>{try{c.end(true)}catch(e){}})};
    const ok=await Promise.race([first,new Promise(r=>setTimeout(()=>r(false),9000))]);if(!ok){end();throw{code:'net'}}
    // 상대 소식이 들리는 서버 하나로만 보내고, 1초마다 한 번은 모든 서버로 보낸다
    const send=(o,all)=>{const s=JSON.stringify(o),now=t0();let L=cl.filter(c=>c.ok);if(!all&&now-allAt<1000){const k=cl.findIndex((c,i)=>c.ok&&now-(heard.get(i)??-1e9)<2500);if(k>=0)L=[cl[k]]}else allAt=now;for(const c of L)try{c.publish(topic,s,{qos:0})}catch(e){}};
    return{gap:75,peers(){const now=t0();for(const[k,v]of P)if(now-v.at>6000)P.delete(k);return[...P.values()]},async presence(q){if(closed)return;mine={...mine,...q};for(const k in q)if(q[k]===null)delete mine[k];send({i:id,s:++seq,p:mine})},
      async leave(){if(closed)return;send({i:id,bye:1},true);await new Promise(r=>setTimeout(r,250));end()}}}}}
const Net=(()=>{
  let api=null,room=null,me={},on=false,host=false,code='',peer=null,peerId='',lastSeen=0,sent=0,myTok='';
  // claude.ai 안에서는 room 기능, 깃허브 주소에서는 철골렘 게임처럼 공개 중계 서버(MQTT)를 쓴다
  const cap=async()=>{if(api)return api;if(!window.claude||!window.claude.use){try{api=await Relay()}catch(e){api=null}return api}
    try{api=await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),12000))])}catch(e){api=null}return api};
  const offErr=()=>window.claude&&window.claude.use?'off':'net';
  const others=()=>room?room.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.v===1):[];
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function until(f,ms){const e=Date.now()+ms;while(Date.now()<e){const v=f();if(v)return v;await wait(120)}return null}
  async function enter(c){room=await api.join('w45b-'+c)}
  function reset(){on=false;host=false;peer=null;peerId='';code='';if(room){room.leave().catch(()=>{});room=null}me={}}
  async function create(info){if(!await cap())return{err:offErr()};
    for(let k=0;k<6;k++){const c=String(1000+Math.floor(Math.random()*9000));try{await enter(c)}catch(e){room=null;return{err:e&&e.code||'net'}}
      if(await until(()=>others().find(p=>p.presence.host),1600)){await room.leave().catch(()=>{});room=null;continue}
      on=true;host=true;code=c;me={v:1,host:true,...info};push(true);return{code:c}}return{err:'net'}}
  async function join(c,info){if(!await cap())return{err:offErr()};try{await enter(c)}catch(e){room=null;return{err:e&&e.code||'net'}}
    const h=await until(()=>others().find(p=>p.presence.host),7000);if(!h){reset();return{err:'none'}}
    if(h.presence.mate){reset();return{err:'full'}}
    on=true;host=false;code=c;peerId=h.peer;myTok=Math.random().toString(36).slice(2,8);me={v:1,host:false,tok:myTok,...info};push(true);
    const ok=await until(()=>{const q=others().find(p=>p.peer===peerId);return q&&q.presence.mate&&(q.presence.mate===myTok?'me':'no')},7000);
    if(ok!=='me'){reset();return{err:ok==='no'?'full':'none'}}return{code:c}}
  function push(now){if(!room)return;const t=performance.now();if(!now&&t-sent<(room.gap||55))return;sent=t;room.presence(me).catch(()=>{})}
  // 매 프레임: 상대 상태 읽기
  function poll(){if(!on||!room)return null;const o=others();let p=peerId?o.find(q=>q.peer===peerId):null;
    if(host&&!p){const g=o.find(q=>!q.presence.host&&q.presence.tok);if(g){peerId=g.peer;me.mate=String(g.presence.tok).slice(0,12);push(true);p=g}else if(me.mate&&performance.now()-lastSeen>4000){me.mate=null;peerId='';push(true)}}
    if(p){peer=p;lastSeen=performance.now()}else if(peer&&performance.now()-lastSeen>5000){peer=null;if(host)peerId=''}
    return peer}
  return{create,join,poll,push,leave(){if(room)room.presence({bye:1}).catch(()=>{});reset()},set(o,now){Object.assign(me,o);push(now)},get on(){return on},get host(){return host},get code(){return code},get peer(){return peer},get data(){return peer&&peer.presence||null}}
})();
