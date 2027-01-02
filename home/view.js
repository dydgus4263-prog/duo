// 우리 집 꾸미기의 입체 화면: 카메라, 물건, 걸어 다니는 토끼와 곰, 무엇을 눌렀는지 찾기
import {T,item,remake,buddy,env,phase,HANG,mix} from './models.js?v=14';
import * as HS from './house.js?v=14';
import * as SK from './sky.js?v=14';
import * as TR from './trip.js?v=14';
import * as RD from './world.js?v=14';
import * as RI from './ride.js?v=14';
import * as WI from './wild.js?v=14';
const C=CORE,Q=Math.PI/2,WH=6.5,LX=36,LZ=26,ctr=HS.ctr;
const cv=document.getElementById('cv');
let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:false})}catch{}
export const ok=!!gl;
export const V={az:.42,el:.7,z:1,focus:-1,edit:false,hide:'',onframe:null,sound:null,me:0,mv:null,run:false,adapt:true};   // focus: 보고 있는 방, -1은 집 전체
if(ok){gl.outputColorSpace=T.SRGBColorSpace;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false}
const sc=new T.Scene,cam=new T.PerspectiveCamera(26,1,1,400),look=new T.Vector3(0,1,0),from=new T.Vector3;
const hemi=new T.HemisphereLight('#fff','#e8cfc0',1.9),sun=new T.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-25,right:25,top:22,bottom:-22,near:1,far:140});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.shadow.radius=3;
const pts=[0,1,2,3,4].map(()=>{const p=new T.PointLight('#ffcf8a',0,9,1.6);sc.add(p);return p});sc.add(hemi,sun,sun.target);
const things=new T.Group,marks=new T.Group;sc.add(HS.house,HS.ext,HS.around,things,marks,SK.sky,TR.root,TR.car,RD.root,RD.sky);
const OUT=C.OUT;let PL=0;export const place=()=>PL;                      // 지금 있는 곳: 0은 집, 4부터 6은 근교, 7은 섬 어디든
const far=r=>r>3?r:0,lot=r=>r>3&&r<OUT,Out=()=>PL===OUT;
// 화면의 좌표는 지금 있는 곳의 땅이 0이 되게 둔다. 섬은 늘 그 둘레에 이어져 있다
let seen=-1;function sights(){const [ox,oz]=RD.org(PL),a=A[V.me],x=(Out()?a.x:0)+ox,z=(Out()?a.z:0)+oz,hm=PL===0||Out()&&Math.hypot(x,z)<240;things.visible=HS.house.visible=hm;if(!hm)HS.ext.visible=false;else if(HS.R.t>0)HS.ext.visible=true;let b=0;if(!hm)for(const k of [4,5,6]){const [u,v]=RD.org(k);if(Math.hypot(u-x,v-z)<(PL===k?1:230))b=k}if(b!==seen){seen=b;TR.show(b)}if(b){const [u,v]=RD.org(b);TR.root.position.set(u-ox,0,v-oz)}TR.root.visible=!!b;TR.car.visible=hm&&!A.some(a=>a.at===OUT&&a.m===3&&a.g.visible)}
function show(r){PL=r;cam.fov=Out()?FOV:26;sc.fog=fog;RD.shift(r);HS.around.visible=false;if(Out())HS.R.to=1;sights();HS.R.now=true;const [x,z,a]=TR.PARK[0];TR.car.position.set(x,0,z);TR.car.rotation.set(0,a,0);SK.sky.position.set(0,0,0);SK.weather(env.w||0,!r);V.fol=null;const [u,v]=RD.org(r);RD.open(u,v+(r?0:10));backdrop();redraw()}
let dirty=3,shade=true;export const redraw=(s=true)=>{dirty=Math.max(dirty,2);if(s)shade=true};

let S=null;
/* ---------- 물건 ---------- */
const map=new Map;
export const topOf=(s,o,skip)=>{if(C.K(o.i)!=='s')return 0;const p=C.under(s,o,skip);if(p)return C.O(p.i).top||0;return s.it.some(q=>q.r===o.r&&C.K(q.i)==='r'&&C.hit(C.rect(q),C.rect(o)))?.06:0};
const Y=new T.Vector3(0,1,0);
// 벽 물건이 놓이는 곳: 방 가운데를 중심으로 돌린다
const onWall=(r,d,x,y,z)=>{const [cx,cz]=ctr(r);return new T.Vector3(x,y,z).applyAxisAngle(Y,d*Q).add(new T.Vector3(cx,0,cz))};
function lay0(g,o,y=0){const [w,h]=C.dim(o.i,o.d);g.rotation.y=o.d*Q;
  if(C.K(o.i)==='w')g.position.copy(onWall(o.r,o.d,o.x+w/2-6,.2+o.y+h/2,HS.wz(o.r,o.d)+.01));
  else g.position.set(C.OFF[o.r][0]+o.x+w/2-18,y,C.OFF[o.r][1]+o.y+h/2-13)}
export function sync(s){
  S=s;HS.shell(s);const want=far(s.av[V.me].r);if(!V.ready)show(want);else if(want!==PL)move(want);const seen=new Set;
  for(const o of s.it){if(o.u===V.hide)continue;seen.add(o.u);let m=map.get(o.u);
    if(!m){m={g:item(o.i,o.c,o.o),t:performance.now()};m.g.userData.u=o.u;map.set(o.u,m);things.add(m.g);m.k=o.i+o.c+o.o;if(m.fresh=V.ready)m.g.scale.setScalar(.01)}
    const k=o.i+o.c+o.o+(o.i==='cl'?tick:o.i==='wn'||o.i==='wb'?phase():o.i==='ap'?env.s:'');if(m.k!==k){remake(m.g,o.i,o.c,o.o);m.k=k}m.o=o;m.g.children[0].material=HS.MATS[o.r];if(m.g.userData.mv)m.g.userData.mv.children[0].material=HS.MATS[o.r];lay0(m.g,o,topOf(s,o))}
  for(const [u,m] of map)if(!seen.has(u)){things.remove(m.g);map.delete(u)}
  V.ready=true;lights();people();redraw();
}
/* ---------- 놓기 전 미리 보기와 표시 ---------- */
let gh=null,ghk='';const plate=(c,o)=>new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));
const pl=plate('#33b36b',.55),pe=plate('#f59ab4',.5);pl.renderOrder=2;marks.add(pl,pe);
function lay(p,o,y){const [w,h]=C.dim(o.i,o.d);p.visible=true;p.scale.set(w+.1,h+.1,1);if(C.K(o.i)==='w'){p.rotation.set(0,o.d*Q,0);p.position.copy(onWall(o.r,o.d,o.x+w/2-6,.2+o.y+h/2,HS.wz(o.r,o.d)+.04))}else{p.rotation.set(-Q,0,0);p.position.set(C.OFF[o.r][0]+o.x+w/2-18,y+.075,C.OFF[o.r][1]+o.y+h/2-13)}}
// g: 들고 있는 물건(아직 저장 안 됨), kids: 위에 올려진 것들
let kidG=[];
export function ghost(g,why='',kids=[]){
  const k=g?g.i+g.c+g.o+kids.map(q=>q.u):'';if(k!==ghk){if(gh)marks.remove(gh);for(const q of kidG)marks.remove(q);kidG=[];gh=g?item(g.i,g.c,g.o):null;if(gh)marks.add(gh);for(const q of kids){const m=item(q.i,q.c,q.o);kidG.push(m);marks.add(m)}ghk=k}
  pl.visible=false;if(g){const y=topOf(S,g,g.u);lay0(gh,g,y+.08);kids.forEach((q,i)=>lay0(kidG[i],q,(C.O(g.i).top||0)+.08));pl.material.color.set(why?'#e0334f':'#33b36b');lay(pl,g,y)}redraw()}
export function peer(u,c){const o=S?.it.find(q=>q.u===u);pe.visible=false;if(o){pe.material.color.set(c?'#2f63d6':'#d2355a');lay(pe,o,topOf(S,o))}redraw(false)}
pl.visible=pe.visible=false;

/* ---------- 빛 ---------- */
let tick='';
let sky=null,wk='';const backdrop=()=>{cv.parentElement.style.background=`linear-gradient(${sky.top},${sky.bot} ${Out()?30:55}%)`;fog.color.set(sky.bot);RD.tint(mix(sky.bot,'#ffffff',phase()===2?.1:.7))},fog={isFog:true,color:new T.Color,near:150,far:980};
// w: {h 시, m 분, sn 계절, wx 날씨}. 빛은 1분마다, 시계와 창문은 10분마다, 나무와 땅은 계절마다 바꾼다
export function clock(w){const m10=Math.floor(w.m/10)*10,t=w.h+':'+m10,a=w.h+':'+w.m+w.sn+w.wx;if(a===wk)return;wk=a;const sea=env.s!==w.sn;env.s=w.sn;env.w=w.wx;env.h=w.h;env.m=w.m;sky=SK.light(w.wx);const el=cv.parentElement;backdrop();el.dataset.n=phase();if(sea||!V.sea){V.sea=1;HS.season();seen=-1;sights();shade=true;const a=eye();RD.build(a[0],a[1],4,80)}SK.weather(w.wx,!PL);
  if(t!==tick||sea){env.m=m10;tick=t;if(S)sync(S)}else if(S)lights();redraw(false)}
