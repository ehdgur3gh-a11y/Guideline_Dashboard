/* 3D로 보기: 원문 단면 그림을 입체로 돌려 보고, 부위를 누르면 이름·설명·관련 절이 나온다.
   '3D로 보기'를 누를 때만 app.js가 불러온다(외부 라이브러리 없음, WebGL). 단면 좌표는 원문 그림(2배 크기)의 화소 자리.
   길이 방향 모양·색·무늬·물 높이는 이해를 돕는 것 — 치수가 아니다. 새 그림은 MODELS에 더하고 app.js의 HAS_3D에 적는다. */
window.KRC_3D=(()=>{'use strict';
const MODELS={
'4-4.4.1/5':{
VOL:4,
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
/* 덩어리: p=부위, k=무늬(0 큰돌 1 조약돌 2 자갈 3 흙 4 풀 5 매트 6 도로 7 지반 9 물), f=벗길 때 앞면이 물러나는 비율, q=단면 좌표 */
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
SRC:'단면 모양은 원문 [그림 4.4.1]을 따라 그렸습니다. 길이 방향 모양, 재료의 색과 무늬, 물 높이는 이해를 돕기 위해 넣은 것이며 치수로 쓸 수 없습니다.'}};
const LEN=11,X=x=>(x-1085)/100,Y=y=>(458-y)/100,hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const VS=`attribute vec3 p;attribute vec3 n;attribute float s;uniform mat4 m;uniform vec2 z;varying vec3 vn;varying vec2 uv;varying float h;
void main(){float zz=mix(z.x,z.y,p.z);vn=n;uv=abs(n.z)>.5?p.xy:vec2(s,zz);h=p.y;gl_Position=m*vec4(p.xy,zz,1.);}`;
const FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 vn;varying vec2 uv;varying float h;uniform vec3 c;uniform float k,dim,sel,al;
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
 vec3 n=normalize(vn);float l=abs(n.z)>.5?.98:.56+.5*max(dot(n,normalize(vec3(-.35,.9,.3))),0.);
 q*=l;float g=dot(q,vec3(.3,.59,.11));q=mix(q,vec3(.80+.14*g),dim*.86);
 q=mix(q,q*1.08+vec3(.05,.015,0.),sel);
 gl_FragColor=vec4(q*al,al);}`;
const LV=`attribute vec3 p;uniform mat4 m;uniform vec2 z;void main(){gl_Position=m*vec4(p.xy,mix(z.x,z.y,p.z),1.);gl_Position.z-=.0012*gl_Position.w;}`;
const LF=`precision mediump float;uniform vec4 c;void main(){gl_FragColor=vec4(c.rgb*c.a,c.a);}`;

/** root 안에 그린다. 돌려주는 함수를 부르면 멈추고 그림판을 놓아준다 */
function open(root,key){
const MD=MODELS[key],{PARTS,LAB}=MD,BODY=MD.BODY.map(b=>({...b})),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let dead=false;
root.innerHTML=`<div class="m3-stage" data-m="stage"><canvas data-m="c" tabindex="0" role="img" aria-label="입체 그림. 화살표 키로 돌리고 +, − 키로 크기를 바꿉니다. 부위 설명은 옆 목록에 있습니다."></canvas>
<svg class="m3-lead" data-m="lead" aria-hidden="true"></svg><div class="m3-labs" data-m="labs"></div>
<p class="m3-hint" data-m="hint">끌면 돌아가고, 부위를 누르면 설명이 나옵니다</p>
<div class="m3-tools"><button class="btn" data-m="bIso" type="button" aria-pressed="true">입체</button><button class="btn" data-m="bFront" type="button" aria-pressed="false">정면</button><button class="btn" data-m="bPeel" type="button" aria-pressed="false">층 벗기기</button><span class="m3-zoom"><button class="btn sq" data-m="zo" type="button" aria-label="축소">−</button><button class="btn sq" data-m="zi" type="button" aria-label="확대">+</button></span></div></div>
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
const V=[],E=[];   /* 면: x,y,앞뒤(0/1),nx,ny,nz,s  선: x,y,앞뒤 */
for(const b of BODY){let p=[];for(let i=0;i<b.q.length;i+=2)p.push([X(b.q[i]),Y(b.q[i+1])]);if(area(p)<0)p.reverse();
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

/* ---- WebGL ---- */
const cv=$('c'),gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
let P1,P2,B1,B2;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}const a={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){const n=gl.getActiveAttrib(p,i).name;a[n]=gl.getAttribLocation(p,n)}return{p,u,a}}
function buf(d){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b}
function glInit(){gl.getExtension('OES_standard_derivatives');P1=prog(VS,FS);P2=prog(LV,LF);B1=buf(V);B2=buf(E)}
let ok=!!gl;if(gl)try{glInit()}catch(e){ok=false}
if(!ok){root.classList.add('m3-off');const e=document.createElement('p');e.className='m3-err';e.textContent='이 기기에서는 입체 그림을 그릴 수 없습니다. 부위 설명은 목록에서 볼 수 있습니다.';$('stage').append(e)}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{if(!dead){glInit();req()}});

