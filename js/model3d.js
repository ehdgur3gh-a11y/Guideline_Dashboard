/* 3D로 보기: 원문 단면 그림을 입체로 돌려 보고, 부위를 누르면 이름·설명·관련 절이 나온다.
   '3D로 보기'를 누를 때만 app.js가 불러온다(외부 라이브러리 없음, WebGL). 단면 좌표는 원문 그림(2배 크기)의 화소 자리.
   길이 방향 모양·색·무늬·물 높이는 이해를 돕는 것 — 치수가 아니다. 새 그림은 MODELS에 더하고 app.js의 HAS_3D에 적는다. */
window.KRC_3D=(()=>{'use strict';
/* 배수갑문 덩어리: q=옆에서 본 단면(좌표는 원문 그림 2배 크기의 화소), plan=위에서 본 평면[x화소, 폭방향 z], y=[위, 아래], z=[앞, 뒤](폭 방향),
   mv 1=문과 함께 오르내림, 2=아래 끝만 오르내림(와이어로프). 반 칸 · 언주 · 한 칸 · 언주 · 반 칸 */
const G={LEN:9.92,B:[],at:{}};
{const add=(o,tag)=>{if(tag)G.at[tag]=G.B.length;G.B.push(o)},L=G.LEN,PZ=[2.28,7.64],T=.48,bays=[[0,1.8],[2.76,7.16],[8.12,L]];
 const box=(x0,y0,x1,y1)=>[x0,y0,x1,y0,x1,y1,x0,y1];
 add({p:0,k:7,c:'#B9A88C',z:[0,L],ground:1,q:[20,665,105,665,105,677,193,677,193,695,208,695,217,680,349,680,358,695,370,695,378,680,970,680,979,695,991,695,997,680,1143,680,1152,695,1165,695,1165,677,1254,677,1254,665,1330,665,1330,860,20,860]});
 add({p:7,k:8,z:[0,L],q:[363,665,984,665,984,680,363,680]},7);
 add({p:8,k:8,z:[0,L],q:[193,665,363,665,363,680,193,680]},8);add({p:8,k:8,z:[0,L],q:[984,665,1165,665,1165,680,984,680]});
 add({p:14,k:8,z:[0,L],q:[349,680,378,680,370,695,358,695]},14);add({p:14,k:8,z:[0,L],q:[970,680,997,680,991,695,979,695]});
 add({p:14,k:8,z:[0,L],q:[193,680,217,680,208,695,193,695]});add({p:14,k:8,z:[0,L],q:[1143,680,1165,680,1165,695,1152,695]});
 add({p:9,k:0,z:[0,L],q:box(105,665,193,677)},9);add({p:9,k:0,z:[0,L],q:box(1165,665,1254,677)});
 [193,363,984,1165].forEach((x,i)=>add({p:12,k:10,z:[-.01,L],q:box(x-2.5,i===0||i===3?695:695,x+2.5,820)},i===1&&12));
 PZ.forEach((c,i)=>{const arc=(x,dir)=>Array.from({length:13},(_,j)=>{const a=Math.PI*(j/12-.5);return[x+dir*Math.cos(a)*48,c+dir*Math.sin(a)*T]});
  const notch=(x0,x1,d,e)=>e>0?[[x1,c+T],[x1,c+T-d],[x0,c+T-d],[x0,c+T]]:[[x0,c-T],[x0,c-T+d],[x1,c-T+d],[x1,c-T]];
  /* 언주: 양 끝이 둥글고(그림 5.6.5의 c), 양쪽 면에 문소란·STOP LOG 홈 */
  add({p:4,k:8,y:[378,665],plan:[...arc(438,-1),...notch(669,685,.12,-1),...notch(779,824,.16,-1),[868,c-T],[868,c+T],...notch(779,824,.16,1),...notch(669,685,.12,1)]},!i&&4);
  add({p:4,k:8,y:[341,665],plan:[[868,c-T],...arc(967,1),[868,c+T]]});
  add({p:3,k:8,y:[143,378],plan:[[735,c-.42],[779,c-.42],[779,c-.32],[824,c-.32],[824,c-.42],[868,c-.42],[868,c+.42],[824,c+.42],[824,c+.32],[779,c+.32],[779,c+.42],[735,c+.42]]},!i&&3);
  for(const e of[-1,1]){const u=(x0,x1,d,w)=>[[x0,c+e*T],[x0,c+e*(T-d)],[x1,c+e*(T-d)],[x1,c+e*T],[x1-w,c+e*T],[x1-w,c+e*(T-d+.03)],[x0+w,c+e*(T-d+.03)],[x0+w,c+e*T]];
   add({p:6,k:8,y:[143,665],plan:u(779,824,.16,3)},!i&&e<0&&6);add({p:11,k:8,y:[378,665],plan:u(669,685,.12,2.5)},!i&&e<0&&11)}});
 bays.forEach(([a,b],i)=>{const a1=a?a-.07:a,b1=b<L?b+.07:b;
  add({p:5,k:8,z:[a1,b1],q:[842,273,868,273,868,498,824,498,824,478,842,470]},!i&&5);
  /* 게이트: 바다 쪽 막음판 + 호수 쪽 보(롤러 게이트) */
  add({p:13,k:8,mv:1,z:[a,b],q:[814,502,824,499,824,664,814,660]},!i&&13);
  for(const y of[513,558,603,645])add({p:13,k:8,mv:1,z:[a,b],q:box(769,y-3,814,y+3)});
  const n=b-a>3?4:2,ds=i===2?[L]:[];for(let j=0;j<=n;j++)ds.push(a+(b-a)*j/n);
  for(const d of new Set(ds)){const z0=Math.min(d,b-.05);add({p:13,k:8,mv:1,z:[z0,z0+.05],q:[769,513,814,502,814,660,769,648]});
   for(const y of[541,605])add({p:13,k:8,mv:1,c:'#16324A',z:[z0-.006,z0+.056],q:Array.from({length:16},(_,j)=>[796+7*Math.cos(j*Math.PI/8),y+13*Math.sin(j*Math.PI/8)]).flat()})}
  if(a)add({p:13,k:8,mv:1,c:'#2B3640',z:[a-.11,a],q:box(784,515,818,655)});if(b<L)add({p:13,k:8,mv:1,c:'#2B3640',z:[b,b+.11],q:box(784,515,818,655)});
  for(const w of a&&b<L?[a+.7,b-.7]:[a?b-.9:a+.9])add({p:13,k:8,mv:2,c:'#3A444D',z:[w-.03,w+.03],q:box(799,97,803,520)});
  /* 권양기 */
  const m=(a+b)/2,hw=Math.min(.9,(b-a)/3);add({p:1,k:8,c:'#59656F',z:[m-hw,m+hw],q:Array.from({length:12},(_,j)=>[801+13*Math.cos(j*Math.PI/6),80+13*Math.sin(j*Math.PI/6)]).flat()});add({p:1,k:8,c:'#8A949C',z:[m-hw-.15,m+hw+.15],q:box(778,92,824,97)});
  for(const f of a&&b<L?[a+.3,m-.55,b-1.4]:[m-.55])for(const x of[672.5,929])add({p:1,k:8,c:'#31556E',z:[f,f+1.1],q:box(x,56,x+1.5,80)})});
 add({p:2,k:8,z:[0,L],q:[674,97,929,97,868,120,868,143,824,143,824,120,779,120,779,143,735,143,735,120]},2);
 add({p:1,k:8,z:[0,L],q:box(674,43,681,97)},1);add({p:1,k:8,z:[0,L],q:box(922,43,929,97)});add({p:1,k:8,c:'#8E5B45',z:[0,L],q:[666,41,801,22,937,41,937,46,801,29,666,46]});
 /* 교량: 바닥판 + 강거더 */
 add({p:10,k:8,z:[0,L],q:[431,295,445,295,461,310,640,310,655,295,671,295,671,310,656,325,445,325,431,310]},10);add({p:10,k:6,c:'#565C63',z:[0,L],q:box(463,308,638,310)});
 for(const x of[464,551,637]){add({p:10,k:8,c:'#54758C',z:[0,L],q:box(x-3,325,x+3,378)});add({p:10,k:8,c:'#54758C',z:[0,L],q:box(x-10,373,x+10,378)})}
 for(let z=0;z<L;z+=L/6-.01)for(const[a,b]of[[467,548],[554,634]]){add({p:10,k:8,c:'#54758C',z:[z,z+.04],q:[a,327,a+5,325,b,371,b-5,373]});add({p:10,k:8,c:'#54758C',z:[z,z+.04],q:[b,327,b-5,325,a,371,a+5,373]})}}
const MODELS={
'4-5.6.1/2':{
VOL:4,X0:675,Y0:665,LEN:G.LEN,ISO:[-.62,.27],ISOP:[-.5,.24],
PARTS:[
[1,'권양기실','#E6DDCB','권양기를 두고 유지관리하는 곳입니다. 연결형과 분리형을 비교하여 관광과 미관 등을 고려해 계획합니다.','그림은 연결형으로 그렸습니다.',[['5.5.4','권양기형식 및 권양기실']]],
[2,'권양기대','#8E9FB0','그림에서 권양기실 바로 아래를 받치는 부분입니다. 본문의 ‘권양기실 슬라브’는 인장하중을 충분히 고려하여 콘크리트 두께를 정하도록 합니다.','본문에 ‘권양기대’라는 이름으로 된 설명은 없습니다.',[['5.6.2?at=29','권양기실 슬라브']]],
[3,'문주','#A7B8A6','문짝을 도장할 때 도르레에 감긴 와이어로프의 편각이 4°를 넘지 않도록 높이를 정합니다.','',[['5.6.2?at=22','문주']]],
[4,'언주','#C3C6C8','언주로 인하여 수위가 변하며, 그 양은 언주의 모양에 따라 다릅니다.','양 끝을 둥글게 한 모양은 [그림 5.6.5]의 (c)를 따랐습니다.',[['5.6.2?at=9','언주(Pier)']]],
[5,'지수벽','#D08A55','문짝 위쪽에서 물을 막는 벽(커튼월)입니다. 4방지수 방식에 두며, 3방지수는 지수벽 없이 문비만으로 외조위를 막습니다. 벽에 작용하는 중복파압과 쇄파압을 산출합니다.','',[['5.6.2?at=79','지수벽'],['5.5.2','지수 방법']]],
[6,'문소란','#4A5561','게이트의 양 끝이 끼워지는 언주의 홈(호구)입니다. 문을 여닫을 때 작용하는 힘과 언주 안에 생기는 최대응력의 관계를 봅니다.','',[['5.6.2?at=24','문소란']]],
[7,'기초상판','#9CA19B','언주를 지지점으로 하는 연속보로 보는 연속기초와, 외팔보로 해석하는 단독기초가 있습니다.','',[['5.6.2?at=0','기초상판']]],
[8,'물받이공','#CDBB88','내외 수위차를 기준으로 길이와 두께를 계산합니다. 완공 뒤 일정 기간 해수를 유통하는 사례가 있어 안팎의 물받이를 함께 계획합니다.','',[['5.6.2?at=45','물받이'],['5.6.5','Apron 길이 계산(예)']]],
[9,'바닥보호공','#8A8073','그림에서 물받이공 바깥쪽 바닥을 덮는 부분입니다. 계산한 길이보다 설계 길이가 길어야 안전합니다.','',[['5.6.6','바닥보호공 계산(예)']]],
[10,'교량','#D9DBDC','관광 수요와 장래 교통량 등을 검토하여 폭을 정합니다. 가능하면 4차선 1등교로 계획하는 것이 바람직합니다.','',[['5.6.2?at=31','교량']]],
[11,'STOP LOG 홈','#7A5B94','문비를 보수할 때 쓰는 Stop Log를 끼우는 홈입니다. 2열 문비를 설치한 몇몇 지구 외에는 대다수가 1열 문비에 Stop Log를 설치하도록 계획했습니다.','',[['5.5.1','배수갑문 형식결정']]],
[12,'지수판','#A8452F','저벽과 함께 크리프장을 보호하기 위하여 기초 슬라브와 물받이공 밑에 설치합니다. 침투성 동수경사를 줄여 토사의 유동과 흡출을 막으며, 강재판이나 케이슨 벽을 씁니다.','',[['5.6.2?at=41','지수판'],['5.4.3','기초처리']]],
[13,'게이트','#2F7DBB','바닷물을 막고, 홍수 때는 열어서 물을 바다로 내보내는 문입니다. Roller Gate와 Radial Gate 등을 비교하여 정합니다.','그림은 위아래로 여닫는 Roller Gate로 그렸습니다.',[['5.5.3','게이트 비교검토'],['5.5.5','유지관리']]],
[14,'저벽','#7F6C57','그림에서 기초상판과 물받이공이 맞닿는 끝에서 아래로 내민 부분입니다. 지수판과 함께 크리프장을 보호합니다.','',[['5.6.2?at=41','지수판']]]],
BODY:G.B,
LAB:[[1,678,66,587,66,G.at[1]],[2,715,110,585,122,G.at[2]],[3,752,224,650,226,G.at[3]],[4,482,446,350,301,G.at[4]],[5,860,274,938,232,G.at[5]],[6,800,431,728,452,G.at[6]],[7,550,674,600,766,G.at[7]],[8,300,669,242,610,G.at[8]],[9,150,669,100,604,G.at[9]],[10,533,315,472,240,G.at[10]],[11,680,545,560,558,G.at[11]],[12,363,760,427,822,G.at[12]],[13,819,570,872,577,G.at[13]],[14,358,688,288,737,G.at[14]]],
SIDE:[['담수호(내측)',25,440],['바다(해측)',1325,378,.12]],
BOX:[[20,860],[1330,860],[20,450],[1330,400],[666,22],[937,22]],THRU:[7,12,14],
ACT:['문 열기','문 닫기','바다가 더 낮을 때 문을 열어 물을 내보냅니다'],
/* 물 높이(x, 닫힘, 열림): 바다는 먼저 내려간 뒤 문이 열린다 */
WATER:{LO:545,IN:[[20,463,463],[300,463,464],[560,463,469],[700,463,478],[769,463,491],[842,463,505]],OUT:[[842,401,505],[940,401,526],[1060,401,540],[1330,401,545]],C:['#5FA6A8','#4E93BE'],UP:1.78},
SRC:'단면은 원문 [그림 5.6.2]를, 언주와 문소란의 평면 모양은 [그림 5.6.5]와 [그림 5.6.6]을 따라 그렸습니다. 문의 폭과 개수, 권양기, 색, 물 높이, 문이 움직이는 모습은 이해를 돕기 위해 넣은 것이며 치수로 쓸 수 없습니다.'},
'4-4.4.1/5':{
VOL:4,X0:1085,Y0:458,LEN:11,ISO:[-.6,.38],ISOP:[-.46,.5],
/* 부위: [번호, 이름, 색, 설명, 덧붙임, [[절(?at=문단), 제목]…]] */
PARTS: [
[1,'지반매트리스','#2F6E8F','연약지반 위에 쌓는 제체를 안정시키는 보강 기능과 보호 기능을 합니다. 구조상 반드시 필요한 것은 아닙니다.','',[['4.7.3','기초지반 매트']]],
[2,'바닥다짐공','#8C8478','끝막이·준끝막이 구간에서 1차 사석을 쌓을 때 기초지반을 보강하고, 물막이 때 빨라진 물살에 지반이 세굴되는 것을 막습니다.','본문에서는 “바닥보호공”으로 설명합니다.',[['4.8.3','끝막이 단면']]],
[3,'1차 사석공','#A39A8B','끝막이·준끝막이 구간처럼 성토공만으로 완성단면을 쌓을 수 없을 때 계획합니다.','',[['4.6.4','1차 사석단면']]],
[4,'필터(조약돌)','#C9A66B','사석층과 모래층 또는 매트 사이에 설치합니다. 조석과 파랑의 영향을 많이 받아, 계산된 두께에 안전율을 고려해 늘릴 필요가 있습니다.','',[['4.7.5','필터']]],
[5,'필터(자갈)','#E0BE4E','성토층의 흙 입자가 피복공·사석층 틈으로 빠져나가지 않도록 두는 필터층입니다. 근래에는 자갈 → 조약돌 → 화학섬유로 계획합니다.','원문 그림의 바깥쪽 ⑤·⑥ 화살표는 서로 바뀐 것으로 보여, 본문 설명에 맞춰 표시했습니다.',[['4.7.5','필터']]],
[6,'필터 매트','#1F4E79','자갈층과 성토층 사이에서 흙 입자가 빠져나가는 것을 막습니다. 시공 중 사석 투하로 손상되기 쉬워 재료를 고를 때 주의해야 합니다.','원문 그림의 바깥쪽 ⑤·⑥ 화살표는 서로 바뀐 것으로 보여, 본문 설명에 맞춰 표시했습니다.',[['4.7.5','필터']]],
[7,'성토공(산토, 해사)','#D9C08F','바닷물이 들어오는 것을 막는 제체 본체입니다. 침투수를 차단하며 재료로 산토, 해사, 개흙 등이 있습니다.','',[['4.7.6','안전성 검토'],['4.7.7','제체의 침하']]],
[8,'바깥비탈면 피복석','#77808A','파랑에 의한 침식과 마모로 제체가 파손되는 것을 막습니다.','',[['4.7.4','사면보호사석(피복사석)'],['4.6.2','비탈 기울기']]],
[9,'안비탈면 피복석','#8A939C','수류로부터 제체를 보호하고 침투수에 의한 파이핑을 막습니다. 담수호 수면 아래는 사석이나 구조물공으로 계획합니다.','',[['4.7.4','사면보호사석(피복사석)']]],
[10,'안비탈면 피복석 뒷채움','#D3A94F','그림에서 안비탈면 피복석과 필터 매트 사이에 있는 층입니다.','본문에는 이 부위를 따로 설명한 글이 없습니다.',[['4.7.5','필터']]],
[11,'도로, 소단','#565C63','소단은 제체의 안전성을 확보하고 하중을 연약지반에 분산시키며, 침투로장을 늘리기 위해 설치합니다.','',[['4.6.3','소단'],['8.7','도로계획']]],
[12,'둑마루 바깥피복공','#66707B','그림에서 바깥비탈 소단 위부터 둑마루까지 바깥면을 덮는 피복공입니다.','본문에는 이 부위를 따로 설명한 글이 없습니다.',[['4.7.4','사면보호사석(피복사석)']]],
[13,'식생공','#6E9E4F','안 비탈면의 윗부분은 떼붙임이나 씨앗 뿜어 붙이기로 계획합니다.','',[['4.4.1?at=28','안 비탈면 피복공']]],
[14,'바깥비탈 소단','#939BA3','시공 중에는 운반로로 쓰고, 완성 뒤에는 파랑을 줄입니다. 유지관리를 고려해 폭을 4 m 이상으로 계획한 뒤 도파고를 계산합니다.','',[['4.6.3','소단']]],
[15,'둑마루','#C4B79C','표고는 설계고조위 + 도파고(또는 파고) + 여유고로 정하고, 폭은 약 4 m를 적용하고 있습니다.','',[['4.5','둑마루 표고 결정'],['4.6.1','둑마루 폭']]]],
/* 덩어리: p=부위, k=무늬(0 큰돌 1 조약돌 2 자갈 3 흙 4 풀 5 매트 6 도로 7 지반 9 물 8 콘크리트·강재 10 널말뚝), f=벗길 때 앞면이 물러나는 비율, q=단면 좌표 */
BODY: [
{p:0,k:7,f:0,c:'#B9A88C',q:[-60,458,48,458,48,470,1252,470,1252,458,2230,458,2230,548,-60,548]},
{p:1,k:5,f:0,q:[48,458,1252,458,1252,470,48,470]},
{p:2,k:0,f:.07,q:[52,458,125,400,1172,400,1250,458]},
{p:3,k:0,f:.15,q:[358,400,587,206,727,206,872,400]},
{p:4,k:1,f:.25,q:[727,206,740,206,940,400,872,400]},
{p:5,k:2,f:.35,q:[740,206,752,202,1008,400,940,400]},
{p:6,k:5,f:.44,q:[752,202,760,202,1018,400,1008,400]},
{p:7,k:3,f:.52,q:[824,88,1033,88,1160,183,1160,190,1208,190,1208,203,1405,203,1405,190,1425,190,1699,308,1683,349,1942,458,1250,458,1172,400,1018,400,760,202,832,130]},
{p:15,k:3,f:.7,q:[824,80,1022,80,1033,88,824,88]},
{p:6,k:5,f:.6,q:[824,122,832,130,760,202,752,202]},
{p:6,k:5,f:.6,q:[824,88,832,130,824,122]},
{p:5,k:2,f:.68,q:[740,192,824,104,824,122,752,202,740,206]},
{p:12,k:0,f:.78,q:[728,180,824,80,824,104,740,192]},
{p:8,k:0,f:.4,q:[302,400,567,180,587,206,358,400]},
{p:14,k:0,f:.4,q:[567,180,728,180,740,192,740,206,587,206]},
{p:11,k:3,f:.62,c:'#B7AC96',q:[1160,183,1208,183,1208,190,1160,190]},
{p:11,k:6,f:.62,q:[1208,183,1405,183,1405,203,1208,203]},
{p:11,k:3,f:.62,c:'#B7AC96',q:[1405,183,1422,183,1425,190,1405,190]},
{p:13,k:4,f:.66,q:[1422,183,1702,302,1699,308,1425,190]},
{p:6,k:5,f:.6,q:[1687,340,1960,458,1942,458,1683,349]},
{p:10,k:2,f:.69,q:[1692,327,1995,458,1960,458,1687,340]},
{p:9,k:0,f:.79,q:[1702,302,2008,430,2098,430,2115,458,1995,458,1692,327]},
{p:-1,k:9,f:0,c:'#4E93BE',q:[-60,300,422,300,302,400,125,400,52,458,-60,458]},
{p:-1,k:9,f:0,c:'#5FA6A8',q:[1936,400,2230,400,2230,458,2115,458,2098,430,2008,430]}],
/* 번호표: [번호, 가리키는 점 x·y, 번호 놓는 자리 x·y, 덩어리 순번] */
LAB: [[1,630,465,700,520,1],[2,690,430,690,430,2],[3,628,303,628,303,3],[4,822,310,748,345,4],[5,915,350,1030,303,5],[6,822,252,945,210,6],[7,1317,306,1317,306,7],[8,482,266,435,205,13],[9,1775,344,1850,290,21],[10,1702,338,1640,362,20],[11,1303,190,1303,130,16],[12,797,122,738,66,12],[13,1597,258,1690,200,18],[14,645,181,588,112,14],[15,978,82,910,34,8]],
SIDE:[['바다 쪽',-40,270],['담수호 쪽',2215,372]],
BOX:[[-60,548],[2230,548],[-60,300],[2230,400],[825,80],[1025,80]],ACT:['층 벗기기','층 덮기',''],PEEL:[.42,.62],
SRC:'단면 모양은 원문 [그림 4.4.1]을 따라 그렸습니다. 길이 방향 모양, 재료의 색과 무늬, 물 높이는 이해를 돕기 위해 넣은 것이며 치수로 쓸 수 없습니다.'}};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const VS=`attribute vec3 p;attribute vec3 n;attribute float s;uniform mat4 m;uniform vec2 z,oy;uniform float pl;varying vec3 vn;varying vec2 uv;varying float h;
void main(){float zz=mix(z.x,z.y,p.z);vn=n;uv=pl>.5?(abs(n.y)>.5?vec2(p.x,zz):vec2(s,p.y)):abs(n.z)>.5?p.xy:vec2(s,zz);h=p.y;gl_Position=m*vec4(p.x,p.y+(p.y<oy.y?oy.x:0.),zz,1.);}`;
const FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 vn;varying vec2 uv;varying float h;uniform vec3 c;uniform float k,dim,sel,al,sm,tm,fl;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=h2(i+g);float d=length(g+.15+.7*o-f);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(b-a,h1(id),a);}
float st(vec2 p){vec3 v=vo(p);vec2 w=fwidth(p);float a=max(w.x,w.y);return mix(mix(.55,.86+.28*v.y-.18*v.z,smoothstep(.02,.16+a*.5,v.x)),.84,smoothstep(.18,.6,a));}
void main(){vec3 q=c;
 if(k<.5)q*=st(uv*3.1);else if(k<1.5)q*=st(uv*7.);else if(k<2.5)q*=st(uv*13.);
 else if(k<3.5)q*=.9+.1*ns(uv*3.)+.08*h1(floor(uv*34.));
 else if(k<4.5)q*=.78+.3*ns(uv*vec2(16.,16.))+.14*h1(floor(uv*24.));
 else if(k<5.5)q*=.86+.22*step(.5,fract((uv.x+uv.y)*5.));
 else if(k<6.5){q*=.94+.08*h1(floor(uv*40.));}
 else if(k<7.5)q*=.86+.12*ns(uv*vec2(.7,5.))+.05*h1(floor(uv*30.));
 else if(k<8.5)q*=.95+.06*ns(uv*2.3)+.03*h1(floor(uv*36.));
 else if(k<9.5){if(fl>0.&&abs(vn.y)>.5)q+=fl*.34*smoothstep(.62,.86,ns(vec2(uv.x*1.5-tm*2.2,uv.y*6.)))*smoothstep(4.,7.,uv.x);}
 else q*=.8+.3*abs(fract(uv.y*3.)-.5);
 vec3 n=normalize(vn);float l=sm>.5?.68+.34*max(dot(n,normalize(vec3(-.35,.8,.55))),0.):abs(n.z)>.5?.98:.56+.5*max(dot(n,normalize(vec3(-.35,.9,.3))),0.);
 q*=l;float g=dot(q,vec3(.3,.59,.11));q=mix(q,vec3(.80+.14*g),dim*.86);
 q=mix(q,q*1.08+vec3(.05,.015,0.),sel);
 gl_FragColor=vec4(q*al,al);}`;
const LV=`attribute vec3 p;uniform mat4 m;uniform vec2 z,oy;void main(){gl_Position=m*vec4(p.x,p.y+(p.y<oy.y?oy.x:0.),mix(z.x,z.y,p.z),1.);gl_Position.z-=.0012*gl_Position.w;}`;
const LF=`precision mediump float;uniform vec4 c;void main(){gl_FragColor=vec4(c.rgb*c.a,c.a);}`;

/** root 안에 그린다. 돌려주는 함수를 부르면 멈추고 그림판을 놓아준다 */
function open(root,key){
const MD=MODELS[key],{PARTS,LAB,LEN,ACT,WATER:WT}=MD,X=x=>(x-MD.X0)/100,Y=y=>(MD.Y0-y)/100,HINT='끌면 돌아가고, 부위를 누르면 설명이 나옵니다',BODY=MD.BODY.map(b=>({...b})),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let dead=false;
root.innerHTML=`<div class="m3-stage" data-m="stage"><canvas data-m="c" tabindex="0" role="img" aria-label="입체 그림. 화살표 키로 돌리고 +, − 키로 크기를 바꿉니다. 부위 설명은 옆 목록에 있습니다."></canvas>
<svg class="m3-lead" data-m="lead" aria-hidden="true"></svg><div class="m3-labs" data-m="labs"></div>
<p class="m3-hint" data-m="hint" aria-live="polite">${HINT}</p>
<div class="m3-tools"><button class="btn" data-m="bIso" type="button" aria-pressed="true">입체</button><button class="btn" data-m="bFront" type="button" aria-pressed="false">정면</button><button class="btn" data-m="bPeel" type="button" aria-pressed="false">${ACT[0]}</button><span class="m3-zoom"><button class="btn sq" data-m="zo" type="button" aria-label="축소">−</button><button class="btn sq" data-m="zi" type="button" aria-label="확대">+</button></span></div></div>
<div class="m3-panel" data-m="panel"><ol data-m="list"></ol><p class="m3-src">${MD.SRC}</p></div>`;
const $=i=>root.querySelector(`[data-m="${i}"]`);
/* ---- 도형 ---- */
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function tri(p){const ix=p.map((_,i)=>i),out=[];let guard=500;
 while(ix.length>3&&guard--){let ok=false;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length],cc=cr(p[a],p[b],p[c]);
  if(Math.abs(cc)<1e-9){ix.splice(i,1);ok=true;break}
  if(cc<0||ix.some(j=>j!==a&&j!==b&&j!==c&&cr(p[a],p[b],p[j])>=0&&cr(p[b],p[c],p[j])>=0&&cr(p[c],p[a],p[j])>=0))continue;
  out.push(a,b,c);ix.splice(i,1);ok=true;break}
  if(!ok)break}
 if(ix.length===3)out.push(...ix);return out}
/* 평면을 위아래로 세운 기둥(언주·문주·홈). 앞뒤(0~1)는 z 범위 안의 자리 */
function plan(b){let p=b.plan.map(([x,z])=>[X(x),z]);if(area(p)<0)p.reverse();const zs=p.map(a=>a[1]),z0=Math.min(...zs),z1=Math.max(...zs),f=z=>(z-z0)/(z1-z0),yt=Y(b.y[0]),yb=Y(b.y[1]),N=p.length;b.z=[z0,z1];b.pl=1;b.v0=V.length/7;b.e0=E.length/3;
 for(const[y,n]of[[yt,1],[yb,-1]])for(const i of tri(p))V.push(p[i][0],y,f(p[i][1]),0,n,0,0);
 let s=0;const dir=p.map((a,i)=>{const c=p[(i+1)%N];return Math.atan2(c[1]-a[1],c[0]-a[0])});
 p.forEach((a,i)=>{const c=p[(i+1)%N],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-6)return;const n=[dz/l,0,dx/l];
  for(const[q,y,ss]of[[a,yb,s],[c,yb,s+l],[c,yt,s+l],[a,yb,s],[c,yt,s+l],[a,yt,s]])V.push(q[0],y,f(q[1]),...n,ss);s+=l;
  E.push(a[0],yt,f(a[1]),c[0],yt,f(c[1]),a[0],yb,f(a[1]),c[0],yb,f(c[1]));
  let t=Math.abs(dir[i]-dir[(i+N-1)%N]);t=Math.min(t,2*Math.PI-t);if(t>.5)E.push(a[0],yt,f(a[1]),a[0],yb,f(a[1]))});
 b.vn=V.length/7-b.v0;b.en=E.length/3-b.e0;b.col=hex(b.c||PARTS[b.p-1][2])}
const V=[],E=[];   /* 면: x,y,앞뒤(0/1),nx,ny,nz,s  선: x,y,앞뒤 */
for(const b of BODY){if(b.plan){plan(b);continue}let p=[];for(let i=0;i<b.q.length;i+=2)p.push([X(b.q[i]),Y(b.q[i+1])]);if(area(p)<0)p.reverse();
 b.poly=p;b.v0=V.length/7;const t=b.t=tri(p);
 for(const i of t)V.push(p[i][0],p[i][1],0,0,0,1,0);
 for(let i=0;i<t.length;i+=3)for(const j of[t[i],t[i+2],t[i+1]])V.push(p[j][0],p[j][1],1,0,0,-1,0);
 let s=0;p.forEach((a,i)=>{const c=p[(i+1)%p.length],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy),n=[dy/l,-dx/l,0],q=[[a,0,s],[c,1,s+l],[c,0,s+l],[a,0,s],[a,1,s],[c,1,s+l]];
  for(const[pt,z,ss]of q)V.push(pt[0],pt[1],z,...n,ss);s+=l});
 b.vn=V.length/7-b.v0;b.e0=E.length/3;
 p.forEach((a,i)=>{const c=p[(i+1)%p.length];E.push(a[0],a[1],0,c[0],c[1],0,a[0],a[1],1,c[0],c[1],1,a[0],a[1],0,a[0],a[1],1)});
 b.en=E.length/3-b.e0;b.col=hex(b.c||PARTS[b.p-1][2])}
/* 옆면의 앞뒤 순서를 바깥 법선에 맞춘다 */
for(let i=0;i<V.length;i+=21){const P=o=>[V[i+o],V[i+o+1],-V[i+o+2]],a=P(0),b=P(7),c=P(14),u=b.map((v,k)=>v-a[k]),w=c.map((v,k)=>v-a[k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
 if(n[0]*V[i+3]+n[1]*V[i+4]+n[2]*V[i+5]<0)for(let k=0;k<7;k++){const t=V[i+7+k];V[i+7+k]=V[i+14+k];V[i+14+k]=t}}

/* 배수갑문의 물·문 높이: 앞 절반은 바닷물이 빠지고, 뒤이어 문이 열린다 */
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},u2=()=>WT?sm(.35,1,S.peel):0;
function water(cols,out){const lo=sm(0,.5,S.peel),op=u2(),v=[],top=cols.map(([x,a,b])=>{const c=out?a+(WT.LO-a)*lo:a;return[X(x),Y(c+(b-c)*op)]}),yb=Y(665);
 const quad=(q,n)=>{for(const i of[0,1,2,0,2,3])v.push(...q[i],...n,q[i][0]-X(20))};
 for(let i=0;i+1<top.length;i++){const[a,c]=[top[i],top[i+1]];quad([[a[0],yb,0],[c[0],yb,0],[c[0],c[1],0],[a[0],a[1],0]],[0,0,1]);quad([[a[0],a[1],0],[c[0],c[1],0],[c[0],c[1],1],[a[0],a[1],1]],[0,1,0])}
 const e=out?top[top.length-1]:top[0];if(out)quad([[e[0],yb,0],[e[0],yb,1],[e[0],e[1],1],[e[0],e[1],0]],[1,0,0]);else quad([[e[0],yb,1],[e[0],yb,0],[e[0],e[1],0],[e[0],e[1],1]],[-1,0,0]);return v}
/* ---- WebGL ---- */
const cv=$('c'),gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
let P1,P2,B1,B2,B3;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}const a={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(p,i).name;a[n]=gl.getAttribLocation(p,n)}return{p,u,a}}
function buf(d){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b}
function glInit(){gl.getExtension('OES_standard_derivatives');P1=prog(VS,FS);P2=prog(LV,LF);B1=buf(V);B2=buf(E);B3=gl.createBuffer()}
let ok=!!gl;if(gl)try{glInit()}catch(e){ok=false}
if(!ok){root.classList.add('m3-off');const e=document.createElement('p');e.className='m3-err';e.textContent='이 기기에서는 입체 그림을 그릴 수 없습니다. 부위 설명은 목록에서 볼 수 있습니다.';$('stage').append(e)}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{if(!dead){glInit();req()}});

/* ---- 카메라 ---- */
const S={yaw:0,pit:0,zoom:1,peel:0,len:.02,px:0,py:0};
let W=1,H=1,sel=0,M,Mi,cam,anim=0,raf=0,busy=false;
const ISO=()=>{const v=W<620?MD.ISOP:MD.ISO;return{yaw:v[0],pit:v[1]}};
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const F=1/Math.tan(.24);
function view(){const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit),L=LEN*S.len,
 R=[cy,0,-sy],U=[-sy*sp,cp,-cy*sp],D=[sy*cp,sp,cy*cp],T=[0,1.35,-L/2],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 /* 전체가 꼭 들어오는 거리 */
 const asp=W/H,mx=W<620?.95:.93,my=W<620?.72:.78,box=[];
 for(const[x,y]of MD.BOX)for(const z of[0,-L])box.push([X(x),Y(y),z]);
 let d;for(let i=0;i<4;i++){d=5;const q=box.map(p=>{const v=p.map((t,k)=>t-T[k]);return[dot(v,R),dot(v,U),dot(v,D)]});for(const[a,b,c]of q)d=Math.max(d,c+Math.abs(a)*F/(asp*mx),c+Math.abs(b)*F/my);
  const mm=k=>{const t=q.map(v=>v[k]/(d-v[2]));return(Math.min(...t)+Math.max(...t))/2*d},ox=mm(0),oy=mm(1);for(let k=0;k<3;k++)T[k]+=R[k]*ox+U[k]*oy}
 d/=S.zoom;
 const pan=d/F,t=T.map((v,i)=>v-R[i]*S.px*pan*asp+U[i]*(S.py-(WT&&H<420?-.05:.02))*pan*-1);
 cam=t.map((v,i)=>v+D[i]*d);
 const vm=[R[0],U[0],D[0],0,R[1],U[1],D[1],0,R[2],U[2],D[2],0,-dot(R,cam),-dot(U,cam),-dot(D,cam),1],n=Math.max(.3,d-22),f=d+30;
 M=mul([F/asp,0,0,0,0,F,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],vm);Mi={R,U,D,asp}}
const zz=b=>b.z?[-b.z[0]*S.len,-b.z[1]*S.len]:[-(b.f||0)*S.peel*LEN*S.len*.92,-LEN*S.len];
const oy=b=>b.mv?[WT.UP*u2(),b.mv===2?Y(300):99]:[0,99];   /* 문이 오른 높이, 이 높이보다 아래 점만 움직인다 */
const prj=(x,y,z)=>{const c=[0,1,3].map(r=>M[r]*x+M[4+r]*y+M[8+r]*z+M[12+r]);return[(c[0]/c[2]*.5+.5)*W,(.5-c[1]/c[2]*.5)*H]};

/* ---- 번호 ---- */
const labs=$('labs'),lead=$('lead'),NS='http://www.w3.org/2000/svg';
for(const l of LAB){const b=document.createElement('button');b.type='button';b.className='lab';b.tabIndex=-1;b.innerHTML=l[0]+'<span>'+PARTS[l[0]-1][1]+'</span>';b.onclick=()=>pick(l[0]);labs.append(b);l.b=b;
 const g=document.createElementNS(NS,'g'),ln=document.createElementNS(NS,'line'),c=document.createElementNS(NS,'circle');c.setAttribute('r',2.6);g.append(ln,c);lead.append(g);l.g=g}
const sea=document.createElement('div'),lake=document.createElement('div');sea.className=lake.className='side';sea.textContent=MD.SIDE[0][0];lake.textContent=MD.SIDE[1][0];labs.append(sea,lake);

function draw(){raf=0;if(dead||!gl||gl.isContextLost())return;view();
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const thru=!!(MD.THRU&&MD.THRU.includes(sel)),wat=b=>b.k===9,solid=BODY.filter(b=>!wat(b)&&!(thru&&b.ground)),bind=(P,B,st)=>{gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,B);for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);
  for(const[n,c,o]of[['p',3,0],['n',3,12],['s',1,24]])if(n in P.a){gl.enableVertexAttribArray(P.a[n]);gl.vertexAttribPointer(P.a[n],c,gl.FLOAT,false,st,o)}gl.uniformMatrix4fv(P.u.m,false,M)};
 const mix=()=>{gl.uniform1f(P1.u.sm,WT?1:0);gl.uniform1f(P1.u.fl,0);gl.uniform1f(P1.u.tm,performance.now()/1000%600)},up=(P,b)=>{const o=oy(b);gl.uniform2f(P.u.oy,o[0],o[1])};
 const face=b=>{const z=zz(b);gl.uniform2f(P1.u.z,z[0],z[1]);up(P1,b);gl.uniform1f(P1.u.pl,b.pl?1:0);gl.uniform3fv(P1.u.c,b.col);gl.uniform1f(P1.u.k,b.k);gl.uniform1f(P1.u.sel,sel&&b.p===sel?1:0);gl.uniform1f(P1.u.dim,sel&&b.p!==sel&&!wat(b)?1:0);gl.uniform1f(P1.u.al,wat(b)?.42*(1-S.peel)*(sel?.5:1):thru&&b.ground?.22:1);gl.drawArrays(gl.TRIANGLES,b.v0,b.vn)};
 bind(P1,B1,28);mix();solid.forEach(face);
 bind(P2,B2,12);for(const b of solid){const z=zz(b),on=sel&&b.p===sel;up(P2,b);gl.uniform2f(P2.u.z,z[0],z[1]);gl.uniform4f(P2.u.c,...(on?[.62,.23,.06,1]:[.09,.13,.19,sel?.28:b.p?.62:.3]));gl.drawArrays(gl.LINES,b.e0,b.en)}
 if(WT){for(const[i,cols]of[[0,WT.IN],[1,WT.OUT]]){const v=water(cols,i);gl.bindBuffer(gl.ARRAY_BUFFER,B3);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);bind(P1,B3,28);mix();gl.uniform1f(P1.u.fl,u2());gl.uniform2f(P1.u.oy,0,99);gl.uniform1f(P1.u.pl,0);gl.uniform2f(P1.u.z,-.02,.02-LEN*S.len);gl.uniform3fv(P1.u.c,hex(WT.C[i]));gl.uniform1f(P1.u.k,9);gl.uniform1f(P1.u.sel,0);gl.uniform1f(P1.u.dim,0);gl.uniform1f(P1.u.al,sel?.22:.5);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,v.length/7);gl.enable(gl.CULL_FACE);gl.depthMask(true)}
  if(thru){bind(P1,B1,28);mix();gl.depthMask(false);for(const b of BODY)if(b.ground){face(b);}gl.depthMask(true)}}
 else if(S.peel<.98){bind(P1,B1,28);mix();gl.depthMask(false);BODY.filter(wat).forEach(face);gl.depthMask(true)}
 /* 번호 자리 */
 const r=W<620?12:14,put=[];
 for(const l of LAB){const b=BODY[l[5]],z=zz(b)[0]+.02,o=oy(b)[0],a=prj(X(l[1]),Y(l[2])+o,z),q=prj(X(l[3]),Y(l[4])+o,z);put.push({l,a,q:[q[0],q[1]],own:l[1]===l[3]&&l[2]===l[4]})}
 for(let n=0;n<40;n++)for(let i=0;i<put.length;i++)for(let j=i+1;j<put.length;j++){const A=put[i].q,B=put[j].q,dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||.01,m=r*2+3;if(d<m){const k=(m-d)/2/d;A[0]-=dx*k;A[1]-=dy*k;B[0]+=dx*k;B[1]+=dy*k}}
 for(const{l,a,q}of put){const on=l[0]===sel;q[0]=Math.max(r+4,Math.min(W-r-4,q[0]));q[1]=Math.max(r+4,Math.min(H-r-4,q[1]));
  l.b.classList.toggle('on',on);l.b.style.opacity=sel&&!on?.75:1;l.g.setAttribute('class',on?'on':sel?'off':'');
  const ln=l.g.firstChild,c=l.g.lastChild,far=Math.hypot(a[0]-q[0],a[1]-q[1])>r;l.g.style.display=far?'':'none';ln.setAttribute('x1',q[0]);ln.setAttribute('y1',q[1]);ln.setAttribute('x2',a[0]);ln.setAttribute('y2',a[1]);c.setAttribute('cx',a[0]);c.setAttribute('cy',a[1]);
  const w=on?l.b.offsetWidth:r*2,x=Math.max(4,Math.min(W-w-4,q[0]-r));l.b.style.transform=`translate(${x}px,${q[1]-r}px)`}
 for(const[e,x,y,dz,rt]of[[sea,...MD.SIDE[0].slice(1,3),.4,0],[lake,...MD.SIDE[1].slice(1,3),MD.SIDE[1][3]||.8,1]]){const q=prj(X(x),Y(y),-LEN*S.len*dz),w=e.offsetWidth,lx=Math.max(6,Math.min(W-w-6,q[0]-(rt?w:0))),ly=q[1]-12,cl=put.some(({q:c})=>c[0]>lx-r-2&&c[0]<lx+w+r+2&&c[1]>ly-r&&c[1]<ly+24+r);e.style.transform=`translate(${lx}px,${ly}px)`;e.style.opacity=cl||WT&&(rt?S.yaw<-.95:S.yaw>.6)?0:(WT?1:1-S.peel)*(S.len>.5?1:0)}
 if(WT&&S.peel>.5&&!still&&!busy)req()}   /* 물이 흐르는 동안만 계속 그린다 */
function req(){if(!raf)raf=requestAnimationFrame(draw)}
function halt(){cancelAnimationFrame(anim);busy=false}
function go(to,ms=700){halt();if(still||ms===0){Object.assign(S,to);req();return}const from={...S},t0=performance.now();busy=true;
 const step=t=>{if(dead)return;const u=Math.min(1,(t-t0)/ms),e=u<.5?4*u**3:1-(-2*u+2)**3/2;for(const k in to)S[k]=from[k]+(to[k]-from[k])*e;if(u===1)busy=false;draw();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}


/* ---- 목록과 설명 ---- */
const list=$('list');
list.innerHTML=PARTS.map(([n,t,c,d,s,g])=>`<li data-n="${n}"><button type="button" aria-expanded="false"><span class="m3-n">${n}</span>${t}<span class="m3-sw" style="background:${c}"></span></button><div class="m3-d" hidden><p>${d}</p>${s?`<p class="muted">${s}</p>`:''}${g.map(([i,x])=>`<a class="btn outline" href="#/s/${MD.VOL}-${i}"><span>${i.split('?')[0]} ${x}</span><span aria-hidden="true">›</span></a>`).join('')}</div></li>`).join('');
list.onclick=e=>{const b=e.target.closest('li>button');if(b)pick(+b.parentNode.dataset.n)};
function pick(n){sel=n===sel?0:n;for(const li of list.children){const on=+li.dataset.n===sel;li.classList.toggle('on',on);li.firstChild.setAttribute('aria-expanded',on);li.lastChild.hidden=!on;
  if(on){const p=$('panel'),y=li.getBoundingClientRect().top-p.getBoundingClientRect().top+p.scrollTop-8;if(p.scrollTo&&!still)p.scrollTo({top:y,behavior:'smooth'});else p.scrollTop=y}}
 $('hint').hidden=true;req()}

/* ---- 돌리기·확대·누르기 ---- */
const pts=new Map();let moved=0,pin=0,mid=null;
const press=(a,b)=>{$('bIso').setAttribute('aria-pressed',a);$('bFront').setAttribute('aria-pressed',b)};
cv.onpointerdown=e=>{halt();if(WT&&S.peel!==+isOn())go({peel:+isOn()},3200*Math.abs(S.peel-isOn()));cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;pin=0;mid=null;cv.classList.add('drag')};
cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 if(pts.size===1){if(moved<6)return;press(false,false);S.yaw=Math.max(-1.1,Math.min(1.1,S.yaw-dx*.007));S.pit=Math.max(0,Math.min(1.4,S.pit+dy*.007))}
 else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pin)zoom(d/pin);if(mid){S.px+=(m[0]-mid[0])/W*2;S.py-=(m[1]-mid[1])/H*2;lim()}pin=d;mid=m}
 req()};
cv.onpointerup=cv.onpointercancel=e=>{const tap=e.type==='pointerup'&&pts.size===1&&moved<6;pts.delete(e.pointerId);pin=0;mid=null;if(!pts.size)cv.classList.remove('drag');if(tap){const r=cv.getBoundingClientRect(),n=hit(e.clientX-r.left,e.clientY-r.top);if(n>0)pick(n);else if(sel)pick(sel)}};
const lim=()=>{const m=Math.max(0,S.zoom-1)*1.0;S.px=Math.max(-m,Math.min(m,S.px));S.py=Math.max(-m,Math.min(m,S.py))};
function zoom(k){S.zoom=Math.max(1,Math.min(5,S.zoom*k));lim();req()}
cv.onwheel=e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/W*2-1,y=1-(e.clientY-r.top)/H*2,z0=S.zoom;zoom(Math.exp(-e.deltaY*.0015));const k=S.zoom/z0;S.px=x-(x-S.px)*k;S.py=y-(y-S.py)*k;lim()};
function hit(sx,sy){const x=sx/W*2-1,y=1-sy/H*2,{R,U,D,asp}=Mi,d=[0,1,2].map(i=>R[i]*x*asp/F+U[i]*y/F-D[i]);let best=1e9,n=0;
 for(const b of BODY){if(b.k===9||MD.THRU&&MD.THRU.includes(sel)&&b.ground)continue;const z=zz(b),oo=oy(b);for(let i=b.v0;i<b.v0+b.vn;i+=3){const g=o=>{const y=V[(i+o)*7+1],t=V[(i+o)*7+2];return[V[(i+o)*7],y+(y<oo[1]?oo[0]:0),z[0]+(z[1]-z[0])*t]},a=g(0),e1=g(1).map((v,k)=>v-a[k]),e2=g(2).map((v,k)=>v-a[k]),
  h=[d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]],det=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(det<1e-9)continue;
  const s=cam.map((v,k)=>v-a[k]),u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/det;if(u<0||u>1)continue;const q=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]],v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/det;if(v<0||u+v>1)continue;
  const t=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])/det;if(t>.01&&t<best){best=t;n=b.p}}}return n}
cv.onkeydown=e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();press(false,false);S.yaw=Math.max(-1.1,Math.min(1.1,S.yaw+k[0]));S.pit=Math.max(0,Math.min(1.4,S.pit+k[1]));req()}else if(e.key==='+'||e.key==='=')zoom(1.25);else if(e.key==='-')zoom(.8)};
$('zi').onclick=()=>zoom(1.35);$('zo').onclick=()=>zoom(1/1.35);
/* 층 벗기기(방조제)·문 열기(배수갑문) */
const act=on=>{const b=$('bPeel');b.setAttribute('aria-pressed',on);b.textContent=ACT[on?1:0];if(ACT[2]){$('hint').textContent=on?ACT[2]:HINT;$('hint').hidden=!on}};
const home={zoom:1,px:0,py:0};
$('bIso').onclick=()=>{press(true,false);if(!WT)act(false);go({...ISO(),...home,peel:WT?+isOn():0})};
$('bFront').onclick=()=>{press(false,true);if(!WT)act(false);go({yaw:0,pit:0,...home,peel:WT?+isOn():0})};
const isOn=()=>$('bPeel').getAttribute('aria-pressed')==='true';
$('bPeel').onclick=()=>{const on=!isOn();act(on);if(WT){go({peel:on?1:0},still?0:3200);return}press(!on,false);go({peel:on?1:0,...home,...(on?{yaw:MD.PEEL[0],pit:MD.PEEL[1]}:ISO())},1100)};

/* ---- 크기 맞춤·처음 펼치기 ---- */
function size(){if(dead)return;const r=$('stage').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);draw()}
let ro=null;if(window.ResizeObserver){ro=new ResizeObserver(size);ro.observe($('stage'))}else window.addEventListener('resize',size);
size();go({...ISO(),len:1},1300);
return()=>{dead=true;cancelAnimationFrame(anim);cancelAnimationFrame(raf);if(ro)ro.disconnect();else window.removeEventListener('resize',size);const x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}
return{open,MODELS}})();