const white=new T.Color('#fff'),warm=new T.Color(1.95,1.72,1.4);
function lights(){
  const p=phase();sky=sky||SK.light(0);hemi.intensity=sky.hi;hemi.color.set(sky.hc);hemi.groundColor.set(sky.hg);sun.intensity=sky.si;sun.color.set(sky.sc);
  const on=p===2&&S.rm.some((m,r)=>r<3&&m.l);HS.pane.color.set(on?'#ffe2a0':'#a9cfe0');HS.pane.emissive.set(on?'#f0a93c':'#000');
  HS.tintRooms(r=>p===2&&r<3&&S.rm[r].l?warm:white);
  const f=V.focus,l=S.it.filter(o=>o.o&&C.O(o.i).lit).sort((a,b)=>(b.r===f)-(a.r===f)).slice(0,pts.length),k=p===2?13:p===1?5:2;
  pts.forEach((q,i)=>{q.visible=p>0;q.intensity=0;if(!p)return;if(Out()){if(!i){q.intensity=k*2.2;q.color.set('#ffe9b8')}return}if(PL){const e=TR.LAMPS[PL][i];if(e){q.position.set(...e);q.intensity=k*1.6;q.color.set('#ffcf8a')}return}const o=l[i];if(!o)return;   // 낮에는 조명 계산을 아예 빼서 가볍게
    const g=map.get(o.u)?.g;if(!g)return;const [x,y,z]=C.O(o.i).lit;q.position.set(x,y,z+.15).applyEuler(g.rotation).add(g.position);q.intensity=o.r<3&&S.rm[o.r].l?k*.5:k;q.color.set(o.i==='tv'||o.i==='aq'||o.i==='ar'?'#a9dcff':o.i==='nh'?C.COL[o.c][1]:'#ffcf8a')});
}

/* ---------- 토끼와 곰 ---------- */
const A=[0,1].map(c=>({g:new T.Group,c,l:'',in:false,x:0,z:0,y:0,rot:0,path:[],pose:'stand',goal:'',t:0,at:-1,m:0,v:0,ox:0,oz:0}));
// 겉모습이 바뀌면 새로 만든다
function dress(a,l){if(a.l===l)return;a.l=l;a.g.traverse(o=>o.geometry?.dispose());sc.remove(a.g);const v=a.g.visible;a.g=buddy(l);a.g.visible=v;a.g.traverse(o=>{if(o.isMesh)o.castShadow=false});a.mr=-1;sc.add(a.g);redraw(false)}
// 그림자는 꾸밀 때만 다시 그리고, 걸어 다니는 둘은 발밑에 동그란 그림자를 둔다
const blob=new T.MeshBasicMaterial({color:'#2a1a14',transparent:true,opacity:.24,depthWrite:false});
for(const a of A){a.g.visible=false;a.sh=new T.Mesh(new T.PlaneGeometry(1.1,1.1),blob);a.sh.geometry=(()=>{const g=new T.CylinderGeometry(.5,.5,.001,20);return g})();a.sh.visible=false;sc.add(a.sh)}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),cell=(x,z)=>[cl(Math.floor(x+18),0,LX-1),cl(Math.floor(z+13),0,LZ-1)],NC=LX*LZ;
function bfs(s,from,r){const g=C.grid(s,r),d=new Int16Array(NC).fill(-1),pv=new Int16Array(NC).fill(-1),q=[from];d[from]=0;
  for(let i=0;i<q.length;i++){const a=q[i],x=a%LX,y=a/LX|0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+u,Y=y+v,b=Y*LX+X;if(X<0||Y<0||X>=LX||Y>=LZ||d[b]>=0||g[b]||!C.pass(x,y,X,Y,r))continue;if(u&&v&&(g[y*LX+X]||g[Y*LX+x]))continue;d[b]=d[a]+1;pv[b]=a;q.push(b)}}return{g,d,pv}}
export function seat(o,k){const z=C.O(o.i).seat[k],[w,h]=C.dim(o.i,o.d),p=new T.Vector3(z[0],0,z[1]).applyAxisAngle(Y,o.d*Q);return{x:C.OFF[o.r][0]+o.x+w/2-18+p.x,z:C.OFF[o.r][1]+o.y+h/2-13+p.z,y:z[2],pose:z[3],rot:(o.d+(z[4]||0))*Q}}
function target(s,c){const a=s.av[c];if(a.r===OUT)return{x:a.x-1000+.5,z:a.y-1000+.5,y:0,pose:'stand',rot:null,key:'o'+a.x+'.'+a.y+'.'+a.s,u:''};const o=a.u&&s.it.find(p=>p.u===a.u);if(o)return{...seat(o,a.s),key:JSON.stringify([a.u,a.s,o.r,o.x,o.y,o.d]),u:a.u};
  if(a.r>3&&a.s){const [x,z,y,pose,rot]=C.PLACES[a.r-4].sp[a.s-1];return{x,z,y,pose,rot,key:a.r+'s'+a.s,u:'p'+a.s}}
  // 서 있던 자리에 물건이 놓였으면 옆으로 비킨다
  const g=C.grid(s,a.r),b=s.av[1-c],[ox,oy]=C.off(a.r),[W2,H2]=C.size(a.r);let best=[a.x,a.y],bd=1e9;for(let x=0;x<W2;x++)for(let y=0;y<H2;y++)if(!g[(y+oy)*LX+x+ox]){const d=Math.hypot(x-a.x,y-a.y)+(c&&!b.u&&b.r===a.r&&b.x===x&&b.y===y?3:0);if(d<bd){bd=d;best=[x,y]}}
  return{x:best[0]+ox+.5-18,z:best[1]+oy+.5-13,y:0,pose:'stand',rot:null,key:a.r+best.join(),u:''}}
function people(){for(const a of A){const v=S.av[a.c],at=far(v.r);dress(a,S.u[a.c].l);if(a.at!==at)rebase(a,at);const on=S.u[a.c].d.length>0&&!V.edit&&seenAt(a);a.g.visible=on;if(!on){a.in=false;continue}if(at===OUT){if(!a.in){const t=target(S,a.c);Object.assign(a,{x:t.x,z:t.z,y:0,in:true,path:[],end:null,jump:null,goal:'',pose:'stand',rot:a.rot||0,v:0});a.rx=null}if(a.c!==V.me)a.m=S.av[a.c].s;continue}
  const t=target(S,a.c);if(!a.in){Object.assign(a,t,{in:true,path:[],end:null,jump:null,goal:t.key,pose:t.pose,rot:t.rot??V.az});continue}
  if(a.goal===t.key)continue;a.goal=t.key;if(a.c===V.me&&a.ctl&&!t.u){a.end=null;continue}a.ctl=false;a.end=t;
  const [cx,cy]=cell(a.x,a.z),from=cy*LX+cx,{g,d,pv}=bfs(S,from,v.r);let best=-1,bd=1e9;for(let i=0;i<NC;i++)if(d[i]>=0&&(!g[i]||i===from)){const e=Math.hypot(i%LX+.5-18-t.x,(i/LX|0)+.5-13-t.z)+d[i]*.01;if(e<bd){bd=e;best=i}}
  const p=[];for(let i=best;i>=0&&i!==from;i=pv[i])p.unshift([i%LX+.5-18,(i/LX|0)+.5-13]);a.path=p;if(a.pose!=='stand'){a.pose='stand';a.y=0}a.jump=null}}
function pose(a,t){const P=a.g.userData,mv=a.path.length>0||a.jump||a.walk,w=Math.sin(t*.011),br=Math.sin(t*.0022+a.c*2),set=(k,x,z=0)=>{P[k].rotation.x=x;P[k].rotation.z=z};
  P.root.position.set(0,0,0);P.root.rotation.set(0,0,0);P.body.scale.set(1,1+br*.012,1);P.head.rotation.set(0,0,br*.03);P.head.position.y=1.12+br*.012;
  if(mv){P.root.position.y=Math.abs(w)*.14;set('ll',w*.7);set('rl',-w*.7);set('la',-w*.6);set('ra',w*.6)}
  else if(a.pose==='sit'){P.root.position.y=-.3;set('ll',-1.45,.08);set('rl',-1.45,-.08);set('la',-.5,-.05);set('ra',-.5,.05);P.head.rotation.z=(a.pair||0)*.16+br*.03}
  else if(a.pose==='lie'){P.root.rotation.x=-Q;P.root.position.set(0,.42,1.05);set('ll',0);set('rl',0);set('la',0,-.2);set('ra',0,.2);P.head.rotation.z=(a.pair||0)*.12}
  else if(a.dance){const d=Math.sin(t*.006+a.c*Math.PI);P.root.position.y=Math.abs(d)*.12;P.root.rotation.y=d*.5;set('la',-2.2-d*.4,-.3);set('ra',-2.2+d*.4,.3);set('ll',d*.25);set('rl',-d*.25);P.head.rotation.z=d*.15}
  else{set('ll',0);set('rl',0);if(a.wave>t){set('la',0);set('ra',-2.7,.3+Math.sin(t*.016)*.35)}else{set('la',0);set('ra',0)}}}
