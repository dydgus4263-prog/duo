// 우리 집 꾸미기의 길: 집과 근교 세 곳이 한 섬 위에 있다. 둥근 길 하나와 그곳으로 들어가는 갈래 셋. 좌표는 집의 좌표와 같다(집이 0,0)
import {T,B,LIT,GLOW,mix,env,phase} from './models.js?v=12';
import {TREE} from './house.js?v=12';
const Q=Math.PI/2,WD='#c98f5c',DW='#94643f',WH='#fbf7ef',INK='#3b333d';
export const root=new T.Group;root.visible=false;
const LOW=new T.SphereGeometry(1,8,6).toNonIndexed(),CH=60,CL=5,SEE=235;
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ---------- 지도: 곳마다 땅의 자리 o, 차 서는 곳 p(세계 좌표) ---------- */
export const LOT={0:{n:'우리 집',o:[0,0],p:[6.5,17.4]},4:{n:'바다',o:[60,-590],p:[71,-580.5]},5:{n:'숲속 계곡',o:[300,-239.5],p:[311,-230]},6:{n:'읍내 시장',o:[-430,-270],p:[-419,-260.5]}};
const RING=[[-80,21],[-30,21],[30,21],[85,20],[200,-8],[318,-92],[392,-230],[352,-380],[232,-470],[60,-505],[-120,-482],[-262,-400],[-338,-260.5],[-312,-115],[-198,-8]];
const SPUR={4:[[232,-470],[205,-532],[150,-574],[100,-580.5],[62,-580.5]],5:[[392,-230],[360,-230],[330,-230],[302,-230]],6:[[-338,-260.5],[-368,-260.5],[-400,-260.5],[-428,-260.5]]};
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function curve(P,loop){const n=P.length,g=i=>loop?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))],raw=[];for(let i=0;i<(loop?n:n-1);i++)for(let k=0;k<40;k++){const t=k/40;raw.push([cr(g(i-1)[0],g(i)[0],g(i+1)[0],g(i+2)[0],t),cr(g(i-1)[1],g(i)[1],g(i+1)[1],g(i+2)[1],t)])}raw.push(loop?raw[0]:P[n-1]);
  // 3 간격으로 고르게 다시 나눈다
  let L=0;const len=[0];for(let i=1;i<raw.length;i++)len.push(L+=Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const m=Math.round(L/3),st=L/m,pt=[];for(let i=0,j=0;i<=m;i++){const s=i*st;while(j<len.length-2&&len[j+1]<s)j++;const k=(s-len[j])/(len[j+1]-len[j]||1);pt.push([raw[j][0]+(raw[j+1][0]-raw[j][0])*k,raw[j][1]+(raw[j+1][1]-raw[j][1])*k])}
  return{pt,st,len:L,loop,n:m}}
const ROADS=[curve(RING,true),...[4,5,6].map(k=>curve(SPUR[k],false))];
// 길 위의 한 점: 길 번호, 거리 s, 옆으로 u(오른쪽이 +). 나아가는 쪽은 s가 커지는 쪽
export function at(k,s,u=0){const R=ROADS[k];s=R.loop?(s%R.len+R.len)%R.len:Math.max(0,Math.min(R.len,s));const f=s/R.st,i=Math.min(R.n-1,Math.floor(f)),q=f-i,a=R.pt[i],b=R.pt[i+1],z=R.loop?R.pt[(i+2)%R.n]:R.pt[Math.min(R.n,i+2)],y=R.loop?R.pt[(i-1+R.n)%R.n]:R.pt[Math.max(0,i-1)];
  let dx=(b[0]-y[0])*(1-q)+(z[0]-a[0])*q,dz=(b[1]-y[1])*(1-q)+(z[1]-a[1])*q;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;return{x:a[0]+(b[0]-a[0])*q-dz*u,z:a[1]+(b[1]-a[1])*q+dx*u,dx,dz}}
const GC=24,cells=new Map;ROADS.forEach((R,k)=>{for(let i=0;i<R.n;i++){const key=Math.floor(R.pt[i][0]/GC)+','+Math.floor(R.pt[i][1]/GC);if(!cells.has(key))cells.set(key,[]);cells.get(key).push([k,i])}});
// 가장 가까운 길: d 거리, u 옆으로(오른쪽 +), k 길, s 그 길에서의 거리
export function near(x,z){const a=Math.floor(x/GC),b=Math.floor(z/GC);let best=null,bd=1e9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const c of cells.get((a+i)+','+(b+j))||[]){const p=ROADS[c[0]].pt[c[1]],d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;best=c}}if(!best)return null;
  const [k,i]=best,R=ROADS[k];let s=i*R.st,o=at(k,s);for(let n=0;n<2;n++){s+=(x-o.x)*o.dx+(z-o.z)*o.dz;if(!R.loop)s=Math.max(0,Math.min(R.len,s));o=at(k,s)}const u=(z-o.z)*o.dx-(x-o.x)*o.dz;return{k,s:R.loop?(s%R.len+R.len)%R.len:s,u,d:Math.hypot(x-o.x,z-o.z),x:o.x,z:o.z,dx:o.dx,dz:o.dz}}
