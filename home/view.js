// 우리 집 꾸미기의 입체 화면: 카메라, 물건, 걸어 다니는 토끼와 곰, 무엇을 눌렀는지 찾기
import {T,item,remake,buddy,env,phase,HANG} from './models.js?v=12';
import * as HS from './house.js?v=12';
import * as SK from './sky.js?v=12';
import * as TR from './trip.js?v=12';
import * as RD from './world.js?v=12';
const C=CORE,Q=Math.PI/2,WH=6.5,LX=36,LZ=26,ctr=HS.ctr;
const cv=document.getElementById('cv');
let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:false})}catch{}
export const ok=!!gl;
export const V={az:.42,el:.7,z:1,focus:-1,edit:false,hide:'',onframe:null,sound:null,me:0,mv:null,run:false,adapt:true};   // focus: 보고 있는 방, -1은 집 전체
if(ok){gl.outputColorSpace=T.SRGBColorSpace;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false}
const sc=new T.Scene,cam=new T.PerspectiveCamera(26,1,1,400),look=new T.Vector3(0,1,0),from=new T.Vector3;
const hemi=new T.HemisphereLight('#fff','#e8cfc0',1.9),sun=new T.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-25,right:25,top:22,bottom:-22,near:1,far:90});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.shadow.radius=3;
const pts=[0,1,2,3,4].map(()=>{const p=new T.PointLight('#ffcf8a',0,9,1.6);sc.add(p);return p});sc.add(hemi,sun,sun.target);
const things=new T.Group,marks=new T.Group;sc.add(HS.house,HS.ext,HS.around,things,marks,SK.sky,TR.root,TR.car,RD.root);
let PL=0,drive=null,road=null;export const place=()=>PL;                      // 지금 보고 있는 곳: 0은 집, 4부터는 근교
const far=r=>r>3?r:0;
function show(r,keep){PL=r;road=null;cam.fov=26;if(keep){RD.shift(r);sc.fog=fog;fog.near=130;fog.far=300}else{RD.hide();sc.fog=null}V.world=!!keep;RD.lane(HS.near,!keep);SK.sky.position.set(0,0,0);TR.show(r);TR.root.position.set(0,0,0);things.visible=HS.house.visible=HS.near.visible=!r;HS.hills.visible=r!==4&&!keep;HS.around.visible=true;if(r)HS.ext.visible=false;else HS.R.now=true;const [x,z,a]=TR.PARK[r?1:0];TR.car.position.set(x,0,z);TR.car.rotation.y=a;SK.weather(env.w||0,!r);V.fol=null;redraw()}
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
  S=s;HS.shell(s);const want=far(s.av[V.me].r);if(!V.ready)show(want);else if(want!==PL&&!drive)go4(want);const seen=new Set;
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
let sky=null,wk='';const backdrop=()=>{cv.parentElement.style.background=`linear-gradient(${sky.top},${sky.bot}${road||V.world?' 50%':''})`;if(road||V.world)fog.color.set(sky.bot)},fog={isFog:true,color:new T.Color,near:70,far:225};
// w: {h 시, m 분, sn 계절, wx 날씨}. 빛은 1분마다, 시계와 창문은 10분마다, 나무와 땅은 계절마다 바꾼다
export function clock(w){const m10=Math.floor(w.m/10)*10,t=w.h+':'+m10,a=w.h+':'+w.m+w.sn+w.wx;if(a===wk)return;wk=a;const sea=env.s!==w.sn;env.s=w.sn;env.w=w.wx;env.h=w.h;env.m=w.m;sky=SK.light(w.wx);const el=cv.parentElement;backdrop();el.dataset.n=phase();if(sea||!V.sea){V.sea=1;HS.season();if(PL)TR.show(PL);shade=true}SK.weather(w.wx,!PL&&!road);if(V.world&&!road)RD.build(RD.LOT[PL].o[0],RD.LOT[PL].o[1],8);
  if(t!==tick||sea){env.m=m10;tick=t;if(S)sync(S)}else if(S)lights();redraw(false)}
const white=new T.Color('#fff'),warm=new T.Color(1.95,1.72,1.4);
function lights(){
  const p=phase();sky=sky||SK.light(0);hemi.intensity=sky.hi;hemi.color.set(sky.hc);hemi.groundColor.set(sky.hg);sun.intensity=sky.si;sun.color.set(sky.sc);
  const on=p===2&&S.rm.some((m,r)=>r<3&&m.l);HS.pane.color.set(on?'#ffe2a0':'#a9cfe0');HS.pane.emissive.set(on?'#f0a93c':'#000');
  HS.tintRooms(r=>p===2&&r<3&&S.rm[r].l?warm:white);
  const f=V.focus,l=S.it.filter(o=>o.o&&C.O(o.i).lit).sort((a,b)=>(b.r===f)-(a.r===f)).slice(0,pts.length),k=p===2?13:p===1?5:2;
  pts.forEach((q,i)=>{q.visible=p>0;q.intensity=0;if(!p)return;if(road){if(!i){q.intensity=k*2.4;q.color.set('#ffe9b8')}return}if(PL){const e=TR.LAMPS[PL][i];if(e){q.position.set(...e);q.intensity=k*1.6;q.color.set('#ffcf8a')}return}const o=l[i];if(!o)return;   // 낮에는 조명 계산을 아예 빼서 가볍게
    const g=map.get(o.u)?.g;if(!g)return;const [x,y,z]=C.O(o.i).lit;q.position.set(x,y,z+.15).applyEuler(g.rotation).add(g.position);q.intensity=o.r<3&&S.rm[o.r].l?k*.5:k;q.color.set(o.i==='tv'||o.i==='aq'||o.i==='ar'?'#a9dcff':o.i==='nh'?C.COL[o.c][1]:'#ffcf8a')});
}

