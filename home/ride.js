// 우리 집 꾸미기의 탈것과 동네 주민. 탈것은 앞이 +z, 주민의 자리는 서버 시각으로 정해져 두 화면에서 같다
import {T,B,LIT,GLOW,buddy} from './models.js?v=13';
import {carOf} from './trip.js?v=13';
import * as RD from './world.js?v=13';
const Q=Math.PI/2,INK='#3b333d',GY='#b9bcc8';
const part=f=>{const b=new B;f(b);const g=new T.Group,m=new T.Mesh(B.merge(b.a),LIT);g.add(m);if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));return g};
const COLS=[['#73c6ba','#4f9f95'],['#f2a0b5','#d2708c']];
// 걷기 0, 자전거 1, 오토바이 2, 차 3. 앉는 자리는 [운전하는 사람, 뒤나 옆에 타는 사람]
export const SEAT=[null,[[0,.92,-.5],[0,1.02,-1.25]],[[0,.98,-.35],[0,1.06,-1.15]],[[.6,.98,-.45],[-.6,.98,-.45]]];
export const NAME=['걷기','자전거','오토바이','차'],MAX=[6.8,13,22,26];
export function make(m,c){const [M,D]=COLS[c];
  if(m===3){const g=new T.Group,q=carOf(M,D);q.rotation.y=-Q;g.add(q);g.userData.w=[];return g}
  const g=new T.Group,w=[];
  if(m===1){g.add(part(b=>{const r=(x,y,z,l,a,c=M,t=.055)=>b.cyl(x,y-l/2,z,t,l,c,t,{x:a},8);r(0,.95,.25,1.25,1.15);r(0,.72,-.1,1.05,-.45);r(0,.85,.72,.95,-.3);r(.06,.52,-.62,1,1.5,M,.04);r(0,.8,-.72,1.05,.75,M,.04);b.box(0,1.28,-.35,.3,.12,.55,'#7d5338',.06);b.cyl(0,1.4,.58,.045,.9,INK,.045,{z:Q},8);b.box(0,1.15,1.05,.62,.42,.45,'#c98f5c',.06);b.box(0,1.06,-1.1,.5,.08,.9,INK,.03);b.cyl(0,.35,-.15,.16,.06,GY,.16,{z:Q},12);b.ball(0,1.15,1.3,.1,.1,.06,'#fff3b8',{g:1})}));
    for(const z of [.95,-.95]){const q=part(b=>{b.ring(0,0,0,.55,.06,INK,{y:Q});for(let k=0;k<4;k++)b.cyl(0,-.5,0,.018,1,GY,.018,{x:k*Q/2},5);b.cyl(0,-.08,0,.07,.16,GY,.07,{z:Q},8)});q.position.set(0,.58,z);w.push(q);g.add(q)}}
  else{g.add(part(b=>{b.box(0,.55,-.1,.5,.42,1.3,INK,.14);b.box(0,.95,.35,.55,.42,.8,M,.18);b.box(0,.98,-.65,.5,.2,1.3,'#5a4038',.09);b.box(0,.9,-1.25,.5,.25,.4,M,.1);b.cyl(0,.5,.95,.07,1.25,GY,.07,{x:-.35},8);b.cyl(0,1.5,.6,.05,1.15,INK,.05,{z:Q},8);b.ball(0,1.28,.98,.2,.2,.15,'#fff3b8',{g:1});b.ball(0,1,-1.48,.12,.09,.05,'#ff5a5a',{g:1});for(const i of [-1,1]){b.cyl(i*.32,.42,-.75,.09,1.2,GY,.09,{x:Q},10);b.ball(i*.52,1.75,.62,.12,.09,.03,GY)}b.box(0,1.45,.85,.5,.45,.05,'#cfeaf5',.02,{x:-.4})}));
    for(const z of [1.1,-1.05]){const q=part(b=>{b.ring(0,0,0,.42,.15,INK,{y:Q});b.cyl(0,-.1,0,.24,.2,GY,.24,{z:Q},10)});q.position.set(0,.55,z);w.push(q);g.add(q)}}
  g.userData.w=w;return g}
