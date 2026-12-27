// 비행기 20종: spd 속도, pow 화력, hp 내구도, gun 기관포, mis 미사일, chg 기 모으기, bom 필살기
const PLANES=[
 {n:'KF-21 보라매',k:'최신',c:'대한민국',spd:4,pow:4,hp:4,gun:'twin',mis:'hom',chg:'swarm',bom:'squad'},
 {n:'F-35A 라이트닝 II',k:'최신',c:'미국',spd:3,pow:4,hp:5,gun:'twin',mis:'cruise',chg:'mega',bom:'sat'},
 {n:'F-22 랩터',k:'최신',c:'미국',spd:5,pow:4,hp:3,gun:'laser',mis:'hom',chg:'beam',bom:'squad'},
 {n:'J-20',k:'최신',c:'중국',spd:4,pow:4,hp:4,gun:'spread',mis:'rocket',chg:'nova',bom:'storm'},
 {n:'J-35',k:'최신',c:'중국',spd:5,pow:3,hp:4,gun:'twin',mis:'fan',chg:'swarm',bom:'storm'},
 {n:'J-36',k:'최신',c:'중국',spd:3,pow:5,hp:4,gun:'heavy',mis:'cruise',chg:'nova',bom:'nuke'},
 {n:'Su-57',k:'최신',c:'러시아',spd:5,pow:4,hp:3,gun:'spread',mis:'swarm',chg:'mega',bom:'carpet'},
 {n:'B-21 레이더',k:'최신',c:'미국',spd:2,pow:5,hp:5,gun:'heavy',mis:'cruise',chg:'mega',bom:'nuke'},
 {n:'칸 (KAAN)',k:'최신',c:'튀르키예',spd:4,pow:4,hp:4,gun:'laser',mis:'fan',chg:'beam',bom:'sat'},
 {n:'F-15EX 이글 II',k:'최신',c:'미국',spd:4,pow:5,hp:3,gun:'twin',mis:'swarm',chg:'swarm',bom:'carpet'},
 {n:'P-51 머스탱',k:'구형',c:'미국 · 1942',spd:4,pow:3,hp:4,gun:'twin',mis:'rocket',chg:'mega',bom:'squad'},
 {n:'P-38 라이트닝',k:'구형',c:'미국 · 1941',spd:4,pow:4,hp:3,gun:'heavy',mis:'hom',chg:'beam',bom:'squad'},
 {n:'스핏파이어',k:'구형',c:'영국 · 1938',spd:5,pow:3,hp:4,gun:'spread',mis:'fan',chg:'swarm',bom:'storm'},
 {n:'Bf 109',k:'구형',c:'독일 · 1937',spd:5,pow:3,hp:4,gun:'laser',mis:'rocket',chg:'nova',bom:'carpet'},
 {n:'제로센',k:'구형',c:'일본 · 1940',spd:5,pow:4,hp:3,gun:'twin',mis:'swarm',chg:'nova',bom:'storm'},
 {n:'신덴',k:'구형',c:'일본 · 1945',spd:4,pow:5,hp:3,gun:'heavy',mis:'fan',chg:'beam',bom:'sat'},
 {n:'F4U 콜세어',k:'구형',c:'미국 · 1942',spd:3,pow:4,hp:5,gun:'spread',mis:'rocket',chg:'mega',bom:'carpet'},
 {n:'모스키토',k:'구형',c:'영국 · 1941',spd:4,pow:4,hp:4,gun:'heavy',mis:'cruise',chg:'mega',bom:'carpet'},
 {n:'Me 262',k:'구형',c:'독일 · 1944',spd:5,pow:4,hp:3,gun:'heavy',mis:'swarm',chg:'swarm',bom:'nuke'},
 {n:'포커 Dr.I',k:'구형',c:'독일 · 1917',spd:3,pow:4,hp:5,gun:'spread',mis:'hom',chg:'nova',bom:'nuke'}];
const GUNN={twin:'쌍열 기관포',spread:'확산탄',laser:'레이저',heavy:'중기관포'};
const MISN={hom:'유도 미사일',rocket:'직진 로켓',fan:'부채꼴 미사일',cruise:'순항 미사일',swarm:'소형 미사일 떼'};
const CHGN={mega:'초대형 미사일',swarm:'유도탄 폭풍',beam:'관통 광선',nova:'플라스마 구체'};
const BOMN={squad:'지원 편대',sat:'위성 레이저',storm:'번개 폭풍',nuke:'초대형 폭탄',carpet:'융단 폭격'};
// 판 10개. gnd: sea 배 / land 지상군 / none 공중만
const STAGES=[
 {n:'푸른 산호섬',b:'강철 요새기 모루',pal:'ol',mus:'m0',gnd:'sea',dim:.10,core:'#ff7a30'},
 {n:'태평양 함대',b:'전함 크라켄',pal:'st',mus:'m1',gnd:'sea',dim:.06,core:'#ff7a30'},
 {n:'불타는 사막',b:'지상 요새 베헤모스',pal:'ol',mus:'m0',gnd:'land',dim:.22,core:'#ff7a30'},
 {n:'한밤의 도시',b:'검은 날개 나이트메어',pal:'bk',mus:'m2',gnd:'land',dim:.0,core:'#ff3070'},
 {n:'얼어붙은 산맥',b:'빙하 거미 프로스트',pal:'st',mus:'m1',gnd:'land',dim:.24,core:'#40c8ff'},
 {n:'정글 신전',b:'쌍발 거인 하이브',pal:'ol',mus:'m0',gnd:'land',dim:.12,core:'#ffc030'},
 {n:'노을 구름바다',b:'공중 항모 레비아탄',pal:'rd',mus:'m2',gnd:'none',dim:.16,core:'#ff7a30'},
 {n:'용암 지대',b:'용암 게 이프리트',pal:'rd',mus:'m1',gnd:'land',dim:.14,core:'#ff9020'},
 {n:'적의 군수 공장',b:'레일건 요새 타이탄',pal:'bk',mus:'m2',gnd:'land',dim:.20,core:'#ffd040'},
 {n:'궤도 요새',b:'최종 병기 오메가',pal:'rd',mus:'m1',gnd:'none',dim:.10,core:'#ff2040'}];
