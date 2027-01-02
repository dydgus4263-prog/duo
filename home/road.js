// 우리 집 꾸미기의 드라이브: 집과 근교를 잇는 길. 길 가운데는 x=f(d), 높이 h(d), z=-d 이고 u는 길에서 옆으로 벗어난 거리다
import {T,B,LIT,GLOW,mix,env,phase} from './models.js?v=6';
import {TREE} from './house.js?v=6';
const Q=Math.PI/2,WD='#c98f5c',DW='#94643f',WH='#fbf7ef',INK='#3b333d',GOLD='#f2c14b';
export const LEN=1150,root=new T.Group;root.visible=false;
const LOW=new T.SphereGeometry(1,8,6).toNonIndexed(),STEP=5,CH=50,SEE=230;
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let TH=4,sg=-1,P=[0,0,0];                                             // 길의 풍경, 바다 쪽, 굽이의 시작
const E=d=>Math.max(0,Math.min(1,d/90))*Math.max(0,Math.min(1,(LEN+60-d)/90)),ez=d=>{const k=E(d);return k*k*(3-2*k)};
export const f=d=>ez(d)*(27*Math.sin(d/96+P[0])+11*Math.sin(d/35+P[1]));
export const h=d=>ez(d)*(TH===6?1.1:2.6)*(Math.sin(d/52+P[2])+.45*Math.sin(d/24));
export const ang=d=>Math.atan2(f(d+1)-f(d-1),2),pit=d=>Math.atan2(h(d+1.5)-h(d-1.5),3);
/* ---------- 땅: 옆으로 나눈 띠 [u0,u1,y0,y1,색] ---------- */
const GR=()=>[['#a5d982','#94cc76'],['#8fcf7c','#7fc06e'],['#d2b567','#c3a457'],['#f1f6fa','#e4edf4']][env.s];
function bands(d){const [a,b]=GR(),k=Math.round(d/STEP),c=k%2?a:mix(a,b,.5),as=env.s===3?'#8b8b98':'#737080',sh=env.s===3?'#dfe7ee':'#cdbd98',L=[[-5.6,-5.2,0,0,as],[-5.2,-4.95,0,0,WH],[-4.95,-.13,0,0,as],[-.13,.13,0,0,k%3?'#ffd24a':as],[.13,4.95,0,0,as],[4.95,5.2,0,0,WH],[5.2,5.6,0,0,as],[5.6,8,0,-.04,sh],[-8,-5.6,-.04,0,sh]];
  const side=(s,l)=>{for(const [x,y,p,q,c] of l)L.push(s>0?[x,y,p,q,c]:[-y,-x,q,p,c])},up=(m,n)=>[[8,20,-.04,m*.3,c],[20,44,m*.3,m,k%2?b:a],[44,110,m,n,mix(b,'#4f8a5a',env.s===3?.05:.18)]];
  if(TH===4){side(-sg,up(4,17));side(sg,[[8,10.5,-.04,-3.2,'#c2b191'],[10.5,14,-3.2,-5.9,'#a8977c'],[14,26,-5.9,-7.2,'#f0dba6']])}
  else if(TH===5){side(1,up(5,26));side(-1,up(3,22))}
  else{const F=[['#9fd6e0','#a6dc86','#8fcf72'],['#86cf62','#74c257','#98d872'],['#f0c84c','#e6b93e','#dca93a'],['#f4f8fb','#e6eef4','#dde7ee']][env.s],r=Math.floor(d/25);for(const s of [1,-1])side(s,[[8,10,-.04,-.3,c],...[0,1,2].flatMap(i=>{const x=10+i*22,z=k%5===0?a:F[(r+i+(s>0?1:0))%3];return[[x,x+20.6,-.3,-.3,z],[x+20.6,x+22,-.3,-.3,a]]}),[76,110,-.3,2,c]])}
  return L}