// 바다: 물에 들어가면 가슴까지 잠겨 헤엄친다
export const inSea=(x,z,r=PL)=>r===4&&z<-3.4&&!(x>7&&x<10&&z>-13.5);
const deep=(x,z,r)=>inSea(x,z,r)?-1.05*Math.min(1,(-3.4-z)/2.2):r===4&&x>7&&x<10&&z<-2.8?.07:0;
const ripG=new T.TorusGeometry(1,.05,4,26),rip=A.map(()=>{const g=[0,1].map(()=>{const m=new T.Mesh(ripG,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6,depthWrite:false}));m.rotation.x=-Q;m.visible=false;sc.add(m);return m});return g});
function swim(a,t){const on=a.g.visible&&(a.gy||0)<-.35&&a.pose==='stand';rip[a.c].forEach((m,i)=>{m.visible=on;if(!on)return;const k=(t*.0006+i*.5+a.c*.3)%1;m.position.set(a.x+a.ox,-.2,a.z+a.oz);m.scale.setScalar(.55+k*1.1);m.material.opacity=.6*(1-k)});return on}
export const wave=c=>{A[c].wave=performance.now()+1800;redraw()};
function step(dt,t){let live=false;
  for(const a of A){if(!a.g.visible)continue;a.walk=false;{const p=RD.org(a.at),q=RD.org(PL);a.ox=p[0]-q[0];a.oz=p[1]-q[1]}if(a.at===OUT){live=true;roam(a,dt,t);continue}if(a.veh)a.veh.visible=false;
    if(a.c===V.me&&V.mv&&!V.edit){live=true;steer(a,dt,t);if(a.at===OUT)continue}
    else if(a.path.length){live=true;const [x,z]=a.path[0],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),m=dt*(a.path.length>14?.0085:.0058);a.y=0;if(d>.01)a.rot=turn(a.rot,Math.atan2(dx,dz),dt*.014);if(d<=m){a.x=x;a.z=z;a.path.shift()}else{a.x+=dx/d*m;a.z+=dz/d*m}}
    else if(a.end){const e=a.end;if(!a.jump)a.jump={x:a.x,z:a.z,y:a.y,t:0};const j=a.jump;j.t=Math.min(1,j.t+dt/(e.u?330:160));const k=j.t;a.x=j.x+(e.x-j.x)*k;a.z=j.z+(e.z-j.z)*k;a.y=j.y+(e.y-j.y)*k+(e.u?Math.sin(k*Math.PI)*.7:0);if(e.rot!==null)a.rot=turn(a.rot,e.rot,dt*.02);live=true;if(k===1){if(e.rot!==null)a.rot=e.rot;a.pose=e.pose;a.end=a.jump=null;V.arrive?.(a.c,e.u)}}
    const o=A[1-a.c],u=S.av[a.c].u;a.pair=0;if(u&&o.g.visible&&S.av[1-a.c].u===u&&!a.path.length&&!o.path.length){const rx=(o.x-a.x)*Math.cos(a.rot)-(o.z-a.z)*Math.sin(a.rot);a.pair=rx>.2?-1:rx<-.2?1:0}
    a.dance=!u&&C.moment(S)===13&&!o.path.length;
    {const g=a.pose==='stand'&&!a.jump?deep(a.x,a.z,a.at):0;a.gy=(a.gy||0)+(g-(a.gy||0))*(1-Math.exp(-dt*.012));if(Math.abs(a.gy-g)<.003)a.gy=g}
    pose(a,t);if(swim(a,t)){live=true;paddle(a,t)}
    a.g.position.set(a.x+a.ox,a.y+(a.gy||0),a.z+a.oz);a.g.rotation.set(0,a.rot,0);const sw=u&&a.pose==='sit'&&!a.path.length&&map.get(u);if(sw&&sw.an){const o=sw.o,y=HANG[o.i],e=o.d*Q,gx=sw.g.position.x,gz=sw.g.position.z,z=(a.x-gx)*Math.sin(e)+(a.z-gz)*Math.cos(e),h=a.y-y,z2=h*Math.sin(sw.an)+z*Math.cos(sw.an);a.g.position.y=y+h*Math.cos(sw.an)-z*Math.sin(sw.an);a.g.position.x+=(z2-z)*Math.sin(e);a.g.position.z+=(z2-z)*Math.cos(e);a.g.rotation.x=sw.an}
    const r=a.at?3:C.roomAt(...cell(a.x,a.z));if(a.mr!==r){a.mr=r;a.g.traverse(o=>{if(o.isMesh)o.material=HS.MATS[r]})}}
  return live}
function paddle(a,t){const P=a.g.userData,w=t*(a.path.length||a.walk?.009:.0035),mv=a.path.length>0||a.walk;P.root.rotation.x=mv?.42:.12;P.root.position.y=Math.sin(t*.0028+a.c)*.07;P.head.rotation.x=mv?-.4:-.1;P.la.rotation.set(-1.5+Math.sin(w)*1.1,0,-.5);P.ra.rotation.set(-1.5+Math.sin(w+(mv?Math.PI:0))*1.1,0,.5);P.ll.rotation.set(Math.sin(w*1.6)*.7,0,0);P.rl.rotation.set(-Math.sin(w*1.6)*.7,0,0)}
const turn=(a,b,m)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+Math.max(-m,Math.min(m,d))};
/* ---------- 직접 걷기: V.mv는 화면 기준 [오른쪽, 위] ---------- */
let gk=null,gv=null,lastGo=0,goK='';
const gridOf=r=>{if(gk!==S||gv.r!==r){gk=S;gv={r,g:C.grid(S,r)}}return gv.g};
function steer(a,dt,t){const r=PL,g=gridOf(r),[mx,my]=V.mv,s=Math.sin(V.az),c=Math.cos(V.az),n=Math.min(1,Math.hypot(mx,my)),vx=c*mx-s*my,vz=-s*mx-c*my,l=Math.hypot(vx,vz)||1,m=Math.min(dt,50)*(V.run?.0105:.0068)*n;
  if(!a.ctl){a.ctl=true;a.path=[];a.end=a.jump=null;a.pose='stand';a.y=0;goK='';follow()}
  if(edgeOut(a,vx,vz))return;
  const [cx,cy]=cell(a.x,a.z),ok=(x,z)=>{for(const i of [-.27,.27])for(const j of [-.27,.27]){const X=Math.floor(x+i+18),Y=Math.floor(z+j+13);if(X<0||Y<0||X>=LX||Y>=LZ)return false;if(X===cx&&Y===cy)continue;if(g[Y*LX+X]&&!g[cy*LX+cx])return false;if(!C.pass(cx,cy,X,Y,r)&&!(C.pass(cx,cy,X,cy,r)&&C.pass(X,cy,X,Y,r)))return false}return true};
  const dx=vx/l*m,dz=vz/l*m;if(ok(a.x+dx,a.z))a.x+=dx;if(ok(a.x,a.z+dz))a.z+=dz;a.rot=turn(a.rot,Math.atan2(vx,vz),dt*.016);a.walk=true;
  if(t-lastGo>650){lastGo=t;tell(a,g)}}
