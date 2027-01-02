// 우리 집 꾸미기의 입체 화면: 방, 카메라, 걸어 다니는 토끼와 곰, 무엇을 눌렀는지 찾기
import {T,item,remake,buddy,env,phase,wallHex,wallTex,floorTex,mix} from './models.js?v=1';
const C=CORE,N=C.N,H=N/2,WH=6.5,Q=Math.PI/2;
const cv=document.getElementById('cv');
let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:false})}catch{}
export const ok=!!gl;
export const V={az:Math.PI/4,el:.62,dist:34,room:0,edit:false,ghost:null,sel:'',bad:false,hide:'',peer:null,onframe:null};
if(ok){gl.outputColorSpace=T.SRGBColorSpace;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false}
const sc=new T.Scene,cam=new T.PerspectiveCamera(26,1,1,120),look=new T.Vector3(0,1.7,0),pan=new T.Vector3;
const hemi=new T.HemisphereLight('#fff','#e8cfc0',1.9),sun=new T.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:50});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;
const pts=[0,1,2,3].map(()=>{const p=new T.PointLight('#ffcf8a',0,9,1.6);sc.add(p);return p});sc.add(hemi,sun,sun.target);
const shell=new T.Group,things=new T.Group,marks=new T.Group;sc.add(shell,things,marks);
let dirty=3,shade=true;export const redraw=(s=true)=>{dirty=Math.max(dirty,2);if(s)shade=true};

/* ---------- 방 껍데기 ---------- */
let walls=[],shellKey='',S=null;
const dispose=g=>g.traverse(o=>{if(o.isMesh&&o.userData.own){o.geometry.dispose();for(const m of [o.material].flat()){m.map?.dispose();m.dispose()}}});
const own=(g,m)=>{const q=new T.Mesh(g,m);q.userData.own=1;q.receiveShadow=true;return q};
const lam=(c,map)=>new T.MeshLambertMaterial({color:c,map:map||null});
function shellOf(s){
  const r=V.room,R=s.rm[r],k=[r,R.w,R.c,R.f].join();if(k===shellKey)return;shellKey=k;dispose(shell);shell.clear();walls=[];const yard=r===3;
  const fl=own(new T.PlaneGeometry(N,N),lam('#fff',floorTex(R.f,yard)));fl.rotation.x=-Q;shell.add(fl);
  const base=own(new T.RoundedBoxGeometry(N+(yard?1.2:.7),.7,N+(yard?1.2:.7),3,.16),lam(yard?'#a5744c':'#e9d6bd'));base.position.y=-.37;shell.add(base);
  const mat=yard?null:lam('#fff',wallTex(R.w,R.c)),hex=wallHex(R.c);
  for(let d=0;d<4;d++){const g=new T.Group;g.rotation.y=d*Q;g.userData.d=d;walls.push(g);shell.add(g);
    if(yard){for(let i=0;i<12;i++){const p=own(new T.RoundedBoxGeometry(.62,1.5+(i%2)*.12,.12,2,.05),lam('#fffaf0'));p.position.set(-5.5+i,.72,-6.2);p.castShadow=true;g.add(p)}for(const y of [.45,1.05]){const p=own(new T.BoxGeometry(N+.4,.14,.1),lam('#f1e4cf'));p.position.set(0,y,-6.3);g.add(p)}continue}
    const w=own(new T.PlaneGeometry(N,WH),mat);w.position.set(0,WH/2,-H);g.add(w);
    const b=own(new T.BoxGeometry(N+.35,WH+.18,.34),lam(mix(hex,'#ffffff',.25)));b.position.set(-.17,WH/2-.02,-H-.18);b.receiveShadow=false;b.castShadow=true;g.add(b);
    const s1=own(new T.BoxGeometry(N,.34,.1),lam('#fffaf1'));s1.position.set(0,.17,-H+.05);g.add(s1);
    if(R.w===3){const wd=own(new T.BoxGeometry(N,2.1,.08),lam('#dcb083'));wd.position.set(0,1.05,-H+.03);g.add(wd);const t=own(new T.BoxGeometry(N,.16,.18),lam('#b98556'));t.position.set(0,2.15,-H+.08);g.add(t);for(let i=0;i<12;i++){const p=own(new T.BoxGeometry(.05,1.7,.03),lam('#c39466'));p.position.set(-5.5+i,1.15,-H+.08);g.add(p)}}
    const t=own(new T.BoxGeometry(N,.12,.12),lam('#fffaf1'));t.position.set(0,WH-.1,-H+.06);g.add(t)}
}