function ground(d0){const N=[],C=[],X=[],c=new T.Color;for(let d=d0;d<d0+CH;d+=STEP){const e=d+STEP,a=f(d),b=f(e),p=h(d),q=h(e);for(const [u,v,y,w,col] of bands(d)){c.set(col);const A=[a+u,p+y,-d],Z=[a+v,p+w,-d],G=[b+u,q+y,-e],H=[b+v,q+w,-e];for(const t of [A,Z,H,A,H,G]){X.push(...t);N.push(0,1,0);C.push(c.r,c.g,c.b)}}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(X),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3));return new T.Mesh(g,LIT)}
/* ---------- 길가 ---------- */
const gy=(u,d)=>{const a=Math.abs(u);for(const [x,y,p,q] of bands(d))if(u>=x&&u<=y)return h(d)+p+(q-p)*(u-x)/(y-x);return h(d)+(a>110?8:0)};
const ball=(b,x,y,z,r,s,t,c,o)=>b.add(LOW,x,y,z,r,s,t,c,o);
const shade=(b,x,y,z,r)=>b.cyl(x,y+.02,z,r,.02,mix(GR()[1],'#33502f',.35),r,{},9);
function tree(b,x,y,z,s,i,c=TREE[env.s][i%4]){shade(b,x+.5*s,y,z+.3*s,1.3*s);b.cyl(x,y-.3,z,.24*s,2*s,DW,.17*s,{},6);ball(b,x,y+2.9*s,z,1.35*s,1.45*s,1.3*s,c);ball(b,x+.75*s,y+2.3*s,z+.2*s,.9*s,.85*s,.9*s,mix(c,['#3f8057','#2c6a44','#8a4a26','#a9bccb'][env.s],.2));ball(b,x-.65*s,y+2.4*s,z,.95*s,.95*s,.9*s,mix(c,'#ffffff',.12))}
function pine(b,x,y,z,s,i){const c=env.s===3?'#dbe7ee':['#4f9a62','#3f8a58','#5a8a4e'][i%3];shade(b,x+.4*s,y,z+.3*s,1.2*s);b.cyl(x,y-.3,z,.2*s,1.5*s,DW,.16*s,{},6);for(let k=0;k<3;k++)b.cyl(x,y+(1+k*1.15)*s,z,(1.45-k*.36)*s,1.7*s,mix(c,'#ffffff',k*.07),.05,{},8)}
function home(b,x,y,z,a,w,r){b.box(x,y-1,z,6,4.6,5,w,.05,{y:a});b.tri(x-Math.sin(a)*2.9,y+3.6,z-Math.cos(a)*2.9,7,2.4,5.8,r,{y:a});const q=(u,v,yy,...k)=>b.box(x+Math.cos(a)*u+Math.sin(a)*v,y+yy,z-Math.sin(a)*u+Math.cos(a)*v,...k);q(-1.5,2.52,1.2,1.5,1.4,.08,phase()===2?'#ffe2a0':'#a9cfe0',.02,{y:a,g:phase()===2?1:0});q(1.4,2.52,0,1.1,2.3,.08,'#8a5a45',.02,{y:a})}
function side(b,d0,n){const r=rng(n*977+TH*13+(sg>0?5:0)),at=(u,d)=>[f(d)+u,gy(u,d),-d],inn=d=>d>-40&&d<LEN+80;
  // 가로수: 봄에는 벚꽃길
  for(let d=d0+6;d<d0+CH;d+=TH===6?25:16)for(const s of [-1,1]){if(TH===4&&s===sg)continue;const e=d+(s>0?5:0);if(TH===5&&e%3>1)continue;tree(b,...at(s*(10.4+r()),e),1.15+r()*.35,n+(d|0),env.s===0?['#f8bcd0','#fad0de','#f5abc4'][(e|0)%3]:undefined)}
  // 난간과 전봇대
  for(let d=d0;d<d0+CH;d+=5)for(const s of [-1,1]){if(TH===6&&s*(Math.floor(d/150)%2?1:-1)>0)continue;const [x,y,z]=at(s*7.7,d),[X,Y,Z]=at(s*7.7,d+5),l=Math.hypot(X-x,Z-z);b.box(x,y,z,.18,1,.18,WH,.02);b.box((x+X)/2,(y+Y)/2+.62,(z+Z)/2,.1,.26,l+.1,s>0?'#f3ead9':WH,.02,{y:Math.atan2(X-x,Z-z),x:-Math.atan2(Y-y,l)})}
  const lamp=d0+25;{const s=TH===4?-sg:n%2?1:-1,[x,y,z]=at(s*8.6,lamp);b.cyl(x,y,z,.1,6,INK,.08,{},6);b.box(x-s*.9,y+5.9,z,2,.1,.14,INK,.02);ball(b,x-s*1.8,y+5.75,z,.34,.2,.3,'#ffe9a8',{g:1})}
  const spread=(k,a,z,g)=>{for(let i=0;i<k;i++){const s=r()<.5?-1:1;if(TH===4&&s===sg)continue;const u=s*(a+r()*(z-a)),d=d0+r()*CH;g(...at(u,d),r(),i)}};
  if(TH===4){spread(9,16,46,(x,y,z,q,i)=>(i%3?tree:pine)(b,x,y,z,1.4+q*.7,i+n));spread(3,60,95,(x,y,z,q,i)=>ball(b,x,y-6,z,18+q*10,16+q*9,16,mix(GR()[1],'#5f9f6a',env.s===3?.05:.25)));
    for(let i=0;i<3;i++){const [x,,z]=at(sg*(13+r()*6),d0+r()*CH);ball(b,x,h(d0)-6.2,z,1+r(),.8+r()*.6,1,'#a39d96')}
    if(n%4===1){const [x,,z]=at(sg*(48+r()*40),d0+20);b.box(x,-8.1,z,5,1.5,2,WH,.3,{y:r()*3});b.cyl(x,-7,z,.08,4.6,DW,.06,{},6);b.tri(x,-5.8,z,2.8,3.6,.06,n%8===1?'#ffe3ea':'#f6c945',{y:r()})}
    if(n%7===3){const [x,,z]=at(sg*110,d0);ball(b,x,-11,z,18,9,12,'#8fa98a');b.cyl(x,-3,z,1.5,10,WH,1.1,{},12);b.cyl(x,2,z,1.4,2,'#d2455a',1.25,{},12);b.cyl(x,7,z,.9,1.4,'#ffe98a',.9,{g:1},10);b.cyl(x,8.4,z,1.3,1.1,'#d2455a',.05,{},10)}
    if(n%8===5){const d=d0+25,[x,y,z]=at(-sg*17,d);home(b,x,y,z,sg>0?Q:-Q,'#fff3e0','#4f9fb5');const [X,Y,Z]=at(-sg*12,d+5);b.cyl(X,Y,Z,.06,2.6,WH,.06,{},6);b.cyl(X,Y+2.3,Z,1.5,.6,'#d2455a',.08,{},8);b.cyl(X,Y,Z,.6,1,WD,.6,{},8)}}
  if(TH===5){spread(26,13,60,(x,y,z,q,i)=>(i%2?pine:tree)(b,x,y,z,1.5+q*.9,i+n));spread(4,70,100,(x,y,z,q)=>ball(b,x,y-8,z,20+q*12,24+q*14,18,mix(GR()[1],'#3f7a55',env.s===3?.08:.4)));
    if(n%5===2){const [x,y,z]=at(13,d0+22),H='#c58a55';ball(b,x,y+1.5,z,.55,.6,1,H);for(const i of [-.25,.25])for(const j of [-.6,.6])b.cyl(x+i,y,z+j,.09,1.3,H,.09,{},5);b.cyl(x-.3,y+1.7,z+.6,.2,1.1,H,.15,{z:.4},6);ball(b,x-.8,y+2.9,z+.7,.42,.32,.3,H);for(const i of [-.15,.15])b.cyl(x-.65,y+3.1,z+.7+i,.04,.8,'#f0dcc0',.03,{x:i*3},5)}
    if(n%7===4){const [x,y,z]=at(-18,d0+25);home(b,x,y,z,Q,'#b9804f','#7a5238')}
    for(let i=0;i<5;i++){const [x,y,z]=at((r()<.5?-1:1)*(9+r()*3),d0+r()*CH);ball(b,x,y+.2,z,.6+r()*.5,.5,.6,['#a39d96','#8f8b88'][i%2])}}
  if(TH===6){spread(2,84,104,(x,y,z,q,i)=>ball(b,x,y-5,z,22+q*12,13+q*10,16,mix(GR()[1],'#5f9f6a',env.s===3?.05:.25)));
    for(const s of [-1,1]){const [x,y,z]=at(s*9.4,d0+12);if(s>0){b.cyl(x,y,z,.14,8.5,'#a08a78',.1,{},6);b.box(x,y+7.4,z,2.6,.14,.14,'#a08a78',.02)}}
    if(n%3===0){const s=n%2?1:-1,[x,y,z]=at(s*20,d0+30);home(b,x,y,z,s>0?-Q:Q,['#f7e7c8','#f3d9c0','#e6efe0'][n%3],['#b5694e','#5f7f98','#a8603f'][(n/3|0)%3]);tree(b,x+s*1,y,z+6,1.5,n)}
    if(n%3===1){const s=n%2?-1:1,[x,y,z]=at(s*17,d0+15);b.cyl(x,y,z,.08,2.6,WD,.07,{},5);b.box(x,y+1.7,z,2.2,.16,.16,WD,.03);b.box(x,y+1,z,.9,1.1,.4,'#5a86d6',.1);ball(b,x,y+2.7,z,.4,.42,.4,'#f6e3b8');b.cyl(x,y+2.95,z,.8,.08,'#ecca82',.8,{},10);b.cyl(x,y+3,z,.42,.4,'#ecca82',.3,{},10)}
    if(n%4===2)for(let i=0;i<3;i++){const [x,y,z]=at(-(15+i*5),d0+12+i*9);b.box(x,y+.8,z,1,1.1,2,WH,.25);b.box(x-.02,y+1.2,z+.3,1.04,.5,.7,INK,.2);ball(b,x+.1,y+1.9,z+1.3,.4,.42,.45,WH);ball(b,x+.1,y+1.75,z+1.65,.28,.22,.2,'#f5b8bd');for(const p of [-.35,.35])for(const q of [-.7,.7])b.box(x+p,y,z+q,.24,.9,.24,WH,.05)}
    if(n%5===3){const [x,y,z]=at(26,d0+24);for(let i=0;i<2;i++)b.cyl(x+i*7,y-2.2,z+5,2.6,11,'#e4f1f2',2.6,{x:-Q},14)}}
  // 하늘에 뜬 열기구
  if(n%9===4){const x=f(d0)+(TH===4?-sg:1)*40,y=34;ball(b,x,y,-d0,6,7,6,['#d2455a','#f6c945','#5a86d6'][n%3]);b.cyl(x,y-5.8,-d0,5.95*.55,2.4,WH,5.95*.72,{},10);b.box(x,y-10,-d0,2,1.6,2,WD,.1);for(const i of [-.8,.8])b.cyl(x+i,y-8.6,-d0,.05,3.4,INK,.05,{},4)}
}
/* ---------- 조각을 필요한 만큼만 만들고 지나온 것은 지운다 ---------- */
const chunks=new Map;
function near(d,all){const a=Math.floor((d-50)/CH),z=Math.floor((d+SEE)/CH);let made=0;for(const [n,g] of chunks)if(n<a||n>z){root.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});chunks.delete(n)}
  for(let n=a;n<=z;n++)if(!chunks.has(n)&&(all||!made)){made++;const g=new T.Group,b=new B;side(b,n*CH,n+50);g.add(ground(n*CH));g.add(new T.Mesh(B.merge(b.a),LIT));if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));chunks.set(n,g);root.add(g)}}