function tell(a,g){const [x,y]=cell(a.x,a.z),k=x+','+y+PL;if(k===goK||g[y*LX+x])return;goK=k;const r=PL||C.roomAt(x,y),[u,v]=C.off(r);V.walked?.({r,x:x-u,y:y-v})}
export function halt(){V.mv=null;const a=A[V.me];if(a.at===OUT)return;if(a.ctl&&a.g.visible){tell(a,gridOf(PL));redraw(false)}}
// 직접 걸을 때는 카메라가 따라간다
function follow(){if(V.fol)return;const a=A[V.me];V.fol=1;tw=null;const p=[look.x,look.z],d=D*V.z;look.set(a.x,1.2,a.z);const h=W/HH<.9?5.6:6.5;D=fitD(W/HH,[a.x-h,a.x+h,0,4.5,a.z-h*.8,a.z+h*.8]);V.z=d/D;V.zt=1;look.set(p[0],1.2,p[1])}
function chase(dt){if(!V.fol||Out())return false;const a=A[V.me],k=1-Math.exp(-dt*.006);const r=PL||C.roomAt(...cell(a.x,a.z));if(V.focus!==r&&!PL){V.focus=r;lights();V.moved?.()}look.x+=(a.x-look.x)*k;look.z+=(a.z-look.z)*k;if(V.zt){V.z+=(V.zt-V.z)*k;if(Math.abs(V.z-V.zt)<.005)V.zt=0}return Math.hypot(a.x-look.x,a.z-look.z)>.03||!!V.zt}
/* ---------- 섬 돌아다니기: 걷기, 자전거, 오토바이, 차. 좌표는 세계 좌표 ---------- */
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k),wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,FOV=40;
export const world=RD,ride=RI,busy=()=>!!V.jump;
// 내가 있는 세계 좌표
export const eye=()=>{const [x,z]=RD.org(PL),a=A[V.me];return a.in&&a.at===PL?[a.x+x,a.z+z]:[x,z+(PL?0:6)]};
const seenAt=a=>{if(a.at===PL)return true;const t=target(S,a.c),p=RD.org(a.at),e=eye();return Math.hypot(t.x+p[0]-e[0],t.z+p[1]-e[1])<150};
// 땅이 바뀌어도 그 자리에 그대로 이어지게 좌표만 바꾼다. 멀면 새로 나타난다
function rebase(a,at){const p=RD.org(a.at<0?0:a.at),q=RD.org(at),x=a.x+p[0]-q[0],z=a.z+p[1]-q[1],t=target(S,a.c),ok=a.in&&a.at>=0&&Math.hypot(x-t.x,z-t.z)<16;a.at=at;a.in=ok;a.v=0;if(ok){a.x=x;a.z=z;a.path=[];a.end=a.jump=null;a.goal='';a.pose='stand';a.y=0;a.rx=null;a.ctl=false}return ok}
function move(to){const a=A[V.me],p=RD.org(PL),q=RD.org(to),dx=p[0]-q[0],dz=p[1]-q[1],near=rebase(a,to);V.to=null;V.mode=to===OUT?S.av[V.me].s:0;a.m=V.mode;a.v=0;
  if(near){V.bl={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov,t:0};V.bl.p.x+=dx;V.bl.p.z+=dz;look.x+=dx;look.z+=dz;if(to!==OUT){a.goal=target(S,V.me).key;a.g.visible=true}oc.on=false;show(to);if(to===OUT&&Math.abs(a.x)<2&&a.z>11&&a.z<14)V.to=[a.x,16.4,1500];if(to!==OUT){V.el=V.lock&&!PL?LOCK[V.lock][1]:.42;follow()}V.walkT=0}
  else{V.mv=null;V.bl=null;V.jump=1;V.fade?.(1);oc.on=false;show(to);roomView();setTimeout(()=>{V.jump=0;V.fade?.(0);redraw()},420)}V.onplace?.(to)}
// 마당 대문이나 곳의 가장자리로 걸어 나가면 바깥이 된다
function edgeOut(a,vx,vz){const r=PL;if(!r?!(a.z>12.3&&Math.abs(a.x)<1.7&&vz>.3):!(a.x>17.5&&vx>.3||a.x<-17.5&&vx<-.3||a.z>12.5&&vz>.3||a.z<-12.5&&vz<-.3))return false;if(r===4&&a.z<0&&inSea(a.x,a.z))return false;const [x,z]=RD.org(r);V.left?.(a.x+x,a.z+z,0);return true}
const IN=[[0,19.7,-14.9,14.7],[4,17.4,-12.4,12.4],[5,17.4,-12.4,12.4],[6,17.4,-12.4,12.4]];
// 들어갈 수 있으면 1, 막히면 -1, 아니면 0
function gate(x,z,vx,vz){for(const [k,w,b,f] of IN){const [u,v]=RD.org(k),X=x-u,Z=z-v;if(k===6&&Math.abs(X)<26&&Z>-18.6&&Z<-12.9)return[-1];if(Math.abs(X)>w||Z<b||Z>f)continue;
    if(!k){if(Math.abs(X)<1.55&&Z>12.2){if(Z<13.3&&vz<-.2)return[1,0,X,Z];return[0]}return[-1]}
    const inn=X*vx<0&&Math.abs(X)>12||Z*vz<0&&Math.abs(Z)>8||Math.abs(X)<12&&Math.abs(Z)<8;const [cx,cy]=cell(X,Z),g=C.grid(S,k);return g[cy*LX+cx]?[-1]:inn?[1,k,X,Z]:[0]}return[0]}
const RAD=[.38,.5,.6,1.25];
function open4(a,x,z,m){const q=RD.hitAt(x,z,RAD[m]);if(q&&Math.hypot(x-q[0],z-q[1])<Math.hypot(a.x-q[0],a.z-q[1]))return false;if(TR.car.visible&&Math.hypot(x-6.5,z-17.4)<2.2+RAD[m]&&Math.hypot(x-6.5,z-17.4)<Math.hypot(a.x-6.5,a.z-17.4))return false;
  const L=RD.shore(x,z);if(L<(m?1.5:-34)&&L<RD.shore(a.x,a.z))return false;const d=Math.hypot(x-a.x,z-a.z)||1,u=RD.h(x,z)-RD.h(a.x,a.z);return!(u/d>1.15&&L>2)}
export const mode=m=>{const a=A[V.me];if(!Out()){const [x,z]=PL?RD.LOT[PL].p:[0,16.6];return V.left?.(x,z,m)}V.mode=a.m=m;a.v=0;V.to=null;if(Math.abs(a.x)<1.7&&a.z>11&&a.z<16){a.x=0;a.z=17}V.left?.(a.x,a.z,m,1);redraw()};
function roam(a,dt,t){const me=a.c===V.me,s=dt/1000,o=A[1-a.c];
  if(a.m===4){if(o.at===OUT&&o.m>0&&o.m<4&&o.g.visible){a.x=o.x;a.z=o.z;a.y=o.y;a.rot=o.rot;a.v=o.v;a.car=o}else a.car=null}
  else if(me){let [ix,iy]=V.mv||[0,0],n=Math.min(1,Math.hypot(ix,iy));if(n)V.to=null;else if(V.to){const dx=V.to[0]-a.x,dz=V.to[1]-a.z,d=Math.hypot(dx,dz);V.to[2]-=dt;if(d<(a.m?2.5:.5)||V.to[2]<0)V.to=null;else{ix=dx/d;iy=-dz/d;n=a.m?Math.min(1,d/9):1}}
    const L=RD.shore(a.x,a.z),e=RD.near(a.x,a.z),off=a.m===3&&!(e&&e.d<7)?.62:a.m&&!(e&&e.d<7)?.82:1;
    if(a.ac)n=0;if(!a.m){a.v=n*(V.run?10.5:6.8)*(L<-2?.62:1);if(n)a.rot=turn(a.rot,Math.atan2(ix,-iy),dt*.014)}
    else{const d=n?wrap(Math.atan2(ix,-iy)-a.rot):0,mx=RI.MAX[a.m]*n*off*(1-.72*Math.min(1,Math.abs(d)/1.7));a.rot=wrap(a.rot+cl(d,-1,1)*(a.m===3?3.1:4)*s*Math.min(1,.25+a.v/7));a.v+=cl(mx-a.v,-(n?22:13)*s,[0,9,14,12][a.m]*s);a.ln=(a.ln||0)+(cl(d,-.7,.7)*Math.min(1,a.v/9)-(a.ln||0))*Math.min(1,s*6)}
    if(a.v>.05){const dx=a.m?Math.sin(a.rot):ix/(Math.hypot(ix,iy)||1),dz=a.m?Math.cos(a.rot):-iy/(Math.hypot(ix,iy)||1);let D=a.v*s;const x0=a.x,z0=a.z;while(D>0){const q=Math.min(D,.3);D-=.3;const g=gate(a.x+dx*q,a.z+dz*q,dx,dz);if(g[0]===1){V.entered?.(g[1],g[2],g[3]);if(a.at!==OUT)return step1(a,dt,t)}
        if(g[0]<0){const gx=gate(a.x+dx*q,a.z,dx,0),gz=gate(a.x,a.z+dz*q,0,dz);if(gx[0]===0&&open4(a,a.x+dx*q,a.z,a.m))a.x+=dx*q;else if(gz[0]===0&&open4(a,a.x,a.z+dz*q,a.m))a.z+=dz*q;else break;continue}
        if(open4(a,a.x+dx*q,a.z+dz*q,a.m)){a.x+=dx*q;a.z+=dz*q}else if(open4(a,a.x+dx*q,a.z,a.m)&&Math.abs(dx)>.15)a.x+=dx*q;else if(open4(a,a.x,a.z+dz*q,a.m)&&Math.abs(dz)>.15)a.z+=dz*q;else break}
      const got=Math.hypot(a.x-x0,a.z-z0);if(a.m&&got<a.v*s*.55){if(a.v>9&&!(a.bt>t)){V.sound?.('bump');a.bt=t+500}a.v*=.55}a.walk=!a.m&&got>.002}
    if(V.carHit&&!(a.bt>t)){V.sound?.('bump');a.bt=t+900;const d=Math.hypot(a.x-V.carHit[0],a.z-V.carHit[1])||1,x=a.x+(a.x-V.carHit[0])/d*1.6,z=a.z+(a.z-V.carHit[1])/d*1.6;a.v*=.3;if(open4(a,x,z,a.m)&&!gate(x,z,0,0)[0]){a.x=x;a.z=z}}
    V.roamed?.(a,t)}
  else{const q=a.rx,st=S.av[a.c],sx=st.x-999.5,sz=st.y-999.5;let X=sx,Z=sz,P=a.rot,v=0;if(q&&t-q.t<(q.v>.3?4000:12000)){const e=Math.min(.8,(t-q.t)/1000);X=q.x+Math.sin(q.psi)*q.v*e;Z=q.z+Math.cos(q.psi)*q.v*e;P=q.psi;v=q.v;a.m=q.m}
    const d=Math.hypot(X-a.x,Z-a.z),k=d>40?1:1-Math.exp(-s*5),w=wrap((d>.6&&!a.m?Math.atan2(X-a.x,Z-a.z):P)-a.rot);a.x+=(X-a.x)*k;a.z+=(Z-a.z)*k;a.rot+=w*Math.min(1,s*7);a.v+=(Math.max(v,Math.min(8,d*3))-a.v)*Math.min(1,s*6);if(a.v<.3)a.v=0;a.ln=(a.ln||0)+(cl(w*2,-.6,.6)-(a.ln||0))*Math.min(1,s*5);a.walk=!a.m&&d>.12}
  step1(a,dt,t)}