/* ---- 카메라 ---- */
const S={yaw:0,pit:0,zoom:1,peel:0,len:.02,px:0,py:0};
let W=1,H=1,sel=0,M,Mi,cam,anim=0,raf=0;
const ISO=()=>W<620?{yaw:-.46,pit:.5}:{yaw:-.6,pit:.38};
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const F=1/Math.tan(.24);
function view(){const cy=Math.cos(S.yaw),sy=Math.sin(S.yaw),cp=Math.cos(S.pit),sp=Math.sin(S.pit),L=LEN*S.len,
 R=[cy,0,-sy],U=[-sy*sp,cp,-cy*sp],D=[sy*cp,sp,cy*cp],T=[0,1.35,-L/2],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 /* 전체가 꼭 들어오는 거리 */
 const asp=W/H,mx=W<620?.95:.93,my=W<620?.72:.78,box=[];
 for(const[x,y]of[[-11.45,-.9],[11.45,-.9],[-11.45,1.58],[11.45,.58],[-2.6,3.78],[-.6,3.78]])for(const z of[0,-L])box.push([x,y,z]);
 let d;for(let i=0;i<4;i++){d=5;const q=box.map(p=>{const v=p.map((t,k)=>t-T[k]);return[dot(v,R),dot(v,U),dot(v,D)]});for(const[a,b,c]of q)d=Math.max(d,c+Math.abs(a)*F/(asp*mx),c+Math.abs(b)*F/my);
  const mm=k=>{const t=q.map(v=>v[k]/(d-v[2]));return(Math.min(...t)+Math.max(...t))/2*d},ox=mm(0),oy=mm(1);for(let k=0;k<3;k++)T[k]+=R[k]*ox+U[k]*oy}
 d/=S.zoom;
 const pan=d/F,t=T.map((v,i)=>v-R[i]*S.px*pan*asp+U[i]*(S.py-.02)*pan*-1);
 cam=t.map((v,i)=>v+D[i]*d);
 const vm=[R[0],U[0],D[0],0,R[1],U[1],D[1],0,R[2],U[2],D[2],0,-dot(R,cam),-dot(U,cam),-dot(D,cam),1],n=Math.max(.3,d-22),f=d+30;
 M=mul([F/asp,0,0,0,0,F,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],vm);Mi={R,U,D,asp}}
const zz=b=>[-b.f*S.peel*LEN*S.len*.92,-LEN*S.len];
const prj=(x,y,z)=>{const c=[0,1,3].map(r=>M[r]*x+M[4+r]*y+M[8+r]*z+M[12+r]);return[(c[0]/c[2]*.5+.5)*W,(.5-c[1]/c[2]*.5)*H]};

/* ---- 번호 ---- */
const labs=$('labs'),lead=$('lead'),NS='http://www.w3.org/2000/svg';
for(const l of LAB){const b=document.createElement('button');b.type='button';b.className='lab';b.tabIndex=-1;b.innerHTML=l[0]+'<span>'+PARTS[l[0]-1][1]+'</span>';b.onclick=()=>pick(l[0]);labs.append(b);l.b=b;
 const g=document.createElementNS(NS,'g'),ln=document.createElementNS(NS,'line'),c=document.createElementNS(NS,'circle');c.setAttribute('r',2.6);g.append(ln,c);lead.append(g);l.g=g}
const sea=document.createElement('div'),lake=document.createElement('div');sea.className=lake.className='side';sea.textContent=MD.SIDE[0][0];lake.textContent=MD.SIDE[1][0];labs.append(sea,lake);