/* ---------- 물건 ---------- */
const map=new Map;
export const topOf=(s,o,skip)=>{if(C.K(o.i)!=='s')return 0;const p=C.under(s,o,skip);if(p)return C.O(p.i).top||0;return s.it.some(q=>q.r===o.r&&C.K(q.i)==='r'&&C.hit(C.rect(q),C.rect(o)))?.06:0};
function place(g,o,y=0){const [w,h]=C.dim(o.i,o.d);
  if(C.K(o.i)==='w'){g.rotation.y=o.d*Q;const p=new T.Vector3(o.x+w/2-H,.2+o.y+h/2,-H+.01).applyAxisAngle(new T.Vector3(0,1,0),o.d*Q);g.position.copy(p)}
  else{g.rotation.y=o.d*Q;g.position.set(o.x+w/2-H,y,o.y+h/2-H)}}
export function sync(s){
  S=s;if(!(s.own>>V.room&1))V.room=0;shellOf(s);const seen=new Set;
  for(const o of s.it){if(o.r!==V.room||o.u===V.hide)continue;seen.add(o.u);let m=map.get(o.u);
    if(!m){m={g:item(o.i,o.c,o.o),t:performance.now()};m.g.userData.u=o.u;map.set(o.u,m);things.add(m.g);m.k=o.i+o.c+o.o;if(m.fresh=V.ready)m.g.scale.setScalar(.01)}
    const k=o.i+o.c+o.o+tick;if(m.k!==k){remake(m.g,o.i,o.c,o.o);m.k=k}m.o=o;place(m.g,o,topOf(s,o))}
  for(const [u,m] of map)if(!seen.has(u)){things.remove(m.g);map.delete(u)}
  V.ready=true;lights();people();redraw();
}
export function setRoom(r){V.room=r;V.ready=false;for(const m of map.values())things.remove(m.g);map.clear();pan.set(0,0,0);for(const a of A)a.room=-1;if(S)sync(S)}
/* ---------- 놓기 전 미리 보기와 표시 ---------- */
let gh=null,ghk='';const plate=(c,o)=>new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));
const pl=plate('#33b36b',.55),pe=plate('#f59ab4',.5);pl.renderOrder=2;marks.add(pl,pe);
function lay(p,o,y){const [w,h]=C.dim(o.i,o.d);p.visible=true;p.scale.set(w+.1,h+.1,1);if(C.K(o.i)==='w'){p.rotation.set(0,o.d*Q,0);p.position.copy(new T.Vector3(o.x+w/2-H,.2+o.y+h/2,-H+.04).applyAxisAngle(new T.Vector3(0,1,0),o.d*Q))}else{p.rotation.set(-Q,0,0);p.position.set(o.x+w/2-H,y+.075,o.y+h/2-H)}}
// g: 들고 있는 물건(아직 저장 안 됨), kids: 위에 올려진 것들
let kidG=[];
export function ghost(g,why='',kids=[]){
  const k=g?g.i+g.c+g.o+kids.map(q=>q.u):'';if(k!==ghk){if(gh)marks.remove(gh);for(const q of kidG)marks.remove(q);kidG=[];gh=g?item(g.i,g.c,g.o):null;if(gh)marks.add(gh);for(const q of kids){const m=item(q.i,q.c,q.o);kidG.push(m);marks.add(m)}ghk=k}
  pl.visible=false;if(g){const y=topOf(S,g,g.u);place(gh,g,y+.08);kids.forEach((q,i)=>place(kidG[i],q,(C.O(g.i).top||0)+.08));pl.material.color.set(why?'#e0334f':'#33b36b');lay(pl,g,y)}redraw()}
export function peer(u,c){const o=S?.it.find(q=>q.u===u&&q.r===V.room);pe.visible=false;if(o){pe.material.color.set(c?'#2f63d6':'#d2355a');lay(pe,o,topOf(S,o))}redraw(false)}
pl.visible=pe.visible=false;