/* ---------- 동네 주민 ---------- */
// 겉모습 번호는 core.js의 LOOK: 종류, 머리 모양, 머리 색, 눈, 피부, 윗옷, 윗옷 색, 아래옷, 아래옷 색, 모자, 장식
export const FOLK=[
  ['귤이 할망','83010130401',[-38,30],['어서 와! 우리 밭 귤이 잘 익었져.','바람 부는 날엔 오름이 최고여.','둘이 사이좋게 지내는 게 제일이주.']],
  ['하루','00021010220',[22,31],['안녕! 새로 이사 온 집 맞지? 정문이 참 예뻐.','나는 매일 바다까지 산책해.','저쪽 길로 가면 등대가 나와.']],
  ['동백','20041032120',[96,2],['오늘은 어디로 놀러 가?','한라산 꼭대기에 물이 고여 있대. 본 적 있어?','오토바이로 해안도로 달리면 진짜 시원해.']],
  ['감자','10031042010',[-150,-20],['이 길로 쭉 올라가면 계곡이야.','고기는 숯불에 천천히 굽는 거야.','배고프다. 너도 배고프지?']],
  ['봄이','82110051300',[-404,-66],['유채꽃은 봄에 제일 노래.','여기서 사진 찍으면 잘 나와!','산방산은 가까이 가면 더 커 보여.']],
  ['녹두','40011021030',[-340,-198],['녹차 향 나지? 여기 앉아서 쉬다 가.','잎은 아침에 따야 맛있어.','차밭 사이로 걸으면 기분이 좋아져.']],
  ['파도','60001000320',[-352,-566],['물이 진짜 맑지? 저 앞이 비양도야.','모래성 지어 봤어? 둘이 하면 금방이야.','조개는 헤엄쳐서 가야 주울 수 있어.']],
  ['소라','81420060200',[-306,-562],['나는 물질을 해. 숨 오래 참기 대장이지.','오늘 파도는 잔잔한 편이야.','점심은 전복죽이야!']],
  ['모카','30051030040',[176,-528],['장 보러 왔어? 오늘은 채소가 싱싱해.','장보기 목록은 집에서 적어 두면 편해.','저녁에 뭐 해 먹을지 정했어?']],
  ['두부','50021011110',[214,-530],['시장 구경은 언제나 재밌어.','붕어빵은 머리부터 먹는 편이야?','나중에 우리 집에도 놀러 와.']],
  ['별이','70031052220',[700,-322],['일출봉에 올라가 봐. 바다가 다 보여.','새해 첫날엔 여기서 해를 봤어.','올라가는 길은 가파르니까 천천히!']],
  ['바람','84330072110',[404,-250],['말들이 풀 뜯는 거 보이지?','오름은 작은 산이야. 금방 올라가.','억새가 흔들리면 가을이 온 거야.']],
  ['산이','11031040030',[36,-256],['정상에 온 걸 축하해!','저기 고인 물이 백록담이야.','내려갈 때는 무릎을 조심해.']],
  ['등불','85210081300',[345,34],['밤이 되면 등대에 불이 들어와.','배들이 이 불빛을 보고 돌아와.','여기 바람이 섬에서 제일 세.']],
  ['콩이','21021022140',[-560,-262],['서쪽 노을이 정말 예뻐.','풍력발전기 세어 봤어? 여기저기 많아.','걸어서 섬 한 바퀴는 힘들걸?']],
  ['달래','83220091200',[290,-494],['시내로 가려면 저 길로 들어가.','지나가는 버스 조심해!','오늘 날씨 좋다, 그치?']]];
const G=FOLK.map((_,c)=>({c:c+2,g:null,x:0,z:0,rot:0,path:[],pose:'stand',wave:0})),hs=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const spot=(i,k)=>{const [x,z]=FOLK[i][2],a=hs(i,k)*6.283,r=1+hs(k,i+9)*4;return[x+Math.cos(a)*r,z+Math.sin(a)*r]};
// x,z는 세계 좌표에서 내가 있는 곳. me가 가까이 오면 멈춰서 바라본다
export function folk(x,z,t,now,dt,pose){for(const [i,a] of G.entries()){const [hx,hz]=FOLK[i][2],far=Math.hypot(hx-x,hz-z)>95;if(far){if(a.g)a.g.visible=false;continue}
    if(!a.g){a.g=buddy(FOLK[i][1]);a.g.traverse(o=>{if(o.isMesh)o.castShadow=true});RD.root.add(a.g);a.x=null}a.g.visible=true;
    const k=Math.floor(now/8000+i*.37),f=(now/8000+i*.37)%1,p=spot(i,k-1),q=spot(i,k),w=Math.min(1,f*2.4),X=p[0]+(q[0]-p[0])*w,Z=p[1]+(q[1]-p[1])*w,d=a.x===null?99:Math.hypot(a.x-x,a.z-z);
    if(d<3.6||a.talk>t){a.walk=false;let r=Math.atan2(x-a.x,z-a.z)-a.rot;r=Math.atan2(Math.sin(r),Math.cos(r));a.rot+=r*Math.min(1,dt*.01)}
    else if(a.x===null){a.x=X;a.z=Z}else{const dx=X-a.x,dz=Z-a.z,l=Math.hypot(dx,dz),m=dt*.003;a.walk=l>.1;if(a.walk){const r=Math.atan2(dx,dz)-a.rot;a.rot+=Math.atan2(Math.sin(r),Math.cos(r))*Math.min(1,dt*.01);a.x+=dx/l*Math.min(l,m);a.z+=dz/l*Math.min(l,m)}}
    a.y=RD.h(a.x,a.z);pose(a,t);a.g.position.set(a.x,a.y,a.z);a.g.rotation.set(0,a.rot,0)}}
export const nearFolk=(x,z)=>{let b=-1,bd=3.3;G.forEach((a,i)=>{if(a.g?.visible){const d=Math.hypot(a.x-x,a.z-z);if(d<bd){bd=d;b=i}}});return b};
export const folkAt=i=>G[i];
