// 우리 집 꾸미기의 바깥: 제주를 닮은 섬 하나. 집, 바다, 계곡, 시장이 모두 이 위에 있고 걸어서, 자전거로, 오토바이로, 차로 어디든 간다.
// 좌표는 집의 좌표와 같다(집이 0,0, 북쪽이 -z). 높이, 바닷가, 길은 모두 함수로 정해져 있어 두 화면이 같다
import {T,B,LIT,GLOW,mix,env,phase} from './models.js?v=14';
const Q=Math.PI/2,WD='#b98556',DW='#7d5338',WH='#fbf7ef',INK='#3b333d',BS=['#4b484d','#57535a','#403d43','#625e63'];
export const root=new T.Group;root.visible=false;
const CH=60,CL=4,SEE=205;
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sm=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)},hyp=Math.hypot;
const hs=(x,z)=>{let t=Math.imul(x*374761393+z*668265263|0,1274126177);t^=t>>>13;t=Math.imul(t,1103515245);return((t^t>>>16)>>>0)/4294967296};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b};
/* ---------- 지도: 곳마다 땅의 자리 o, 앞에 서는 곳 p(세계 좌표) ---------- */
export const OUT=7;
export const LOT={0:{n:'우리 집',o:[0,0],p:[6.5,17.4]},4:{n:'바다',o:[-330,-606],p:[-303,-596.5]},5:{n:'숲속 계곡',o:[-215,-200],p:[-187,-190.5]},6:{n:'읍내 시장',o:[190,-560],p:[217,-550.5]}};
export const org=r=>LOT[r]?.o||[0,0];
// 이름난 곳: 지도에 적히고 길 안내의 목적지가 된다
export const SPOT=[{n:'한라산 꼭대기',at:[30,-262],k:0},{n:'일출봉',at:[724,-342],k:0},{n:'산방산 꽃밭',at:[-420,-76],k:0},{n:'녹차밭',at:[-352,-205],k:0},{n:'오름 목장',at:[400,-262],k:0},{n:'등대',at:[352,40],k:0}];
const HL=[30,-310],SS=[772,-342],SB=[-470,-140],ISL=[-395,-800];
const OR=[[470,-425,62,18,1],[392,-335,58,23,1],[330,-170,50,12,1],[-440,-345,64,21,0],[-560,-420,46,13,1],[-330,-95,48,13,0],[560,-205,56,15,1],[90,-120,44,9,0],[-120,-400,50,12,1]];
/* ---------- 바닷가까지의 거리. 0보다 작으면 바다 ---------- */
const EA=760,EB=360,EZ=-290;
export const shore=(x,z)=>{const dx=x,dz=z-EZ,rho=Math.sqrt(dx*dx/EA/EA+dz*dz/EB/EB),g=Math.sqrt(dx*dx/EA**4+dz*dz/EB**4)/(rho||1);let L=Math.min(300,(1-rho)/(g||1e-4));L+=14*Math.sin(x/61+1.3)*Math.cos(z/83)+8*Math.sin(x/27+z/39)+3*Math.sin(x/11-z/13);
  const [bx,bz]=LOT[4].o,w=sm(150,92,Math.abs(x-bx))*sm(200,90,Math.abs(z-bz));if(w>0)L+=(z-(bz-3.4)-L)*w;
  const h=sm(150,80,Math.abs(x))*sm(-120,-20,z);if(h>0)L+=(Math.min(62-z+4*Math.sin(x/17),200)-L)*h;
  L=Math.max(L,74-hyp(x-SS[0],z-SS[1]),62-hyp(x-ISL[0],(z-ISL[1])*1.5));return L};
/* ---------- 길 ---------- */
const el=(x,s)=>EZ+s*(s>0?311:235)*Math.sqrt(Math.max(0,1-(x/654)**2)),RING=[];
for(const x of [-60,0,60,130,210,300,390,470,540,600,640])RING.push([x,el(x,1)]);RING.push([656,-270]);for(const x of [640,600,540,470,390,300,210,130,50,-40,-130,-220,-310,-400,-480,-550,-605,-640])RING.push([x,el(x,-1)]);RING.push([-656,-270]);for(const x of [-640,-600,-540,-470,-390,-300,-210,-130])RING.push([x,el(x,1)]);
// w: 2는 찻길, 1은 오솔길
const LINES=[{P:RING,w:2,loop:1},
  {P:[[-250,-507],[-262,-545],[-274,-582],[-286,-594],[-306,-596.5]],w:2,to:4},
  {P:[[-140,14],[-132,-50],[-138,-130],[-152,-172],[-170,-188],[-191,-190.5]],w:2,to:5},
  {P:[[262,-505],[256,-532],[247,-545],[234,-550.5],[213,-550.5]],w:2,to:6},
  {P:[[165,10.9],[188,-60],[216,-150],[226,-250],[216,-350],[236,-440],[262,-505]],w:2},
  {P:[[224,-290],[190,-278],[150,-285],[118,-262],[84,-262],[58,-274],[30,-270]],w:1},
  {P:[[654,-300],[680,-318],[706,-330],[728,-342],[744,-344]],w:1},
  {P:[[14,21],[18,38],[26,53]],w:1},
  {P:[[-390,-41],[-396,-64],[-416,-76],[-440,-80]],w:1},
  {P:[[-188,-189],[-196,-181],[-222,-180],[-262,-194],[-310,-212],[-356,-218],[-420,-232],[-520,-240],[-640,-236]],w:1},
  {P:[[226,-250],[300,-252],[372,-262],[440,-280],[520,-290],[656,-286]],w:1},
  {P:[[338,-25],[346,10],[352,40]],w:1}];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
function curve({P,loop,w,to}){const n=P.length,g=i=>loop?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))],raw=[];for(let i=0;i<(loop?n:n-1);i++)for(let k=0;k<40;k++){const t=k/40;raw.push([cr(g(i-1)[0],g(i)[0],g(i+1)[0],g(i+2)[0],t),cr(g(i-1)[1],g(i)[1],g(i+1)[1],g(i+2)[1],t)])}raw.push(loop?raw[0]:P[n-1]);
  let L=0;const len=[0];for(let i=1;i<raw.length;i++)len.push(L+=hyp(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const m=Math.round(L/3),st=L/m,pt=[];for(let i=0,j=0;i<=m;i++){const s=i*st;while(j<len.length-2&&len[j+1]<s)j++;const k=(s-len[j])/(len[j+1]-len[j]||1);pt.push([raw[j][0]+(raw[j+1][0]-raw[j][0])*k,raw[j][1]+(raw[j+1][1]-raw[j][1])*k])}
  return{pt,st,len:L,loop:!!loop,n:m,w,to}}
const ROADS=LINES.map(curve);
// 길 위의 한 점: 길 번호, 거리 s, 옆으로 u(오른쪽이 +)
export function at(k,s,u=0){const R=ROADS[k];s=R.loop?(s%R.len+R.len)%R.len:Math.max(0,Math.min(R.len,s));const f=s/R.st,i=Math.min(R.n-1,Math.floor(f)),q=f-i,a=R.pt[i],b=R.pt[i+1],z=R.loop?R.pt[(i+2)%R.n]:R.pt[Math.min(R.n,i+2)],y=R.loop?R.pt[(i-1+R.n)%R.n]:R.pt[Math.max(0,i-1)];
  let dx=(b[0]-y[0])*(1-q)+(z[0]-a[0])*q,dz=(b[1]-y[1])*(1-q)+(z[1]-a[1])*q;const l=hyp(dx,dz)||1;dx/=l;dz/=l;return{x:a[0]+(b[0]-a[0])*q-dz*u,z:a[1]+(b[1]-a[1])*q+dx*u,dx,dz}}
const GC=24,cells=new Map;ROADS.forEach((R,k)=>{for(let i=0;i<(R.loop?R.n:R.n+1);i++){const key=Math.floor(R.pt[i][0]/GC)+','+Math.floor(R.pt[i][1]/GC);if(!cells.has(key))cells.set(key,[]);cells.get(key).push([k,i])}});
// 가장 가까운 길: d 거리(오솔길은 좁은 만큼 멀게 친다), u 옆으로, k 길, s 그 길에서의 거리
export function near(x,z,any){const a=Math.floor(x/GC),b=Math.floor(z/GC);let best=null,bd=1e9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const c=cells.get((a+i)+','+(b+j));if(c)for(const e of c){const R=ROADS[e[0]],p=R.pt[e[1]],d=(p[0]-x)**2+(p[1]-z)**2+(R.w===1&&!any?60:0);if(d<bd){bd=d;best=e}}}if(!best)return null;
  const [k,i]=best,R=ROADS[k];let s=i*R.st,o=at(k,s);for(let n=0;n<2;n++){s+=(x-o.x)*o.dx+(z-o.z)*o.dz;if(!R.loop)s=Math.max(0,Math.min(R.len,s));o=at(k,s)}const d=hyp(x-o.x,z-o.z);return{k,s:R.loop?(s%R.len+R.len)%R.len:s,u:(z-o.z)*o.dx-(x-o.x)*o.dz,d,w:R.w,x:o.x,z:o.z,dx:o.dx,dz:o.dz}}
