// 우리 집 꾸미기의 전원주택: 방 세 개의 벽과 바닥, 문, 지붕 덮인 겉모습, 돌담과 대문, 뒷산
// 땅의 가운데가 (0,0). 땅 좌표(칸)에서 x는 18, z는 13을 뺀다.
import {T,B,LIT,GLOW,wallHex,wallTex,floorTex,mix,phase,env} from './models.js?v=13';
const C=CORE,H=6,Q=Math.PI/2,WH=6.5;
export const house=new T.Group,ext=new T.Group,around=new T.Group;
const shells=[new T.Group,new T.Group,new T.Group,new T.Group],yardG=new T.Group;house.add(...shells,yardG);
export const MATS=[0,1,2,3].map(()=>LIT.clone());                    // 방마다 불을 켜고 끌 수 있게 재질을 따로 둔다
export const walls=[];const keys=[],tint=[[],[],[],[]];
export const ctr=r=>[C.OFF[r][0]+C.SZ[r][0]/2-18,C.OFF[r][1]+C.SZ[r][1]/2-13];
const inner=(r,d)=>r===0?d===1||d===3:r===1?d===1:d===3;             // 방과 방 사이의 벽
export const wz=(r,d)=>inner(r,d)?-H+.1:-H;
const lam=(c,map,r)=>{const m=new T.MeshLambertMaterial({color:c,map:map||null});m.userData.c=new T.Color(c);if(r!==undefined)tint[r].push(m);return m};
const box=(g,x0,x1,y0,y1,z0,z1,m,cast)=>{const q=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);q.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);q.castShadow=!!cast;q.receiveShadow=true;g.add(q);return q};
const face=(g,x0,x1,y0,y1,z,m)=>{const p=new T.PlaneGeometry(x1-x0,y1-y0),u=p.attributes.uv,a=p.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(a.getX(i)+(x0+x1)/2+6)/12,(a.getY(i)+(y0+y1)/2)/WH);const q=new T.Mesh(p,m);q.position.set((x0+x1)/2,(y0+y1)/2,z);q.receiveShadow=true;g.add(q)};
const drop=g=>{g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});g.clear()};
export function shell(s){
  for(let r=0;r<4;r++){const R=s.rm[r],k=[R.w,R.c,R.f,r===3&&R.f===0?env.s:''].join();if(keys[r]===k)continue;keys[r]=k;const G=shells[r],[cx,cz]=ctr(r),[W,D]=C.SZ[r];drop(G);tint[r].length=0;G.position.set(cx,0,cz);
    const t=floorTex(R.f,r===3);if(r===3)t.repeat.set(9,3.5);const fl=new T.Mesh(new T.PlaneGeometry(W,D),lam('#fff',t,r));fl.rotation.x=-Q;fl.receiveShadow=true;G.add(fl);if(r===3)continue;
    for(let i=walls.length-1;i>=0;i--)if(walls[i].r===r)walls.splice(i,1);
    const mat=lam('#fff',wallTex(R.w,R.c),r),hex=wallHex(R.c),cap=lam('#fffaf1',null,r),out=lam('#f3ead9',null,r),wd=lam('#dcb083',null,r),wd2=lam('#b98556',null,r);
    for(let d=0;d<4;d++){const g=new T.Group,full=new T.Group,stub=new T.Group;g.rotation.y=d*Q;g.add(full,stub);G.add(g);
      const inn=inner(r,d),z=wz(r,d),bz=inn?-H:-H-.34,door=C.DOORS.filter(q=>q[0]===r&&q[1]===d).map(q=>q[2]-6),sh=inn?1.5:.42;
      // 집 모서리는 바깥벽끼리 맞닿게 늘인다
      const eL=!inn&&(d===0&&r===2||d===2&&r===1)?.34:0,eR=!inn&&(d===0&&r===1||d===2&&r===2)?.34:0;
      let segs=[[-6,6]];for(const a of door)segs=segs.flatMap(([p,q])=>[[p,a],[a+2,q]]);
      for(const [p,q] of segs){const P=p===-6?p-eL:p,X=q===6?q+eR:q;
        face(full,p,q,0,WH,z+.002,mat);box(full,P,X,0,WH+.06,bz,z,out,true);box(full,p,q,0,.34,z,z+.08,cap);box(full,p,q,WH-.14,WH-.02,z,z+.1,cap);
        if(R.w===3){box(full,p,q,.34,2.1,z,z+.05,wd);box(full,p,q,2.1,2.26,z,z+.14,wd2)}
        face(stub,p,q,0,sh,z+.002,mat);box(stub,P,X,0,sh,bz,z,out,true);box(stub,P,X,sh,sh+.1,bz-.02,z+.04,cap)}
      for(const a of door){face(full,a,a+2,5.1,WH,z+.002,mat);box(full,a,a+2,5.1,WH+.06,bz,z,out,true);box(full,a,a+2,WH-.14,WH-.02,z,z+.1,cap)}
      walls.push({r,d,inn,full,stub,x:cx,z:cz,on:true})}}
}
// 카메라 쪽 벽은 낮추고, 방과 방 사이 벽은 그 방을 볼 때만 세운다
export function cut(cam,focus){let ch=false;for(const w of walls){const nx=Math.sin(w.d*Q),nz=Math.cos(w.d*Q),dist=(cam.x-w.x)*nx+(cam.z-w.z)*nz+H,on=dist>.5&&(!w.inn||focus===w.r);if(on!==w.on||w.full.visible!==on){w.on=on;w.full.visible=on;w.stub.visible=!on;ch=true}}return ch}
export const up=(r,d)=>walls.find(w=>w.r===r&&w.d===d)?.on;
export function tintRooms(f){for(let r=0;r<4;r++){const c=f(r);MATS[r].color.copy(c);for(const m of tint[r])m.color.copy(m.userData.c).multiply(c)}}