/* ---------- 바다, 이정표, 하트, 마주 오는 차 ---------- */
const sea=new T.Mesh(new T.PlaneGeometry(700,700),new T.MeshLambertMaterial({color:'#4fb3cf'}));sea.rotation.x=-Q;root.add(sea);
const foam=[0,1].map(()=>{const q=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5}));q.rotation.x=-Q;root.add(q);return q});
const extra=new T.Group;root.add(extra);
const board=(t,w,hh,bg='#2f7d5b')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*hh/w);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,c.height);x.strokeStyle='#fff';x.lineWidth=12;x.strokeRect(14,14,484,c.height-28);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`${Math.round(c.height*.5)}px Jua,sans-serif`;x.fillText(t,256,c.height/2+6,440);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,hh),new T.MeshBasicMaterial({map:m,side:T.DoubleSide}))};
const part=fn=>{const b=new B;fn(b);const g=new T.Group;g.add(new T.Mesh(B.merge(b.a),LIT));if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));return g};
const wheels=(b,x,r=.5)=>{for(const i of [-x,x])for(const j of [-1,1])b.cyl(i,r-.14,j*1.2,r,.28,INK,r,{x:Q},12)};
const KINDS=[b=>{b.box(0,.4,0,4.8,.9,2.4,'#e9577a',.3);b.box(-.3,1.2,0,2.7,.9,2.1,'#cfe6ef',.3);b.box(-.3,1.95,0,2.3,.16,1.9,'#e9577a',.08);wheels(b,1.5);for(const j of [-.8,.8])ball(b,2.4,.9,j,.1,.2,.24,'#fff3b8',{g:1})},
  b=>{b.box(-.9,.5,0,4.6,2.6,2.5,'#f6c945',.15);b.box(2.1,.5,0,1.7,1.9,2.4,'#5a86d6',.25);b.box(2.5,1.4,0,1,.8,2.2,'#cfe6ef',.15);wheels(b,1.8,.55);for(const j of [-.8,.8])ball(b,2.95,.95,j,.1,.2,.24,'#fff3b8',{g:1})},
  b=>{b.box(0,.5,0,7.6,2.9,2.6,'#6fb57f',.35);b.box(0,1.7,0,7.2,1,2.66,'#cfe6ef',.1);b.box(0,3.3,0,7.2,.2,2.4,WH,.1);wheels(b,2.5,.58);for(const j of [-.8,.8])ball(b,3.8,1,j,.1,.22,.26,'#fff3b8',{g:1})},
  b=>{b.box(0,.45,0,3.9,1.5,2.2,'#fff4e0',.6);b.box(.1,1.15,0,3.5,.75,2.24,'#a9cfe0',.3);wheels(b,1.2,.46);for(const j of [-.7,.7])ball(b,1.95,.95,j,.1,.2,.2,'#fff3b8',{g:1})}];