/* ---------- 가는 길 찾기 ---------- */
const onRing=(x,z)=>{let b=0,bd=1e9;ROADS[0].pt.forEach((p,i)=>{const d=(p[0]-x)**2+(p[1]-z)**2;if(d<bd){bd=d;b=i}});return b*ROADS[0].st},JS={0:onRing(6.5,21)};for(const k of [4,5,6])JS[k]=onRing(...SPUR[k][0]);
const RL=ROADS[0].len,SL=k=>k?ROADS[k-3].len-9:0;
const arc=(a,b)=>{const f=((b-a)%RL+RL)%RL;return f<RL/2?[f,1]:[RL-f,-1]};
// 남은 거리와 둥근 길에서 도는 쪽, 거쳐 갈 점들
export function route(x,z,to){const e=near(x,z);if(!e)return{d:0,pts:[]};const P=[[x,z]];let d=0,s=e.s;const walk=(k,a,b)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/12));for(let i=1;i<=n;i++){const p=at(k,a+(b-a)*i/n);P.push([p.x,p.z])}d+=Math.abs(b-a)};
  if(e.k){if(e.k===to-3){walk(e.k,s,SL(to));return{d,pts:P,dir:0}}walk(e.k,s,0);s=JS[e.k+3]}
  const [l,dir]=arc(s,JS[to]);walk(0,s,s+dir*l);if(to)walk(to-3,0,SL(to));return{d,pts:P,dir}}
// 다음 갈림길 안내
export function turn(x,z,psi,to){const e=near(x,z);if(!e)return'';const fx=Math.sin(psi),fz=-Math.cos(psi),D=e.dx*fx+e.dz*fz>0?1:-1;const side=(dx,dz,tx,tz)=>dx*tz-dz*tx>0?'오른쪽':'왼쪽';
  if(e.k){if(e.k===to-3)return D>0?'곧장 들어가요':'차를 돌려요';if(D>0)return'차를 돌려요';if(e.s>90)return'';const j=at(0,JS[e.k+3]),dir=arc(JS[e.k+3],JS[to])[1];return`갈림길에서 ${side(fx,fz,j.dx*dir,j.dz*dir)}`}
  const [l,dir]=arc(e.s,JS[to]);if(dir!==D&&l>40)return'차를 돌려요';if(!to||l>170)return'곧장 가요';const j=at(0,JS[to]),p=at(to-3,24);return`${Math.max(10,Math.round(l/10)*10)}m 앞에서 ${side(j.dx*dir,j.dz*dir,p.x-j.x,p.z-j.z)}`}