/* ---------- 문 ---------- */
const solid=(f,mat=LIT)=>{const b=new B;f(b);const g=new T.Group,m=new T.Mesh(B.merge(b.a),mat);m.castShadow=m.receiveShadow=true;g.add(m);if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));return g};
export const doors=[];
function addDoor(x,z,ry,col,to,gate){const g=new T.Group;g.position.set(x,0,z);g.rotation.y=ry;house.add(g);const P=[];
  if(!gate){g.add(solid(b=>{for(const i of [-1,1])b.box(i*1,0,0,.16,5.1,.42,'#fffaf1',.03);b.box(0,5,0,2.16,.18,.42,'#fffaf1',.03)}));
    const p=new T.Group;p.position.x=-.92;p.add(solid(b=>{b.box(.92,.04,0,1.82,4.9,.12,col,.03);for(const y of [.5,2.7])b.box(.92,y,0,1.3,1.7,.16,mix(col,'#ffffff',.14),.03);for(const s of [-1,1])b.ball(1.65,2.3,s*.13,.09,.09,.09,'#f2c14b')}));g.add(p);P.push([p,-1.45])}
  else for(const i of [-1,1]){const p=new T.Group;p.position.x=i*1.55;p.add(solid(b=>{for(let k=0;k<5;k++)b.box(-i*(.17+k*.3),.14,0,.25,1.75+(k%2)*.02,.09,'#b9794a',.02);for(const y of [.4,1.4])b.box(-i*.77,y,i<0?-.07:-.07,1.5,.13,.07,'#3b333d',.02)}));g.add(p);P.push([p,i*1.35])}
  const D={g,P,x,z,t:0,to,gate,hold:0};g.userData.door=D;doors.push(D)}
addDoor(-6,-4,Q,'#d9a877',[[11,8],[12,8]]);addDoor(6,-4,Q,'#d9a877',[[23,8],[24,8]]);addDoor(0,-1,0,'#3f8f8a',[[17,11],[17,12]]);addDoor(0,13.95,0,'',null,true);
export function swing(av,now,dt){let mv=false,sound=null;for(const d of doors){const n=d.hold>now||av.some(a=>a.g.visible&&a.path.length+(a.end?1:0)>0&&Math.hypot(a.x-d.x,a.z-d.z)<2.6)||av.some(a=>a.g.visible&&Math.hypot(a.x-d.x,a.z-d.z)<1.3),to=n?1:0;if(d.t!==to){if(d.t===0)sound='open';d.t=to?Math.min(1,d.t+dt*.0045):Math.max(0,d.t-dt*.003);if(d.t===0)sound='shut';for(const [p,a] of d.P)p.rotation.y=a*(1-(1-d.t)**2);mv=true}}return[mv,sound]}

