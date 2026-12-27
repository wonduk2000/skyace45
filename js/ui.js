// 화면 흐름: 제목 → 비행기 고르기 / 방 → 판 → 결과 → 엔딩
{
const $=i=>document.getElementById(i),SAVE='skyace45';
let sv={un:0,pl:0,snd:1,mus:1,lvl:2,left:0,best:0,name:'',cont:null};try{Object.assign(sv,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem(SAVE,JSON.stringify(sv))}catch(e){}};
sv.lvl=Number.isFinite(sv.lvl)?Math.min(4,Math.max(0,sv.lvl|0)):2;sv.pl=Math.min(19,Math.max(0,sv.pl|0));sv.un=Math.min(9,Math.max(0,sv.un|0));
let state='title',mode='solo',tab=sv.pl<10?0:1,stg=0,raf=0,last=0,goK=0,seenGo=0,busy=false,lost=0,shownEnd=false,autoN=0;
const SC=['title','hangar','duo','play'];
const show=n=>{SC.forEach(s=>$(s).hidden=s!==n);state=n};
const toast=(t,ms=2600)=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,ms)};
const por=(el,i)=>{el.style.backgroundPosition=(i%5*25)+'% '+((i/5|0)*100/3)+'%'};
const click=(id,f)=>$(id).addEventListener('click',e=>{Snd.init();Snd.play('ui',.7);f(e)});
addEventListener('pointerdown',()=>Snd.init(),{capture:true});
document.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>{b.closest('.ov').hidden=true}));

// ---- 제목 ----
function title(){cancelAnimationFrame(raf);raf=0;G.S=null;['pause','clear','over'].forEach(i=>$(i).hidden=true);const c=sv.cont;$('tCont').hidden=!c;if(c)$('tCont').textContent=`이어하기 (${c.stage+1}판)`;show('title');Snd.music('mt')}
click('tSolo',()=>{mode='solo';stg=0;hangar()});click('tDuo',()=>{mode='duo';duo()});click('tHow',()=>$('how').hidden=false);click('tSet',()=>settings());
click('tCont',()=>{mode='solo';const c=sv.cont;sv.pl=c.pl;launch({stage:c.stage,seed:Math.random()*1e9|0,lv:c.lv,score:c.score,bombs:Math.max(3,c.bombs|0),stock:Math.max(1,c.stock|0)})});
function settings(){const r=()=>{const t=(i,on,a,b)=>{$(i).textContent=on?a:b;$(i).setAttribute('aria-pressed',!!on)};t('sS',sv.snd,'켜짐','꺼짐');t('sM',sv.mus,'켜짐','꺼짐');levels($('sD'));t('sH',sv.left,'왼쪽','오른쪽');$('wrap').classList.toggle('left',!!sv.left);Snd.set('s',!!sv.snd);Snd.set('m',!!sv.mus);keep()};settings.r=r;r();$('setp').hidden=false}
for(const[i,k]of[['sS','snd'],['sM','mus'],['sH','left']])$(i).addEventListener('click',()=>{sv[k]=sv[k]?0:1;settings.r();Snd.play('ui')});

// 난이도 5단계 고르기 (설정, 비행기 고르기, 방)
function levels(el){el.innerHTML=LEVELS.map((l,i)=>`<button data-l="${i}" aria-pressed="${i===sv.lvl}">${l.n}</button>`).join('')}
document.querySelectorAll('.lvl').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;sv.lvl=+b.dataset.l;keep();Snd.play('ui');document.querySelectorAll('.lvl').forEach(levels)}));
// ---- 비행기 고르기 ----
function hangar(){show('hangar');tab=sv.pl<10?0:1;draw()}
function draw(){document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',+b.dataset.t===tab));
  $('grid').innerHTML=Array.from({length:10},(_,i)=>i+tab*10).map(i=>`<button data-i="${i}" aria-pressed="${i===sv.pl}" aria-label="${PLANES[i].n}"><span class="por"></span></button>`).join('');$('grid').querySelectorAll('button').forEach(b=>por(b.firstChild,+b.dataset.i));
  const p=PLANES[sv.pl];por($('show').querySelector('.por'),sv.pl);$('show').querySelector('.nm').textContent=p.n;$('show').querySelector('.ct').textContent=p.k+' · '+p.c;
  $('spec').innerHTML=[['속도',p.spd],['화력',p.pow],['내구도',p.hp]].map((s,i)=>`<div class="bar"><b>${s[0]}</b><i style="--v:${s[1]*20}%"></i></div><div class="w"><span>${['미사일','기 모으기','폭탄'][i]}</span><b>${[MISN[p.mis],CHGN[p.chg],BOMN[p.bom]][i]}</b></div>`).join('');
  $('hGo').textContent=mode==='duo'?'이 비행기로 할래요':'출격!';stages($('stg'),mode==='solo');$('hLv').hidden=mode!=='solo';levels($('hLv'))}