/* ---------- 땅의 높이 ---------- */
const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},CX=20,CZ=-240,LAKE=72;
const RT=new Float32Array(180);for(const [x,z] of ROADS[0].pt){const i=Math.floor((Math.atan2(z-CZ,x-CX)+Math.PI)/(2*Math.PI)*180)%180;RT[i]=Math.max(RT[i],Math.hypot(x-CX,z-CZ))}for(let i=0;i<180;i++)if(!RT[i])RT[i]=RT[(i+179)%180]||300;
// 바닷가까지의 거리. 0보다 작으면 바다
export const shore=(x,z)=>{const r=Math.hypot(x-CX,z-CZ),a=(Math.atan2(z-CZ,x-CX)+Math.PI)/(2*Math.PI)*180,i=Math.floor(a)%180,q=a-Math.floor(a),R=RT[i]*(1-q)+RT[(i+1)%180]*q;return Math.min(R+150+14*Math.sin(a*.31)-r+70*sm(-300,-420,x),z+595+Math.max(0,Math.abs(x-60)-95)*.8)};
const flat=(x,z)=>{let k=sm(LAKE+6,LAKE+70,Math.hypot(x-CX,z-CZ));for(const i in LOT){const [a,b]=LOT[i].o;k*=sm(55,130,Math.hypot(x-a,z-b))}return k};
const raw=(x,z)=>{const L=shore(x,z);if(L<0)return-5*Math.min(1,-L/14)-.3*Math.min(1,-L/3);const r=Math.hypot(x-CX,z-CZ);if(r<LAKE)return-2.2*Math.min(1,(LAKE-r)/8);return flat(x,z)*sm(0,45,L)*(2.6+1.9*Math.sin(x/58+1)*Math.cos(z/66)+1.1*Math.sin(x/29+z/37))};
export function h(x,z,e=near(x,z)){if(!e||e.d>27)return raw(x,z);const a=raw(e.x,e.z);return e.d<9?a:a+(raw(x,z)-a)*sm(9,27,e.d)}
const theme=(x,z)=>{let b=0,bd=1e9;for(const i in LOT){const d=Math.hypot(x-LOT[i].o[0],z-LOT[i].o[1])*(i==='0'?1.15:1);if(d<bd){bd=d;b=+i}}return b};
const lotIn=(x,z,m=0)=>{for(const i in LOT){const [a,b]=LOT[i].o;if(Math.abs(x-a)<(i==='4'?78:i==='0'?25:33)+m&&z>b-(i==='0'?27:24)-m&&z<b+(i==='4'?46:24)+m)return true}return false};
const GR=()=>[['#a5d982','#94cc76'],['#8fcf7c','#7fc06e'],['#d2b567','#c3a457'],['#f1f6fa','#e4edf4']][env.s];
/* ---------- 길가에 놓는 것 ---------- */
const ball=(b,x,y,z,r,s,t,c,o)=>b.add(LOW,x,y,z,r,s,t,c,o);
const shade=(b,x,y,z,r)=>b.cyl(x,y+.02,z,r,.02,mix(GR()[1],'#33502f',.35),r,{},9);
function tree(b,x,y,z,s,i,c=TREE[env.s][i%4]){shade(b,x+.5*s,y,z+.3*s,1.3*s);b.cyl(x,y-.3,z,.24*s,2*s,DW,.17*s,{},6);ball(b,x,y+2.9*s,z,1.35*s,1.45*s,1.3*s,c);ball(b,x+.75*s,y+2.3*s,z+.2*s,.9*s,.85*s,.9*s,mix(c,['#3f8057','#2c6a44','#8a4a26','#a9bccb'][env.s],.2));ball(b,x-.65*s,y+2.4*s,z,.95*s,.95*s,.9*s,mix(c,'#ffffff',.12))}
function pine(b,x,y,z,s,i){const c=env.s===3?'#dbe7ee':['#4f9a62','#3f8a58','#5a8a4e'][i%3];shade(b,x+.4*s,y,z+.3*s,1.2*s);b.cyl(x,y-.3,z,.2*s,1.5*s,DW,.16*s,{},6);for(let k=0;k<3;k++)b.cyl(x,y+(1+k*1.15)*s,z,(1.45-k*.36)*s,1.7*s,mix(c,'#ffffff',k*.07),.05,{},8)}
function home(b,x,y,z,a,w,r){b.box(x,y-1,z,6,4.6,5,w,.05,{y:a});b.tri(x-Math.sin(a)*2.9,y+3.6,z-Math.cos(a)*2.9,7,2.4,5.8,r,{y:a});const q=(u,v,yy,...k)=>b.box(x+Math.cos(a)*u+Math.sin(a)*v,y+yy,z-Math.sin(a)*u+Math.cos(a)*v,...k);q(-1.5,2.52,1.2,1.5,1.4,.08,phase()===2?'#ffe2a0':'#a9cfe0',.02,{y:a,g:phase()===2?1:0});q(1.4,2.52,0,1.1,2.3,.08,'#8a5a45',.02,{y:a})}
function grid(X0,Z0){const N=[],C=[],X=[],c=new T.Color,[ga,gb]=GR(),F=[['#9fd6e0','#a6dc86','#8fcf72'],['#86cf62','#74c257','#98d872'],['#f0c84c','#e6b93e','#dca93a'],['#f4f8fb','#e6eef4','#dde7ee']][env.s],n=CH/CL,H=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=X0+i*CL,z=Z0+j*CL,e=near(x,z);let y=h(x,z,e);if(e&&e.d<8.4)y-=.45;if(lotIn(x,z))y=Math.min(y,-.22);H.push(y)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=X0+i*CL,z=Z0+j*CL,mx=x+CL/2,mz=z+CL/2,L=shore(mx,mz),th=theme(mx,mz),k=(Math.floor(x/CL)+Math.floor(z/CL))&1,r=Math.hypot(mx-CX,mz-CZ);let col=k?ga:gb;if(L<16||th===4&&L<60||r<LAKE+5)col=k?'#f0dba6':'#e9d297';else if(th===6){const a=Math.floor(mx/25),b=Math.floor(mz/20),e=near(mx,mz);if(!(e&&e.d<14)&&(a*7+b*3)%4)col=F[((a*5+b*11)%3+3)%3]}else if(th===5)col=mix(col,'#4f8a5a',env.s===3?.05:.16);
    c.set(col);const a=j*(n+1)+i,A=[x,H[a],z],D=[x+CL,H[a+1],z],E=[x,H[a+n+1],z+CL],G=[x+CL,H[a+n+2],z+CL];for(const t of [A,E,G,A,G,D]){X.push(...t);N.push(0,1,0);C.push(c.r,c.g,c.b)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(X),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));return new T.Mesh(g,LIT)}