/* ---------- 토끼와 곰 ---------- */
const A=[0,1].map(c=>({g:new T.Group,c,l:'',in:false,x:0,z:0,y:0,rot:0,path:[],pose:'stand',goal:'',t:0,at:-1}));
// 겉모습이 바뀌면 새로 만든다
function dress(a,l){if(a.l===l)return;a.l=l;a.g.traverse(o=>o.geometry?.dispose());sc.remove(a.g);const v=a.g.visible;a.g=buddy(l);a.g.visible=v;a.g.traverse(o=>{if(o.isMesh)o.castShadow=false});a.mr=-1;sc.add(a.g);redraw(false)}
// 그림자는 꾸밀 때만 다시 그리고, 걸어 다니는 둘은 발밑에 동그란 그림자를 둔다
const blob=new T.MeshBasicMaterial({color:'#2a1a14',transparent:true,opacity:.24,depthWrite:false});
for(const a of A){a.g.visible=false;a.sh=new T.Mesh(new T.PlaneGeometry(1.1,1.1),blob);a.sh.geometry=(()=>{const g=new T.CylinderGeometry(.5,.5,.001,20);return g})();a.sh.visible=false;sc.add(a.sh)}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),cell=(x,z)=>[cl(Math.floor(x+18),0,LX-1),cl(Math.floor(z+13),0,LZ-1)],NC=LX*LZ;
function bfs(s,from,r){const g=C.grid(s,r),d=new Int16Array(NC).fill(-1),pv=new Int16Array(NC).fill(-1),q=[from];d[from]=0;
  for(let i=0;i<q.length;i++){const a=q[i],x=a%LX,y=a/LX|0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+u,Y=y+v,b=Y*LX+X;if(X<0||Y<0||X>=LX||Y>=LZ||d[b]>=0||g[b]||!C.pass(x,y,X,Y,r))continue;if(u&&v&&(g[y*LX+X]||g[Y*LX+x]))continue;d[b]=d[a]+1;pv[b]=a;q.push(b)}}return{g,d,pv}}
export function seat(o,k){const z=C.O(o.i).seat[k],[w,h]=C.dim(o.i,o.d),p=new T.Vector3(z[0],0,z[1]).applyAxisAngle(Y,o.d*Q);return{x:C.OFF[o.r][0]+o.x+w/2-18+p.x,z:C.OFF[o.r][1]+o.y+h/2-13+p.z,y:z[2],pose:z[3],rot:(o.d+(z[4]||0))*Q}}
function target(s,c){const a=s.av[c],o=a.u&&s.it.find(p=>p.u===a.u);if(o)return{...seat(o,a.s),key:JSON.stringify([a.u,a.s,o.r,o.x,o.y,o.d]),u:a.u};
  if(a.r>3&&a.s){const [x,z,y,pose,rot]=C.PLACES[a.r-4].sp[a.s-1];return{x,z,y,pose,rot,key:a.r+'s'+a.s,u:'p'+a.s}}
  // 서 있던 자리에 물건이 놓였으면 옆으로 비킨다
  const g=C.grid(s,a.r),b=s.av[1-c],[ox,oy]=C.off(a.r),[W2,H2]=C.size(a.r);let best=[a.x,a.y],bd=1e9;for(let x=0;x<W2;x++)for(let y=0;y<H2;y++)if(!g[(y+oy)*LX+x+ox]){const d=Math.hypot(x-a.x,y-a.y)+(c&&!b.u&&b.r===a.r&&b.x===x&&b.y===y?3:0);if(d<bd){bd=d;best=[x,y]}}
  return{x:best[0]+ox+.5-18,z:best[1]+oy+.5-13,y:0,pose:'stand',rot:null,key:a.r+best.join(),u:''}}
function people(){for(const a of A){const v=S.av[a.c],at=far(v.r);dress(a,S.u[a.c].l);if(drive&&drive.who.includes(a.c))continue;if(a.at!==at){a.at=at;a.in=false}const on=S.u[a.c].d.length>0&&!V.edit&&!road&&at===PL;a.g.visible=on;if(!on){a.in=false;continue}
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
export const inSea=(x,z)=>PL===4&&!road&&z<-3.4&&!(x>7&&x<10&&z>-13.5);
const deep=(x,z)=>inSea(x,z)?-1.05*Math.min(1,(-3.4-z)/2.2):PL===4&&x>7&&x<10&&z<-2.8?.07:0;
const ripG=new T.TorusGeometry(1,.05,4,26),rip=A.map(()=>{const g=[0,1].map(()=>{const m=new T.Mesh(ripG,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6,depthWrite:false}));m.rotation.x=-Q;m.visible=false;sc.add(m);return m});return g});
function swim(a,t){const on=a.g.visible&&(a.gy||0)<-.35&&a.pose==='stand';rip[a.c].forEach((m,i)=>{m.visible=on;if(!on)return;const k=(t*.0006+i*.5+a.c*.3)%1;m.position.set(a.x,-.2,a.z);m.scale.setScalar(.55+k*1.1);m.material.opacity=.6*(1-k)});return on}
export const wave=c=>{A[c].wave=performance.now()+1800;redraw()};
function step(dt,t){let live=false;
  for(const a of A){if(!a.g.visible||a.ride)continue;a.walk=false;
    if(a.c===V.me&&V.mv&&!V.edit&&!drive){live=true;steer(a,dt,t)}
    else if(a.path.length){live=true;const [x,z]=a.path[0],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),m=dt*(a.path.length>14?.0085:.0058);a.y=0;if(d>.01)a.rot=turn(a.rot,Math.atan2(dx,dz),dt*.014);if(d<=m){a.x=x;a.z=z;a.path.shift()}else{a.x+=dx/d*m;a.z+=dz/d*m}}
    else if(a.end){const e=a.end;if(!a.jump)a.jump={x:a.x,z:a.z,y:a.y,t:0};const j=a.jump;j.t=Math.min(1,j.t+dt/(e.u?330:160));const k=j.t;a.x=j.x+(e.x-j.x)*k;a.z=j.z+(e.z-j.z)*k;a.y=j.y+(e.y-j.y)*k+(e.u?Math.sin(k*Math.PI)*.7:0);if(e.rot!==null)a.rot=turn(a.rot,e.rot,dt*.02);live=true;if(k===1){if(e.rot!==null)a.rot=e.rot;a.pose=e.pose;a.end=a.jump=null;V.arrive?.(a.c,e.u)}}
    const o=A[1-a.c],u=S.av[a.c].u;a.pair=0;if(u&&o.g.visible&&S.av[1-a.c].u===u&&!a.path.length&&!o.path.length){const rx=(o.x-a.x)*Math.cos(a.rot)-(o.z-a.z)*Math.sin(a.rot);a.pair=rx>.2?-1:rx<-.2?1:0}
    a.dance=!u&&C.moment(S)===13&&!o.path.length;
    {const g=a.pose==='stand'&&!a.jump?deep(a.x,a.z):0;a.gy=(a.gy||0)+(g-(a.gy||0))*(1-Math.exp(-dt*.012));if(Math.abs(a.gy-g)<.003)a.gy=g}
    pose(a,t);if(swim(a,t)){live=true;const P=a.g.userData,w=t*(a.path.length||a.walk?.009:.0035),mv=a.path.length>0||a.walk;P.root.rotation.x=mv?.42:.12;P.root.position.y=Math.sin(t*.0028+a.c)*.07;P.head.rotation.x=mv?-.4:-.1;P.la.rotation.set(-1.5+Math.sin(w)*1.1,0,-.5);P.ra.rotation.set(-1.5+Math.sin(w+(mv?Math.PI:0))*1.1,0,.5);P.ll.rotation.set(Math.sin(w*1.6)*.7,0,0);P.rl.rotation.set(-Math.sin(w*1.6)*.7,0,0)}
    a.g.position.set(a.x,a.y+(a.gy||0),a.z);a.g.rotation.set(0,a.rot,0);const sw=u&&a.pose==='sit'&&!a.path.length&&map.get(u);if(sw&&sw.an){const o=sw.o,y=HANG[o.i],e=o.d*Q,gx=sw.g.position.x,gz=sw.g.position.z,z=(a.x-gx)*Math.sin(e)+(a.z-gz)*Math.cos(e),h=a.y-y,z2=h*Math.sin(sw.an)+z*Math.cos(sw.an);a.g.position.y=y+h*Math.cos(sw.an)-z*Math.sin(sw.an);a.g.position.x+=(z2-z)*Math.sin(e);a.g.position.z+=(z2-z)*Math.cos(e);a.g.rotation.x=sw.an}
    const r=PL?3:C.roomAt(...cell(a.x,a.z));if(a.mr!==r){a.mr=r;a.g.traverse(o=>{if(o.isMesh)o.material=HS.MATS[r]})}}
  return live}