let cars=null,hearts=[],heartGeo=null;const SPAN=LEN+500;
export const carAt=(i,now)=>LEN+220-((now/1000*(11+i%3*1.6)+i*SPAN/6+i*i*31)%SPAN);
export let got=0;export const total=()=>hearts.length;
export function open(theme,back,name){TH=theme;sg=back?1:-1;P=back?[2.1,4.4,1]:[.4,1.9,3];got=0;root.visible=true;sea.visible=TH===4;for(const q of foam)q.visible=TH===4;extra.traverse(o=>{if(o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}});extra.clear();
  for(const d of [140,480,820]){const g=part(b=>{for(const i of [-1.9,1.9])b.cyl(i,0,0,.09,3.6,'#b9bcc8',.09,{},6)}),m=board(`${name} ${Math.round((LEN-d)/10)*10}m`,5,1.5,back?'#3565b5':'#2f7d5b');m.position.set(0,3.4,.12);g.add(m);g.position.set(f(d)+9.2,gy(9.2,d),-d);extra.add(g)}
  {const d=LEN-6,g=part(b=>{for(const i of [-7,7])b.cyl(i,0,0,.28,7.4,WD,.24,{},10);b.box(0,6.9,0,15.4,.3,.5,WD,.08);for(let i=0;i<14;i++)ball(b,-6.5+i,6.75-Math.sin((i+.5)/14*Math.PI)*.5,.3,.16,.18,.16,['#ffe98a','#ffb3c7','#a9dcff'][i%3],{g:1})}),m=board(back?`${name} 도착`:`어서 와요, ${name}`,9,1.7,'#d2355a');m.position.set(0,8.1,.1);g.add(m);g.position.set(f(d),h(d),-d);g.rotation.y=-ang(d);extra.add(g)}
  if(!cars)cars=KINDS.concat(KINDS.slice(0,2)).map(part);for(const c of cars)extra.add(c);
  if(!heartGeo){const b=new B;b.heart(0,0,-.15,.55,.3,'#ff5f8d');heartGeo=B.merge(b.a)}hearts=[];const r=rng(TH*31+(back?7:1));for(let i=0;i<20;i++){const d=95+i*50+r()*16,u=(i%4===3?-1:1)*(1+r()*3),m=new T.Mesh(heartGeo,GLOW);m.userData={d,u};m.position.set(f(d)+u,h(d)+1.5,-d);extra.add(m);hearts.push(m)}
  near(0,true)}
