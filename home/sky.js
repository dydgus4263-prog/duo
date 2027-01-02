// 우리 집 꾸미기의 하늘: 시간에 따라 이어지는 빛, 비, 눈, 꽃잎, 낙엽, 반딧불이
import {T,env,mix} from './models.js?v=10';
// [시, 하늘 위, 하늘 아래, 하늘빛 세기, 색, 땅 반사색, 해 세기, 해 색]
const K=[[0,'#1d2149','#3d3f76',1,'#a3aaf0','#4c4a78',.95,'#b7c2ff'],[5,'#1d2149','#3d3f76',1,'#a3aaf0','#4c4a78',.95,'#b7c2ff'],[6.4,'#f3a9a0','#ffe3cf',1.5,'#ffe9ea','#d8c3c0',1.5,'#ffd0b4'],[8,'#8cc6ee','#e6f4fb',1.75,'#ffffff','#e6e0c4',2.1,'#fff4df'],[16.3,'#8cc6ee','#e6f4fb',1.75,'#ffffff','#e6e0c4',2.1,'#fff4df'],[18,'#f9b99a','#ffeedb',1.7,'#fff1e6','#e6cdb8',1.9,'#ffdcb8'],[19,'#8a6fa8','#f0a98f',1.3,'#d9c2e6','#8f7a94',1.3,'#f2c0c0'],[20,'#1d2149','#3d3f76',1,'#a3aaf0','#4c4a78',.95,'#b7c2ff'],[24,'#1d2149','#3d3f76',1,'#a3aaf0','#4c4a78',.95,'#b7c2ff']];
export function light(wx){const h=env.h+env.m/60;let i=0;while(K[i+1][0]<=h&&i<K.length-2)i++;const a=K[i],b=K[i+1],k=Math.min(1,(h-a[0])/(b[0]-a[0])),n=j=>a[j]+(b[j]-a[j])*k,c=j=>a[j]===b[j]?a[j]:mix(a[j],b[j],k),g=wx?[0,.45,.7,.55][wx]:0,day=Math.min(1,Math.max(0,n(6)-.9)),grey=mix('#20233f','#a9b6c2',day),lo=mix('#34365c','#d5dde3',day);
  return{top:g?mix(c(1),grey,g):c(1),bot:g?mix(c(2),lo,g):c(2),hi:n(3)*(1+g*.06),hc:c(4),hg:env.s===3?mix(c(5),'#e8f0f8',.4):c(5),si:n(6)*(1-g*.75),sc:c(7)}}
/* ---------- 내리는 것: 높이 HI인 통을 두 벌 이어 놓고 통째로 내려 되감는다 ---------- */
const HI=24,group=new T.Group,made=new Map;export const sky=group;let kind='',cur=null;
const R=n=>{let a=n;return()=>(a=(a*16807)%2147483647)/2147483647};
function build(k,home){const r=R(k.length*97+(home?1:5)),n={rain:520,snow:420,petal:70,leaf:80,fly:26}[k],P=[],C=[];const put=(x,y,z,s,c)=>{const a=r()*6.28,b=r()*1.2-.6,ux=Math.cos(a)*s,uz=Math.sin(a)*s,vx=Math.sin(b)*s*.6,vy=Math.cos(b)*s,vz=0;const p=[[x-ux,y-vy,z-uz],[x+ux,y-vy,z+uz],[x+ux+vx,y+vy,z+uz+vz],[x-ux+vx,y+vy,z-uz+vz]];for(const i of [0,1,2,0,2,3])P.push(...p[i]);const q=new T.Color(c);for(let i=0;i<6;i++)C.push(q.r,q.g,q.b)};
  for(let i=0;i<n;i++){let x,z,t=0;do{x=(r()*2-1)*(k==='fly'?17:34);z=k==='fly'?r()*13:r()*54-26}while(home&&Math.abs(x)<19.4&&z>-14.8&&z<.2&&++t<99);const y=r()*HI;
    if(k==='fly'){put(x,.6+r()*2.6,z,.07,'#f4ff8a');continue}
    for(const o of [0,HI]){if(k==='rain')P.push(x,y+o,z,x-.12,y+o+1.15,z);else put(x,y+o,z,k==='snow'?.07+r()*.07:k==='leaf'?.17:.11,k==='snow'?'#ffffff':k==='petal'?['#ffd3e0','#ffbfd2','#ffffff'][i%3]:['#e0913f','#cf5f38','#e6b84a'][i%3])}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));let m;
  if(k==='rain')m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#cfe2f5',transparent:true,opacity:.55}));
  else{g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))}
  m.frustumCulled=false;return m}
export const falling=()=>kind&&kind!=='fly';
export function weather(wx,home){const h=env.h,k=wx===2?'rain':wx===3?'snow':env.s===0?'petal':env.s===2?'leaf':env.s===1&&(h>=19.5||h<5)?'fly':'',id=k+(home?1:0);if(kind===k&&cur?.name===id)return;kind=k;group.clear();cur=null;if(!k)return;if(!made.has(id))made.set(id,build(k,home));cur=made.get(id);cur.name=id;group.add(cur)}
export function step(t){if(!cur)return;const v={rain:.026,snow:.0024,petal:.0016,leaf:.0021,fly:0}[kind];cur.position.y=kind==='fly'?Math.sin(t*.0011)*.35:-((t*v)%HI);cur.position.x=kind==='rain'?0:Math.sin(t*.0006)*.7;cur.position.z=kind==='rain'?0:Math.cos(t*.00047)*.5;if(kind==='fly')cur.visible=Math.sin(t*.003)>-.75}