/* ---------- 빛 ---------- */
const BG=[['#cfeaf7','#fff3dc'],['#ffc9a3','#ffe9cf'],['#2a2d57','#4a4378']];
let tick='';
export function clock(h,m){const t=h+':'+m;if(t===tick)return;tick=t;env.h=h;env.m=m;const [a,b]=BG[phase()];cv.parentElement.style.background=`linear-gradient(${a},${b})`;cv.parentElement.dataset.n=phase();if(S)sync(S)}
function lights(){
  const p=phase(),yard=V.room===3,on=S.rm[V.room].l||0;
  const [hi,hc,hg,si,sc2]=p===0?[1.75,'#ffffff','#f1d9c4',2.1,'#fff4df']:p===1?[1.6,'#ffe7cf','#e8b99a',2,'#ffc389']:on&&!yard?[1.75,'#fff0d8','#d9b394',1.25,'#ffe2b5']:[yard?1.05:.85,'#9aa6ea','#5a5484',yard?1.1:.75,'#b7c2ff'];
  hemi.intensity=hi;hemi.color.set(hc);hemi.groundColor.set(hg);sun.intensity=si;sun.color.set(sc2);
  const l=S.it.filter(o=>o.r===V.room&&o.o&&C.O(o.i).lit).slice(0,4),k=p===2?(on&&!yard?7:16):p===1?6:2.5;
  pts.forEach((q,i)=>{const o=l[i];q.intensity=0;if(!o)return;const g=map.get(o.u)?.g;if(!g)return;const [x,y,z]=C.O(o.i).lit;q.position.set(x,y,z+.15).applyEuler(g.rotation).add(g.position);q.intensity=k;q.color.set(o.i==='tv'||o.i==='aq'||o.i==='ar'?'#a9dcff':o.i==='nh'?C.COL[o.c][1]:'#ffcf8a')});
}

/* ---------- 토끼와 곰 ---------- */
const A=[0,1].map(c=>{const g=buddy(c);g.visible=false;sc.add(g);return{g,c,room:-1,x:0,z:0,y:0,rot:0,path:[],pose:'stand',goal:'',t:0,hop:0}});
const cell=(x,z)=>[Math.max(0,Math.min(N-1,Math.floor(x+H))),Math.max(0,Math.min(N-1,Math.floor(z+H)))];
function bfs(s,from){const g=C.solid(s,V.room),d=new Int16Array(N*N).fill(-1),pv=new Int16Array(N*N).fill(-1),q=[from];d[from]=0;for(let i=0;i<q.length;i++){const a=q[i],x=a%N,y=a/N|0;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+u,Y=y+v,b=Y*N+X;if(X<0||Y<0||X>=N||Y>=N||d[b]>=0||g[b])continue;if(u&&v&&(g[y*N+X]||g[Y*N+x]))continue;d[b]=d[a]+1;pv[b]=a;q.push(b)}}return{g,d,pv}}
export function seat(o,k){const z=C.O(o.i).seat[k],[w,h]=C.dim(o.i,o.d),p=new T.Vector3(z[0],0,z[1]).applyAxisAngle(new T.Vector3(0,1,0),o.d*Q);return{x:o.x+w/2-H+p.x,z:o.y+h/2-H+p.z,y:z[2],pose:z[3],rot:(o.d+(z[4]||0))*Q}}
function target(s,c){const a=s.av[c],o=a.u&&s.it.find(p=>p.u===a.u);if(o)return{...seat(o,a.s),key:JSON.stringify([a.u,a.s,o.x,o.y,o.d]),u:a.u};
  // 서 있던 자리에 물건이 놓였으면 옆으로 비킨다
  const g=C.solid(s,a.r),b=s.av[1-c];let best=[a.x,a.y],bd=1e9;for(let i=0;i<N*N;i++)if(!g[i]){const x=i%N,y=i/N|0,d=Math.hypot(x-a.x,y-a.y)+(c&&!b.u&&b.r===a.r&&b.x===x&&b.y===y?3:0);if(d<bd){bd=d;best=[x,y]}}
  return{x:best[0]+.5-H,z:best[1]+.5-H,y:0,pose:'stand',rot:null,key:best.join(),u:''}}
function people(){for(const a of A){const v=S.av[a.c],on=S.u[a.c].d.length>0&&v.r===V.room&&!V.edit;a.g.visible=on;if(!on){a.room=-1;continue}
  const t=target(S,a.c);if(a.room!==V.room){Object.assign(a,t,{room:V.room,path:[],goal:t.key,pose:t.pose,rot:t.rot??(V.az)});continue}
  if(a.goal===t.key)continue;a.goal=t.key;a.end=t;
  const [cx,cy]=cell(a.x,a.z),from=cy*N+cx,{g,d,pv}=bfs(S,from);let best=-1,bd=1e9;for(let i=0;i<N*N;i++)if(d[i]>=0&&(!g[i]||i===from)){const e=Math.hypot(i%N+.5-H-t.x,(i/N|0)+.5-H-t.z)+d[i]*.01;if(e<bd){bd=e;best=i}}
  const p=[];for(let i=best;i>=0&&i!==from;i=pv[i])p.unshift([i%N+.5-H,(i/N|0)+.5-H]);a.path=p;a.y0=a.y;if(a.pose!=='stand'){a.pose='stand';a.y=0}a.jump=null}}