export function close(){root.visible=false;for(const g of chunks.values()){root.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}chunks.clear()}
// 해마다 새로 만드는 것 없이 차 둘레만 움직인다. 부딪힌 차가 있으면 그 번호를 돌려준다
export function step(d,u,t,now){near(d);sea.position.set(f(d)+sg*100,-6.35+Math.sin(t*.001)*.12,-d-120);foam.forEach((q,i)=>{q.scale.set(.7,240,1);q.position.set(f(d+60)+sg*(21+i*3+Math.sin(t*.0011+i*2)*1.2),-6.15,-d-60);q.rotation.z=-ang(d+30)*.5;q.material.opacity=.35+.2*Math.sin(t*.0011+i*2)});
  let hit=-1;cars.forEach((c,i)=>{const e=carAt(i,now);c.visible=e>d-40&&e<d+SEE&&e>-60;if(!c.visible)return;c.rotation.order='YZX';c.position.set(f(e)-2.7,h(e)+.02,-e);c.rotation.set(0,-Q-ang(e),-pit(e));if(Math.abs(e-d)<4.6&&Math.abs(-2.7-u)<2.3)hit=i});
  let n=0;for(const m of hearts){if(!m.visible)continue;m.rotation.y=t*.003;const q=m.userData;if(Math.abs(q.d-d)<2.6&&Math.abs(q.u-u)<2){m.visible=false;got++;n++}}
  return{hit,heart:n}}