// 길을 따라 놓이는 것은 조각마다 미리 나눠 둔다
const along=new Map,drop=(x,z,f)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH);if(!along.has(k))along.set(k,[]);along.get(k).push([x,z,f])};
const junc=(x,z,m)=>[4,5,6].some(k=>Math.hypot(x-SPUR[k][0][0],z-SPUR[k][0][1])<m)||Object.values(LOT).some(l=>Math.hypot(x-l.p[0],z-l.p[1])<m+6);
ROADS.forEach((R,k)=>{for(let s=4;s<R.len-4;s+=5)for(const u of [-1,1]){const a=at(k,s,u*7.7),b=at(k,s+5,u*7.7),th=theme(a.x,a.z);if(junc(a.x,a.z,17)||lotIn(a.x,a.z,2))continue;const o=near(a.x,a.z);if(o.d<7.2)continue;
    if(th!==6||Math.floor(s/120)%2)drop(a.x,a.z,b2=>{const y=h(a.x,a.z),Y=h(b.x,b.z),l=Math.hypot(b.x-a.x,b.z-a.z);b2.box(a.x,y,a.z,.18,1,.18,WH,.02);b2.box((a.x+b.x)/2,(y+Y)/2+.62,(a.z+b.z)/2,.1,.26,l+.1,u>0?'#f3ead9':WH,.02,{y:Math.atan2(b.x-a.x,b.z-a.z),x:-Math.atan2(Y-y,l)})})}
  for(let s=14,n=0;s<R.len-8;s+=17,n++)for(const u of [-1,1]){const a=at(k,s+(u>0?6:0),u*11.2),th=theme(a.x,a.z);if(junc(a.x,a.z,20)||lotIn(a.x,a.z,3)||near(a.x,a.z).d<10||shore(a.x,a.z)<6||th===6&&n%2)continue;const q=(s*7+u*3|0)%3;drop(a.x,a.z,b=>tree(b,a.x,h(a.x,a.z),a.z,1.2+q*.12,n,env.s===0?['#f8bcd0','#fad0de','#f5abc4'][q<0?0:q]:undefined))}
  for(let s=30,n=0;s<R.len;s+=48,n++){const u=n%2?1:-1,a=at(k,s,u*8.7),c=at(k,s,u*7);if(junc(a.x,a.z,14)||lotIn(a.x,a.z,2))continue;drop(a.x,a.z,b=>{const y=h(a.x,a.z);b.cyl(a.x,y,a.z,.1,6,INK,.08,{},6);b.box((a.x+c.x)/2,y+5.9,(a.z+c.z)/2,2,.1,.14,INK,.02,{y:-Math.atan2(c.z-a.z,c.x-a.x)});ball(b,c.x,y+5.75,c.z,.34,.2,.34,'#ffe9a8',{g:1})})}});