// 적: s 스프라이트, r 충돌 반지름, hp, sc 점수, ex 폭발 크기
const FOES={a:{s:'a',r:17,hp:10,sc:200,ex:1},b:{s:'b',r:19,hp:34,sc:500,ex:1.2},c:{s:'c',r:18,hp:26,sc:400,ex:1.1},d:{s:'d',r:16,hp:7,sc:150,ex:.9},e:{s:'e',r:34,hp:210,sc:2500,ex:2},f:{s:'f',r:56,hp:1500,sc:12000,ex:4},g:{s:'g',r:22,hp:40,sc:1000,ex:1.3},heli:{s:'heli',r:20,hp:85,sc:1200,ex:1.5},tank:{s:'tank',r:16,hp:60,sc:600,ex:1.2,gr:1},truck:{s:'truck',r:18,hp:100,sc:900,ex:1.4,gr:1},bunk:{s:'bunk',r:24,hp:620,sc:3000,ex:2.2,gr:1},ht:{s:'ht',r:25,hp:330,sc:2200,ex:2.2,gr:1},base:{s:'base',r:46,hp:1900,sc:9000,ex:3.6,gr:1},bb:{s:'bb',r:26,hh:104,hp:2300,sc:12000,ex:4,gr:1},boat:{s:'boat',r:18,hp:110,sc:900,ex:1.4,gr:1},dst:{s:'dst',r:22,hh:66,hp:800,sc:5000,ex:3,gr:1},orb:{s:'orb',r:20,hp:110,sc:1500,ex:1.5},mine:{s:'mine',r:15,hp:26,sc:300,ex:1.2}};
// 보스 포구 위치(모델 좌표)와 공격 순서: [닫힌 상태, 변신 상태]
const BOSSES=[
 {m:[[0,3.4],[5.8,0],[-5.8,0],[10,0],[-10,0]],a:['turrets','fan','missiles'],z:['ring','arms','spiral','fan']},
 {m:[[0,9.6],[0,6],[3.6,0],[-3.6,0],[0,-9]],a:['turrets','wall','fan'],z:['missiles','spiral','arms','laser']},
 {m:[[0,11.6],[8.8,7],[-8.8,7],[8.8,-7],[-8.8,-7]],a:['laser','turrets','wall'],z:['laser2','ring','bombs','turrets']},
 {m:[[0,2],[9.4,-2.4],[-9.4,-2.4],[13,-5.4],[-13,-5.4]],a:['spiral','missiles','fan'],z:['flower','laser2','arms','spiral2']},
 {m:[[0,7.6],[4.7,3.4],[-4.7,3.4],[4.7,-3.4],[-4.7,-3.4]],a:['ring','bombs','turrets'],z:['flower','spiral2','wall','ring']},
 {m:[[0,13],[5,3],[-5,3],[9.4,0],[-9.4,0]],a:['fan','missiles','rain'],z:['arms','spiral2','missiles','rain']},
 {m:[[0,8],[8,4],[-8,4],[8,-4],[-8,-4]],a:['turrets','wall','spiral'],z:['laser','flower','missiles','spiral2']},
 {m:[[0,7.6],[9.2,10],[-9.2,10],[4.6,-3.4],[-4.6,-3.4]],a:['bombs','arms','fan'],z:['rain','laser2','bombs','flower']},
 {m:[[0,12],[7.4,7.4],[-7.4,7.4],[7.4,-7.4],[-7.4,-7.4]],a:['laser','ring','turrets'],z:['laser2','spiral2','wall','flower']},
 {m:[[0,9],[9.6,14],[-9.6,14],[13,-4],[-13,-4]],a:['fan','flower','laser','missiles'],z:['laser2','spiral2','bombs','flower','rain','arms']}];

// 난이도 5단계: hp 적 체력, bs 탄 속도, rate 공격 간격, gap 적이 나오는 간격, boss 보스 체력, em 한 화면의 적 미사일 수, stock 여분 비행기
const LEVELS=[
 {n:'아주 쉬움',hp:.6,bs:.62,rate:1.7,gap:1.4,boss:.55,em:4,stock:4},
 {n:'쉬움',hp:.8,bs:.76,rate:1.3,gap:1.18,boss:.75,em:7,stock:3},
 {n:'보통',hp:1,bs:.9,rate:1,gap:1,boss:1,em:11,stock:2},
 {n:'어려움',hp:1.2,bs:1.05,rate:.8,gap:.87,boss:1.25,em:15,stock:2},
 {n:'지옥',hp:1.45,bs:1.2,rate:.62,gap:.75,boss:1.5,em:20,stock:1}];