function pose(a,t){const P=a.g.userData,mv=a.path.length>0||a.jump,w=Math.sin(t*.011),br=Math.sin(t*.0022+a.c*2),set=(k,x,z=0)=>{P[k].rotation.x=x;P[k].rotation.z=z};
  P.root.position.set(0,0,0);P.root.rotation.set(0,0,0);P.body.scale.set(1,1+br*.012,1);P.head.rotation.set(0,0,br*.03);P.head.position.y=1.12+br*.012;
  if(mv){P.root.position.y=Math.abs(w)*.14;set('ll',w*.7);set('rl',-w*.7);set('la',-w*.6);set('ra',w*.6)}
  else if(a.pose==='sit'){P.root.position.y=-.3;set('ll',-1.45,.08);set('rl',-1.45,-.08);set('la',-.5,-.05);set('ra',-.5,.05);P.head.rotation.z=(a.pair||0)*.16+br*.03}
  else if(a.pose==='lie'){P.root.rotation.x=-Q;P.root.position.set(0,.42,1.05);set('ll',0);set('rl',0);set('la',0,-.2);set('ra',0,.2);P.head.rotation.z=(a.pair||0)*.12}
  else if(a.dance){const d=Math.sin(t*.006+a.c*Math.PI);P.root.position.y=Math.abs(d)*.12;P.root.rotation.y=d*.5;set('la',-2.2-d*.4,-.3);set('ra',-2.2+d*.4,.3);set('ll',d*.25);set('rl',-d*.25);P.head.rotation.z=d*.15}
  else{set('ll',0);set('rl',0);if(a.wave>t){set('la',0);set('ra',-2.7,.3+Math.sin(t*.016)*.35)}else{set('la',0);set('ra',0)}}}
export const wave=c=>{A[c].wave=performance.now()+1800;redraw()};
function step(dt,t){let live=false;
  for(const a of A){if(!a.g.visible)continue;
    if(a.path.length){live=true;const [x,z]=a.path[0],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),m=dt*.0052;a.y=0;if(d>.01)a.rot=turn(a.rot,Math.atan2(dx,dz),dt*.014);if(d<=m){a.x=x;a.z=z;a.path.shift()}else{a.x+=dx/d*m;a.z+=dz/d*m}}
    else if(a.end){const e=a.end;if(!a.jump)a.jump={x:a.x,z:a.z,y:a.y,t:0};const j=a.jump;j.t=Math.min(1,j.t+dt/(e.u?330:160));const k=j.t;a.x=j.x+(e.x-j.x)*k;a.z=j.z+(e.z-j.z)*k;a.y=j.y+(e.y-j.y)*k+(e.u?Math.sin(k*Math.PI)*.7:0);if(e.rot!==null)a.rot=turn(a.rot,e.rot,dt*.02);live=true;if(k===1){if(e.rot!==null)a.rot=e.rot;a.pose=e.pose;a.end=a.jump=null;V.arrive?.(a.c,e.u)}}
    const o=A[1-a.c],u=S.av[a.c].u;a.pair=0;if(u&&o.g.visible&&S.av[1-a.c].u===u&&!a.path.length&&!o.path.length){const rx=(o.x-a.x)*Math.cos(a.rot)-(o.z-a.z)*Math.sin(a.rot);a.pair=rx>.2?-1:rx<-.2?1:0}
    a.dance=!u&&C.moment(S)===13&&!o.path.length;
    pose(a,t);a.g.position.set(a.x,a.y,a.z);a.g.rotation.y=a.rot}
  return live}