/* ---------- 마당 둘레: 마루, 디딤돌, 돌담 ---------- */
{
  const wood=floorTex(1,true);wood.repeat.set(3,.6);const dk=new T.Mesh(new T.BoxGeometry(12,.06,2.3),new T.MeshLambertMaterial({map:wood}));dk.position.set(0,-.012,.18);dk.receiveShadow=true;yardG.add(dk);
  yardG.add(solid(b=>{for(let i=0;i<7;i++)b.cyl((i%2?.35:-.3),0,2.3+i*1.72,.72,.035,i%2?'#cfccc4':'#bdbab4',.68,{y:i},9)}));
  const ST=['#b7b1a8','#a39d96','#c9c1b3','#938f8c','#bfb4a2'];let n=3;const rnd=()=>(n=(n*16807)%2147483647)/2147483647;
  const row=(b,x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L;for(let y=0;y<3;y++){let p=y%2*.5;while(p<L-.3){const w=[.9,1.2,1.5][rnd()*3|0],q=Math.min(w,L-p);b.box(x0+ux*(p+q/2),y*.46-.02,z0+uz*(p+q/2),q-.05,.47,.72,ST[rnd()*5|0],.13,{y:-Math.atan2(uz,ux)});p+=w}}};
  const back=solid(b=>{row(b,-18.9,-1.2,-18.9,13.6);row(b,18.9,-1.2,18.9,13.6)}),front=solid(b=>{row(b,-19.2,13.95,-2,13.95);row(b,2,13.95,19.2,13.95);for(const i of [-1,1]){b.box(i*1.95,0,13.95,.75,1.75,.85,'#cfc8ba',.08);b.box(i*1.95,1.75,13.95,.34,.46,.34,'#ffe9a8',.04,{g:1});b.box(i*1.95,2.2,13.95,.5,.09,.5,'#3b333d',.03)}});yardG.add(back,front);
  // 정문을 알아보기 쉽게: 문 위의 화환, 양쪽 등, 현관 매트
  yardG.add(solid(b=>{b.box(0,.03,.35,2.3,.05,1.2,'#d9805a',.03);b.box(0,.06,.35,2,.03,.9,'#f2c9a0',.02);for(const i of [-1,1]){b.box(i*1.5,3.3,-.62,.3,.5,.28,'#3b333d',.04);b.box(i*1.5,3.36,-.6,.2,.38,.3,'#ffe9a8',.03,{g:1})}}));
  // 담 밖 수국과 덤불
  yardG.add(solid(b=>{for(const [x,z,k] of [[-4.4,15.1,1],[-6.2,15,0],[-15,15.1,1],[-17.4,15,0],[5.2,15.1,0],[11,15,1],[16.6,15.1,0],[-20,10,0],[-20.1,4,1],[20.1,8,0],[20,1,1]]){for(let i=0;i<5;i++)b.ball(x+Math.cos(i*1.26)*.5,.42+(i%2)*.18,z+Math.sin(i*1.26)*.35,.5,.42,.45,i%2?'#6fae66':'#5b9a58');if(k)for(let i=0;i<7;i++)b.ball(x+Math.cos(i*2.4)*.55,.85+(i%3)*.12,z+Math.sin(i*2.4)*.42,.21,.19,.21,['#fdfdf4','#cfe0ff','#f7d3e2'][i%3])}}));
}
/* ---------- 지붕 덮인 겉모습 ---------- */
export const pane=new T.MeshLambertMaterial({color:'#a9cfe0'});   // 밤에 집 안 불이 켜져 있으면 노랗게 빛난다
const roof=new T.Group,skin=new T.Group;ext.add(skin,roof);
// 눈 쌓인 지붕: 처마 쪽만 기와가 보인다
const snow=sh=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.drawImage(sh.image,0,0);x.fillStyle='#f7fbff';x.beginPath();x.moveTo(0,0);x.lineTo(256,0);x.lineTo(256,214);for(let i=7;i>=0;i--)x.quadraticCurveTo(i*32+16,i%2?244:226,i*32,i%8?[204,218,210][i%3]:214);x.fill();const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t};
const own=(f,g)=>{const m=solid(f);g.add(m);return m};
const shingle=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#94714f';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){x.fillStyle=['#b28c66','#a98259','#bb9670','#a67d58'][(i*5+j*3+20)%4];x.fillRect(i*36+(j%2)*18+1,j*32+2,34,29)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
const snowy=snow(shingle),slopes=[],slope=(g,w,l,x,y,z,ry,a)=>{const t=shingle.clone(),t2=snowy.clone();t.repeat.set(w/4,l/4);t2.repeat.set(w/8,1);const q=new T.Group,m=new T.Mesh(new T.BoxGeometry(w,.24,l),new T.MeshLambertMaterial({map:t}));slopes.push([m.material,t,t2]);m.castShadow=m.receiveShadow=true;m.position.z=l/2;q.add(m);const h=new T.Group;h.position.set(x,y,z);h.rotation.y=ry;q.rotation.x=a;h.add(q);g.add(h)};
{
  const W='#f6eedf',K='#4a4147',glass=[];
  const win=(b,x,y,w,h,z=-.66,n=2)=>{b.box(x,y-.12,z,w+.24,h+.24,.12,K,.02);glass.push([x,y+h/2,z+.05,w,h]);for(let i=1;i<n;i++)b.box(x-w/2+w/n*i,y,z+.1,.1,h,.05,K,.01);for(const i of [-1,1])b.box(x+i*(w/2-.3),y,z+.085,.5,h,.01,'#fbf7ee',0)};
  own(b=>{b.box(0,0,-7,36.6,6.35,12.6,W,.04);b.box(0,0,-7,36.8,.5,12.8,'#c9c1b3',.04);
    win(b,-3.7,.75,4,3.7);win(b,3.9,1.9,2.6,2.3);win(b,-12,1.9,4.6,2.4,-.66,3);win(b,12,.75,5.6,3.7,-.66,3);
    b.box(0,0,-.62,2.3,5.15,.14,'#fffaf1',.03);b.box(0,.04,-.55,1.9,4.9,.14,'#3f8f8a',.03);for(const y of [.5,2.7])b.box(0,y,-.5,1.35,1.7,.14,'#63aaa4',.03);b.ball(.72,2.3,-.38,.1,.1,.1,'#f2c14b');for(const i of [-1,1])b.box(i*1.5,3.3,-.5,.26,.44,.24,'#ffe9a8',.04,{g:1});
    for(const x of [-15.9,15.9])b.box(x,3.9,-.55,.3,.55,.3,K,.05);
    b.box(-17.9,0,-.45,.16,6.2,.16,K,.03);b.box(17.9,0,-.45,.16,6.2,.16,K,.03);
    for(const i of [-1,1])b.box(i*2.75,0,1.15,.5,5.5,.5,W,.05);b.box(0,5.35,1.15,6,.4,.5,W,.05);
    for(const i of [-1,1]){b.cyl(i*1.75,0,-.1,.3,.5,'#fbf7ee',.36);b.ball(i*1.75,.95,-.1,.46,.5,.46,'#5fa870')}
  },skin);
  for(const [x,y,z,w,h] of glass){const m=new T.Mesh(new T.BoxGeometry(w,h,.06),pane);m.position.set(x,y,z);skin.add(m)}
  own(b=>{b.tri(-18.2,6.3,-7.15,12.3,4.15,.3,W,{y:Q});b.tri(18.2,6.3,-7.15,12.3,4.15,.3,W,{y:Q});b.tri(0,5.7,1.05,5.9,2.1,.3,W);
    for(const z of [-.02,-13.98])b.box(0,5.72,z,38.4,.2,.24,K,.05);b.box(9,8,-9.4,1.3,3.6,1.3,'#c98a6a',.05);b.box(9,11.5,-9.4,1.55,.22,1.55,K,.04)},roof);
  const a=Math.atan2(4.85,7),l=Math.hypot(4.85,7)+.12;slope(roof,38.2,l,0,10.7,-7,0,a);slope(roof,38.2,l,0,10.7,-7,Math.PI,a);
  const p=Math.atan2(2.55,3.6),k=Math.hypot(2.55,3.6)+.08;for(const i of [-1,1])slope(roof,8.6,k,0,8.15,-2.3,i*Q,p);
}
// 겨울에는 담과 지붕에 눈이 쌓인다
const caps=solid(b=>{const W='#f6fbff';for(const x of [-18.9,18.9])b.box(x,1.34,6.2,.86,.2,15,W,.09);for(const i of [-1,1]){b.box(i*10.6,1.34,13.95,17.2,.2,.86,W,.09);b.box(i*1.95,2.27,13.95,.6,.14,.6,W,.06)}for(const [x,z] of [[-4.4,15.1],[-6.2,15],[-15,15.1],[-17.4,15],[5.2,15.1],[11,15],[16.6,15.1],[-20,10],[-20.1,4],[20.1,8],[20,1]])b.ball(x,.86,z,.8,.28,.62,W)});house.add(caps);
export function season(){const w=env.s===3;caps.visible=w;for(const [m,a,b] of slopes){m.map=w?b:a}gm.color.set(['#a9d888','#9fcf86','#cdb673','#eef4f9'][env.s]);for(const g of groups)grow(g)}
export const R={t:1,to:1};
export function roofStep(dt){if(R.t===R.to&&!R.now)return false;R.now=false;R.t=R.to>R.t?Math.min(1,R.t+dt/900):Math.max(0,R.t-dt/900);const k=R.t*R.t*(3-2*R.t);ext.visible=R.t>0;roof.position.y=(1-k)*26;roof.scale.setScalar(.2+.8*k);skin.scale.y=Math.max(.001,k);skin.visible=k>.06;return true}