// 자세와 탈것을 놓는다
const _q=new T.Vector3;function step1(a,dt,t){const o=a.car&&a.m===4?a.car:null,m=o?o.m:a.m===4?0:a.m||0,L=RD.shore(a.x,a.z),h=RD.h(a.x,a.z);
  if(a.at===OUT)a.y=o?o.y:L<0?0:m?a.y+(h-a.y)*Math.min(1,dt*.02):h;a.gy=a.at===OUT&&!m?L<0?Math.max(h,-1.05):0:0;
  if(m){if(!o){if(a.vk!==m+''){a.vk=m+'';if(a.veh)sc.remove(a.veh);a.veh=RI.make(m,a.c);a.veh.rotation.order='YXZ';a.veh.traverse(q=>{if(q.isMesh)q.castShadow=false});sc.add(a.veh)}const g=a.veh,f=[Math.sin(a.rot),Math.cos(a.rot)],l=m===3?1.9:1,up=RD.h(a.x+f[0]*l,a.z+f[1]*l),dn=RD.h(a.x-f[0]*l,a.z-f[1]*l);g.visible=true;a.sl=(a.sl||0)+(Math.atan2(dn-up,l*2)-(a.sl||0))*Math.min(1,dt*.012);g.position.set(a.x+a.ox,a.y+.03+Math.abs(Math.sin(t*.03))*.02*Math.min(1,a.v/8),a.z+a.oz);g.rotation.set(a.sl,a.rot,(m===3?-.1:.55)*-(a.ln||0));for(const w of g.userData.w)w.rotation.x+=a.v*dt/1000/.56;g.updateMatrixWorld()}
    const g=(o||a).veh;if(a.veh&&o)a.veh.visible=false;a.pose='sit';a.walk=false;pose(a,t);a.pose='stand';const P=a.g.userData;if(!o){P.la.rotation.set(-1.25,0,m===3?0:.12);P.ra.rotation.set(-1.25,0,m===3?0:-.12);if(m===1){const w=(a.pd=(a.pd||0)+a.v*dt*.0009);P.ll.rotation.set(-1.05+Math.sin(w*6)*.38,0,.05);P.rl.rotation.set(-1.05-Math.sin(w*6)*.38,0,-.05)}}else if(m<3){P.la.rotation.set(-.9,0,.1);P.ra.rotation.set(-.9,0,-.1)}if(a.wave>t)P.ra.rotation.set(-2.7,0,.3+Math.sin(t*.016)*.35);
    if(g){_q.set(...RI.SEAT[m][o?1:0]);g.localToWorld(_q);a.g.position.copy(_q);a.g.rotation.copy(g.rotation);a.g.rotation.order='YXZ'}a.ty=1}
  else{if(a.veh)a.veh.visible=false;pose(a,t);if(swim(a,t))paddle(a,t);if(a.ac)doAct(a,t);a.g.position.set(a.x+(a.ox||0),a.y+a.gy,a.z+(a.oz||0));a.g.rotation.set(0,a.rot,0)}
  if(a.mr!==3){a.mr=3;a.g.traverse(q=>{if(q.isMesh)q.material=HS.MATS[3]})}}
export const jump=(x,z)=>{const a=A[V.me];if(!Out())return;V.jump=1;V.fade?.(1);setTimeout(()=>{a.x=x;a.z=z;a.m=V.mode=0;a.v=0;a.y=0;V.to=null;oc.on=false;RD.open(x,z);V.jump=0;V.fade?.(0)},260)};
// 늘 북쪽을 보는 카메라. 탈것이 빠를수록 조금 물러난다
const oc={on:false,x:0,y:0,z:0,d:16};
function outCam(asp){const a=A[V.me],o=a.car&&a.m===4?a.car:a,m=o.m||0,dt=Math.min(100,performance.now()-(oc.t||0));oc.t=performance.now();const d=[15.5,20,24,27][m]*(V.oz||1)*(asp<.9?1.25:1),f=m?.42:0,X=a.x+Math.sin(a.rot)*(a.v||0)*f,Z=a.z+Math.cos(a.rot)*(a.v||0)*f*.8,Y=a.y+(a.gy||0)*.5;
  if(!oc.on){oc.on=true;oc.x=X;oc.y=Y;oc.z=Z;oc.d=d;oc.up=0}const k=1-Math.exp(-dt*.0062),k2=1-Math.exp(-dt*.0022);oc.x+=(X-oc.x)*k;oc.z+=(Z-oc.z)*k;oc.y+=(Y-oc.y)*k;oc.d+=(d-oc.d)*k2;look.set(oc.x,oc.y+1.7,oc.z);
  const el=.3,cz=oc.z+Math.cos(el)*oc.d,cy=oc.y+1.7+Math.sin(el)*oc.d;let need=0;for(const q of [1,.75,.5])need=Math.max(need,(RD.h(oc.x,oc.z+(cz-oc.z)*q)+2.4-(oc.y+1.7)-(cy-oc.y-1.7)*q)/q);oc.up+=(Math.max(0,need)-oc.up)*k2;
  cam.clearViewOffset();cam.aspect=asp;cam.fov=FOV;cam.near=.6;cam.far=1750;cam.position.set(oc.x,cy+oc.up,cz);cam.lookAt(look);cam.updateProjectionMatrix();cam.updateMatrixWorld();sunAt(Math.round(oc.x/4)*4,Math.round(oc.y),Math.round(oc.z/4)*4,38)}
// 그림자는 사람을 따라다니되, 땅에 붙어 떨리지 않게 네 칸씩 옮긴다
let sk='';function sunAt(x,y,z,r){const k=[x,y,z,r,PL].join();if(k===sk)return;const c=sun.shadow.camera;if(c.right!==r){c.left=-r;c.right=r;c.top=r*.95;c.bottom=-r*.95;c.updateProjectionMatrix()}sk=k;const q=V.lock||Out()?0:V.az;sun.position.set(x+Math.sin(q-.75)*36,y+50,z-4+Math.cos(q-.75)*30);sun.target.position.set(x,y,z-(Out()?8:0));sun.target.updateMatrixWorld();shade=true}
// 나와 카메라 사이를 가리는 나무는 비쳐 보이게
function fade0(){const a=A[V.me],u=RD.U;if(!Out()){u.r.value=0;return}u.r.value=2.6;u.p.value.set(a.x,a.y+1.4,a.z);u.c.value.copy(cam.position);if(phase())pts[0].position.set(a.x,a.y+4,a.z+1);SK.sky.position.set(a.x,a.y,a.z-8)}
// 상대가 보내온 자리: [x,z,속도,방향,탈것]
export const signal=q=>{const a=A[1-V.me];a.rx={x:q[0],z:q[1],v:q[2],psi:q[3],m:q[4],t:last}};
function nearOut(){const a=A[V.me],o=A[1-V.me];if(a.m)return{k:'off'};const i=RI.nearFolk(a.x,a.z);if(i>=0)return{k:'talk',i};if(o.g.visible&&o.at===OUT&&o.m>0&&o.m<4&&Math.hypot(o.x-a.x,o.z-a.z)<4.5)return{k:'with',m:o.m};if(a.ac)return null;const g=WI.nearest(a.x,a.z);if(g)return{k:'wild',o:g};if(TR.car.visible&&Math.hypot(a.x-6.5,a.z-17.4)<4.6)return{k:'drive'};return null}
// 잠자리채나 삽을 휘두르고, 얻은 것을 머리 위로 들어 보인다
export const wild=WI,tool=(c,t)=>{const a=A[c];a.wave=0;a.ac?.g?.parent?.remove(a.ac.g);a.ac={s:performance.now(),t,k:-1};if(c===V.me){V.mv=V.to=null}},lift=(c,k)=>{const a=A[c];if(a.ac?.g)a.ac.g.parent?.remove(a.ac.g);a.ac={s:performance.now(),t:'',k}};
function doAct(a,t){const q=a.ac,P=a.g.userData,e=(t-q.s)/1000,out=()=>{q.g?.parent?.remove(q.g);a.ac=null};if(a.at!==OUT||a.m||e>(q.k<0?1.1:2.3))return out();
  if(q.k<0){const k=Math.min(1,e/.38);if(q.t!=='g'&&q.t!=='t'){if(!q.g){q.g=(q.t==='b'?WI.net:WI.shovel).clone();q.g.position.set(.09,-.42,.05);P.ra.add(q.g)}if(q.t==='d'){const u=Math.sin(Math.min(1,e/1)*Math.PI*3);P.ra.rotation.set(-.55-u*.35,0,0);P.la.rotation.set(-.7-u*.3,0,.2)}else P.ra.rotation.set(-2.5+k*k*2.1,0,0)}else if(q.t==='g'){P.root.rotation.x=Math.sin(Math.min(1,e/.9)*Math.PI)*.45;P.ra.rotation.x=-1.1*Math.sin(Math.min(1,e/.9)*Math.PI)}else{P.ra.rotation.x=-2.7;P.la.rotation.x=-2.7}}
  else{if(!q.g){q.g=WI.model(q.k);q.g.scale.setScalar(1.35);a.g.add(q.g)}a.rot=turn(a.rot,0,.3);P.la.rotation.set(-2.85,0,-.12);P.ra.rotation.set(-2.85,0,.12);q.g.position.set(0,2.3+Math.min(1,e*5)*.5,.1);q.g.rotation.set(.35,Math.sin(e*2.4)*.5,0)}}