const turn=(a,b,m)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+Math.max(-m,Math.min(m,d))};
/* ---------- 둘이 키우는 친구 ---------- */
let pet=null;export function setPet(svg){const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=320;c.getContext('2d').drawImage(im,0,0,320,320);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;pet=new T.Mesh(new T.PlaneGeometry(2.3,2.3),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3}));sc.add(pet);redraw()};im.src='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" '))}
function petAt(t){if(!pet)return;pet.visible=S.av.some(a=>a.r===V.room)&&!V.edit;if(!pet.visible)return;if(V.petK!==S.it.length+'/'+V.room){V.petK=S.it.length+'/'+V.room;const g=C.solid(S,V.room);V.pp=null;for(const [x,y] of [[9,9],[2,9],[9,3],[6,9],[3,6],[8,6],[6,6],[1,10],[10,10],[10,1]])if(!g[y*N+x]){V.pp=[x+.5-H,y+.5-H];break}}if(!V.pp)return pet.visible=false;pet.position.set(V.pp[0],1.05+Math.abs(Math.sin(t*.002))*.08,V.pp[1]);pet.quaternion.copy(cam.quaternion)}

/* ---------- 그리기 ---------- */
let W=0,HH=0,last=0;
export function size(){const b=cv.parentElement.getBoundingClientRect();if(!b.width||!b.height)return;W=b.width;HH=b.height;gl.setPixelRatio(Math.min(2,devicePixelRatio||1));gl.setSize(W,HH,false);redraw(false)}
const fit=a=>Math.max(1,1.03/a);       // 좁은 화면에서는 방이 가로로 다 들어오게 물러난다
function camera(a=W/HH){cam.aspect=a;const d=V.dist*fit(a),e=V.el;cam.position.set(Math.sin(V.az)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(V.az)*Math.cos(e)*d).add(look).add(pan);cam.lookAt(look.x+pan.x,look.y+pan.y,look.z+pan.z);cam.far=d+60;if(V.edit&&a===W/HH)cam.setViewOffset(W,HH,0,Math.round(HH*.05),W,HH);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const c=cam.position;sun.position.set(c.x*.35-Math.cos(V.az)*9,17,c.z*.35+Math.sin(V.az)*9);
  const show=[c.z-pan.z>-1,c.x-pan.x>-1,c.z-pan.z<1,c.x-pan.x<1].map((v,d)=>v&&[c.z>-5.5,c.x>-5.5,c.z<5.5,c.x<5.5][d]);
  walls.forEach((w,d)=>w.visible=show[d]);for(const m of map.values())if(C.K(m.o.i)==='w')m.g.visible=show[m.o.d];return show}
export const shown=()=>camera();
function frame(t){
  requestAnimationFrame(frame);if(!S||!W||document.hidden)return;const dt=Math.min(60,t-last);
  const alive=A.some(a=>a.g.visible&&(a.path.length||a.end||a.dance||a.wave>t));
  if(!dirty&&!alive&&t-last<66)return;last=t;                    // 가만히 있을 때는 천천히 그려 배터리를 아낀다
  const mv=step(dt,t);let an=false;
  for(const m of map.values()){const i=m.o.i;if(m.fresh){const k=Math.min(1,(t-m.t)/380);m.g.scale.setScalar(k<1?1+Math.sin(k*9)*(1-k)*.35-(1-k)**3:1);if(k===1)m.fresh=false;an=true}
    else if(i==='ca'||i==='dg')m.g.scale.y=1+Math.sin(t*.0025+m.o.x)*.035;else if(i==='fn'&&m.o.o)m.g.rotation.y=m.o.d*Q+Math.sin(t*.0009)*.6}
  camera();petAt(t);if(shade||mv||an||alive){gl.shadowMap.needsUpdate=true;shade=false}
  gl.render(sc,cam);if(dirty&&!an)dirty--;V.onframe?.()}
export function start(){size();new ResizeObserver(size).observe(cv.parentElement);requestAnimationFrame(frame)}
const v3=new T.Vector3;
export function head(c){const a=A[c];if(!a.g.visible)return null;v3.set(a.x,a.y+(a.pose==='lie'&&!a.path.length?1.1:a.pose==='sit'&&!a.path.length?2.35:2.65),a.z).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*HH,a.path.length>0]}
export function orbit(dx,dy){V.az-=dx*.007;V.el=Math.max(.12,Math.min(1.45,V.el+dy*.006));redraw(false)}
export function zoom(k){V.dist=Math.max(9,Math.min(42,V.dist*k));redraw(false)}
export function slide(dx,dy){const k=V.dist*fit(W/HH)*.0006*(800/Math.max(400,HH))*1.4,s=Math.sin(V.az),c=Math.cos(V.az);pan.x+=(-dx*c-dy*s)*k;pan.z+=(dx*s-dy*c)*k;pan.x=Math.max(-7,Math.min(7,pan.x));pan.z=Math.max(-7,Math.min(7,pan.z));redraw(false)}
export function resetCam(){V.az=Math.PI/4;V.el=.62;V.dist=34;pan.set(0,0,0);redraw(false)}