const turn=(a,b,m)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+Math.max(-m,Math.min(m,d))};
/* ---------- 직접 걷기: V.mv는 화면 기준 [오른쪽, 위] ---------- */
let gk=null,gv=null,lastGo=0,goK='';
const gridOf=r=>{if(gk!==S||gv.r!==r){gk=S;gv={r,g:C.grid(S,r)}}return gv.g};
function steer(a,dt,t){const r=PL,g=gridOf(r),[mx,my]=V.mv,s=Math.sin(V.az),c=Math.cos(V.az),n=Math.min(1,Math.hypot(mx,my)),vx=c*mx-s*my,vz=-s*mx-c*my,l=Math.hypot(vx,vz)||1,m=Math.min(dt,50)*(V.run?.0105:.0068)*n;
  if(!a.ctl){a.ctl=true;a.path=[];a.end=a.jump=null;a.pose='stand';a.y=0;goK='';follow()}
  const [cx,cy]=cell(a.x,a.z),ok=(x,z)=>{for(const i of [-.27,.27])for(const j of [-.27,.27]){const X=Math.floor(x+i+18),Y=Math.floor(z+j+13);if(X<0||Y<0||X>=LX||Y>=LZ)return false;if(X===cx&&Y===cy)continue;if(g[Y*LX+X]&&!g[cy*LX+cx])return false;if(!C.pass(cx,cy,X,Y,r)&&!(C.pass(cx,cy,X,cy,r)&&C.pass(X,cy,X,Y,r)))return false}return true};
  const dx=vx/l*m,dz=vz/l*m;if(ok(a.x+dx,a.z))a.x+=dx;if(ok(a.x,a.z+dz))a.z+=dz;a.rot=turn(a.rot,Math.atan2(vx,vz),dt*.016);a.walk=true;
  if(t-lastGo>650){lastGo=t;tell(a,g)}}
function tell(a,g){const [x,y]=cell(a.x,a.z),k=x+','+y+PL;if(k===goK||g[y*LX+x])return;goK=k;const r=PL||C.roomAt(x,y),[u,v]=C.off(r);V.walked?.({r,x:x-u,y:y-v})}
export function halt(){V.mv=null;const a=A[V.me];if(a.ctl&&a.g.visible){tell(a,gridOf(PL));redraw(false)}}
// 직접 걸을 때는 카메라가 따라간다
function follow(){if(V.fol)return;const a=A[V.me];V.fol=1;tw=null;const p=[look.x,look.z],d=D*V.z;look.set(a.x,1.2,a.z);const h=W/HH<.9?5.6:6.5;D=fitD(W/HH,[a.x-h,a.x+h,0,4.5,a.z-h*.8,a.z+h*.8]);V.z=d/D;V.zt=1;look.set(p[0],1.2,p[1])}
function chase(dt){if(!V.fol)return false;const a=A[V.me],k=1-Math.exp(-dt*.006);const r=PL||C.roomAt(...cell(a.x,a.z));if(V.focus!==r&&!PL){V.focus=r;lights();V.moved?.()}look.x+=(a.x-look.x)*k;look.z+=(a.z-look.z)*k;if(V.zt){V.z+=(V.zt-V.z)*k;if(Math.abs(V.z-V.zt)<.005)V.zt=0}return Math.hypot(a.x-look.x,a.z-look.z)>.03||!!V.zt}
/* ---------- 차 타고 가기: 차가 떠나고, 화면이 바뀌고, 차가 들어온다 ---------- */
function go4(to){const who=[0,1].filter(c=>far(S.av[c].r)===to&&A[c].at!==to&&S.u[c].d.length);drive={to,who,t:0,from:null,lead:who.length<2||!who.includes(V.me)?V.me:S.dv};for(const c of who){const a=A[c];a.at=to;a.in=false;a.ride=true;a.ctl=false;a.path=[];a.end=a.jump=null;a.g.visible=!V.edit}V.mv=null;if(!PL&&(V.quick||!who.includes(V.me)))focus(-1);V.sound?.('car');V.ondrive?.(1)}
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
function driving(dt,t){if(!drive)return false;const d=drive,o=d.t;d.t+=dt;const car=TR.car,[px,pz,pa]=TR.PARK[PL?1:0];
  if(who0(d)&&!V.quick&&!d.done){if(!road)startRoad(d);if(rideRoad(d,dt,t))return true;d.done=1;d.t=1900;d.in=1;
    if(road.landed){land(d);return true}const to=d.to=far(S.av[V.me].r);road=null;show(to);roomView();car.position.x=99;return true}
  if(!d.in&&d.t<1900){if(PL)car.rotation.y=pa*(1-ease(d.t/350));const k=Math.max(0,d.t-350)/1550;car.position.set(px+k*k*42,Math.abs(Math.sin(t*.02))*.05,pz);if(o<1450&&d.t>=1450)V.fade?.(1)}
  else if(!d.in){d.in=1;show(d.to);roomView();car.position.x=99}
  if(d.in){const [qx,qz,qa]=TR.PARK[PL?1:0],g=d.from,k=Math.min(1,(d.t-1900)/(g?900:1700)),s=qa?1:-1;if(g){const e=ease(k);car.rotation.set(0,g[2]+wrap(qa-g[2])*e,0);car.position.set(g[0]+(qx-g[0])*e,0,g[1]+(qz-g[1])*e)}else{car.rotation.y=qa;car.position.set(qx+s*(1-k)**2*42,k<1?Math.abs(Math.sin(t*.02))*.05:0,qz)}if(!g&&o<2000&&d.t>=2000)V.fade?.(0);if(k>=1){for(const c of d.who)A[c].ride=false;const w=d.who;drive=null;for(const c of w){A[c].at=-1}V.ondrive?.(0);sync(S);for(const c of w)Object.assign(A[c],{hop:t});return true}}
  seats(d,t);
  return true}