function pickOut(){const r={u:'',who:null,spot:0,gift:false,stall:-1,floor:null,door:null,roof:false,out:null};for(const a of A)if(a.g.visible&&a.c!==V.me&&ray.intersectObject(a.g,true).length)r.who=a.c;let p=ray.ray.origin,d=ray.ray.direction;for(let k=4;k<220;k+=.8){const x=p.x+d.x*k,y=p.y+d.y*k,z=p.z+d.z*k;if(y<Math.max(-.3,RD.h(x,z))){r.out=[x,z];break}}return r}
export const walkTo=(x,z)=>{const a=A[V.me];V.to=[x,z,Math.hypot(x-a.x,z-a.z)/(a.m?9:5)*1000+900]};
export const folkHead=i=>{const a=RI.folkAt(i);if(!a.g?.visible)return null;const [x,z]=RD.org(PL);v3.set(a.x-x,a.y+2.75,a.z-z).project(cam);return v3.z>1?null:[(v3.x+1)/2*W,(1-v3.y)/2*HH]};
export const where=c=>{const a=A[c],v=S.av[c],p=RD.org(far(v.r));if(a.in&&a.g.visible){const q=RD.org(a.at);return[a.x+q[0],a.z+q[1],a.rot||0]}const t=target(S,c);return[t.x+p[0],t.z+p[1],0]};
export const talk=i=>{const a=RI.folkAt(i);a.talk=last+6000;a.wave=performance.now()+1500};
function roomView(){V.az=V.lock?LOCK[V.lock][0]:.42;V.el=PL?.42:EL();if(!Out())focus(PL||-1,true,V.el)}
/* ---------- 둘이 키우는 친구 ---------- */
let pet=null;export function setPet(svg){const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=320;c.getContext('2d').drawImage(im,0,0,320,320);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;pet=new T.Mesh(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3}));sc.add(pet);redraw()};im.src='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" '))}
function petAt(t){if(!pet)return;pet.visible=!V.edit&&!PL;if(!pet.visible)return;const k=S.it.length;if(V.petK!==k){V.petK=k;const g=C.solid(S);V.pp=null;for(const [x,y] of [[21,15],[14,15],[22,17],[13,17],[24,15],[11,15],[20,19],[26,18]])if(!g[y*LX+x]){V.pp=[x+.5-18,y+.5-13];break}}if(!V.pp)return pet.visible=false;pet.position.set(V.pp[0],1.05+Math.abs(Math.sin(t*.002))*.08,V.pp[1]);pet.quaternion.copy(cam.quaternion)}