function stages(el,on){el.hidden=!on||!sv.un;if(!el.hidden)el.innerHTML=STAGES.slice(0,sv.un+1).map((s,i)=>`<button data-s="${i}" aria-pressed="${i===stg}">${i+1}판</button>`).join('')}
$('stg').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){stg=+b.dataset.s;Snd.play('ui');draw()}});
document.querySelectorAll('.tabs button').forEach(b=>b.addEventListener('click',()=>{tab=+b.dataset.t;Snd.play('ui');draw()}));
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){sv.pl=+b.dataset.i;keep();Snd.play('ui');draw()}});
click('hBack',()=>mode==='duo'?duo():title());
click('hGo',()=>{if(mode==='duo')duo();else launch({stage:stg,seed:Math.random()*1e9|0,lv:1+Math.min(6,stg)})});

// ---- 방 ----
let typed='';$('name').value=sv.name;$('name').addEventListener('input',e=>{sv.name=e.target.value.trim().slice(0,8);keep()});
$('pad').innerHTML=[1,2,3,4,5,6,7,8,9,'지움',0,'모두'].map(k=>`<button data-k="${k}">${k==='모두'?'다시':k}</button>`).join('');
const ty=()=>{$('typed').textContent=typed||'\u00a0';$('dJoin').disabled=typed.length!==4||busy};
$('pad').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;Snd.play('ui');const k=b.dataset.k;if(k==='지움')typed=typed.slice(0,-1);else if(k==='모두')typed='';else if(typed.length<4)typed+=k;ty()});
const info=()=>({name:sv.name||(Net.host?'방장':'짝꿍'),pl:sv.pl,lvl:sv.lvl});
const ERR={off:'여기서는 둘이 하기를 쓸 수 없어요. 두 사람 모두 Claude에 로그인한 뒤 이 게임 링크로 들어와야 해요.',none:'그 번호의 방이 없어요. 방장이 방을 켜 둔 채로 번호를 다시 확인해 주세요.',full:'이미 두 명이 들어간 방이에요.'};
const err=e=>ERR[e]||(e==='not_granted'||e==='not_permitted'?ERR.off:'연결하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
function duo(){show('duo');const r=Net.on;$('dPick').hidden=r;$('dRoom').hidden=!r;if(r){Net.set(info(),true);seenGo=Net.data&&Net.data.go?Net.data.go.k:0;Net.set({stg:-1},true);lobby()}else ty()}
async function conn(f,m){if(busy)return;busy=true;ty();$('dMake').disabled=true;$('dMsg').textContent=m;let r;try{r=await f()}catch(e){r={err:'net'}}busy=false;$('dMake').disabled=false;ty();if(r.err){$('dMsg').textContent=err(r.err);return}
  $('dMsg').textContent='방 번호를 받았다면 아래에 눌러 주세요';goK=0;seenGo=0;stg=0;if(state==='duo')duo();else Net.leave()}
click('dMake',()=>conn(()=>Net.create({name:sv.name||'방장',pl:sv.pl,stg:-1}),'방을 만드는 중...'));
click('dJoin',()=>conn(()=>Net.join(typed,{name:sv.name||'짝꿍',pl:sv.pl,stg:-1}),typed+'번 방에 들어가는 중...'));
click('dBack',()=>{if(Net.on)Net.leave();title()});click('rPlane',()=>hangar());
let lobKey='';
function lobby(){const d=Net.data,k=JSON.stringify([Net.code,Net.host,sv.pl,sv.name,d&&[d.name,d.pl,d.lvl],stg,sv.lvl]);if(k===lobKey&&!$('dRoom').hidden&&$('s1').firstChild)return;lobKey=k;$('rcode').textContent=Net.code;
  const S=(el,p,nm,me)=>{el.className='slot'+(p==null?' e':'');el.textContent='';const s=document.createElement('span');s.className='por';if(p==null)s.textContent='기다리는 중';else por(s,p);const a=document.createElement('div');a.textContent=p==null?'빈자리':nm+(me?' (나)':'');const b=document.createElement('div');b.style.fontSize='14px';b.textContent=p==null?'':PLANES[p].n;el.append(s,a,b)};
  const mp=d?Math.min(19,Math.max(0,d.pl|0)):null,mn=d?String(d.name||'짝꿍').slice(0,8):'';S($('s1'),sv.pl,sv.name||(Net.host?'방장':'짝꿍'),1);S($('s2'),mp,mn);
  $('rMsg').textContent=!d?(Net.host?'짝꿍에게 이 번호를 알려 주세요':'방장을 기다리는 중'):Net.host?'둘 다 모였어요. 출격할 수 있어요!':'방장이 출격을 누르면 시작해요';$('rLv').hidden=!Net.host;levels($('rLv'));if(Net.host)Net.set({lvl:sv.lvl},true);if(d&&!Net.host&&LEVELS[d.lvl])$('rMsg').textContent+=` (난이도: ${LEVELS[d.lvl].n})`;$('rGo').hidden=!Net.host;$('rGo').disabled=!d;
  $('rStg').id='rStg';const e=$('rStg');e.hidden=!Net.host||!sv.un;if(!e.hidden){e.style.cssText='display:flex;gap:6px;overflow-x:auto;touch-action:pan-x;margin-bottom:10px';e.innerHTML=STAGES.slice(0,sv.un+1).map((s,i)=>`<button class="back" style="flex:none;${i===stg?'background:var(--or)':''}" data-s="${i}">${i+1}판</button>`).join('')}}
$('rStg').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){stg=+b.dataset.s;Snd.play('ui');lobby()}});
click('rGo',()=>hostGo(stg,{lv:1+Math.min(6,stg)}));
function hostGo(stage,carry){const go={k:++goK,stage,seed:1+(Math.random()*1e9|0),diff:sv.lvl,lv:carry.lv||1};Net.set({go},true);launch({...carry,...go,lv:carry.lv,coop:true,host:true})}
// 방에 있는 동안 계속: 상대 확인, 방장의 출격 신호 받기
setInterval(()=>{if(!Net.on)return;Net.poll();const d=Net.data;if(state==='duo'&&!$('dRoom').hidden)lobby();
  if(!Net.host&&d&&d.go&&Number.isFinite(+d.go.k)&&d.go.k>seenGo){seenGo=+d.go.k;const g=d.go,s=G.S,c=s&&state==='play'?carry(s.over>0):{};if(state==='hangar'||state==='duo'||state==='play')launch({lv:Math.min(10,Math.max(1,g.lv|0)),...c,stage:Math.min(9,Math.max(0,g.stage|0)),seed:g.seed|0,diff:Math.min(4,Math.max(0,g.diff|0)),coop:true,host:false})}
  if(state!=='play')Net.push()},100);