const qy=new T.Quaternion().setFromAxisAngle(Y,Q),who0=d=>d.who.includes(V.me);
function seats(d,t){const car=TR.car;car.updateMatrixWorld();for(const c of d.who){const a=A[c],L=c===d.lead,p=car.localToWorld(new T.Vector3(...TR.SEAT[L?0:1]));a.pose='sit';a.x=p.x;a.y=p.y;a.z=p.z;pose(a,t);if(L){const P=a.g.userData,s=road?road.st:0;P.la.rotation.set(-1.25-s*.25,0,0);P.ra.rotation.set(-1.25+s*.25,0,0);P.head.rotation.y=-s*.35}else if(a.wave>t)a.g.userData.ra.rotation.set(-2.7,0,.3+Math.sin(t*.016)*.35);a.g.position.copy(p);a.g.quaternion.copy(car.quaternion).multiply(qy)}}
/* ---------- 길 위: 집과 근교가 한 섬에 있어서 끊김 없이 몰고 다닌다. 좌표는 집이 0인 세계 좌표 ---------- */
const VM=25,wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export const world=RD;
// 차 둘레에 있는 곳만 보인다
function sights(x,z){const hd=Math.hypot(x,z)<300;things.visible=HS.house.visible=HS.near.visible=hd;HS.ext.visible=hd;let b=0,bd=290;for(const k of [4,5,6]){const [a,c]=RD.LOT[k].o,q=Math.hypot(x-a,z-c);if(q<bd){bd=q;b=k}}if(b){if(road.seen!==b){road.seen=b;TR.show(b);TR.root.position.set(RD.LOT[b].o[0],0,RD.LOT[b].o[1])}}TR.root.visible=!!b}
function startRoad(d){const L=PL,[ox,oz]=RD.LOT[L].o,[px,pz,pa]=TR.PARK[L?1:0],x=px+ox,z=pz+oz,go=RD.route(x,z,d.to),p0=Q-pa;V.fol=null;tw=null;
  road={x,z,psi:p0,p0,p1:L||go.dir>=0?Q:-Q,v:0,u:0,st:0,from:L,to:d.to,start:performance.now(),sent:0,moved:0,still:0,mine:d.lead===V.me,rx:null,last:performance.now(),hit:0,end:false,cam:V.cam||0,y:0};
  cp.copy(cam.position);ct.copy(look);cp.x+=ox;cp.z+=oz;ct.x+=ox;ct.z+=oz;for(const a of A)if(!d.who.includes(a.c))a.g.visible=false;RD.root.position.set(0,0,0);if(L){TR.root.position.set(ox,0,oz);road.seen=L}RD.open(x,z);HS.around.visible=true;HS.hills.visible=false;HS.R.to=1;RD.lane(HS.near,false);
  SK.weather(env.w||0,false);sc.fog=fog;fog.near=70;fog.far=225;backdrop();lights();V.onroad?.(road,{mate:d.who.find(c=>c!==V.me)})}