function fill(b,i,j){const r=rng(i*977+j*131+7),X0=i*CH,Z0=j*CH,th=theme(X0+30,Z0+30);for(const [,,f] of along.get(i+','+j)||[])f(b);
  const put=(n,f,m=12)=>{for(let q=0;q<n;q++){const x=X0+r()*CH,z=Z0+r()*CH,e=near(x,z),v=r(),L=shore(x,z);if(e&&e.d<m||L<10||Math.hypot(x-CX,z-CZ)<LAKE+8||lotIn(x,z,4))continue;f(x,h(x,z,e),z,v,q,e)}};
  const face=(x,z,e)=>e?Math.atan2(e.x-x,e.z-z):0;
  if(th===5){put(22,(x,y,z,q,n)=>(n%3?pine:tree)(b,x,y,z,1.4+q*.9,n+i));put(5,(x,y,z,q)=>ball(b,x,y+.2,z,.6+q*.7,.5,.7,q>.5?'#a39d96':'#8f8b88'),9.5);
    if((i*3+j)%5===0)put(1,(x,y,z)=>{const H='#c58a55';ball(b,x,y+1.5,z,.55,.6,1,H);for(const p of [-.25,.25])for(const q of [-.6,.6])b.cyl(x+p,y,z+q,.09,1.3,H,.09,{},5);b.cyl(x-.3,y+1.7,z+.6,.2,1.1,H,.15,{z:.4},6);ball(b,x-.8,y+2.9,z+.7,.42,.32,.3,H)},10)}
  else if(th===4){put(9,(x,y,z,q,n)=>(n%3?tree:pine)(b,x,y,z,1.3+q*.7,n+i),14);if((i+j)%2===0)put(1,(x,y,z,q,n,e)=>{home(b,x,y,z,face(x,z,e),'#fff3e0',q>.5?'#4f9fb5':'#e08a6a');b.cyl(x+5,y,z+2,.06,2.6,WH,.06,{},6);b.cyl(x+5,y+2.3,z+2,1.5,.6,'#d2455a',.08,{},8)},18)}
  else if(th===6){put(2,(x,y,z,q,n)=>tree(b,x,y,z,1.4+q*.5,n+j),13);if((i+j*2)%3===0)put(1,(x,y,z,q,n,e)=>home(b,x,y,z,face(x,z,e),['#f7e7c8','#f3d9c0','#e6efe0'][q*3|0],['#b5694e','#5f7f98','#a8603f'][q*9%3|0]),18);
    put(1,(x,y,z)=>{b.cyl(x,y,z,.08,2.6,WD,.07,{},5);b.box(x,y+1.7,z,2.2,.16,.16,WD,.03);b.box(x,y+1,z,.9,1.1,.4,'#5a86d6',.1);ball(b,x,y+2.7,z,.4,.42,.4,'#f6e3b8');b.cyl(x,y+2.95,z,.8,.08,'#ecca82',.8,{},10)},13);
    if((i*2+j)%4===1)put(3,(x,y,z,q)=>{b.box(x,y+.8,z,1,1.1,2,WH,.25);b.box(x-.02,y+1.2,z+.3,1.04,.5,.7,INK,.2);ball(b,x+.1,y+1.9,z+1.3,.4,.42,.45,WH);ball(b,x+.1,y+1.75,z+1.65,.28,.22,.2,'#f5b8bd');for(const p of [-.35,.35])for(const q of [-.7,.7])b.box(x+p,y,z+q,.24,.9,.24,WH,.05)},15);
    if(env.s!==3)put(3,(x,y,z,q)=>b.cyl(x,y-1,z,1.1,1.6,'#e8c877',1.1,{z:Q,y:q*3},12),13)}
  else{put(8,(x,y,z,q,n)=>tree(b,x,y,z,1.3+q*.7,n+i+j));if((i+j)%2)put(2,(x,y,z,q,n,e)=>{const a=face(x,z,e);home(b,x,y,z,a,['#f6eedf','#e6efe0','#f3d9c0','#dce6f0'][q*4|0],['#a8603f','#5f7f98','#b5694e','#6f8f62'][q*11%4|0]);tree(b,x+7*Math.cos(a),y,z-7*Math.sin(a),1.2,n)},19);
    put(9,(x,y,z,q)=>{for(let k=0;k<4;k++)ball(b,x+Math.cos(k*1.6)*.5,y+.35,z+Math.sin(k*1.6)*.4,.13,.11,.13,['#fdfdf4','#ffd1de','#ffe98a','#cfe0ff'][(q*16+k)%4|0])},9)}
  if((i*5+j*3)%17===0){const x=X0+30,z=Z0+30,y=32;ball(b,x,y,z,6,7,6,['#d2455a','#f6c945','#5a86d6'][(i+j+99)%3]);b.cyl(x,y-5.8,z,3.3,2.4,WH,4.3,{},10);b.box(x,y-10,z,2,1.6,2,WD,.1);for(const q of [-.8,.8])b.cyl(x+q,y-8.6,z,.05,3.4,INK,.05,{},4)}}
/* ---------- 조각을 필요한 만큼만 만든다 ---------- */
const chunks=new Map;let season=-1;
const wipe=g=>{land.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()})};
const land=new T.Group;root.add(land);
function make(i,j){const g=new T.Group,b=new B;g.add(grid(i*CH,j*CH));fill(b,i,j);if(b.a.length)g.add(new T.Mesh(B.merge(b.a),LIT));if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));chunks.set(i+','+j,g);land.add(g)}
// 가까운 것부터 n개 만든다. 차가 나아가는 쪽을 먼저. 더 만들 것이 없으면 false
export function build(x,z,n=1,see=SEE,fx=0,fz=0){if(season!==env.s*2+(phase()===2?1:0)){season=env.s*2+(phase()===2?1:0);for(const g of chunks.values())wipe(g);chunks.clear();roads()}
  const a=Math.floor(x/CH),b=Math.floor(z/CH),m=Math.ceil(see/CH),L=[];for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){const X=(a+i+.5)*CH,Z=(b+j+.5)*CH,d=Math.hypot(X-x,Z-z);if(d<see+20&&!chunks.has((a+i)+','+(b+j))&&shore(X,Z)>-70)L.push([d-((X-x)*fx+(Z-z)*fz)*.5,a+i,b+j])}
  L.sort((p,q)=>p[0]-q[0]);for(const q of L.slice(0,n))make(q[1],q[2]);
  if(n===1)for(const [k,g] of chunks){const [i,j]=k.split(',').map(Number);if(Math.hypot((i+.5)*CH-x,(j+.5)*CH-z)>SEE+110){wipe(g);chunks.delete(k)}}return L.length>n}