// ---- 판 ----
function carry(over){const m=G.S.me;return over?{lv:Math.max(m.lv,3),score:m.score,bombs:3,stock:2}:{lv:m.lv,score:m.score,bombs:Math.max(m.bombs,2),stock:Math.max(m.stock,1)}}
let token=0;
async function launch(o){const my=++token;['pause','clear','over','how','setp'].forEach(i=>$(i).hidden=true);$('load').hidden=false;$('load').querySelector('h2').textContent=(o.stage+1)+'판 불러오는 중';$('load').querySelector('i').style.setProperty('--p','60%');shownEnd=false;lost=0;autoN=0;
  for(let k=0;;k++){try{await G.start({plane:sv.pl,diff:sv.lvl,...o});break}catch(e){if(k>3){toast('그림을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.');$('load').hidden=true;return title()}await new Promise(r=>setTimeout(r,800))}}
  if(my!==token)return;if(!o.coop&&o.stage>0){sv.cont={stage:o.stage,pl:sv.pl,lv:o.lv||1,score:o.score||0,bombs:o.bombs,stock:o.stock};keep()}
  $('wrap').classList.toggle('left',!!sv.left);show('play');fit();$('load').hidden=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function fit(){const st=parseFloat(getComputedStyle(document.body).getPropertyValue('--pt'))||0;const p=document.createElement('div');p.style.cssText='position:fixed;height:var(--st)';document.body.append(p);const ins=p.offsetHeight;p.remove();const r=G.resize($('cv'),innerWidth,innerHeight,ins);$('wrap').style.width=r.cw+'px';$('wrap').style.height=Math.min(r.ch,innerHeight)+'px'}
addEventListener('resize',()=>{if(state==='play')fit()});
function loop(t){raf=requestAnimationFrame(loop);const S=G.S;if(!S||state!=='play')return;let dt=Math.max(0,Math.min(.25,(t-last)/1000));last=t;if(S.pause)return;
  let n=Math.max(1,Math.ceil(dt/.0334));if(n>4){n=4;dt=.1336}for(let i=0;i<n;i++)G.step(dt/n);G.draw();btns();if(Net.on){G.send();if(S.coop&&!Net.peer&&!lost){lost=1;S.mate=null;toast('짝꿍과 연결이 끊겼어요. 혼자 계속할 수 있어요.',3500)}else if(Net.peer)lost=0}
  if(S.clear>2.6&&$('clear').hidden&&!shownEnd){if(S.stage===9)ending();else cleared()}
  if(S.over>1.3&&$('over').hidden&&!S.clear)over();
  if(S.over===0&&!$('over').hidden&&S.coop)$('over').hidden=true}
let bk='';function btns(){const p=G.S.me,c=p.chOn?Math.min(1,p.ch/1.55):0,k=c.toFixed(2)+p.bombs;if(k===bk)return;bk=k;$('bM').style.setProperty('--c',c*100+'%');$('bM').classList.toggle('on',p.chOn);$('bM').classList.toggle('full',c>=1);$('bn').textContent=p.bombs;$('bB').classList.toggle('no',!p.bombs)}
const boss=()=>!Net.on||Net.host||!Net.peer;
const lines=(el,L)=>{el.textContent='';for(const[a,b]of L){const d=document.createElement('div');d.className='tl';const s=document.createElement('span');s.textContent=a;const q=document.createElement('b');q.textContent=b;d.append(s,q);el.append(d)}};
const F=v=>v.toLocaleString('ko');
function cleared(){const S=G.S,m=S.me;sv.un=Math.max(sv.un,S.stage+1);sv.best=Math.max(sv.best,m.score);if(!S.coop)sv.cont={stage:S.stage+1,pl:sv.pl,...carry(false)};keep();$('cT').textContent=(S.stage+1)+'판 완료!';lines($('cL'),[['격추한 적',F(S.kills)],['미사일',m.lv+'단계'],['내 점수',F(m.score)],...(S.mate?[['짝꿍 점수',F(S.mate.score)]]:[]),['다음 전장',STAGES[S.stage+1].n]]);const b=boss();$('cN').hidden=!b;$('cW').hidden=b;$('clear').hidden=false}
function next(stage,c){if(Net.on&&Net.host&&Net.peer)hostGo(stage,c);else launch({...c,stage,seed:Math.random()*1e9|0,coop:false})}
click('cN',()=>next(G.S.stage+1,carry(false)));
function over(){const S=G.S,m=S.me;sv.best=Math.max(sv.best,m.score);keep();lines($('oL'),[['여기까지',(S.stage+1)+'판 '+STAGES[S.stage].n],['내 점수',F(m.score)],['최고 점수',F(sv.best)]]);const b=boss();$('oC').hidden=!b;$('oW').hidden=b;$('over').hidden=false}
click('oC',()=>next(G.S.stage,carry(true)));const quit=()=>{token++;if(Net.on)Net.leave();title()};click('oQ',quit);click('pQuit',quit);
function pause(){const S=G.S;if(!S||state!=='play'||S.clear||!$('over').hidden)return;const co=S.coop&&Net.peer;if(!co)S.pause=true;$('pT').textContent=co?'메뉴':'잠깐 멈춤';$('pS').hidden=!co;$('pause').hidden=false}
click('bP',pause);click('pRes',()=>{$('pause').hidden=true;if(G.S)G.S.pause=false;last=performance.now()});click('pSet',settings);
document.addEventListener('visibilitychange',()=>{if(document.hidden){Snd.suspend();if(G.S&&!(G.S.coop&&Net.peer))pause()}else{Snd.resume();last=performance.now()}});

// ---- 엔딩 ----
function ending(){shownEnd=true;const S=G.S,m=S.me;sv.un=9;sv.best=Math.max(sv.best,m.score);sv.cont=null;keep();Snd.music('');$('end').hidden=false;$('endc').hidden=true;$('skip').hidden=false;const v=$('vid');
  $('eT').textContent='평화를 되찾았습니다';$('eS').textContent=PLANES[m.pl].n+' · '+F(m.score)+'점'+(S.mate?` · ${S.mate.name}과(와) 함께`:'');roll()}
function roll(){const v=$('vid');v.style.visibility='';$('end').style.background='#000';$('endc').hidden=true;$('skip').hidden=false;try{v.currentTime=0}catch(e){}v.muted=!sv.mus;const p=v.play();if(p)p.catch(()=>{v.muted=true;v.play().catch(()=>done())})}
function done(){$('endc').hidden=false;$('vid').style.visibility='hidden';$('end').style.background='#000 url(a/end.jpg) center/cover no-repeat';$('skip').hidden=true}
$('vid').addEventListener('ended',done);$('vid').addEventListener('error',()=>{if(!$('end').hidden)done()});$('skip').addEventListener('click',()=>{$('vid').pause();done()});$('eR').addEventListener('click',roll);$('eH').addEventListener('click',()=>{$('vid').pause();$('end').hidden=true;quit()});

// ---- 조작 ----
const I=G.inp,cv=$('wrap');let drag=null;
const fresh=e=>e.target.id!=='bP'&&!e.target.closest('.act');
cv.addEventListener('pointerdown',e=>{if(!fresh(e))return;e.preventDefault();if(drag===null){drag=e.pointerId;px=e.clientX;py=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
let px=0,py=0;cv.addEventListener('pointermove',e=>{if(e.pointerId!==drag)return;const s=G.W/$('cv').clientWidth*1.28;I.dx+=(e.clientX-px)*s;I.dy+=(e.clientY-py)*s;px=e.clientX;py=e.clientY});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.pointerId===drag){drag=null;I.dx=I.dy=0}});
const M=$('bM');M.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{M.setPointerCapture(e.pointerId)}catch(_){}I.fire=true});for(const n of['pointerup','pointercancel','lostpointercapture'])M.addEventListener(n,e=>{e.stopPropagation();I.fire=false});
$('bB').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();I.bomb=true});
for(const n of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>{if(e.target.closest&&e.target.closest('#play'))e.preventDefault()},{passive:false});
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'};
addEventListener('keydown',e=>{if(state!=='play')return;if(KM[e.code]){I.keys[KM[e.code]]=true;e.preventDefault()}else if(e.code==='Space'){I.fire=true;e.preventDefault()}else if((e.code==='KeyB'||e.code==='KeyX')&&!e.repeat)I.bomb=true;else if(e.code==='Escape')pause()});
addEventListener('keyup',e=>{if(KM[e.code])I.keys[KM[e.code]]=false;else if(e.code==='Space')I.fire=false});

const lp=p=>$('load').querySelector('i').style.setProperty('--p',p*100+'%');
Snd.set('s',!!sv.snd);Snd.set('m',!!sv.mus);
(async()=>{try{await Promise.race([document.fonts.load('20px "Black Han Sans"','가M'),new Promise(r=>setTimeout(r,2500))])}catch(e){}for(let k=0;k<5;k++){try{await G.boot(lp);$('load').hidden=true;title();return}catch(e){await new Promise(r=>setTimeout(r,900))}}$('load').querySelector('h2').textContent='그림을 불러오지 못했어요. 새로 고쳐 주세요.'})();
window.__ui={launch,sv,ending,get state(){return state}};
}