/* ---------- 누른 곳 찾기 ---------- */
const ray=new T.Raycaster,aim=(x,y)=>{camera();ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/HH*2),cam)};
export function pick(x,y){aim(x,y);const l=things.children.filter(g=>g.visible);const h=ray.intersectObjects(l,true)[0];let who=null;for(const a of A)if(a.g.visible){const q=ray.intersectObject(a.g,true)[0];if(q&&(!h||q.distance<h.distance+.5))who=a.c}
  let u='';if(h){let o=h.object;while(o&&!o.userData.u)o=o.parent;u=o?.userData.u||''}
  const f=new T.Vector3,ok=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),f);return{u,who,at:h?.point,floor:ok&&Math.abs(f.x)<=H&&Math.abs(f.z)<=H?[f.x,f.z]:null}}
// 들고 있는 물건이 갈 자리. 작은 것은 탁자 위, 벽 물건은 보이는 벽
export function drop(x,y,g){
  aim(x,y);const [w,h]=C.dim(g.i,g.d),k=C.K(g.i),p=new T.Vector3;
  if(k==='w'){const sh=camera();let b=null,bd=1e9;for(let d=0;d<4;d++){if(!sh[d])continue;const n=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),d*Q);if(!ray.ray.intersectPlane(new T.Plane(n,H),p))continue;const l=p.clone().applyAxisAngle(new T.Vector3(0,1,0),-d*Q),out=Math.max(0,Math.abs(l.x)-H)+Math.max(0,-l.y,l.y-WH);const e=out*100+p.distanceTo(cam.position)*.01;if(e<bd){bd=e;b={d,x:l.x,y:l.y}}}if(!b)return null;return{d:b.d,x:cl(Math.round(b.x+H-w/2),0,N-w),y:cl(Math.round(b.y-.2-h/2),0,C.ROWS-h)}}
  let best=null,bd=1e9;if(k==='s')for(const o of S.it){const t=C.O(o.i).top;if(o.r!==V.room||!t||o.u===g.u)continue;if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-t),p))continue;const r=C.rect(o);if(p.x+H>=r[0]&&p.x+H<r[2]&&p.z+H>=r[1]&&p.z+H<r[3]){const e=p.distanceTo(cam.position);if(e<bd){bd=e;best=p.clone()}}}
  if(!best){if(!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p))return null;best=p}
  return{d:g.d,x:cl(Math.round(best.x+H-w/2),0,N-w),y:cl(Math.round(best.z+H-h/2),0,N-h)}}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
export function front(i){const sh=camera();const a=V.az;let d=sh.findIndex((v,k)=>v&&Math.cos(a-k*Q)>.5);return d<0?Math.max(0,sh.indexOf(true)):d}
export const centre=()=>[pan.x+H,pan.z+H];

/* ---------- 작은 그림 ---------- */
let tr,ts,tcam;const TH=new Map;
export function thumb(i,c){const k=i+c;if(TH.has(k))return TH.get(k);
  if(!tr){tr=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(132,132,false);tr.outputColorSpace=T.SRGBColorSpace;ts=new T.Scene;ts.add(new T.HemisphereLight('#fff','#f1d9c4',2));const d=new T.DirectionalLight('#fff',2);d.position.set(2,6,5);ts.add(d);tcam=new T.PerspectiveCamera(24,1,.1,90)}
  const g=item(i,c,1);ts.add(g);const b=new T.Box3().setFromObject(g),m=b.getCenter(new T.Vector3),r=b.getSize(new T.Vector3).length()/2,w=C.K(i)==='w',f=C.K(i)==='r';
  tcam.position.set(w?.25:.62,w?.12:f?1.1:.55,1).normalize().multiplyScalar(r/Math.sin(.205)*.93).add(m);tcam.lookAt(m);tr.render(ts,tcam);ts.remove(g);const u=tr.domElement.toDataURL();TH.set(k,u);return u}
/* ---------- 사진 ---------- */
export function photo(w,h){const r=gl.getPixelRatio();pl.visible=pe.visible=false;gl.setPixelRatio(1);gl.setSize(w,h,false);camera(w/h);petAt(0);gl.render(sc,cam);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),[a,b]=BG[phase()],g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);x.drawImage(cv,0,0);gl.setPixelRatio(r);size();return c}
if(ok)gl.setClearColor(0,0);