/* ---------- 길 찾기: 길 위의 점을 한 번에 넓혀 가며 목적지까지의 거리를 적어 둔다 ---------- */
const ND=[],NB=[],ID=[];ROADS.forEach((R,k)=>{ID[k]=ND.length;const m=R.loop?R.n:R.n+1;for(let i=0;i<m;i++){const n=ND.length;ND.push(R.pt[i]);NB.push([]);if(i){NB[n].push(n-1);NB[n-1].push(n)}}if(R.loop){NB[ID[k]].push(ND.length-1);NB[ND.length-1].push(ID[k])}});
const nodeAt=(x,z,skip=-1)=>{let b=-1,bd=1e9;for(let k=0;k<ROADS.length;k++){if(k===skip)continue;const e=ID[k+1]??ND.length;for(let i=ID[k];i<e;i++){const d=(ND[i][0]-x)**2+(ND[i][1]-z)**2;if(d<bd){bd=d;b=i}}}return[b,Math.sqrt(bd)]};
ROADS.forEach((R,k)=>{if(R.loop)return;for(const n of [ID[k],ID[k]+R.n]){const [m,d]=nodeAt(...ND[n],k);if(d<9){NB[n].push(m);NB[m].push(n)}}});
const FL=new Map,field=(x,z)=>{const k=Math.round(x)+','+Math.round(z);if(FL.has(k))return FL.get(k);const [s]=nodeAt(x,z),D=new Int16Array(ND.length).fill(-1),q=[s];D[s]=0;for(let i=0;i<q.length;i++)for(const m of NB[q[i]])if(D[m]<0){D[m]=D[q[i]]+1;q.push(m)}if(FL.size>20)FL.clear();FL.set(k,D);return D};
export function route(x,z,to){const D=field(...to);let [n,d]=nodeAt(x,z);const P=[[x,z]];if(hyp(to[0]-x,to[1]-z)<d+14)return{d:hyp(to[0]-x,to[1]-z),pts:[[x,z],to]};let g=d+D[n]*3+hyp(ND[0][0]-ND[0][0],0);for(let i=0;n>=0&&D[n]>0&&i<3000;i++){if(i%3===0)P.push(ND[n]);n=NB[n].find(m=>D[m]===D[n]-1)??-1}P.push(to);return{d:g,pts:P}}
/* ---------- 땅의 높이 ---------- */
const lotFlat=(x,z)=>{let k=1;for(const i in LOT){const [a,b]=LOT[i].o;k*=sm(30,95,hyp(x-a,(z-b)*1.15))}return k};
const raw=(x,z)=>{const L=shore(x,z);if(L<0)return-5.5*Math.min(1,-L/18)-.35*Math.min(1,-L/3);
  let y=lotFlat(x,z)*sm(2,46,L)*(2.4+1.9*Math.sin(x/58+1)*Math.cos(z/66)+1*Math.sin(x/29+z/37));
  const r=hyp(x-HL[0],z-HL[1]);if(r<330){y+=62*Math.exp(-((r/128)**2))*(1+.05*Math.sin(Math.atan2(z-HL[1],x-HL[0])*7+r/30));if(r<34)y-=11*sm(34,12,r)}
  for(const [a,b,R,H,c] of OR){const q=hyp(x-a,z-b);if(q<R){y+=H*.5*(1+Math.cos(Math.PI*q/R));if(c&&q<R*.36)y-=H*.42*sm(R*.36,0,q)}}
  {const q=hyp(x-SS[0],z-SS[1]);if(q<112){const a=Math.atan2(z-SS[1],x-SS[0]),w=sm(-.15,.75,-Math.cos(a)),j=3*Math.sin(a*9)+2*Math.sin(a*17+1),o=58+44*w,i=44-6*w;y=Math.max(y,0)+(35+j*(1-w))*(1-sm(i,o,q))-12*(1-sm(8,34,q))}}
  {const q=hyp(x-SB[0],z-SB[1]);if(q<50){const a=Math.atan2(z-SB[1],x-SB[0]);y+=(44+2.5*Math.sin(a*5))*(1-sm(15,46+2*Math.sin(a*7),q))-1.5*Math.sin(a*11)*sm(10,30,q)*sm(48,36,q)}}
  {const q=hyp(x-ISL[0],(z-ISL[1])*1.4);if(q<56)y+=25*.5*(1+Math.cos(Math.PI*q/56))-4*sm(14,0,q)}
  return y};
export function h(x,z,e=near(x,z)){if(!e)return raw(x,z);const W=e.w===2?9:2.6,F=e.w===2?27:9;if(e.d>F)return raw(x,z);const a=raw(e.x,e.z);return e.d<W?a:a+(raw(x,z)-a)*sm(W,F,e.d)}
export const inLot=(x,z,m=0)=>{for(const i in LOT){const [a,b]=LOT[i].o;if(Math.abs(x-a)<(i==='0'?19.4:i==='4'?18:i==='6'?30:18)+m&&z>b-(i==='0'?14.6:i==='6'?19:13)-m&&z<b+(i==='0'?14.5:i==='6'?23:13)+m)return+i||.5}return 0};
/* ---------- 지역: 무엇이 자라고 누가 사는 곳인지 ---------- */
// h 한라산 숲, c 감귤밭, y 유채꽃, t 녹차밭, v 마을, s 모래밭, o 오름과 목장
export const zone=(x,z)=>{x+=9*Math.sin(z/23)+5*Math.sin(x/17);z+=8*Math.sin(x/29+2);const r=hyp(x-HL[0],z-HL[1]);if(r<212)return'h';if(Math.abs(x+330)<118&&z<-512&&z>-680)return's';if(hyp(x+215,z+200)<66)return'h';if(x>-430&&x<-262&&z>-300&&z<-176)return't';if(hyp(x-190,z+556)<95||hyp(x,z)<62)return'v';if(x>585||hyp(x+440,z+92)<78||x>470&&z>-180)return'y';if(z>-128&&Math.abs(x)<560)return hs(Math.floor(x/120)+9,Math.floor(z/90)+3)>.72?'v':'c';if(z<-470)return hs(Math.floor(x/110),7)>.5?'v':'c';return'o'};
const GRASS=()=>[['#93c45f','#7fb552','#a9cf74'],['#77b451','#639f47','#8fc263'],['#bda95a','#a8954b','#cdbb70'],['#dfe7e2','#cfdad6','#eef3f0']][env.s];
const _c=new T.Color,_d=new T.Color;
const mixc=(c,hex,k)=>c.lerp(_d.set(hex),Math.max(0,Math.min(1,k)));
// 땅의 색: 풀, 흙, 모래, 검은 바위, 절벽이 자연스럽게 섞인다
function paint(x,z,y,sl,L=shore(x,z),e=near(x,z)){const G=GRASS(),n=vn(x/21,z/21),m=vn(x/7+50,z/7),c=_c.set(G[0]);mixc(c,G[1],n*1.1-.1);mixc(c,G[2],m*.55);const w=env.s===3,Z=zone(x,z),r=hyp(x-HL[0],z-HL[1]);
  if(Z==='h'&&r<230){mixc(c,w?'#b9c9c4':['#5d9a4c','#3f8442','#9a7a3c'][env.s],sm(215,150,r)*.8);mixc(c,w?'#ffffff':['#a9c96a','#86ad55','#c08a4a'][env.s],sm(22,36,y)*.6);mixc(c,w?'#ffffff':'#a8a68c',sm(50,58,y)*.45)}
  if(Z==='o')mixc(c,w?'#f2f5f2':['#b6cf7c','#9cc868','#d8c48a'][env.s],.45*n);
  if(Z==='v'&&hyp(x-190,z+530)<30&&z<-512)mixc(c,w?'#e3e3dd':'#d8c7a0',.55);if(Z==='y'&&env.s<1)mixc(c,'#d9cf4e',.25);
  const sand=Z==='s'?sm(66,40,L):0;mixc(c,'#f0e1b9',sand);if(!sand&&L<9)mixc(c,L<3?'#4b484d':'#7c776f',sm(9,2,L));if(L<0)mixc(c,sand||Z==='s'?'#d9e6c8':'#5f8f88',sm(0,-5,L));
  if(sl>.62&&L>2){const k=sm(.62,1.05,sl),b=vn(x/3,y/2.2+z/40);mixc(c,b>.5?'#8b8279':'#6f6860',k);mixc(c,'#5f8a45',k*sm(.62,.85,m)*.8)}
  if(e&&e.w===1&&e.d<4.5)mixc(c,w?'#d8d3c6':'#c2a877',sm(3.4,1.7,e.d)*.9);
  if(w)mixc(c,'#f4f8fa',.35);return c}