/* ---------- 길바닥, 물, 먼 산, 이정표 ---------- */
let road=null;
function roads(){if(road){root.remove(road);road.geometry.dispose()}const X=[],N=[],C=[],c=new T.Color,as=env.s===3?'#8b8b98':'#737080',sh=env.s===3?'#dfe7ee':'#cdbd98',quad=(p,q,r,s,col)=>{c.set(col);for(const t of [p,q,r,p,r,s]){X.push(...t);N.push(0,1,0);C.push(c.r,c.g,c.b)}};
  ROADS.forEach((R,k)=>{const y0=k?.05:.02,bands=[[-9.6,-7.2,-.6,-.03,sh],[-7.2,-5.5,-.03,0,sh],[-5.5,-5.15,0,0,as],[-5.15,-4.9,0,0,WH],[-4.9,-.13,0,0,as],[-.13,.13,0,0,0],[.13,4.9,0,0,as],[4.9,5.15,0,0,WH],[5.15,5.5,0,0,as],[5.5,7.2,0,-.03,sh],[7.2,9.6,-.03,-.6,sh]];
    for(let i=0;i<R.n;i++){const s=i*R.st,e=s+R.st,mid=at(k,s+1.5),jn=[4,5,6].some(q=>Math.hypot(mid.x-SPUR[q][0][0],mid.z-SPUR[q][0][1])<9.5);if(k&&s<4)continue;const Y=h(mid.x,mid.z);
      const ya=h(at(k,s).x,at(k,s).z)+y0,yb=h(at(k,e).x,at(k,e).z)+y0;for(const [u,v,a,b,col] of bands){if(jn&&(k===0?(a<0||b<0):Math.abs(u)>5.4))continue;const A=at(k,s,u),D=at(k,s,v),E=at(k,e,u),F=at(k,e,v);quad([A.x,ya+a,A.z],[D.x,ya+b,D.z],[F.x,yb+b,F.z],[E.x,yb+a,E.z],jn?as:col||(i%3?'#ffd24a':as))}}});
  // 갈림길은 둥글게 덮는다
  for(const k of [4,5,6]){const [x,z]=SPUR[k][0],y=h(x,z)+.09;for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+1)/20*6.283,r=10.5;quad([x,y,z],[x+Math.cos(b)*r,y-.03,z+Math.sin(b)*r],[x+Math.cos(a)*r,y-.03,z+Math.sin(a)*r],[x,y,z],as)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(X),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));road=new T.Mesh(g,RM);root.add(road)}
const RM=LIT.clone();RM.side=T.DoubleSide;
const sea=new T.Mesh(new T.PlaneGeometry(3200,3200),new T.MeshLambertMaterial({color:'#4fb3cf'}));sea.rotation.x=-Q;sea.position.set(0,-.36,-240);root.add(sea);
const extra=new T.Group;root.add(extra);
const board=(t,w,hh,bg='#2f7d5b')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*hh/w);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,c.height);x.strokeStyle='#fff';x.lineWidth=12;x.strokeRect(14,14,484,c.height-28);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`${Math.round(c.height*.5)}px Jua,sans-serif`;x.fillText(t,256,c.height/2+6,440);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:m,side:T.DoubleSide}))};
const part=fn=>{const b=new B;fn(b);const g=new T.Group;g.add(new T.Mesh(B.merge(b.a),LIT));if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));return g};
const wheels=(b,x,r=.5)=>{for(const i of [-x,x])for(const j of [-1,1])b.cyl(i,r-.14,j*1.2,r,.28,INK,r,{x:Q},12)};
const KINDS=[b=>{b.box(0,.4,0,4.8,.9,2.4,'#e9577a',.3);b.box(-.3,1.2,0,2.7,.9,2.1,'#cfe6ef',.3);b.box(-.3,1.95,0,2.3,.16,1.9,'#e9577a',.08);wheels(b,1.5);for(const j of [-.8,.8])ball(b,2.4,.9,j,.1,.2,.24,'#fff3b8',{g:1})},
  b=>{b.box(-.9,.5,0,4.6,2.6,2.5,'#f6c945',.15);b.box(2.1,.5,0,1.7,1.9,2.4,'#5a86d6',.25);b.box(2.5,1.4,0,1,.8,2.2,'#cfe6ef',.15);wheels(b,1.8,.55);for(const j of [-.8,.8])ball(b,2.95,.95,j,.1,.2,.24,'#fff3b8',{g:1})},
  b=>{b.box(0,.5,0,7.6,2.9,2.6,'#6fb57f',.35);b.box(0,1.7,0,7.2,1,2.66,'#cfe6ef',.1);b.box(0,3.3,0,7.2,.2,2.4,WH,.1);wheels(b,2.5,.58);for(const j of [-.8,.8])ball(b,3.8,1,j,.1,.22,.26,'#fff3b8',{g:1})},
  b=>{b.box(0,.45,0,3.9,1.5,2.2,'#fff4e0',.6);b.box(.1,1.15,0,3.5,.75,2.24,'#a9cfe0',.3);wheels(b,1.2,.46);for(const j of [-.7,.7])ball(b,1.95,.95,j,.1,.2,.2,'#fff3b8',{g:1})}];