export const onRoad=()=>road;export const skip=()=>{if(road)road.end=true};
export const halfway=()=>{if(road&&road.near>=0)road.parkNow=true};
export const view=()=>{V.cam=((V.cam||0)+1)%3;if(road){road.cam=V.cam;road.snap=true}};
export const signal=a=>{if(!road||road.mine)return;road.last=performance.now();if(typeof a==='string')road.land=+a;else road.rx={x:a[0],z:a[1],v:a[2],psi:a[3],t:performance.now()}};
// 가장 가까운 길의 방향 가운데 차가 향한 쪽
const along=(e,psi)=>{const th=Math.atan2(e.dx,-e.dz);return Math.abs(wrap(psi-th))<Q?[th,1]:[wrap(th+Math.PI),-1]};
const atLot=(x,z)=>{for(const k in RD.LOT){const [a,b]=RD.LOT[k].p,d=Math.hypot(x-a,z-b);if(d<17)return[+k,d]}return[-1,99]};
function rideRoad(D,dt,t){const r=road,now=performance.now(),s=Math.min(.5,dt/1000),age=now-r.start;r.hit-=dt;r.age=age;
  if(age<800)r.psi=r.p0+wrap(r.p1-r.p0)*ease(age/800);
  else if(r.mine){const [ix,iy]=r.parkNow?[0,-1]:V.dr||[0,0];for(let k=s;k>0;k-=.033){const q=Math.min(k,.033),e=RD.near(r.x,r.z),lot=atLot(r.x,r.z)[0]>=0,off=!lot&&e&&Math.abs(e.u)>6.2,mx=off?11:VM;
      r.st+=(ix-r.st)*Math.min(1,q*7);if(iy>0)r.v+=12*iy*Math.max(0,1-r.v/mx)*q;else if(iy<0)r.v=r.v>0?Math.max(0,r.v-24*q):Math.max(r.parkNow?0:-5,r.v-6*q);else r.v-=Math.sign(r.v)*Math.min(Math.abs(r.v),(1.2+Math.abs(r.v)*.12)*q);if(off&&r.v>11)r.v-=16*q;
      r.psi+=r.st*1.3*Math.min(1,Math.abs(r.v)/6)/(1+Math.abs(r.v)/45)*Math.sign(r.v)*q;if(e&&Math.abs(ix)<.1&&!lot){const w=wrap(along(e,r.psi)[0]-r.psi);if(Math.abs(w)<.9)r.psi+=w*Math.min(1,1.3*q*Math.min(1,Math.abs(r.v)/6))}
      r.x+=Math.sin(r.psi)*r.v*q;r.z-=Math.cos(r.psi)*r.v*q;r.moved+=Math.abs(r.v)*q;const n=RD.near(r.x,r.z);r.u=n?n.u:0;
      if(n&&n.d>7&&atLot(r.x,r.z)[0]<0){const nx=(r.x-n.x)/n.d,nz=(r.z-n.z)/n.d;r.x=n.x+nx*7;r.z=n.z+nz*7;const out=Math.sin(r.psi)*nx-Math.cos(r.psi)*nz;if(out*Math.sign(r.v||1)>0){if(r.hit<=0&&Math.abs(r.v)>5){V.sound?.('bump');r.hit=500;r.v*=.72}r.psi+=wrap(along(n,r.psi)[0]-r.psi)*Math.min(1,q*9)}}
      if(Math.abs(r.x)<20&&r.z<16.2&&r.z>-20)r.z=16.2}
    if(D.who.length>1&&now-r.sent>(Math.abs(r.v)>.5?480:1500)){r.sent=now;V.send?.([r.x,r.z,r.v,wrap(r.psi)])}}
  else{const q=r.rx;if(q){const e=Math.min(1.6,(now-q.t)/1000),n=RD.near(q.x,q.z);let X,Z,P;if(n&&n.d<8&&Math.abs(q.v)>2){const [th,dir]=along(n,q.psi),rel=wrap(q.psi-th),o=RD.at(n.k,n.s+dir*q.v*Math.cos(rel)*e,Math.max(-7,Math.min(7,n.u+dir*Math.sin(rel)*q.v*Math.min(e,.5))));X=o.x;Z=o.z;P=Math.atan2(o.dx*dir,-o.dz*dir)+rel*.7}else{X=q.x+Math.sin(q.psi)*q.v*e;Z=q.z-Math.cos(q.psi)*q.v*e;P=q.psi}
      const k=Math.hypot(X-r.x,Z-r.z)>45?1:1-Math.exp(-s*4);r.x+=(X-r.x)*k;r.z+=(Z-r.z)*k;const w=wrap(P-r.psi);r.psi+=w*k;r.v+=(q.v-r.v)*k;r.st+=(cl(w*3,-1,1)-r.st)*k;r.moved+=Math.abs(r.v)*s}if(now-r.last>12000)r.end=true}
  sights(r.x,r.z);const e=RD.step(r.x,r.z,r.psi,t,V.now?.()||Date.now());if(e.heart)V.sound?.('heart');if(e.hit>=0&&r.hit<=0){r.hit=900;V.sound?.('bump');if(r.mine)r.v*=-.25}
  const car=TR.car,fx=Math.sin(r.psi),fz=-Math.cos(r.psi),H=(x,z)=>RD.h(x,z),bump=Math.abs(r.u)>5.9?.07:.018;r.y+=(H(r.x,r.z)+.04-r.y)*(1-Math.exp(-s*14));car.rotation.order='YZX';car.position.set(r.x,r.y+Math.abs(Math.sin(t*.03))*bump*Math.min(1,Math.abs(r.v)/8),r.z);car.rotation.set(-r.st*.05*Math.min(1,Math.abs(r.v)/15),Q-r.psi,Math.atan2(H(r.x+fx*2,r.z+fz*2)-H(r.x-fx*2,r.z-fz*2),4)+(r.hit>600?.03:0));seats(D,t);SK.sky.position.set(r.x,r.y,r.z-8);
  if(phase())pts[0].position.set(r.x+fx*8,r.y+2.6,r.z+fz*8);
  const [L]=atLot(r.x,r.z);r.near=r.moved>45||L!==r.from?L:-1;r.still=r.near>=0&&Math.abs(r.v)<1.2?r.still+dt:0;
  let end=-1;if(r.mine&&r.still>(r.parkNow?60:550)){end=r.near;D.to=end;V.drove?.(end,D.who.length>1);if(D.who.length>1)V.send?.(String(end))}
  if(!r.mine&&r.land>=0&&(far(S.av[V.me].r)===r.land)){end=r.land;D.to=end}
  V.hud?.(r,RD.got);if(end>=0){r.landed=true;V.onroad?.(null,{got:RD.got,at:end});return false}
  if(r.end){if(r.mine&&D.who.length>1)V.send?.(String(far(S.av[V.me].r)));V.fade?.(1);V.onroad?.(null,{got:RD.got,at:-1});car.rotation.set(0,0,0);return false}
  return true}
// 차를 세운 곳이 그대로 놀러 온 곳이 된다: 좌표만 그곳 기준으로 옮기고 카메라는 미끄러져 온다
function land(d){const r=road,L=d.to,[ox,oz]=RD.LOT[L].o,car=TR.car;V.bl={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov,t:0};V.bl.p.x-=ox;V.bl.p.z-=oz;d.from=[r.x-ox,r.z-oz,wrap(Q-r.psi)];show(L,true);car.position.set(d.from[0],0,d.from[1]);car.rotation.set(0,d.from[2],0);roomView();seats(d,performance.now())}
// 시점 셋: 뒤에서, 운전석에서, 둘의 얼굴이 보이게 앞에서
const cp=new T.Vector3,ct=new T.Vector3;
function roadCam(a){const r=road,q=r.cam,f=[Math.sin(r.psi),-Math.cos(r.psi)],g=[Math.cos(r.psi),Math.sin(r.psi)],y=r.y,P=q===1?[.5,2.55,0,12,1.9]:q===2?[7.6,3,-4.2,-.6,1.9]:[-11.5,5.4,0,9,1.2],wide=a>1?1:1.12,in0=Math.min(1,(r.age||0)/1500);
  const px=r.x+(f[0]*P[0]+g[0]*P[2])*wide,pz=r.z+(f[1]*P[0]+g[1]*P[2])*wide,ex=r.x+f[0]*P[3],ez=r.z+f[1]*P[3],now=performance.now(),dt=now-(r.ct||now),k=r.snap||in0===1&&q?1:1-Math.exp(-dt*(.0015+.0045*in0));r.ct=now;r.snap=false;
  const gx=r.x-(r.lx??r.x),gz=r.z-(r.lz??r.z);r.lx=r.x;r.lz=r.z;cp.x+=gx;cp.z+=gz;ct.x+=gx;ct.z+=gz;cp.x+=(px-cp.x)*k;cp.z+=(pz-cp.z)*k;cp.y+=(y+P[1]-cp.y)*k;ct.x+=(ex-ct.x)*k;ct.z+=(ez-ct.z)*k;ct.y+=(y+P[4]-ct.y)*k;
  const F=W<HH?68:52;cam.fov=26+(F-26)*ease(in0);cam.clearViewOffset();cam.aspect=a;cam.near=.3;cam.far=620;cam.position.copy(cp);const gy=RD.h(cp.x,cp.z)+1.2;if(cam.position.y<gy)cam.position.y=gy;cam.lookAt(ct);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
export const busy=()=>!!drive;
function roomView(){V.az=V.lock?LOCK[V.lock][0]:.42;V.el=PL?.5:EL();focus(PL||-1,true,V.el)}
/* ---------- 둘이 키우는 친구 ---------- */
let pet=null;export function setPet(svg){const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=320;c.getContext('2d').drawImage(im,0,0,320,320);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;pet=new T.Mesh(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3}));sc.add(pet);redraw()};im.src='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" '))}
function petAt(t){if(!pet)return;pet.visible=!V.edit&&!PL&&!road;if(!pet.visible)return;const k=S.it.length;if(V.petK!==k){V.petK=k;const g=C.solid(S);V.pp=null;for(const [x,y] of [[21,15],[14,15],[22,17],[13,17],[24,15],[11,15],[20,19],[26,18]])if(!g[y*LX+x]){V.pp=[x+.5-18,y+.5-13];break}}if(!V.pp)return pet.visible=false;pet.position.set(V.pp[0],1.05+Math.abs(Math.sin(t*.002))*.08,V.pp[1]);pet.quaternion.copy(cam.quaternion)}