/* ---------- 그리기 ---------- */
const v3=new T.Vector3;let W=0,HH=0,last=0,PR=1,rq=0,slow=0,ns=0;
export function size(){const b=cv.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;HH=b.height;gl.setPixelRatio(Math.min(2,devicePixelRatio||1)*PR);gl.setSize(W,HH,false);const k=W/HH;if(Math.abs(k-(V.k||0))>.02){V.k=k;if(!Out())D=fitD()}redraw(false)}
// 방이나 집 전체가 화면에 들어오는 거리를 찾는다
const BOX=()=>{const f=V.focus;if(f>3)return[-14,14,0,5.5,-10,11];const y=HS.R.to?10.5:f===3?2.5:6.3;if(f<0)return[-19.4,19.4,0,y,-13.3,14.4];const [x,z]=ctr(f),[w,h]=C.SZ[f];return[x-w/2-.3,x+w/2+.3,0,y,z-h/2-.3,z+h/2+.3]};
let D=60,tw=null;
const aimAt=(a,d)=>{const e=V.el;cam.aspect=a;cam.position.set(Math.sin(V.az)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(V.az)*Math.cos(e)*d).add(look);cam.lookAt(look);cam.near=Math.max(1,d*.05);cam.far=d+1500;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
function fitD(a=W/HH,box=BOX()){let lo=8,hi=260;cam.clearViewOffset();const [x0,x1,y0,y1,z0,z1]=box,top=a<.9?.74:.8;for(let i=0;i<18;i++){const d=(lo+hi)/2;aimAt(a,d);let ok=true;for(const x of [x0,x1])for(const y of [y0,y1])for(const z of [z0,z1]){const v=v3.set(x,y,z).project(cam);if(Math.abs(v.x)>(a<.9?1.04:.97)||v.y>top||v.y<-.86||v.z>1)ok=false}ok?hi=d:lo=d}return hi}
function camera(a=W/HH,d=D*V.z){if(Out())return outCam(a);aimAt(a,d);if(a===W/HH&&(V.edit||a<.9)){cam.setViewOffset(W,HH,0,Math.round(HH*(V.edit?.05:-.07)),W,HH);cam.updateProjectionMatrix()}
  if(PL){sunAt(0,0,0,25);return}sunAt(0,0,0,25);
  
  const was=V.cutK;if(HS.cut(cam.position,V.focus)||V.cutK!==S.it.length){V.cutK=S.it.length;shade=true}for(const m of map.values())if(C.K(m.o.i)==='w')m.g.visible=HS.up(m.o.r,m.o.d)&&HS.R.t<.5}
// 방을 고르면 카메라가 그쪽으로 날아간다
// 시점 고정: 정해 둔 방향에서만 본다. 한 손가락으로 끌면 돌지 않고 옆으로 움직인다 [방향, 높이]
const LOCK={fix:[0,.6],top:[0,1.5],front:[0,.38],side:[.42,.8]};export const lock=k=>{V.lock=LOCK[k]?k:'';if(V.lock){V.az=LOCK[k][0];V.fol=null;V.hold=null}focus(PL||V.focus,0,V.lock?LOCK[k][1]:EL());auto()};
export function focus(f,now,el=V.el){if(Out())return;if(V.lock)el=PL&&V.lock==='fix'?.42:LOCK[V.lock][1];const p={x:look.x,z:look.z,d:D*V.z},e0=V.el;V.fol=null;V.focus=f;V.el=el;const [x,z]=f<0?[0,.5]:f>3?[0,.5]:ctr(f);const c=[look.x,look.z];look.set(x,f<0?1:1.5,z);const d=fitD();V.z=1;D=d;if(!now)tw={t:0,x0:p.x,z0:p.z,d0:p.d,x,z,d,e0,e:el};if(!now)V.el=e0;if(tw)look.set(c[0],look.y,c[1]);if(S)lights();redraw()}
function fly(dt){if(!tw)return false;tw.t=Math.min(1,tw.t+dt/520);const k=1-(1-tw.t)**3;look.x=tw.x0+(tw.x-tw.x0)*k;look.z=tw.z0+(tw.z-tw.z0)*k;V.z=(tw.d0+(tw.d-tw.d0)*k)/D;if(tw.e!==undefined)V.el=tw.e0+(tw.e-tw.e0)*k;if(tw.t===1){V.z=1;tw=null}return true}
function frame(t){
  requestAnimationFrame(frame);const raw=t-rq;rq=t;if(!S||!W||document.hidden)return;if(V.stage){const d=Math.min(60,t-last);last=t;V.stage(gl,W,HH,t,d);return}const gap=Math.min(500,t-last),dt=Math.min(60,gap);
  HS.ext.userData.n=0;auto();const hang=S.av.some(a=>{const m=a.u&&map.get(a.u);return m&&m.g.userData.mv})||V.hang,alive=tw||V.mv||Out()||V.more||hang||V.fol&&V.ch||HS.R.t!==HS.R.to||HS.doors.some(d=>d.t>0)||A.some(a=>a.g.visible&&(a.path.length||a.end||a.dance||a.wave>t));
  const soft=!V.edit;if(!dirty&&!alive&&t-last<(window.STILL?1e9:soft?40:66))return;last=t;
  // 화면이 밀리면 그리는 크기를 조금씩 줄여 부드럽게 유지한다
  if(V.adapt&&alive&&raw<160){slow+=raw;if(++ns>=45){const q=slow/ns;ns=slow=0;if(q>27&&PR>.5){PR=Math.max(.5,PR*.82);size()}}}
  // 가만히 있을 때는 천천히 그려 배터리를 아낀다
  {const e=eye(),w=V.edit?null:RD.step(e[0],e[1],t,V.now?.()||Date.now());V.more=!!w?.more;V.carHit=w?.hit;if(w)WI.step(e[0],e[1],t,V.now?.()||Date.now(),dt,A[V.me].v||0);if(w)RI.folk(e[0],e[1],t,V.now?.()||Date.now(),dt,pose)}step(dt,t);fly(dt);V.ch=chase(dt);SK.step(t);if(PL)TR.step(t);const rf=HS.roofStep(dt),[dm,snd]=HS.swing(A,t,dt);if(snd)V.sound?.(snd);let an=false;if(rf){shade=true}sights();
  V.hang=false;for(const m of map.values()){const i=m.o.i,mv=m.g.userData.mv;if(mv){const n=A.filter(a=>a.g.visible&&a.pose==='sit'&&!a.path.length&&!a.jump&&S.av[a.c].u===m.o.u).length,to=n?i==='sw'?.14+n*.1:.07+n*.05:0;m.am=(m.am||0)+(to-(m.am||0))*(1-Math.exp(-dt*.0016));if(m.am<.004&&!n)m.am=0;m.an=m.am*Math.sin(t*(i==='sw'?.0021:.0024));mv.rotation.x=m.an;if(m.am)V.hang=true}
    if(m.fresh){const k=Math.min(1,(t-m.t)/380);m.g.scale.setScalar(k<1?1+Math.sin(k*9)*(1-k)*.35-(1-k)**3:1);if(k===1)m.fresh=false;an=true}
    else if(i==='ca'||i==='dg')m.g.scale.y=1+Math.sin(t*.0025+m.o.x)*.035;else if(i==='fn'&&m.o.o)m.g.rotation.y=m.o.d*Q+Math.sin(t*.0009)*.6}
  camera();if(V.bl){const b=V.bl,f1=cam.fov,k=ease(b.t=Math.min(1,b.t+dt/1100));cam.position.lerpVectors(b.p,cam.position,k);cam.quaternion.slerpQuaternions(b.q,cam.quaternion,k);cam.fov=b.f+(f1-b.f)*k;cam.near=.5;cam.updateProjectionMatrix();cam.updateMatrixWorld();if(k===1)V.bl=null;cam.fov=f1;dirty=2}fade0();petAt(t);for(const a of A){a.P=a.g.visible;if(a.at===0&&HS.R.t>.6&&C.roomAt(...cell(a.x,a.z))!==3)a.g.visible=false;a.sh.visible=a.g.visible&&a.pose!=='lie'&&!(a.at===OUT&&a.m)&&!(a.gy<-.1);if(!a.g.visible)for(const m of rip[a.c])m.visible=false;a.sh.position.set(a.x+(a.ox||0),.09+(a.at===OUT?a.y:0),a.z+(a.oz||0))}if(shade||an){gl.shadowMap.needsUpdate=true;shade=false}
  gl.render(sc,cam);for(const a of A)a.g.visible=a.P;if(dirty&&!an)dirty--;V.onframe?.()}
export const beach=(m,k)=>{if(S)TR.beach(PL,S.sc,m,k)};export const mine=()=>A[V.me];export const wake=()=>{shade=true;size();redraw()};
export function start(){size();new ResizeObserver(size).observe(cv.parentElement);requestAnimationFrame(frame)}
export function head(c){const a=A[c];if(!a.g.visible||a.ac?.k>=0||a.at===0&&HS.R.t>.5&&C.roomAt(...cell(a.x,a.z))!==3)return null;v3.set(a.x+(a.ox||0),a.y+(a.gy||0)+(a.pose==='lie'&&!a.path.length?1.1:a.pose==='sit'&&!a.path.length?2.35:2.65),a.z+(a.oz||0)).project(cam);if(v3.z>1)return null;return[(v3.x+1)/2*W,(1-v3.y)/2*HH,a.path.length>0]}
export function orbit(dx,dy){if(Out())return;if(V.lock)return slide(dx,dy);if(tw)tw.e=undefined;V.az-=dx*.007;V.el=Math.max(.12,Math.min(1.45,V.el+dy*.006));redraw(false)}
export function zoom(k){if(Out()){V.oz=cl((V.oz||1)*k,.55,1.9);return}tw=null;V.zt=0;V.z=cl(V.z*k,.16,1.25);redraw(false)}
export function slide(dx,dy){if(Out())return;tw=null;V.fol=null;const k=2*D*V.z*Math.tan(13*Math.PI/180)/HH,s=Math.sin(V.az),c=Math.cos(V.az),v=dy/Math.sin(Math.max(.35,V.el));look.x=cl(look.x+(-dx*c-v*s)*k,-19,19);look.z=cl(look.z+(dx*s-v*c)*k,-14,15);redraw(false)}
export function resetCam(){if(Out()){V.oz=1;return}V.az=V.lock?LOCK[V.lock][0]:.42;focus(PL||-1,0,PL?.5:EL())}
const EL=()=>W<HH*.8?.82:.7;
// 내가 마당에 있으면 지붕이 덮이고, 집 안에 있거나 꾸미는 중이면 열린다. 단추로 바꾸면 드나들 때까지 그대로 둔다
V.hold=null;let wasIn=null;
function auto(){const a=A[V.me];if(PL){if(HS.R.to!==1){HS.R.to=1;redraw()}return}const inn=V.edit||!a.g.visible||C.roomAt(...cell(a.x,a.z))!==3;if(inn!==wasIn){if(wasIn!==null)V.hold=null;wasIn=inn}const behind=Math.cos(V.az)<-.1,to=V.hold!==null?V.hold:V.lock!=='top'&&!inn&&!behind&&(V.focus===-1||V.focus===3)?1:0;if(to!==HS.R.to){HS.R.to=to;redraw();V.moved?.()}}
export const free=()=>{V.hold=null};
export const roof=(on,now)=>{if(PL)return focus(PL,now,.5);V.hold=on?1:0;HS.R.to=on?1:0;if(now){HS.R.t=HS.R.to;HS.R.now=true}focus(-1,now,on?.27:Math.max(V.el,EL()));redraw()};export const roofOn=()=>!PL&&HS.R.to===1;

/* ---------- 누른 곳 찾기 ---------- */
const ray=new T.Raycaster,aim=(x,y)=>{camera();ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/HH*2),cam)};
export function pick(x,y){aim(x,y);if(Out())return pickOut();const car=ray.intersectObject(TR.car,true).length>0;if(PL||car){let who=null;for(const a of A)if(a.g.visible&&ray.intersectObject(a.g,true).length)who=a.c;const f=new T.Vector3;let floor=null,spot=0,gift=false,stall=-1;if(PL===6){const q=ray.ray.intersectPlane(new T.Plane(Y,-2),new T.Vector3);if(q&&q.z>-8.8&&q.z<-4.6&&Math.abs(q.x)<17)stall=Math.max(0,Math.min(3,Math.round((q.x+13.2)/8.8)))}if(PL&&ray.ray.intersectPlane(new T.Plane(Y,0),f)){gift=ray.intersectObject(TR.gifts,true).length>0||Math.hypot(f.x-C.PLACES[PL-4].gp[0],f.z-C.PLACES[PL-4].gp[1])<.8;let bd=1.5;C.PLACES[PL-4].sp.forEach((p,i)=>{const d=Math.hypot(p[0]-f.x,p[1]-f.z+p[2]*.6);if(d<bd){bd=d;spot=i+1}});const X=Math.floor(f.x+18),Z=Math.floor(f.z+13);if(X>=0&&Z>=0&&X<LX&&Z<LZ)floor={r:PL,x:X,y:Z}}return{u:'',who,car,spot,gift,stall,floor,door:null,roof:false}}const l=HS.R.t>.5?[]:things.children.filter(g=>g.visible);const h=ray.intersectObjects(l,true)[0];let who=null;for(const a of A)if(a.g.visible){const q=ray.intersectObject(a.g,true)[0];if(q&&(!h||q.distance<h.distance+.5))who=a.c}
  let u='';if(h){let o=h.object;while(o&&!o.userData.u)o=o.parent;u=o?.userData.u||''}
  let door=null;const dh=ray.intersectObjects(HS.doors.map(d=>d.g),true)[0];if(dh&&(!h||dh.distance<h.distance)){let o=dh.object;while(o&&!o.userData.door)o=o.parent;door=o.userData.door}
  const roof=HS.R.t>.5&&ray.intersectObject(HS.ext,true).length>0;
  return{u,who,at:h?.point,door,roof,floor:ground()}}