let cars=null,hearts=[],heartGeo=null,done=false;
const arrow=(k,right)=>right?LOT[k].n+' →':'← '+LOT[k].n;
function once(){if(done)return;done=true;
  const post=(x,z,ry,rows)=>{const y=h(x,z),g=part(b=>{for(const i of [-2.2,2.2])b.cyl(i,0,0,.1,2.6+rows.length*1.35,'#b9bcc8',.1,{},6)});rows.forEach(([t,c],i)=>{const m=board(t,5.4,1.25,c);m.position.set(0,3+(rows.length-1-i)*1.36,.14);g.add(m)});g.position.set(x,y,z);g.rotation.y=ry;extra.add(g)};
  // 갈림길 앞뒤의 이정표: 갈래로 들어가는 곳과, 곧장 가면 나오는 곳
  for(const k of [4,5,6])for(const d of [1,-1]){const s=JS[k]-d*34,p=at(0,s,d*10.3),q=at(0,s),sp=at(k-3,20),j=at(0,JS[k]),fx=q.dx*d,fz=q.dz*d,right=(sp.x-j.x)*-fz+(sp.z-j.z)*fx>0;const nx=[0,4,5,6].filter(i=>i!==k).map(i=>[((JS[i]-JS[k])*d%RL+RL)%RL,i]).sort((a,b)=>a[0]-b[0])[0][1];post(p.x,p.z,Math.atan2(-fx,-fz),[[arrow(k,right),'#d2355a'],['↑ '+LOT[nx].n,'#2f7d5b']])}
  for(const k of [4,5,6]){const p=at(k-3,26,-10.3),q=at(k-3,26);post(p.x,p.z,Math.atan2(q.dx,q.dz),[['우리 집 쪽으로','#3565b5']])}
  // 차를 세우는 자리
  for(const k in LOT){const [x,z]=LOT[k].p,m=new T.Mesh(new T.TorusGeometry(4.2,.16,4,40),new T.MeshBasicMaterial({color:'#ffd931',transparent:true,opacity:.9}));m.rotation.x=-Q;m.position.set(x,.14,z);m.name='p'+k;extra.add(m)}
  const b=new B;for(const [x,z,r,t] of [[150,-340,46,44],[215,-290,38,32],[-110,-330,44,38],[-190,-270,40,46],[-150,-130,42,34],[150,-120,40,36],[90,-400,34,26],[-30,-400,38,30],[-60,-110,30,20],[250,-170,30,24],[470,-330,50,48],[440,-120,46,40],[-400,-420,50,42],[-420,-90,48,38]])ball(b,x,-4,z,r,t,r*.9,mix(GR()[1],'#4f8a5a',env.s===3?.06:.3));extra.add(new T.Mesh(B.merge(b.a),LIT));
  cars=KINDS.concat(KINDS,KINDS.slice(0,2)).map(part);for(const c of cars)extra.add(c);{const q=new B;q.heart(0,0,-.15,.55,.3,'#ff5f8d');heartGeo=B.merge(q.a)}
  ROADS.forEach((R,k)=>{for(let s=40,i=0;s<R.len-30;s+=33,i++){const o=at(k,s,(i%2?-1:1)*(1+i*7%3*.9));if(junc(o.x,o.z,14))continue;const m=new T.Mesh(heartGeo,GLOW);m.position.set(o.x,h(o.x,o.z)+1.5,o.z);extra.add(m);hearts.push(m)}})}