/* ---------- 그리기 ---------- */
const v3=new T.Vector3;let W=0,HH=0,last=0,PR=1,rq=0,slow=0,ns=0;
export function size(){const b=cv.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;HH=b.height;gl.setPixelRatio(Math.min(2,devicePixelRatio||1)*PR);gl.setSize(W,HH,false);const k=W/HH;if(Math.abs(k-(V.k||0))>.02){V.k=k;if(road)cam.fov=W<HH?68:52;else D=fitD()}redraw(false)}
// 방이나 집 전체가 화면에 들어오는 거리를 찾는다
const BOX=()=>{const f=V.focus;if(f>3)return[-14,14,0,5.5,-10,11];const y=HS.R.to?10.5:f===3?2.5:6.3;if(f<0)return[-19.4,19.4,0,y,-13.3,14.4];const [x,z]=ctr(f),[w,h]=C.SZ[f];return[x-w/2-.3,x+w/2+.3,0,y,z-h/2-.3,z+h/2+.3]};
let D=60,tw=null;
const aimAt=(a,d)=>{const e=V.el;cam.aspect=a;cam.position.set(Math.sin(V.az)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(V.az)*Math.cos(e)*d).add(look);cam.lookAt(look);cam.near=Math.max(1,d*.05);cam.far=d+260;cam.updateProjectionMatrix();cam.updateMatrixWorld()};
function fitD(a=W/HH,box=BOX()){let lo=8,hi=260;cam.clearViewOffset();const [x0,x1,y0,y1,z0,z1]=box,top=a<.9?.74:.8;for(let i=0;i<18;i++){const d=(lo+hi)/2;aimAt(a,d);let ok=true;for(const x of [x0,x1])for(const y of [y0,y1])for(const z of [z0,z1]){const v=v3.set(x,y,z).project(cam);if(Math.abs(v.x)>(a<.9?1.04:.97)||v.y>top||v.y<-.86||v.z>1)ok=false}ok?hi=d:lo=d}return hi}
function camera(a=W/HH,d=D*V.z){if(road)return roadCam(a);aimAt(a,d);if(a===W/HH&&(V.edit||a<.9)){cam.setViewOffset(W,HH,0,Math.round(HH*(V.edit?.05:-.07)),W,HH);cam.updateProjectionMatrix()}
  if(PL){sun.position.set(Math.sin(V.az-.75)*26,34,Math.cos(V.az-.75)*22+4);return}
  sun.position.set(look.x*0+Math.sin(V.az-.75)*26,34,Math.cos(V.az-.75)*22+4);sun.target.position.set(0,0,0);
  const was=V.cutK;if(HS.cut(cam.position,V.focus)||V.cutK!==S.it.length){V.cutK=S.it.length;shade=true}HS.scenery(cam.position);for(const m of map.values())if(C.K(m.o.i)==='w')m.g.visible=HS.up(m.o.r,m.o.d)&&HS.R.t<.5}