/* ---------- 재질: 가까이 보면 결이 보이고, 나와 카메라 사이를 가리는 것은 비쳐 보인다 ---------- */
export const U={t:{value:0},p:{value:new T.Vector3},c:{value:new T.Vector3},r:{value:0},far:{value:120},mid:{value:new T.Vector2}};
const NO=`float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
function dress(m,v,f,vh='',fh=''){m.onBeforeCompile=s=>{for(const k in U)s.uniforms['u_'+k]=U[k];s.vertexShader='varying vec3 vW;uniform float u_t;'+vh+"\n"+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 w0=modelMatrix*vec4(position,1.);'+v+'vW=(modelMatrix*vec4(transformed,1.)).xyz;}');
  s.fragmentShader='varying vec3 vW;uniform float u_t;uniform vec3 u_p;uniform vec3 u_c;uniform float u_r;uniform float u_far;uniform vec2 u_mid;'+NO+fh+"\n"+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+f)};m.customProgramCacheKey=()=>v.length+'/'+f.length+f.slice(0,40);return m}
const SEEP=`if(u_r>0.){vec3 d0=u_p-u_c;float ln=length(d0);d0/=ln;vec3 q=vW-u_c;float al=dot(q,d0),of=length(q-d0*al);if(al<ln-1.3&&of<u_r){float k=smoothstep(u_r,u_r*.55,of);if(h21(floor(gl_FragCoord.xy/2.))<k*.86)discard;}float nr=smoothstep(9.,5.5,al);if(nr>0.&&h21(floor(gl_FragCoord.xy/2.))<nr*.92)discard;}`;
export const WM=dress(new T.MeshLambertMaterial({vertexColors:true}),`transformed.xz+=vec2(sin(u_t*1.3+w0.x*.35+w0.z*.2),cos(u_t*1.1+w0.z*.4))*kk*.16;vK=kk;`,SEEP+`float nn=vno(vW.xz*2.6+vW.y*3.1),n2=vno(vW.xy*5.+vW.z*4.);diffuseColor.rgb*=mix(.93+.12*nn,.74+.3*nn+.22*n2,step(.01,vK)*step(vK,.5));`,'attribute float kk;varying float vK;','varying float vK;');
const TM=dress(new T.MeshLambertMaterial({vertexColors:true}),'',`float g1=vno(vW.xz*.9),g2=vno(vW.xz*3.7),g3=vno(vW.xz*vec2(13.,9.));diffuseColor.rgb*=.86+.1*g1+.09*g2+.1*g3;`);
const FM=dress(new T.MeshLambertMaterial({vertexColors:true}),'',`if(distance(vW.xz,u_mid)<u_far)discard;float g1=vno(vW.xz*.12),g2=vno(vW.xz*.5);diffuseColor.rgb*=.84+.18*g1+.14*g2;`);
/* ---------- 모양 묶기: 아래는 조금 어둡게, 잎은 바람에 흔들리게 ---------- */
const puff=(a,b,am)=>{const g=new T.SphereGeometry(1,a,b).toNonIndexed(),p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+am*(Math.sin(v.x*5+1)*Math.cos(v.y*6)+Math.sin(v.z*7+v.y*3)*.7);p.setXYZ(i,v.x*k,v.y*k,v.z*k)}return g};
const OCT=puff(5,3,0),PUFF=puff(9,7,.13),LOW=puff(7,5,0),CUBE=new T.BoxGeometry(1,1,1).toNonIndexed(),CONE=new T.CylinderGeometry(.04,1,1,8,1).toNonIndexed(),STK=new T.CylinderGeometry(.8,1,1,6,1).toNonIndexed(),DISC=new T.CylinderGeometry(1,1,1,9).toNonIndexed();
class W extends B{leaf(g,x,y,z,a,b,c,col,o={}){this.add(g,x,y,z,a,b,c,col,o);this.a[this.a.length-1].k=o.k??.14;return this}
  blade(x,y,z,w,hh,a,c0,c1,lx=0,lz=0){(this.bl||(this.bl=[])).push([x,y,z,w,hh,a,c0,c1,lx,lz]);return this}}
const nm=new T.Matrix4,v3=new T.Vector3,C0=new T.Color,C1=new T.Color;
function merge(l,bl=[]){let n=bl.length*3;for(const [g] of l)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),K=new Float32Array(n);let o=0,i0=0;
  for(const q of l){const [g,m,c]=q,a=g.attributes.position,b=g.attributes.normal;let y0=g.userData.y0,y1=g.userData.y1;if(y0===undefined){y0=1e9;y1=-1e9;for(let i=0;i<a.count;i++){y0=Math.min(y0,a.getY(i));y1=Math.max(y1,a.getY(i))}g.userData.y0=y0;g.userData.y1=y1}C0.set(c);nm.copy(m).invert().transpose();for(let i=0;i<a.count;i++,o+=3){const f=.8+.24*(a.getY(i)-y0)/(y1-y0||1);v3.fromBufferAttribute(a,i).applyMatrix4(m);P[o]=v3.x;P[o+1]=v3.y;P[o+2]=v3.z;v3.fromBufferAttribute(b,i).transformDirection(nm);N[o]=v3.x;N[o+1]=v3.y;N[o+2]=v3.z;C[o]=C0.r*f;C[o+1]=C0.g*f;C[o+2]=C0.b*f;K[i0++]=q.k||0}}
  for(const [x,y,z,w,hh,a,c0,c1,lx,lz] of bl){const u=Math.cos(a)*w,v=Math.sin(a)*w;C0.set(c0);C1.set(c1);for(const [X,Y,Z,c,k] of [[x-u,y,z-v,C0,0],[x+u,y,z+v,C0,0],[x+lx,y+hh,z+lz,C1,1]]){P[o]=X;P[o+1]=Y;P[o+2]=Z;N[o+1]=1;C[o]=c.r;C[o+1]=c.g;C[o+2]=c.b;K[i0++]=k;o+=3}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('kk',new T.BufferAttribute(K,1));return g}
/* ---------- 식물 ---------- */
const LEAF=()=>[['#86bd58','#9acb66','#74ad50'],['#5f9f48','#73ae52','#4f9045'],['#d98a3c','#c9603a','#e0b04a'],['#dfe8ea','#eef3f4','#cdd9dc']][env.s],EVER=()=>env.s===3?['#7c9c86','#8fae98']:['#3f7f4a','#4f8f50'];
function tree(b,x,y,z,s,i,pal=LEAF()){i=Math.abs(i|0);const c=pal[i%pal.length],a=i*1.7;b.add(STK,x,y+1*s,z,.26*s,2.6*s,.26*s,'#7a5a42',{z:Math.sin(a)*.06});for(const [u,v,w,r,k] of [[0,3.3,0,1.45,0],[.95,2.7,.3,1.05,1],[-.9,2.8,.35,1.1,2],[.1,2.6,-.95,1.05,1],[.15,4.1,.1,.95,2]]){const X=Math.cos(a)*u-Math.sin(a)*w,Z=Math.sin(a)*u+Math.cos(a)*w;b.leaf(PUFF,x+X*s,y+v*s,z+Z*s,r*s,r*.88*s,r*s,mix(c,k===1?'#2f5f3a':'#fff6c8',k?.13:0),{y:a+k})}}
function cedar(b,x,y,z,s,i){i=Math.abs(i|0);const e=EVER()[i%2];b.add(STK,x,y+.8*s,z,.2*s,1.9*s,.2*s,'#6b4a38');for(let k=0;k<4;k++)b.leaf(CONE,x,y+(2.1+k*1.15)*s,z,(1.5-k*.33)*s,2*s,(1.5-k*.33)*s,mix(e,env.s===3?'#ffffff':'#a8c878',k*.09+(env.s===3?.35:0)),{y:i+k,k:.05+k*.03})}
function palm(b,x,y,z,s,i){for(let k=0;k<6;k++)b.add(STK,x+Math.sin(i)*k*k*.02,y+(k+.5)*1.05*s,z,.26*s,1.1*s,.26*s,k%2?'#9a7a58':'#8a6b4c');const X=x+Math.sin(i)*.7,Y=y+6.4*s;for(let k=0;k<9;k++){const a=k/9*6.283+i;b.leaf(LOW,X+Math.cos(a)*1.15*s,Y-.15*s,z+Math.sin(a)*1.15*s,1.35*s,.1*s,.34*s,k%2?'#4f9a4a':'#67ad52',{y:-a,z:-.42,k:.2})}b.leaf(LOW,X,Y+.1,z,.5*s,.45*s,.5*s,'#6fae4e')}
function citrus(b,x,y,z,s,i){const e=env.s===3?'#5f8f5c':'#3f8a43';b.add(STK,x,y+.5*s,z,.16*s,1.1*s,.16*s,'#6b4a38');b.leaf(PUFF,x,y+1.55*s,z,1.3*s,1.15*s,1.3*s,e,{y:i,k:.06});b.leaf(PUFF,x+.4*s,y+2*s,z+.2*s,.8*s,.7*s,.8*s,mix(e,'#a9d060',.25),{y:i*2,k:.08});if(env.s!==1)for(let k=0;k<7;k++){const a=k*2.4+i,v=.35+(k*.37%1)*.9;b.add(LOW,x+Math.cos(a)*1.2*s*Math.sin(v+.6),y+(1.05+v*.8)*s,z+Math.sin(a)*1.2*s*Math.sin(v+.6),.2*s,.19*s,.2*s,env.s===0?'#fffbe8':'#f6922a')}}
const rock=(b,x,y,z,r,i,c=BS[i&3])=>b.add(LOW,x,y+r*.2,z,r*1.15,r*.75,r,c,{y:i*1.3,x:.15*Math.sin(i)});
function tuft(b,x,y,z,s,r,c0,c1){for(let k=0;k<5;k++){const a=r()*6.28;b.blade(x+(r()-.5)*.7*s,y-.05,z+(r()-.5)*.7*s,.06*s,(.3+r()*.35)*s,a,c0,c1,(r()-.5)*.4*s,(r()-.5)*.4*s)}}
/* ---------- 집과 시설 ---------- */
// 돌하르방
export const harubang=(b,x,y,z,s=1,a=0)=>{const c='#5f5b60',q=(u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];b.cyl(x,y,z,.62*s,1.9*s,c,.55*s,{},12);b.ball(x,y+2.25*s,z,.52*s,.6*s,.5*s,c);b.cyl(x,y+2.6*s,z,.66*s,.2*s,'#524e54',.64*s,{},14);b.ball(x,y+2.85*s,z,.5*s,.34*s,.5*s,'#524e54');for(const i of [-1,1]){const [X,Z]=q(i*.19*s,.44*s);b.ball(X,y+2.32*s,Z,.13*s,.13*s,.1*s,'#7b767c');const [U,V]=q(i*.25*s,.5*s);b.ball(U,y+(i>0?1.35:.95)*s,V,.3*s,.13*s,.16*s,'#6b666c',{y:a})}const [X,Z]=q(0,.5*s);b.ball(X,y+2.12*s,Z,.1*s,.2*s,.13*s,'#6b666c')};
// 제주 돌집: 검은 돌벽에 낮은 지붕
function house(b,x,y,z,a,i){const ca=Math.cos(a),sa=Math.sin(a),p=(u,v)=>[x+ca*u+sa*v,z-sa*u+ca*v],bx=(u,yy,v,w,hh,d,c,r=.05,o={})=>{const [X,Z]=p(u,v);b.box(X,y+yy,Z,w,hh,d,c,r,{...o,y:a})};const rf=['#d9783f','#4f86b0','#c2a468','#5f9a78','#b9553f'][i%5];
  bx(0,-1,0,8,4,5.4,'#6a656a',.1);for(let k=0;k<26;k++){const s=k%2?1:-1,u=-3.7+(k*.61%1)*7.4;bx(u,.1+(k*.37%1)*2.3,s*2.72,.7+(k*.3%1)*.5,.42,.1,BS[k&3],.05)}for(const [u,w] of [[-2.4,1.5],[2.5,1.5]]){bx(u,1,2.76,w+.25,1.5,.12,WH,.03);bx(u,1.12,2.8,w,1.25,.12,phase()===2?'#ffe2a0':'#a9cfe0',.02,phase()===2?{g:1}:{})}bx(.1,-.1,2.76,1.3,2.5,.14,['#3f8f8a','#b9553f','#5a86d6','#8a5a45'][i%4],.03);
  const [hx,hz]=p(0,-3.1);b.tri(x-sa*3.35,y+2.9,z-ca*3.35,9.4,2.1,6.7,rf,{y:a});for(const u of [-2.3,2.3])for(let k=0;k<5;k++)bx(u*(1-k*.0)+(u>0?1:-1)*(k-2)*.42,3.95-(k-2)*.38,0,.1,.1,6.8,mix(rf,'#ffffff',.25),.02);bx(3.2,-1,-3.6,2.6,3,2.2,'#7a756f',.08);bx(3.2,2,-3.6,3,.3,2.6,rf,.05)}
function cafe(b,x,y,z,a,i){const ca=Math.cos(a),sa=Math.sin(a),p=(u,v)=>[x+ca*u+sa*v,z-sa*u+ca*v],bx=(u,yy,v,w,hh,d,c,r=.05,o={})=>{const [X,Z]=p(u,v);b.box(X,y+yy,Z,w,hh,d,c,r,{...o,y:a})};bx(0,-1,0,9,5,6,WH,.08);bx(0,4,0,9.5,.35,6.5,['#3f8f8a','#e08a6a','#5a86d6'][i%3],.06);bx(-1.5,.5,3.02,5,2.7,.12,phase()===2?'#ffe2a0':'#9fd0dd',.02,phase()===2?{g:1}:{});bx(3,0,3.05,1.5,3,.14,WD,.03);for(let k=0;k<9;k++)bx(-4+k,3.1,3.6,.98,.14,1.5,k%2?WH:'#f0a23c',.03,{x:0});for(const u of [-3,0]){const [X,Z]=p(u,6);b.cyl(X,y,Z,.1,1.2,INK,.1,{},6);b.cyl(X,y+1.2,Z,.95,.1,WD,.95,{},14);b.cyl(X,y+1.2,Z,.06,2.4,WH,.06,{},6);b.cyl(X,y+3.2,Z,1.9,.7,'#f0a23c',.08,{},10);for(const s of [-1,1]){const [U,V]=p(u+s*1.5,6);b.cyl(U,y,V,.38,.75,WD,.34,{},8)}}}
// 나무 울타리: 기둥과 가로대 둘
function rail(b,P,put){for(let i=0;i<P.length;i++){const [x,z]=P[i],y=h(x,z);b.add(STK,x,y+.55,z,.17,1.5,.17,'#8a5f40');put(x,z,.35);if(i){const [u,v]=P[i-1],Y=h(u,v),l=hyp(x-u,z-v);for(const q of [.55,1.05])b.box((x+u)/2,(y+Y)/2+q-.06,(z+v)/2,.13,.13,l+.1,'#a3754e',.05,{y:Math.atan2(x-u,z-v),x:-Math.atan2(y-Y,l)});for(let k=1;k<l;k++)put(u+(x-u)*k/l,v+(z-v)*k/l,.35)}}}
function turbine(b,x,y,z){b.cyl(x,y,z,.95,26,WH,.5,{},12);b.box(x,y+25.6,z+.4,1.3,1.3,3,WH,.3)}
/* ---------- 조각 하나 채우기 ---------- */
export const spin=[];                                              // 풍력발전기 날개 자리
function fill(b,i,j,col){const r=rng(i*977+j*131+7),X0=i*CH,Z0=j*CH,Z=zone(X0+30,Z0+30);
  const solid=(x,z,q,k)=>col.push([x,z,q,k]),okay=(x,z,m=9,l=8,sl=.7)=>{const e=near(x,z);if(e&&e.d<(e.w===2?m:Math.min(m,3.6)))return null;const L=shore(x,z);if(L<l||inLot(x,z,3.4))return null;if(z>12&&z<44&&Math.abs(x)<30||Math.abs(x-190)<34&&z>-545&&z<-508)return null;const y=h(x,z,e),s=hyp(h(x+1,z)-y,h(x,z+1)-y);return s>sl?null:{y,e,L,s}};
  const put=(n,f,m,l,sl)=>{for(let q=0;q<n;q++){const x=X0+r()*CH,z=Z0+r()*CH,v=r(),o=okay(x,z,m,l,sl);if(o)f(x,o.y,z,v,q,o)}},G=GRASS(),g0=mix(G[1],'#2f4f2a',.1),face=(x,z,e)=>e?Math.atan2(e.x-x,e.z-z):0,tr=(x,y,z,s,n,p)=>{tree(b,x,y,z,s,n,p);solid(x,z,.5*s)};
  const plot=(a0,b0,w,d,kind)=>{const n=Math.round(w/1.25),m=Math.round(d/1.25),edge=(x,z,k)=>{const o=okay(x,z,8.6,11,.55);if(!o)return;for(let q=0;q<2;q++)b.add(CUBE,x+(hs(k,q)-.5)*.3,o.y+.22+q*.46,z+(hs(q,k)-.5)*.3,1.05+hs(k,q+5)*.35,.52,.8,BS[(k*3+q)&3],{y:hs(k,q+9)*1.2,z:(hs(k,3)-.5)*.3});solid(x,z,.62)};
    for(let k=0;k<=n;k++)if(Math.abs(k-n/2)>3){edge(a0+k*w/n,b0,k+i*31);edge(a0+k*w/n,b0+d,k+j*17+9)}for(let k=1;k<m;k++)if(Math.abs(k-m/2)>3){edge(a0,b0+k*d/m,k+55);edge(a0+w,b0+k*d/m,k+77)}
    if(kind==='c')for(let u=4;u<w-2;u+=5.2)for(let v=4;v<d-2;v+=5.2){const x=a0+u+r()*.6,z=b0+v+r()*.6,o=okay(x,z,10,11);if(o){citrus(b,x,o.y,z,1.15+r()*.25,u+v|0);solid(x,z,.8,'c')}}
    else if(kind==='y')for(let u=1.6;u<w-1;u+=1.05)for(let v=1.6;v<d-1;v+=1.05){const x=a0+u+r()*.5,z=b0+v+r()*.5,o=okay(x,z,9,11);if(!o)continue;const y=o.y,s=.8+r()*.4,c=env.s===0?'#f8d92e':env.s===1?'#8fc45a':env.s===2?'#fbf4ee':'#e9efe9';b.blade(x,y,z,.3,1*s,r()*6,g0,'#86b64a',.1,.1);for(let k=0;k<3;k++)b.leaf(OCT,x+(r()-.5)*.95,y+(.72+r()*.42)*s,z+(r()-.5)*.95,.3*s,.24*s,.3*s,k?c:mix(c,'#c9a516',.25),{y:r()*6,k:.35})}
    else for(let v=2.4;v<d-1;v+=2.1)for(let u=1.8;u<w-1;u+=1.3){const x=a0+u,z=b0+v,o=okay(x,z,9,11);if(o)b.leaf(LOW,x,o.y+.16,z,.5,.34,.42,env.s===3?'#dfe8e0':u*3%2>1?'#6fae4e':'#5c9c48',{y:u,k:.03})}};
  const homeAt=(n,f=house)=>put(n,(x,y,z,q,k,o)=>{if(o.s>.25||col.some(c=>c.big&&hyp(c[0]-x,c[1]-z)<15))return;const a=o.e?Math.abs(Math.sin(face(x,z,o.e)))>.8?0:face(x,z,o.e):0;f(b,x,y,z,Math.cos(a)<-.2?0:a*.25,(q*99|0)+k);const c=[x,z,4.3];c.big=1;col.push(c);for(const u of [-3.4,3.4])solid(x+u,z,2.7)},17,16,.3);
  if(Z==='h'){const d=hyp(X0+30-HL[0],Z0+30-HL[1]);put(d<95?10:34,(x,y,z,q,n)=>{const s=1.3+q*1.1;if(y>34||hyp(x-HL[0],z-HL[1])<44)return q>.5?rock(b,x,y,z,.6+q*.8,n,'#8d8a82'):b.leaf(PUFF,x,y+.3,z,.9,.55,.9,env.s===0?'#dd7fa6':EVER()[n&1],{k:.05});(hs(n+i,j)>.35?cedar:tree)(b,x,y,z,s,n+i);solid(x,z,.45*s)},10,9,.75);
    put(7,(x,y,z,q,n)=>{rock(b,x,y,z,.5+q*.8,n,'#77726f');solid(x,z,.5+q*.6)},10)}
  else if(Z==='c'||Z==='y'||Z==='v'){const ks=Z==='c'?['c','c','r','c','y']:Z==='y'?['y','y','r','y']:['r','c','y'];const few=Z==='v';for(let a=0;a<2;a++)for(let c=0;c<2;c++){if(few&&hs(i*2+a,j*2+c)<.62)continue;if(hs(i*5+a,j*3+c)<.1)continue;plot(X0+3+a*29,Z0+3+c*29,25,25,ks[hs(i*2+a+40,j*2+c)*ks.length|0])}
    if(few){homeAt(5);if((i+j)%2)homeAt(1,cafe);put(5,(x,y,z,q,n)=>{palm(b,x,y,z,.95+q*.3,n+q);solid(x,z,.4)},8.4,12)}else if(hs(i,j+50)>.7)homeAt(1);
    put(few?8:4,(x,y,z,q,n)=>{if(!col.some(c=>hyp(c[0]-x,c[1]-z)<c[2]+1.6))tr(x,y,z,1+q*.5,n+i)},9.5,12)}
  else if(Z==='t'){for(let v=2;v<CH;v+=3.1)for(let u=1;u<CH;u+=1.5){const x=X0+u,z=Z0+v+Math.sin((X0+u)/17)*1.6,o=okay(x,z,9,10,.9);if(o&&Math.floor((X0+u)/30)%2===0|0||o&&(X0+u)%30>3){b.leaf(LOW,x,o.y+.45,z,.98,.62,.72,env.s===3?'#8fb08a':['#5cae3e','#4b9c3a','#6fa543'][env.s],{k:.02});if(u%3<1.5)solid(x,z,.75)}}put(2,(x,y,z,q,n)=>tr(x,y,z,1.3+q*.4,n),10)}
  else if(Z==='s'){put(5,(x,y,z,q,n,o)=>{if(o.L>24){palm(b,x,y,z,1+q*.3,n+q);solid(x,z,.4)}},9,24);if((i+j)%2)put(2,(x,y,z,q,n,o)=>{if(o.L>12&&o.L<44){b.cyl(x,y,z,.07,3,WH,.07,{},6);b.cyl(x,y+2.5,z,1.9,.85,'#f0923c',.1,{},10);b.box(x+1.6,y+.02,z+.4,1.3,.06,2.3,n%2?'#5a86d6':'#f59ab4',.03);solid(x,z,.3)}},9,12)}
  else{put(5,(x,y,z,q,n)=>tr(x,y,z,1.2+q*.7,n+j),10);if(hs(i,j)>.62)put(4,(x,y,z,q,n)=>horse(b,x,y,z,q*6,n),10,20,.35);if(hs(i+3,j)>.8)homeAt(1);
    put(210,(x,y,z,q)=>{const c=env.s===3?'#eef0ea':env.s===2?'#f3e6cf':'#d9dfa6',s=1+q*.6;for(let k=0;k<3;k++){const a=r()*6,u=(r()-.5)*.9,v=(r()-.5)*.9;b.blade(x+u*.5,y,z+v*.5,.07,1.1*s,a,g0,'#b5b06a',u*.3,v*.3);b.blade(x+u*.5+u*.25,y+.9*s,z+v*.5+v*.25,.16,.75*s,a,c,c,u*.5+.25,v*.4)}},8.6,10,.8)}
  // 바닷가의 검은 바위와 울타리
  if(shore(X0+30,Z0+30)<70){for(let q=0;q<70;q++){const x=X0+r()*CH,z=Z0+r()*CH,L=shore(x,z),v=r();if(L>-9&&L<7&&zone(x,z)!=='s'&&!inLot(x,z,2)&&hyp(x-SS[0],z-SS[1])>40){const s=.6+v*v*2.1;rock(b,x,Math.max(-1.1,h(x,z))-.1,z,s,q);if(L>-3)solid(x,z,s*.9)}}}
  // 풀포기와 들꽃
  const FLW=[['#ffffff','#ffd1de','#ffe36b'],['#ffffff','#ffe36b','#9fb8ff'],['#f6a0c0','#ffffff','#ffc65a'],[]][env.s];put(Z==='s'?24:Z==='h'?120:260,(x,y,z,q,n,o)=>{if(Z==='s'&&o.L<46)return;tuft(b,x,y,z,.8+q*.6,r,g0,q>.5?G[2]:G[0]);if(FLW.length&&n%11===0)for(let k=0;k<3;k++){const c=FLW[n%3],u=x+(r()-.5)*1.4,v=z+(r()-.5)*1.4;b.blade(u,y,v,.03,.42,q*6,g0,G[0]);b.add(LOW,u,y+.46,v,.13,.1,.13,c)}},8.4,8,.9);
  for(const f of along.get(i+','+j)||[])f(b,solid)}
function horse(b,x,y,z,a,n){const c=['#8a5a3c','#c9a070','#5b4438','#e9ddc8'][n&3],ca=Math.cos(a),sa=Math.sin(a),p=(u,v)=>[x+ca*u+sa*v,z-sa*u+ca*v],bl=(u,yy,v,A,BB,C,cc,o={})=>{const [X,Z]=p(u,v);b.ball(X,y+yy,Z,A,BB,C,cc,{...o,y:a})};bl(0,1.45,0,.55,.58,1.05,c);for(const u of [-.3,.3])for(const v of [-.7,.7]){const [X,Z]=p(u,v);b.cyl(X,y,Z,.09,1.2,c,.12,{},6)}bl(0,1.9,1.05,.27,.72,.34,c);bl(0,2.35,1.45,.24,.27,.5,c);bl(0,2.2,.95,.1,.66,.24,'#3b2a22');bl(0,1.3,-1.12,.12,.55,.16,'#3b2a22');for(const u of [-.13,.13])bl(u,2.66,1.22,.06,.15,.06,c)}
/* ---------- 길가와 이름난 곳에 놓는 것 ---------- */
const along=new Map,drop=(x,z,f)=>{const k=Math.floor(x/CH)+','+Math.floor(z/CH);if(!along.has(k))along.set(k,[]);along.get(k).push(f)};
const junc=(x,z,m)=>LINES.some(l=>!l.loop&&(hyp(x-l.P[0][0],z-l.P[0][1])<m||hyp(x-l.P.at(-1)[0],z-l.P.at(-1)[1])<m))||Object.values(LOT).some(l=>hyp(x-l.p[0],z-l.p[1])<m+4);
ROADS.forEach((R,k)=>{if(R.w!==2)return;
  // 길과 바다 사이에는 나무 울타리, 길가에는 가로수와 가로등
  for(let s=6;s<R.len-24;s+=20){const a=at(k,s+10,9.4),L=shore(a.x,a.z);if(k===0&&L<64&&!junc(a.x,a.z,24)&&!(Math.abs(a.x)<34&&a.z>0)&&hs(s|0,4)>.25){const P=[];for(let q=0;q<=20;q+=4){const o=at(k,s+q,L<shore(at(k,s+10,-9.4).x,at(k,s+10,-9.4).z)?9.2:-9.2);P.push([o.x,o.z])}drop(a.x,a.z,(b,put)=>rail(b,P,put))}}
  for(let s=14,n=0;s<R.len-8;s+=19,n++)for(const u of [-1,1]){const a=at(k,s+(u>0?7:0),u*11.4);if(junc(a.x,a.z,19)||inLot(a.x,a.z,4)||near(a.x,a.z).d<10||shore(a.x,a.z)<12||hs(n,u+k*3)<.35||a.z>12&&Math.abs(a.x)<34)continue;const q=hs(n,u+9),sea=shore(a.x,a.z)<58;drop(a.x,a.z,(b,put)=>{const y=h(a.x,a.z);sea?palm(b,a.x,y,a.z,1+q*.25,n):tree(b,a.x,y,a.z,1.25+q*.3,n,env.s===0?['#f8bcd0','#fad0de','#f5abc4']:LEAF());put(a.x,a.z,.55)})}
  for(let s=30,n=0;s<R.len;s+=52,n++){const u=n%2?1:-1,a=at(k,s,u*7.9),c=at(k,s,u*6.2);if(junc(a.x,a.z,14)||inLot(a.x,a.z,2)||a.z>10&&Math.abs(a.x)<24)continue;drop(a.x,a.z,(b,put)=>{const y=h(a.x,a.z);b.cyl(a.x,y,a.z,.1,6,INK,.08,{},6);b.box((a.x+c.x)/2,y+5.9,(a.z+c.z)/2,2,.1,.14,INK,.02,{y:-Math.atan2(c.z-a.z,c.x-a.x)});b.ball(c.x,y+5.75,c.z,.34,.2,.34,'#ffe9a8',{g:1});put(a.x,a.z,.25)})}});
// 등대, 돌하르방, 바다 돌담 수영장, 풍력발전기, 분화구 둘레
const LH=[368,42];drop(...LH,(b,put)=>{const [x,z]=LH,y=h(x,z);b.cyl(x,y-1,z,3.4,1.8,'#cfc8ba',3.2,{},18);b.cyl(x,y+.8,z,2,11,WH,1.35,{},18);b.cyl(x,y+5,z,1.72,2.2,'#d2455a',1.6,{},18);b.cyl(x,y+11.8,z,1.8,.35,INK,1.8,{},16);b.cyl(x,y+12.1,z,1.05,1.7,'#ffe98a',1.05,{g:1},12);b.cyl(x,y+13.8,z,1.5,1.3,'#d2455a',.05,{},14);put(x,z,3.5)});
for(const [x,z,a] of [[-4.4,15.9,0],[4.4,15.9,0],[179,-534,0],[205,-534,0],[-194,-183.5,0],[-305,-588,0]])drop(x,z,(b,put)=>{harubang(b,x,h(x,z),z,1,a);put(x,z,.75)});
export const POOL=[40,66];drop(...POOL,b=>{const [x,z]=POOL;for(let k=0;k<34;k++){const a=k/34*6.283;b.add(CUBE,x+Math.cos(a)*6.4,-.1,z+Math.sin(a)*5,1.5,1.3,1.5,BS[k&3],{y:a*3})}});
export const MILL=[[520,-545],[575,-505],[615,-462],[-588,-500],[-622,-440],[-540,-548]];for(const [x,z] of MILL)drop(x,z,(b,put)=>{turbine(b,x,h(x,z),z);put(x,z,1.5)});
drop(716,-352,(b,put)=>rail(b,[[690,-334],[700,-339],[710,-343.5],[720,-348],[730,-351]],put));drop(30,-258,(b,put)=>{b.box(37,h(37,-266),-266,2.6,2.2,.8,'#8d8a82',.3);put(37,-266,1.4)});
/* ---------- 땅 조각 ---------- */
function grid(X0,Z0){const n=CH/CL,m=n+3,H=new Float32Array(m*m),E=[];for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=X0+(i-1)*CL,z=Z0+(j-1)*CL,e=near(x,z);H[j*m+i]=h(x,z,e);E.push(e)}
  const P=[],N=[],C=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(j+1)*m+i+1,x=X0+i*CL,z=Z0+j*CL,e=E[a],gx=(H[a+1]-H[a-1])/8,gz=(H[a+m]-H[a-m])/8,l=Math.sqrt(1+gx*gx+gz*gz);let y=H[a];if(e&&e.w===2&&e.d<9)y-=y<.3?.22:.5;const q=inLot(x,z);if(q&&q!==4)y=Math.min(y,-.24);P.push(x,y,z);N.push(-gx/l,1/l,-gz/l);const c=paint(x,z,y,hyp(gx,gz),shore(x,z),e);C.push(c.r,c.g,c.b);if(i<n&&j<n){const o=j*(n+1)+i;I.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2)}}
  return geo(P,N,C,I)}
const geo=(P,N,C,I)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));if(I)g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));return g};
const chunks=new Map,cols=new Map;let season='';const land=new T.Group;root.add(land);
const wipe=g=>{land.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()})};
function make(i,j){const g=new T.Group,b=new W,col=[],t=new T.Mesh(grid(i*CH,j*CH),TM);t.receiveShadow=true;g.add(t);fill(b,i,j,col);cols.set(i+','+j,col);if(b.a.length){const m=new T.Mesh(merge(b.a),WM);m.castShadow=m.receiveShadow=true;g.add(m)}if(b.bl){const m=new T.Mesh(merge([],b.bl),BM);m.receiveShadow=true;g.add(m);g.userData.bl=m}if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));chunks.set(i+','+j,g);land.add(g)}
const BM=WM.clone();BM.side=T.DoubleSide;BM.onBeforeCompile=WM.onBeforeCompile;BM.customProgramCacheKey=()=>'bl';
// 부딪히는 것: 나무, 집, 돌담. 조각이 만들어져 있어야 안다
export function hitAt(x,z,r){const a=Math.floor(x/CH),b=Math.floor(z/CH);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(i&&(i<0?x-a*CH>5:(a+1)*CH-x>5)||j&&(j<0?z-b*CH>5:(b+1)*CH-z>5))continue;const c=cols.get((a+i)+','+(b+j));if(c)for(const q of c){const d=q[2]+r;if((q[0]-x)**2+(q[1]-z)**2<d*d)return q}}return null}
// 가까운 것부터 n개 만든다. 더 만들 것이 없으면 false
export function build(x,z,n=1,see=SEE){const key=env.s*2+(phase()===2?1:0)+'';if(season!==key){season=key;for(const g of chunks.values())wipe(g);chunks.clear();cols.clear();roads();farLand()}
  const a=Math.floor(x/CH),b=Math.floor(z/CH),m=Math.ceil(see/CH),L=[];for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){const X=(a+i+.5)*CH,Z=(b+j+.5)*CH,d=hyp(X-x,(Z-z)*(Z>z?1.5:1));if(d<see&&!chunks.has((a+i)+','+(b+j))&&shore(X,Z)>-48)L.push([d,a+i,b+j])}
  L.sort((p,q)=>p[0]-q[0]);for(const q of L.slice(0,n))make(q[1],q[2]);U.mid.value.set(x+root.position.x,z+root.position.z);U.far.value=L.length>n?Math.max(0,L[n][0]-64):see-62;
  for(const [k,g] of chunks){const [i,j]=k.split(',').map(Number),d=hyp((i+.5)*CH-x,(j+.5)*CH-z);if(d>SEE+90){wipe(g);chunks.delete(k);cols.delete(k)}else if(g.userData.bl)g.userData.bl.visible=d<118}return L.length>n}
/* ---------- 멀리 보이는 섬: 성기게 한 번만 만든다 ---------- */
let farM=null;function farLand(){if(farM){root.remove(farM);farM.geometry.dispose()}const S=15,X0=-870,Z0=-880,n=120,m=65,P=[],N=[],C=[],I=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=X0+i*S,z=Z0+j*S,L=shore(x,z),y=L<-20?-6:h(x,z),gx=(raw(x+4,z)-raw(x-4,z))/8,gz=(raw(x,z+4)-raw(x,z-4))/8,l=Math.sqrt(1+gx*gx+gz*gz);P.push(x,y-.9,z);N.push(-gx/l,1/l,-gz/l);const c=paint(x,z,y,hyp(gx,gz),L),k=zone(x,z);if(k==='h'||k==='c'&&hs(i,j)>.4)mixc(c,env.s===3?'#9fb5aa':'#3f7a44',k==='h'&&y<40?.45:.2);C.push(c.r,c.g,c.b);if(i<n&&j<m){const o=j*(n+1)+i;I.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2)}}
  farM=new T.Mesh(geo(P,N,C,I),FM);root.add(farM)}
/* ---------- 길바닥 ---------- */
let road=null;const RM=dress(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'',`diffuseColor.rgb*=.9+.14*vno(vW.xz*6.)+.05*vno(vW.xz*.7);`);
function roads(){if(road){root.remove(road);road.geometry.dispose()}const X=[],N=[],C=[],c=new T.Color,w3=env.s===3,as=w3?'#8b8b98':'#6d6a74',quad=(p,q,r,s,col,c2=col)=>{for(const [t,k] of [[p,col],[q,c2],[r,c2],[p,col],[r,c2],[s,col]]){X.push(...t);N.push(0,1,0);c.set(k);C.push(c.r,c.g,c.b)}};
  ROADS.forEach((R,k)=>{if(R.w!==2)return;const y0=k?.05:.03,bands=[[-10,-6.6,-.75,-.04,1,1],[-6.6,-5.1,-.04,0,w3?'#dfe7ee':'#b9a983'],[-5.1,-4.9,0,0,as],[-4.9,-4.68,0,0,WH],[-4.68,-.13,0,0,as],[-.13,.13,0,0,0],[.13,4.68,0,0,as],[4.68,4.9,0,0,WH],[4.9,5.1,0,0,as],[5.1,6.6,0,-.04,w3?'#dfe7ee':'#b9a983'],[6.6,10,-.04,-.75,1,1]];
    for(let i=0;i<R.n;i++){const s=i*R.st,e=s+R.st,mid=at(k,s+1.5),jn=LINES.some(l=>!l.loop&&l.w===2&&[l.P[0],l.P.at(-1)].some((p,q)=>!(q&&l.to)&&hyp(mid.x-p[0],mid.z-p[1])<9.5)),A0=at(k,s),B0=at(k,e),gr=u=>{const o=at(k,s+1.5,u),q=paint(o.x,o.z,1,0,Math.max(12,shore(o.x,o.z)),null);return'#'+q.getHexString()},gL=gr(-10),gR=gr(10),ya=h(A0.x,A0.z)+y0,yb=h(B0.x,B0.z)+y0;for(let [u,v,a,b,col,c2] of bands){if(col===1)col=c2=u<0?gL:gR;if(jn&&(a<0||b<0||k&&Math.abs(u)>5))continue;const A=at(k,s,u),D=at(k,s,v),E=at(k,e,u),F=at(k,e,v);quad([A.x,ya+a,A.z],[D.x,ya+b,D.z],[F.x,yb+b,F.z],[E.x,yb+a,E.z],jn?as:col||(i%3?'#f2c84b':as),jn?as:c2||col||(i%3?'#f2c84b':as))}}});
  for(const l of LINES)if(l.w===2&&!l.loop)for(const [x,z] of l.to?[l.P[0]]:[l.P[0],l.P.at(-1)]){const y=h(x,z)+.09;for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+1)/20*6.283,r=10;quad([x,y,z],[x+Math.cos(b)*r,y-.03,z+Math.sin(b)*r],[x+Math.cos(a)*r,y-.03,z+Math.sin(a)*r],[x,y,z],as)}}
  road=new T.Mesh(geo(X,N,C),RM);road.receiveShadow=true;root.add(road)}
/* ---------- 바다: 얕은 곳은 에메랄드, 멀수록 파랗게 ---------- */
const SM=dress(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),'vD=dd;',`float a1=vno(vW.xz*.22+vec2(u_t*.25,u_t*.12)),a2=vno(vW.xz*.9-vec2(u_t*.4,0.)),a3=vno(vW.xz*3.1+vec2(u_t*.9,-u_t*.5));diffuseColor.rgb*=.9+.12*a1+.1*a2;diffuseColor.rgb+=vec3(.32)*smoothstep(.84,1.,a3*a2*1.25)*smoothstep(170.,40.,distance(vW,cameraPosition));float wv=fract(-vD*.055+u_t*.075+a1*.35),bd=smoothstep(.8,.95,wv)*smoothstep(1.,.97,wv)*smoothstep(-34.,-5.,vD)*smoothstep(.25,.6,a2+.25),ed=smoothstep(-3.2-a2*1.6,-.7,vD);float fm=clamp(bd+ed,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),fm*.85);diffuseColor.a=max(mix(.62,1.,smoothstep(-2.,-20.,vD)),fm);`,'attribute float dd;varying float vD;','varying float vD;');
{const m=new T.Mesh(new T.CylinderGeometry(15,15,.1,28),new T.MeshLambertMaterial({color:'#3fa9c4'}));m.position.set(HL[0],raw(HL[0],HL[1])+2.2,HL[1]);root.add(m)}
const sea=(()=>{const S=14,X0=-1120,Z0=-1120,n=160,m=112,P=[],N=[],C=[],D=[],I=[],c=new T.Color;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=X0+i*S,z=Z0+j*S,L=shore(x,z),q=-L;P.push(x,0,z);N.push(0,1,0);D.push(L);c.set('#7fe0cf');mixc(c,'#35c3bf',sm(4,24,q));mixc(c,'#2395c8',sm(26,80,q));mixc(c,'#2270b0',sm(80,220,q));if(vn(x/26,z/26)>.62&&q>6&&q<70)mixc(c,'#1f7f8c',.45);C.push(c.r,c.g,c.b);if(i<n&&j<m){const o=j*(n+1)+i;if(Math.min(L,shore(x+S,z),shore(x,z+S),shore(x+S,z+S))<8)I.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2)}}const g=geo(P,N,C,I);g.setAttribute('dd',new T.BufferAttribute(new Float32Array(D),1));const M=new T.Mesh(g,SM);M.position.y=-.36;M.renderOrder=1;M.frustumCulled=false;root.add(M);const o=new T.Mesh(new T.PlaneGeometry(5200,5200),new T.MeshLambertMaterial({color:'#2270b0'}));o.rotation.x=-Q;o.position.set(0,-7,-300);root.add(o);return M})();
/* ---------- 구름 ---------- */
export const sky=new T.Group;const CM=new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,opacity:.92});{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),r=rng(5);for(let k=0;k<46;k++){const a=r(),X=256+(a-.5)*360,R=24+52*(1-Math.abs(a-.5)*1.7)*r()+10,Y=176-R*.55-r()*34*(1-Math.abs(a-.5)*2),g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X-R,Y-R,R*2,R*2)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;CM.map=t}
for(let k=0;k<9;k++){const m=new T.Mesh(new T.PlaneGeometry(210+k%3*70,90+k%4*22),CM);m.userData={x:(k*.618%1-.5)*1300,y:96+(k*.37%1)*90};m.renderOrder=-2;sky.add(m)}
/* ---------- 이정표, 지나가는 차, 풍력발전기 ---------- */
const extra=new T.Group;root.add(extra);
const board=(t,w,hh,bg='#2f7d5b')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*hh/w);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,c.height);x.strokeStyle='#fff';x.lineWidth=12;x.strokeRect(14,14,484,c.height-28);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`${Math.round(c.height*.5)}px Jua,sans-serif`;x.fillText(t,256,c.height/2+6,440);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:m}))};
const part=fn=>{const b=new B;fn(b);const g=new T.Group,m=new T.Mesh(B.merge(b.a),LIT);g.add(m);if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));return g},ball=(b,x,y,z,r,s,t,c,o)=>b.add(LOW,x,y,z,r,s,t,c,o);
const wheels=(b,x,r=.5)=>{for(const i of [-x,x])for(const j of [-1,1])b.cyl(i,r-.14,j*1.2,r,.28,INK,r,{x:Q},12)};
const KINDS=[b=>{b.box(0,.4,0,4.8,.9,2.4,'#e9577a',.3);b.box(-.3,1.2,0,2.7,.9,2.1,'#cfe6ef',.3);b.box(-.3,1.95,0,2.3,.16,1.9,'#e9577a',.08);wheels(b,1.5);for(const j of [-.8,.8])ball(b,2.4,.9,j,.1,.2,.24,'#fff3b8',{g:1})},
  b=>{b.box(-.9,.5,0,4.6,2.6,2.5,'#f6c945',.15);b.box(2.1,.5,0,1.7,1.9,2.4,'#5a86d6',.25);b.box(2.5,1.4,0,1,.8,2.2,'#cfe6ef',.15);wheels(b,1.8,.55);for(let k=0;k<5;k++)ball(b,-2.5+k*.8,3.2,(k%2-.5),.4,.38,.4,'#f6922a');for(const j of [-.8,.8])ball(b,2.95,.95,j,.1,.2,.24,'#fff3b8',{g:1})},
  b=>{b.box(0,.5,0,7.6,2.9,2.6,'#4fa08a',.35);b.box(0,1.7,0,7.2,1,2.66,'#cfe6ef',.1);b.box(0,3.3,0,7.2,.2,2.4,WH,.1);wheels(b,2.5,.58);for(const j of [-.8,.8])ball(b,3.8,1,j,.1,.22,.26,'#fff3b8',{g:1})},
  b=>{b.box(0,.45,0,3.9,1.5,2.2,'#fff4e0',.6);b.box(.1,1.15,0,3.5,.75,2.24,'#a9cfe0',.3);wheels(b,1.2,.46);for(const j of [-.7,.7])ball(b,1.95,.95,j,.1,.2,.2,'#fff3b8',{g:1})}];
let cars=null;const blades=[];const RL=ROADS[0].len;
const SIGN=[[0,130,'우리 집'],[0,0,'']];
function once(){if(cars)return;
  const post=(x,z,rows)=>{const y=h(x,z),g=part(b=>{for(const i of [-1.9,1.9])b.cyl(i,0,0,.1,1.6+rows.length*1.05,'#8a5f40',.1,{},6)});rows.forEach(([t,c],i)=>{const m=board(t,4.6,1,c);m.position.set(0,2+(rows.length-1-i)*1.08,.14);g.add(m)});g.position.set(x,y,z);extra.add(g)};
  // 이정표는 늘 카메라가 있는 남쪽을 본다
  post(-126,26,[['↑ 숲속 계곡','#2f7d5b'],['우리 집 →','#3565b5']]);post(180,23,[['↑ 한라산, 시장','#2f7d5b'],['← 우리 집','#3565b5']]);post(-236,-494,[['↑ 바다','#2f7d5b'],['시장 →','#3565b5']]);post(276,-492,[['↑ 시장','#2f7d5b'],['일출봉 →','#3565b5']]);post(640,-276,[['일출봉 →','#d2355a'],['← 오름 목장','#2f7d5b']]);post(236,-280,[['← 한라산 꼭대기','#d2355a'],['오름 목장 →','#2f7d5b']]);post(-402,-32,[['↑ 산방산 꽃밭','#d2355a']]);post(330,-14,[['↓ 등대','#3565b5']]);post(-236,-184,[['← 녹차밭','#2f7d5b']]);
  const bg=part(b=>{for(let k=0;k<3;k++){const a=k*2.094;b.box(Math.sin(a)*6.2,Math.cos(a)*6.2-6.2,0,.75,12.4,.16,WH,.06,{z:-a})}b.ball(0,0,.1,.7,.7,.6,WH)});for(const [x,z] of MILL){const g=part(()=>0);g.clear();for(const c of bg.children)g.add(new T.Mesh(c.geometry,c.material));g.position.set(x,h(x,z)+26.2,z+2.1);extra.add(g);blades.push(g)}
  cars=KINDS.concat(KINDS,KINDS).map(part);for(const c of cars)extra.add(c)}
// 지나가는 차는 서버 시각으로 정해지므로 두 화면에서 같은 곳에 있다
const carS=(i,now)=>{const d=i%2?1:-1;return[((i*RL/12+i*37+d*now/1000*(9+i%3*1.4))%RL+RL)%RL,d]};
export function open(x,z){once();root.visible=true;build(x,z,8,86)}
export const shift=r=>{const [a,b]=org(r);root.position.set(-a,0,-b)};
// x,z는 세계 좌표. 만들 것이 남아 있으면 more
export function step(x,z,t,now){const more=build(x,z,1);U.t.value=t/1000%4000;sea.position.y=-.36+Math.sin(t*.0009)*.05;let hit=null;
  cars.forEach((c,i)=>{const [s,d]=carS(i,now),o=at(0,s,d*2.5),e=hyp(o.x-x,o.z-z);c.visible=e<SEE;if(!c.visible)return;const f=at(0,s+d*3),g=at(0,s-d*3);c.position.set(o.x,h(o.x,o.z)+.05,o.z);c.rotation.order='YZX';c.rotation.set(0,Math.atan2(-o.dz*d,o.dx*d),Math.atan2(h(f.x,f.z)-h(g.x,g.z),6));if(e<3.4)hit=[o.x,o.z]});
  for(const [i,g] of blades.entries())g.rotation.z=-t*.0011-i;
  sky.children.forEach((m,i)=>{const u=m.userData;m.position.set(((u.x+t*.0022*(1+i%3*.3)+900-x*.55)%1800+1800)%1800-900,u.y,-620)});
  return{hit,more}}
const HAN=[['h','한라산 숲'],['c','귤밭 마을'],['y','유채꽃 들판'],['t','녹차밭'],['v','돌집 마을'],['s','모래 해변'],['o','오름 들판']];
// 지금 있는 곳의 이름
export const place=(x,z)=>{for(const s of SPOT)if(hyp(x-s.at[0],z-s.at[1])<34)return s.n;for(const i in LOT)if(hyp(x-LOT[i].o[0],z-LOT[i].o[1])<48)return LOT[i].n+' 앞';if(shore(x,z)<0)return'바닷속';return HAN.find(a=>a[0]===zone(x,z))[1]};
export const tint=c=>CM.color.set(c);
/* ---------- 지도 그림: 위가 북쪽 ---------- */
export const MAP={x:-800,z:-900,w:1680,h:1050};
let base=null,bs=-1;const K2=.62;
export function mapImage(){if(base&&bs===env.s)return base;bs=env.s;const c=base=document.createElement('canvas'),Wd=c.width=Math.round(MAP.w*K2),H=c.height=Math.round(MAP.h*K2),x=c.getContext('2d'),P=(a,b)=>[(a-MAP.x)*K2,(b-MAP.z)*K2],px=4,hex=q=>'#'+q.getHexString();x.fillStyle='#4fb4d6';x.fillRect(0,0,Wd,H);
  for(let j=0;j<H;j+=px)for(let i=0;i<Wd;i+=px){const a=MAP.x+(i+2)/K2,b=MAP.z+(j+2)/K2,L=shore(a,b);if(L<-44)continue;if(L<0){x.fillStyle=L>-16?'#9be8dc':'#6fcfd8'}else{const y=raw(a,b),s=raw(a+6,b+6)-y,k=zone(a,b),q=paint(a,b,y,Math.abs(s)/8.5,L,null);if(k==='y')mixc(q,'#f3d84a',.45);if(k==='c')mixc(q,'#f0a548',.16);if(k==='t')mixc(q,'#4fa03c',.4);mixc(q,s<0?'#ffffff':'#2f4a30',Math.min(.4,Math.abs(s)*.055));x.fillStyle=hex(q)}x.fillRect(i,j,px,px)}
  for(const [w,w1,col] of [[13,7,'#24161a'],[8,3.6,'#fff6d8']])for(const R of ROADS){x.lineWidth=R.w===2?w:w1;x.strokeStyle=col;x.lineJoin=x.lineCap='round';x.beginPath();R.pt.forEach((p,i)=>x[i?'lineTo':'moveTo'](...P(...p)));x.stroke()}return c}
// 지도에 길과 나를 얹어 그린다. v는 보이는 네모 [x,z,너비,높이], to는 목적지 [x,z], who는 [x,z,방향,색]들
export function drawMap(cv,who,to,v=[MAP.x,MAP.z,MAP.w,MAP.h]){const c=cv.getContext('2d'),Wd=cv.width,H=cv.height,s=Wd/v[2],P=(a,b)=>[(a-v[0])*s,(b-v[1])*s],m=mapImage(),me=who[0];c.fillStyle='#4fb4d6';c.fillRect(0,0,Wd,H);c.drawImage(m,(MAP.x-v[0])*s,(MAP.z-v[1])*s,MAP.w*s,MAP.h*s);
  if(to){const r=route(me[0],me[1],to).pts;c.lineJoin=c.lineCap='round';c.lineWidth=Math.max(5,13*s);c.strokeStyle='#d2355a';c.beginPath();r.forEach((p,i)=>c[i?'lineTo':'moveTo'](...P(...p)));c.stroke()}
  for(const q of [...who].reverse()){const [x,y]=P(q[0],q[1]),r=Math.max(9,Wd*.03);c.save();c.translate(x,y);c.rotate(q[2]||0);c.beginPath();c.moveTo(0,-r*1.35);c.lineTo(r,r);c.lineTo(0,r*.5);c.lineTo(-r,r);c.closePath();c.fillStyle=q[3]||'#2f63d6';c.strokeStyle='#fff';c.lineWidth=r*.55;c.stroke();c.fill();c.restore()}}