/* ---------- 담 밖 풍경 ---------- */
const gm=new T.MeshLambertMaterial({color:'#9fcf86'}),groups=[];
// 계절마다 나무와 산의 색이 바뀐다
export const TREE=[['#8ecb6f','#f8bcd0','#7dbf66','#fad0de'],['#6fb064','#5c9f5d','#86bb62','#4f9160'],['#e0913f','#cf6238','#e6b84a','#b9803c'],['#eef4f9','#dfeaf2','#f6fafc','#d3e0ea']],HILL=[['#93cc78','#82c070','#a6d581','#78b568'],TREE[1],['#c9a052','#b98545','#d3ac5a','#a88a4a'],['#e6eef4','#d9e5ed','#f0f5f9','#cfdde8']];
export const tree=(b,x,z,s,i)=>{const c=TREE[env.s][i%4],dk=['#3f8057','#2c6a44','#8a4a26','#a9bccb'][env.s];b.cyl(x,0,z,.28*s,1.6*s,'#94643f',.2*s);b.ball(x,2.9*s,z,1.35*s,1.5*s,1.3*s,c);b.ball(x+.7*s,2.3*s,z+.3*s,.9*s,.85*s,.9*s,mix(c,dk,.18));b.ball(x-.6*s,2.4*s,z-.2*s,.95*s,.95*s,.9*s,mix(c,'#ffffff',.1))};
const grow=g=>{const q=solid(g[3]),m=g[0];m.children[0]?.geometry.dispose();m.clear();q.children[0].castShadow=false;m.add(q.children[0])};
export const near=new T.Group,hills=new T.Group;around.add(near,hills);
{const g=new T.Mesh(new T.CylinderGeometry(170,170,.2,48),gm);g.position.y=-.16;g.receiveShadow=true;hills.add(g);
  const lc=document.createElement('canvas');lc.width=64;lc.height=256;{const x=lc.getContext('2d');x.fillStyle='#737080';x.fillRect(0,0,64,256);x.fillStyle='#fbf7ef';x.fillRect(0,8,64,6);x.fillRect(0,242,64,6);x.fillStyle='#ffd24a';x.fillRect(0,125,42,6)}const t=new T.CanvasTexture(lc);t.wrapS=T.RepeatWrapping;t.repeat.set(12,1);t.colorSpace=T.SRGBColorSpace;const road=new T.Mesh(new T.PlaneGeometry(110,11),new T.MeshLambertMaterial({map:t}));road.name='lane';road.rotation.x=-Q;road.position.set(0,-.045,21);road.receiveShadow=true;near.add(road);
  const put=(x,z,f)=>{const m=new T.Group;m.position.set(x,0,z);(Math.hypot(x,z)>60?hills:near).add(m);groups.push([m,x,z,f]);grow(groups[groups.length-1])};
  for(const [cx,cz,l] of [[-12,-19,[[-6,0,1.4],[-1,-2,1.8],[4,1,1.2]]],[10,-20,[[-5,1,1.3],[0,-1,1.9],[5,1,1.5],[9,-3,1.7]]],[-27,-5,[[0,-6,1.7],[-2,0,1.3],[1,6,1.5]]],[27,-4,[[0,-7,1.5],[3,-1,1.8],[0,5,1.25]]],[-28,24,[[0,0,1.3],[-4,3,1.6]]],[28,25,[[0,0,1.5],[5,2,1.3]]]])put(cx,cz,b=>l.forEach(([x,z,s],i)=>tree(b,x,z,s,i+Math.abs(cx))));
  for(let i=0;i<14;i++){const a=i/14*6.283+.1,r=86+(i%3)*9;put(Math.sin(a)*r,-10+Math.cos(a)*r,b=>{b.ball(0,-2,0,30+(i%4)*4,17+(i*5%7)*1.9,20,HILL[env.s][i%4]);b.ball(14,-2,6,18,11+(i%3)*2,15,HILL[env.s][(i+1)%4]);})}
}
export function scenery(cam){const l=Math.hypot(cam.x,cam.z)||1;for(const [m,x,z] of groups){const far=Math.hypot(x,z);m.visible=(x*cam.x+z*cam.z)/l/far<(far>60?.35:.55)}}