// 방을 고르면 카메라가 그쪽으로 날아간다
// 시점 고정: 정해 둔 방향에서만 본다. 한 손가락으로 끌면 돌지 않고 옆으로 움직인다 [방향, 높이]
const LOCK={fix:[0,.6],top:[0,1.5],front:[0,.38],side:[.42,.8]};export const lock=k=>{V.lock=LOCK[k]?k:'';if(V.lock){V.az=LOCK[k][0];V.fol=null;V.hold=null}focus(PL||V.focus,0,V.lock?LOCK[k][1]:EL());auto()};
export function focus(f,now,el=V.el){if(V.lock)el=LOCK[V.lock][1];const p={x:look.x,z:look.z,d:D*V.z},e0=V.el;V.fol=null;V.focus=f;V.el=el;const [x,z]=f<0?[0,.5]:f>3?[0,.5]:ctr(f);const c=[look.x,look.z];look.set(x,f<0?1:1.5,z);const d=fitD();V.z=1;D=d;if(!now)tw={t:0,x0:p.x,z0:p.z,d0:p.d,x,z,d,e0,e:el};if(!now)V.el=e0;if(tw)look.set(c[0],look.y,c[1]);if(S)lights();redraw()}
function fly(dt){if(!tw)return false;tw.t=Math.min(1,tw.t+dt/520);const k=1-(1-tw.t)**3;look.x=tw.x0+(tw.x-tw.x0)*k;look.z=tw.z0+(tw.z-tw.z0)*k;V.z=(tw.d0+(tw.d-tw.d0)*k)/D;if(tw.e!==undefined)V.el=tw.e0+(tw.e-tw.e0)*k;if(tw.t===1){V.z=1;tw=null}return true}
function frame(t){
  requestAnimationFrame(frame);const raw=t-rq;rq=t;if(!S||!W||document.hidden)return;if(V.stage){const d=Math.min(60,t-last);last=t;V.stage(gl,W,HH,t,d);return}const gap=Math.min(500,t-last),dt=Math.min(60,gap);
  HS.ext.userData.n=0;auto();const hang=S.av.some(a=>{const m=a.u&&map.get(a.u);return m&&m.g.userData.mv})||V.hang,alive=tw||V.mv||drive||hang||V.fol&&V.ch||HS.R.t!==HS.R.to||HS.doors.some(d=>d.t>0)||A.some(a=>a.g.visible&&(a.path.length||a.end||a.dance||a.wave>t));
  const soft=!V.edit&&(SK.falling()||PL);if(!dirty&&!alive&&t-last<(soft?30:66))return;last=t;
  // 화면이 밀리면 그리는 크기를 조금씩 줄여 부드럽게 유지한다
  if(V.adapt&&alive&&raw<160){slow+=raw;if(++ns>=45){const q=slow/ns;ns=slow=0;if(q>27&&PR>.5){PR=Math.max(.5,PR*.82);size()}}}
  // 가만히 있을 때는 천천히 그려 배터리를 아낀다
  driving(gap,t);step(dt,t);fly(dt);V.ch=chase(dt);SK.step(t);if(PL&&!road)TR.step(t);const rf=HS.roofStep(dt),[dm,snd]=HS.swing(A,t,dt);if(snd)V.sound?.(snd);let an=false;if(rf)shade=true;
  V.hang=false;for(const m of map.values()){const i=m.o.i,mv=m.g.userData.mv;if(mv){const n=A.filter(a=>a.g.visible&&a.pose==='sit'&&!a.path.length&&!a.jump&&S.av[a.c].u===m.o.u).length,to=n?i==='sw'?.14+n*.1:.07+n*.05:0;m.am=(m.am||0)+(to-(m.am||0))*(1-Math.exp(-dt*.0016));if(m.am<.004&&!n)m.am=0;m.an=m.am*Math.sin(t*(i==='sw'?.0021:.0024));mv.rotation.x=m.an;if(m.am)V.hang=true}
    if(m.fresh){const k=Math.min(1,(t-m.t)/380);m.g.scale.setScalar(k<1?1+Math.sin(k*9)*(1-k)*.35-(1-k)**3:1);if(k===1)m.fresh=false;an=true}
    else if(i==='ca'||i==='dg')m.g.scale.y=1+Math.sin(t*.0025+m.o.x)*.035;else if(i==='fn'&&m.o.o)m.g.rotation.y=m.o.d*Q+Math.sin(t*.0009)*.6}
  camera();if(V.bl&&!road){const b=V.bl,k=ease(b.t=Math.min(1,b.t+dt/1300));cam.position.lerpVectors(b.p,cam.position,k);cam.quaternion.slerpQuaternions(b.q,cam.quaternion,k);cam.fov=b.f+(26-b.f)*k;cam.near=.5;cam.updateProjectionMatrix();cam.updateMatrixWorld();if(k===1){V.bl=null;cam.fov=26}dirty=2}petAt(t);for(const a of A){a.P=a.g.visible;if(!PL&&!a.ride&&HS.R.t>.6&&C.roomAt(...cell(a.x,a.z))!==3)a.g.visible=false;a.sh.visible=a.g.visible&&a.pose!=='lie'&&!a.ride&&!(a.gy<-.1);if(!a.g.visible||a.ride)for(const m of rip[a.c])m.visible=false;a.sh.position.set(a.x,.09,a.z)}if(shade||an){gl.shadowMap.needsUpdate=true;shade=false}
  gl.render(sc,cam);for(const a of A)a.g.visible=a.P;if(dirty&&!an)dirty--;V.onframe?.()}
export const beach=(m,k)=>{if(S)TR.beach(road?0:PL,S.sc,m,k)};export const mine=()=>A[V.me];export const wake=()=>{shade=true;size();redraw()};
export function start(){size();new ResizeObserver(size).observe(cv.parentElement);requestAnimationFrame(frame)}
export function head(c){const a=A[c];if(!a.g.visible||!PL&&!a.ride&&HS.R.t>.5&&C.roomAt(...cell(a.x,a.z))!==3)return null;v3.set(a.x,a.y+(a.ride?0:a.gy||0)+(a.pose==='lie'&&!a.path.length?1.1:a.pose==='sit'&&!a.path.length?2.35:2.65),a.z).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*HH,a.path.length>0]}
export function orbit(dx,dy){if(V.lock)return slide(dx,dy);if(tw)tw.e=undefined;V.az-=dx*.007;V.el=Math.max(.12,Math.min(1.45,V.el+dy*.006));redraw(false)}
export function zoom(k){tw=null;V.zt=0;V.z=cl(V.z*k,.16,1.25);redraw(false)}
export function slide(dx,dy){tw=null;V.fol=null;const k=2*D*V.z*Math.tan(13*Math.PI/180)/HH,s=Math.sin(V.az),c=Math.cos(V.az),v=dy/Math.sin(Math.max(.35,V.el));look.x=cl(look.x+(-dx*c-v*s)*k,-19,19);look.z=cl(look.z+(dx*s-v*c)*k,-14,15);redraw(false)}
export function resetCam(){V.az=V.lock?LOCK[V.lock][0]:.42;focus(PL||-1,0,PL?.5:EL())}
const EL=()=>W<HH*.8?.82:.7;
// 내가 마당에 있으면 지붕이 덮이고, 집 안에 있거나 꾸미는 중이면 열린다. 단추로 바꾸면 드나들 때까지 그대로 둔다
V.hold=null;let wasIn=null;
function auto(){const a=A[V.me];if(PL||drive){return}const inn=V.edit||!a.g.visible||C.roomAt(...cell(a.x,a.z))!==3;if(inn!==wasIn){if(wasIn!==null)V.hold=null;wasIn=inn}const behind=Math.cos(V.az)<-.1,to=V.hold!==null?V.hold:V.lock!=='top'&&!inn&&!behind&&(V.focus===-1||V.focus===3)?1:0;if(to!==HS.R.to){HS.R.to=to;redraw();V.moved?.()}}
export const free=()=>{V.hold=null};
export const roof=(on,now)=>{if(PL)return focus(PL,now,.5);V.hold=on?1:0;HS.R.to=on?1:0;if(now){HS.R.t=HS.R.to;HS.R.now=true}focus(-1,now,on?.27:Math.max(V.el,EL()));redraw()};export const roofOn=()=>!PL&&HS.R.to===1;