function draw(){raf=0;if(dead||!gl||gl.isContextLost())return;view();
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const wat=b=>b.k===9,solid=BODY.filter(b=>!wat(b)),bind=(P,B,st)=>{gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,B);for(let i=0;i<4;i++)gl.disableVertexAttribArray(i);
  for(const[n,c,o]of[['p',3,0],['n',3,12],['s',1,24]])if(n in P.a){gl.enableVertexAttribArray(P.a[n]);gl.vertexAttribPointer(P.a[n],c,gl.FLOAT,false,st,o)}gl.uniformMatrix4fv(P.u.m,false,M)};
 const face=b=>{const z=zz(b);gl.uniform2f(P1.u.z,z[0],z[1]);gl.uniform3fv(P1.u.c,b.col);gl.uniform1f(P1.u.k,b.k);gl.uniform1f(P1.u.sel,sel&&b.p===sel?1:0);gl.uniform1f(P1.u.dim,sel&&b.p!==sel&&!wat(b)?1:0);gl.uniform1f(P1.u.al,wat(b)?.42*(1-S.peel)*(sel?.5:1):1);gl.drawArrays(gl.TRIANGLES,b.v0,b.vn)};
 bind(P1,B1,28);solid.forEach(face);
 bind(P2,B2,12);for(const b of solid){const z=zz(b),on=sel&&b.p===sel;gl.uniform2f(P2.u.z,z[0],z[1]);gl.uniform4f(P2.u.c,...(on?[.62,.23,.06,1]:[.09,.13,.19,sel?.28:b.p?.62:.3]));gl.drawArrays(gl.LINES,b.e0,b.en)}
 if(S.peel<.98){bind(P1,B1,28);gl.depthMask(false);BODY.filter(wat).forEach(face);gl.depthMask(true)}
 /* 번호 자리 */
 const r=W<620?12:14,put=[];
 for(const l of LAB){const b=BODY[l[5]],z=zz(b)[0]+.02,a=prj(X(l[1]),Y(l[2]),z),q=prj(X(l[3]),Y(l[4]),z);put.push({l,a,q:[q[0],q[1]],own:l[1]===l[3]&&l[2]===l[4]})}
 for(let n=0;n<40;n++)for(let i=0;i<put.length;i++)for(let j=i+1;j<put.length;j++){const A=put[i].q,B=put[j].q,dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||.01,m=r*2+3;if(d<m){const k=(m-d)/2/d;A[0]-=dx*k;A[1]-=dy*k;B[0]+=dx*k;B[1]+=dy*k}}
 for(const{l,a,q}of put){const on=l[0]===sel;q[0]=Math.max(r+4,Math.min(W-r-4,q[0]));q[1]=Math.max(r+4,Math.min(H-r-4,q[1]));
  l.b.classList.toggle('on',on);l.b.style.opacity=sel&&!on?.75:1;l.g.setAttribute('class',on?'on':sel?'off':'');
  const ln=l.g.firstChild,c=l.g.lastChild,far=Math.hypot(a[0]-q[0],a[1]-q[1])>r;l.g.style.display=far?'':'none';ln.setAttribute('x1',q[0]);ln.setAttribute('y1',q[1]);ln.setAttribute('x2',a[0]);ln.setAttribute('y2',a[1]);c.setAttribute('cx',a[0]);c.setAttribute('cy',a[1]);
  const w=on?l.b.offsetWidth:r*2,x=Math.max(4,Math.min(W-w-4,q[0]-r));l.b.style.transform=`translate(${x}px,${q[1]-r}px)`}
 for(const[e,x,y,rt]of[[sea,...MD.SIDE[0].slice(1),0],[lake,...MD.SIDE[1].slice(1),1]]){const q=prj(X(x),Y(y),-LEN*S.len*(rt?.8:.4)),w=e.offsetWidth,lx=Math.max(6,Math.min(W-w-6,q[0]-(rt?w:0))),ly=q[1]-12,cl=put.some(({q:c})=>c[0]>lx-r-2&&c[0]<lx+w+r+2&&c[1]>ly-r&&c[1]<ly+24+r);e.style.transform=`translate(${lx}px,${ly}px)`;e.style.opacity=cl?0:(1-S.peel)*(S.len>.5?1:0)}}
function req(){if(!raf)raf=requestAnimationFrame(draw)}
function go(to,ms=700){cancelAnimationFrame(anim);if(still||ms===0){Object.assign(S,to);req();return}const from={...S},t0=performance.now();
 const step=t=>{if(dead)return;const u=Math.min(1,(t-t0)/ms),e=u<.5?4*u**3:1-(-2*u+2)**3/2;for(const k in to)S[k]=from[k]+(to[k]-from[k])*e;draw();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}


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
cv.onpointerdown=e=>{cancelAnimationFrame(anim);cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;pin=0;mid=null;cv.classList.add('drag')};
cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
 if(pts.size===1){if(moved<6)return;press(false,false);S.yaw=Math.max(-1.1,Math.min(1.1,S.yaw-dx*.007));S.pit=Math.max(0,Math.min(1.4,S.pit+dy*.007))}
 else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pin)zoom(d/pin);if(mid){S.px+=(m[0]-mid[0])/W*2;S.py-=(m[1]-mid[1])/H*2;lim()}pin=d;mid=m}
 req()};
