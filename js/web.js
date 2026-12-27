// 깃허브 주소 전용: 홈 화면 앱(서비스 워커)과 자동 업데이트
(()=>{
  const V=document.documentElement.dataset.v;let next='',told=false;
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
  // 게임 중이거나 방에 있을 때는 끊지 않고, 첫 화면으로 돌아왔을 때 새 버전으로 바꾼다
  const idle=()=>window.__ui&&__ui.state==='title'&&!Net.on&&document.getElementById('load').hidden;
  const tell=()=>{const e=document.getElementById('toast');e.textContent='새 버전이 나왔어요. 첫 화면으로 가면 바로 바뀌어요.';e.hidden=false;setTimeout(()=>e.hidden=true,3500)};
  function apply(){if(!next)return;if(!idle()){if(!told){told=true;tell()}return}
    let tried='';try{tried=sessionStorage.getItem('sky-up')||'';sessionStorage.setItem('sky-up',next)}catch(e){return}
    if(tried===next){next='';return}location.reload()}
  async function check(){if(document.hidden)return;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;if(v&&v!==V){next=String(v);apply()}}catch(e){}}
  check();setInterval(check,60000);setInterval(apply,1500);document.addEventListener('visibilitychange',check);
})();