/* ---------- 누른 곳 찾기 ---------- */
const ray=new T.Raycaster,aim=(x,y)=>{camera();ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/HH*2),cam)};
export function pick(x,y){aim(x,y);const car=ray.intersectObject(TR.car,true).length>0;if(PL||car){let who=null;for(const a of A)if(a.g.visible&&ray.intersectObject(a.g,true).length)who=a.c;const f=new T.Vector3;let floor=null,spot=0,gift=false,stall=-1;if(PL===6){const q=ray.ray.intersectPlane(new T.Plane(Y,-2),new T.Vector3);if(q&&q.z>-8.8&&q.z<-4.6&&Math.abs(q.x)<17)stall=Math.max(0,Math.min(3,Math.round((q.x+13.2)/8.8)))}if(PL&&ray.ray.intersectPlane(new T.Plane(Y,0),f)){gift=ray.intersectObject(TR.gifts,true).length>0||Math.hypot(f.x-C.PLACES[PL-4].gp[0],f.z-C.PLACES[PL-4].gp[1])<.8;let bd=1.5;C.PLACES[PL-4].sp.forEach((p,i)=>{const d=Math.hypot(p[0]-f.x,p[1]-f.z+p[2]*.6);if(d<bd){bd=d;spot=i+1}});const X=Math.floor(f.x+18),Z=Math.floor(f.z+13);if(X>=0&&Z>=0&&X<LX&&Z<LZ)floor={r:PL,x:X,y:Z}}return{u:'',who,car,spot,gift,stall,floor,door:null,roof:false}}const l=HS.R.t>.5?[]:things.children.filter(g=>g.visible);const h=ray.intersectObjects(l,true)[0];let who=null;for(const a of A)if(a.g.visible){const q=ray.intersectObject(a.g,true)[0];if(q&&(!h||q.distance<h.distance+.5))who=a.c}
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
  const g=item(i,c,1);ts.add(g);const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3),r=b.getSize(new T.Vector3).length()/2,w=C.K(i)==='w',f=C.K(i)==='r';
  tcam.position.set(w?.25:.62,w?.12:f?1.1:.55,1).normalize().multiplyScalar(r/Math.sin(.205)*.93).add(m);tcam.lookAt(m);tr.render(ts,tcam);ts.remove(g);const u=tr.domElement.toDataURL();TH.set(k,u);return u}
// 캐릭터 그림: 얼굴(작게)이나 온몸(크게)
const FC=new Map;export function face(l,big){const k=l+(big?1:0);if(FC.has(k))return FC.get(k);thumb('so',0);const g=buddy(l);ts.add(g);if(big)tr.setSize(360,400,false);tcam.aspect=big?.9:1;tcam.updateProjectionMatrix();const y=big?1.25:1.58;tcam.position.set(big?1.6:.4,y+(big?.45:.1),big?7:4.3);tcam.lookAt(0,y,0);tr.render(ts,tcam);ts.remove(g);g.traverse(o=>o.geometry?.dispose());const u=tr.domElement.toDataURL();tr.setSize(132,132,false);tcam.aspect=1;tcam.updateProjectionMatrix();if(FC.size>60)FC.clear();FC.set(k,u);return u}
// 일어날 때 설 칸: 지금 자리에서 가까운 빈칸
export function foot(){const a=A[V.me],r=PL||C.roomAt(...cell(a.x,a.z)),g=C.grid(S,r),[u,v]=C.off(r),[w,h]=C.size(r);let b=[0,0],bd=1e9;for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(!g[(y+v)*LX+x+u]){const d=Math.hypot(x+u+.5-18-a.x,y+v+.5-13-a.z);if(d<bd){bd=d;b=[x,y]}}return{x:b[0],y:b[1]}}
/* ---------- 내 곁에 있는 것: 단추 하나로 할 수 있는 일 ---------- */
export function near(){const a=A[V.me];if(!S||!a.g.visible||drive||V.edit)return null;const me=S.av[V.me],D2=(x,z)=>Math.hypot(a.x-x,a.z-z);
  if(!a.path.length&&!a.end&&!V.mv&&(me.u||me.r>3&&me.s))return{k:C.inBed(S,V.me)?'bed':'up'};
  let b=null,bd=2.3;const add=(d,o)=>{if(d<bd){bd=d;b=o}};
  if(PL){const P=C.PLACES[PL-4];if(PL===5){add(D2(3.5,2)-1.1,{k:'grill'});add(D2(12.5,-3.5)-1,{k:'fish'})}if(PL===4)add(D2(0,6)-1.3,{k:'sand'});add(D2(...P.gp)-.3,{k:'gift'});P.sp.forEach((p,i)=>{const q=S.av[1-V.me];if(!(q.r===PL&&q.s===i+1))add(D2(p[0],p[1]),{k:'spot',s:i+1})});add(D2(11,9.5)-3,{k:'car'});if(PL===6)for(let i=0;i<4;i++)if(a.z<-1.6)add(Math.abs(a.x-i*8.8+13.2)*.5,{k:'shop',s:i});return b}
  add(D2(0,13)-.8,{k:'car'});const r=C.roomAt(...cell(a.x,a.z));
  for(const o of S.it){if(o.r!==r||C.K(o.i)==='w'&&!C.O(o.i).on)continue;const z=C.O(o.i).seat,q=S.av[1-V.me];if(z)z.forEach((_,i)=>{if(q.u===o.u&&q.s===i)return;const e=seat(o,i);add(D2(e.x,e.z),{k:e.pose==='lie'?'lie':'sit',u:o.u,s:i,o})});else if(['kc','ko','fr'].includes(o.i)){const g=map.get(o.u)?.g;if(g)add(D2(g.position.x,g.position.z)-.2,{k:'cook',u:o.u,o})}else if(C.O(o.i).on){const g=map.get(o.u)?.g;if(g)add(D2(g.position.x,g.position.z)+.3,{k:'tog',u:o.u,o})}}
  return b}
/* ---------- 사진 ---------- */
export function photo(w,h){const r=gl.getPixelRatio();pl.visible=pe.visible=false;gl.setPixelRatio(1);gl.setSize(w,h,false);cam.clearViewOffset();const q=road?0:fitD(w/h);camera(w/h,q*Math.min(1,V.z));petAt(0);gl.render(sc,cam);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),[a,b]=[sky.top,sky.bot],g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);x.drawImage(cv,0,0);gl.setPixelRatio(r);size();return c}
if(ok)gl.setClearColor(0,0);