cv.onpointerup=cv.onpointercancel=e=>{const tap=e.type==='pointerup'&&pts.size===1&&moved<6;pts.delete(e.pointerId);pin=0;mid=null;if(!pts.size)cv.classList.remove('drag');if(tap){const r=cv.getBoundingClientRect(),n=hit(e.clientX-r.left,e.clientY-r.top);if(n>0)pick(n);else if(sel)pick(sel)}};
const lim=()=>{const m=Math.max(0,S.zoom-1)*1.0;S.px=Math.max(-m,Math.min(m,S.px));S.py=Math.max(-m,Math.min(m,S.py))};
function zoom(k){S.zoom=Math.max(1,Math.min(5,S.zoom*k));lim();req()}
cv.onwheel=e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/W*2-1,y=1-(e.clientY-r.top)/H*2,z0=S.zoom;zoom(Math.exp(-e.deltaY*.0015));const k=S.zoom/z0;S.px=x-(x-S.px)*k;S.py=y-(y-S.py)*k;lim()};
function hit(sx,sy){const x=sx/W*2-1,y=1-sy/H*2,{R,U,D,asp}=Mi,d=[0,1,2].map(i=>R[i]*x*asp/F+U[i]*y/F-D[i]);let best=1e9,n=0;
 for(const b of BODY){if(b.k===9)continue;const z=zz(b);for(let i=b.v0;i<b.v0+b.vn;i+=3){const g=o=>[V[(i+o)*7],V[(i+o)*7+1],z[V[(i+o)*7+2]]],a=g(0),e1=g(1).map((v,k)=>v-a[k]),e2=g(2).map((v,k)=>v-a[k]),
  h=[d[1]*e2[2]-d[2]*e2[1],d[2]*e2[0]-d[0]*e2[2],d[0]*e2[1]-d[1]*e2[0]],det=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(det<1e-9)continue;
  const s=cam.map((v,k)=>v-a[k]),u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/det;if(u<0||u>1)continue;const q=[s[1]*e1[2]-s[2]*e1[1],s[2]*e1[0]-s[0]*e1[2],s[0]*e1[1]-s[1]*e1[0]],v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/det;if(v<0||u+v>1)continue;
  const t=(e2[0]*q[0]+e2[1]*q[1]+e2[2]*q[2])/det;if(t>.01&&t<best){best=t;n=b.p}}}return n}
cv.onkeydown=e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();press(false,false);S.yaw=Math.max(-1.1,Math.min(1.1,S.yaw+k[0]));S.pit=Math.max(0,Math.min(1.4,S.pit+k[1]));req()}else if(e.key==='+'||e.key==='=')zoom(1.25);else if(e.key==='-')zoom(.8)};
$('zi').onclick=()=>zoom(1.35);$('zo').onclick=()=>zoom(1/1.35);
$('bIso').onclick=()=>{press(true,false);$('bPeel').setAttribute('aria-pressed',false);$('bPeel').textContent='층 벗기기';go({peel:0,...ISO(),zoom:1,px:0,py:0})};
$('bFront').onclick=()=>{press(false,true);$('bPeel').setAttribute('aria-pressed',false);$('bPeel').textContent='층 벗기기';go({yaw:0,pit:0,zoom:1,px:0,py:0,peel:0})};
$('bPeel').onclick=()=>{const on=$('bPeel').getAttribute('aria-pressed')!=='true';$('bPeel').setAttribute('aria-pressed',on);$('bPeel').textContent=on?'층 덮기':'층 벗기기';press(!on,false);go({peel:on?1:0,zoom:1,px:0,py:0,...(on?{yaw:.42,pit:.62}:ISO())},1100)};


/* ---- 크기 맞춤·처음 펼치기 ---- */
function size(){if(dead)return;const r=$('stage').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);draw()}
let ro=null;if(window.ResizeObserver){ro=new ResizeObserver(size);ro.observe($('stage'))}else window.addEventListener('resize',size);
size();go({...ISO(),len:1},1300);
return()=>{dead=true;cancelAnimationFrame(anim);cancelAnimationFrame(raf);if(ro)ro.disconnect();else window.removeEventListener('resize',size);const x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}
return{open,MODELS}})();