function ground(){const f=new T.Vector3;if(!ray.ray.intersectPlane(new T.Plane(Y,0),f))return null;const x=Math.floor(f.x+18),y=Math.floor(f.z+13),r=C.roomAt(x,y);return r<0?null:{r,x:x-C.OFF[r][0],y:y-C.OFF[r][1]}}
// 들고 있는 물건이 갈 자리. 작은 것은 탁자 위, 벽 물건은 보이는 벽
export function drop(x,y,g){
  aim(x,y);const [w,h]=C.dim(g.i,g.d),k=C.K(g.i),p=new T.Vector3;
  if(k==='w'){let b=null,bd=1e9;for(const q of HS.walls){if(!q.on)continue;const {r,d}=q,[cx,cz]=ctr(r),n=new T.Vector3(0,0,1).applyAxisAngle(Y,d*Q),o=new T.Vector3(cx,0,cz).addScaledVector(n,HS.wz(r,d));if(!ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n,o),p))continue;const l=p.clone().sub(new T.Vector3(cx,0,cz)).applyAxisAngle(Y,-d*Q),out=Math.max(0,Math.abs(l.x)-6)+Math.max(0,-l.y,l.y-WH),e=out*100+p.distanceTo(cam.position)*.01;if(e<bd){bd=e;b={r,d,x:l.x,y:l.y}}}if(!b)return null;return{r:b.r,d:b.d,x:cl(Math.round(b.x+6-w/2),0,12-w),y:cl(Math.round(b.y-.2-h/2),0,C.ROWS-h)}}
  let best=null,bd=1e9;if(k==='s')for(const o of S.it){const t=C.O(o.i).top;if(!t||o.u===g.u)continue;if(!ray.ray.intersectPlane(new T.Plane(Y,-t),p))continue;const q=C.rect(o),[u,v]=C.OFF[o.r],X=p.x+18-u,Z=p.z+13-v;if(X>=q[0]&&X<q[2]&&Z>=q[1]&&Z<q[3]){const e=p.distanceTo(cam.position);if(e<bd){bd=e;best=p.clone()}}}
  if(!best){if(!ray.ray.intersectPlane(new T.Plane(Y,0),p))return null;best=p}
  const r=C.roomAt(cl(Math.floor(best.x+18),0,LX-1),cl(Math.floor(best.z+13),0,LZ-1)),[u,v]=C.OFF[r],[W2,H2]=C.SZ[r];
  return{r,d:g.d,x:cl(Math.round(best.x+18-u-w/2),0,W2-w),y:cl(Math.round(best.z+13-v-h/2),0,H2-h)}}
// 이 방에서 지금 보이는 벽
export const fronts=r=>{camera();return HS.walls.filter(w=>w.r===r&&w.on).map(w=>w.d)};
// 이 방에서 지금 보고 있는 자리
export const centre=r=>{const [u,v]=C.OFF[r],[w,h]=C.SZ[r];return V.focus<0?[w/2,h/2]:[cl(look.x+18-u,0,w),cl(look.z+13-v,0,h)]};
// 문 앞에서 반대쪽으로, 대문은 앞까지
export function through(d,a){if(d.gate){d.hold=performance.now()+2600;redraw();return{r:3,x:17,y:13}}const me=C.roomAt(...cell(A[a].x,A[a].z)),[p,q]=d.to,t=C.roomAt(...p)===me?q:C.roomAt(...q)===me?p:C.roomAt(...p)===3?q:C.roomAt(...q)===3?q:p,r=C.roomAt(...t);return{r,x:t[0]-C.OFF[r][0],y:t[1]-C.OFF[r][1]}}

/* ---------- 작은 그림 ---------- */
let tr,ts,tcam;const TH=new Map;
export function thumb(i,c){const k=i+c;if(TH.has(k))return TH.get(k);
  if(!tr){tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(132,132,false);tr.outputColorSpace=T.SRGBColorSpace;ts=new T.Scene;ts.add(new T.HemisphereLight('#fff','#f1d9c4',2));const d=new T.DirectionalLight('#fff',2);d.position.set(2,6,5);ts.add(d);tcam=new T.PerspectiveCamera(24,1,.1,90)}
  const g=i[0]==='@'?WI.model(+i.slice(1)):item(i,c,1);ts.add(g);const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3),r=b.getSize(new T.Vector3).length()/2,w=i[0]!=='@'&&C.K(i)==='w',f=i[0]==='@'||C.K(i)==='r';
  tcam.position.set(w?.25:.62,w?.12:f?1.1:.55,1).normalize().multiplyScalar(r/Math.sin(.205)*.93).add(m);tcam.lookAt(m);tr.render(ts,tcam);ts.remove(g);const u=tr.domElement.toDataURL();TH.set(k,u);return u}
// 캐릭터 그림: 얼굴(작게)이나 온몸(크게)
const FC=new Map;export function face(l,big){const k=l+(big?1:0);if(FC.has(k))return FC.get(k);thumb('so',0);const g=buddy(l);ts.add(g);if(big)tr.setSize(360,400,false);tcam.aspect=big?.9:1;tcam.updateProjectionMatrix();const y=big?1.25:1.58;tcam.position.set(big?1.6:.4,y+(big?.45:.1),big?7:4.3);tcam.lookAt(0,y,0);tr.render(ts,tcam);ts.remove(g);g.traverse(o=>o.geometry?.dispose());const u=tr.domElement.toDataURL();tr.setSize(132,132,false);tcam.aspect=1;tcam.updateProjectionMatrix();if(FC.size>60)FC.clear();FC.set(k,u);return u}
// 일어날 때 설 칸: 지금 자리에서 가까운 빈칸
export function foot(){const a=A[V.me],r=PL||C.roomAt(...cell(a.x,a.z)),g=C.grid(S,r),[u,v]=C.off(r),[w,h]=C.size(r);let b=[0,0],bd=1e9;for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(!g[(y+v)*LX+x+u]){const d=Math.hypot(x+u+.5-18-a.x,y+v+.5-13-a.z);if(d<bd){bd=d;b=[x,y]}}return{x:b[0],y:b[1]}}
/* ---------- 내 곁에 있는 것: 단추 하나로 할 수 있는 일 ---------- */
export function near(){const a=A[V.me];if(!S||!a.g.visible||V.edit)return null;if(Out())return nearOut();const me=S.av[V.me],D2=(x,z)=>Math.hypot(a.x-x,a.z-z);
  if(!a.path.length&&!a.end&&!V.mv&&(me.u||me.r>3&&me.s))return{k:C.inBed(S,V.me)?'bed':'up'};
  let b=null,bd=2.3;const add=(d,o)=>{if(d<bd){bd=d;b=o}};
  if(PL){const P=C.PLACES[PL-4];if(PL===5){add(D2(3.5,2)-1.1,{k:'grill'});add(D2(12.5,-3.5)-1,{k:'fish'})}if(PL===4)add(D2(0,6)-1.3,{k:'sand'});add(D2(...P.gp)-.3,{k:'gift'});P.sp.forEach((p,i)=>{const q=S.av[1-V.me];if(!(q.r===PL&&q.s===i+1))add(D2(p[0],p[1]),{k:'spot',s:i+1})});if(PL===6)for(let i=0;i<4;i++)if(a.z<-1.6)add(Math.abs(a.x-i*8.8+13.2)*.5,{k:'shop',s:i});return b}
  add(D2(0,13)-.8,{k:'car'});const r=C.roomAt(...cell(a.x,a.z));
  for(const o of S.it){if(o.r!==r||C.K(o.i)==='w'&&!C.O(o.i).on)continue;const z=C.O(o.i).seat,q=S.av[1-V.me];if(z)z.forEach((_,i)=>{if(q.u===o.u&&q.s===i)return;const e=seat(o,i);add(D2(e.x,e.z),{k:e.pose==='lie'?'lie':'sit',u:o.u,s:i,o})});else if(['kc','ko','fr'].includes(o.i)){const g=map.get(o.u)?.g;if(g)add(D2(g.position.x,g.position.z)-.2,{k:'cook',u:o.u,o})}else if(C.O(o.i).on){const g=map.get(o.u)?.g;if(g)add(D2(g.position.x,g.position.z)+.3,{k:'tog',u:o.u,o})}}
  return b}
/* ---------- 사진 ---------- */
export function photo(w,h){const r=gl.getPixelRatio();pl.visible=pe.visible=false;gl.setPixelRatio(1);gl.setSize(w,h,false);cam.clearViewOffset();const q=Out()?0:fitD(w/h);camera(w/h,q*Math.min(1,V.z));petAt(0);gl.render(sc,cam);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),[a,b]=[sky.top,sky.bot],g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);x.drawImage(cv,0,0);gl.setPixelRatio(r);size();return c}
if(ok)gl.setClearColor(0,0);