// 마주 오는 차: 서버 시각으로 정해지므로 두 화면에서 같은 곳에 있다
const carS=(i,now)=>{const d=i%2?1:-1;return[((i*RL/10+i*37+d*now/1000*(10.5+i%3*1.4))%RL+RL)%RL,d]};
export let got=0;
export function open(x,z){once();got=0;root.visible=true;for(const m of hearts)m.visible=true;build(x,z,30,95)}
export function warm(x,z){once();return build(x,z,1)}
export function hide(){root.visible=false}
// 집 앞의 짧은 길은 섬의 길이 보일 때 감춘다
export const lane=(g,on)=>{for(const c of g.children)if(c.name==='lane')c.visible=on};
// 놀러 간 곳의 좌표로 옮겨 놓는다(차에서 내린 뒤에도 둘레 풍경이 이어진다)
export const shift=r=>root.position.set(-LOT[r].o[0],0,-LOT[r].o[1]);
export function step(x,z,psi,t,now){build(x,z,1,SEE,Math.sin(psi),-Math.cos(psi));sea.position.y=-.36+Math.sin(t*.001)*.04;let hit=-1,n=0;
  cars.forEach((c,i)=>{const [s,d]=carS(i,now),o=at(0,s,d*2.7),e=Math.hypot(o.x-x,o.z-z);c.visible=e<SEE&&Math.abs(((s-JS[0])%RL+RL)%RL-RL/2)<RL/2-26;if(!c.visible)return;c.position.set(o.x,h(o.x,o.z)+.04,o.z);const f=at(0,s+d*3),g=at(0,s-d*3);c.rotation.order='YZX';c.rotation.set(0,Math.atan2(-o.dz*d,o.dx*d),Math.atan2(h(f.x,f.z)-h(g.x,g.z),6));if(e<3.6)hit=i});
  for(const m of hearts){if(!m.visible)continue;const e=Math.hypot(m.position.x-x,m.position.z-z);if(e<SEE)m.rotation.y=t*.003;if(e<2.5){m.visible=false;got++;n++}}
  for(const m of extra.children)if(m.name[0]==='p'){const k=1+Math.sin(t*.004)*.06;m.scale.set(k,k,1)}
  return{hit,heart:n}}
/* ---------- 지도 그림: 위가 북쪽 ---------- */
export const MAP={x:-560,z:-730,w:1160,h:900};
let base=null;const K2=.9;
export function mapImage(){if(base)return base;const c=base=document.createElement('canvas'),W=c.width=Math.round(MAP.w*K2),H=c.height=Math.round(MAP.h*K2),x=c.getContext('2d'),P=(a,b)=>[(a-MAP.x)*K2,(b-MAP.z)*K2];x.fillStyle='#8fd3e6';x.fillRect(0,0,W,H);
  const px=6;for(let j=0;j<H;j+=px)for(let i=0;i<W;i+=px){const a=MAP.x+(i+3)/K2,b=MAP.z+(j+3)/K2,L=shore(a,b);if(L<-14)continue;const th=theme(a,b),lk=Math.hypot(a-CX,b-CZ)<LAKE;x.fillStyle=L<0?'#b6e4ee':lk?'#8fd3e6':L<14||th===4&&L<42?'#f6e3b0':{0:'#bfe6a0',4:'#b4e0a8',5:'#9dd09a',6:'#dfe29a'}[th];x.fillRect(i,j,px,px);const n=near(a,b);if(!lk&&L>30&&!(n&&n.d<22)&&(i*7+j*13)%(th===5?66:216)===0){x.fillStyle=th===5?'#5fa870':'#84c27a';x.beginPath();x.arc(i,j,th===5?9:7,0,7);x.fill()}}
  for(const [w,col] of [[20,'#24161a'],[13,'#fff6d8']]){x.lineWidth=w;x.strokeStyle=col;x.lineJoin=x.lineCap='round';for(const R of ROADS){x.beginPath();R.pt.forEach((p,i)=>x[i?'lineTo':'moveTo'](...P(...p)));x.stroke()}}return c}
// 지도에 길과 차를 얹어 그린다. v는 보이는 네모 [x,z,너비,높이]
export function drawMap(cv,me,to,v=[MAP.x,MAP.z,MAP.w,MAP.h]){const c=cv.getContext('2d'),W=cv.width,H=cv.height,s=W/v[2],P=(a,b)=>[(a-v[0])*s,(b-v[1])*s],m=mapImage();c.fillStyle='#8fd3e6';c.fillRect(0,0,W,H);c.drawImage(m,(MAP.x-v[0])*s,(MAP.z-v[1])*s,MAP.w*s,MAP.h*s);
  if(me&&to>=0){const r=route(me[0],me[1],to).pts;c.lineJoin=c.lineCap='round';c.lineWidth=Math.max(5,15*s);c.strokeStyle='#d2355a';c.beginPath();r.forEach((p,i)=>c[i?'lineTo':'moveTo'](...P(...p)));c.stroke()}
  if(me){const [x,y]=P(me[0],me[1]),r=Math.max(9,W*.032);c.save();c.translate(x,y);c.rotate(me[2]||0);c.beginPath();c.moveTo(0,-r*1.35);c.lineTo(r,r);c.lineTo(0,r*.5);c.lineTo(-r,r);c.closePath();c.fillStyle='#2f63d6';c.strokeStyle='#fff';c.lineWidth=r*.55;c.stroke();c.fill();c.restore()}}
