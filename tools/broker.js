// 시험용 중계 서버. 8192 는 일부러 꺼 둔다
const A=require('/tmp/npm/node_modules/aedes'),W=require('/tmp/npm/node_modules/ws'),http=require('http');for(const p of[8190,8191]){const a=A();const s=http.createServer().listen(p);new W.Server({server:s}).on('connection',c=>a.handle(W.createWebSocketStream(c)));let n=0;a.on('publish',(k,cl)=>{if(cl)n++});setInterval(()=>{if(n)console.log(p,'msg/s',n/5);n=0},5000)}
