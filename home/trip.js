// 우리 집 꾸미기의 나들이: 자동차와 근교 세 곳(바다, 숲속 계곡, 읍내 시장). 걷는 칸과 앉는 곳은 core.js의 PLACES와 맞춘다
import {T,B,LIT,GLOW,floorTex,mix,env} from './models.js?v=11';
import {tree} from './house.js?v=11';
import {piece,castle} from './kit.js?v=11';
const Q=Math.PI/2,WD='#c98f5c',DW='#94643f',WH='#fbf7ef',GOLD='#f2c14b',INK='#3b333d';
const solid=(f,cast=true)=>{const b=new B;f(b);const g=new T.Group,m=new T.Mesh(B.merge(b.a),LIT);m.castShadow=cast;m.receiveShadow=true;g.add(m);if(b.g.length)g.add(new T.Mesh(B.merge(b.g),GLOW));return g};
const lam=(c,map)=>new T.MeshLambertMaterial({color:c,map:map||null});
const plane=(w,d,y,x,z,m)=>{const q=new T.Mesh(new T.PlaneGeometry(w,d),m);q.rotation.x=-Q;q.position.set(x,y,z);q.receiveShadow=true;return q};
/* ---------- 지붕 없는 작은 차: 앞이 +x ---------- */
export const car=solid(b=>{const M='#73c6ba',D='#4f9f95';b.box(0,.42,0,5.5,.62,2.7,M,.26);b.box(1.85,.86,0,1.7,.42,2.56,M,.2);b.box(-2.05,.86,0,1.3,.5,2.56,M,.2);for(const i of [-1,1]){b.box(-.3,.9,i*1.22,2.5,.42,.24,M,.1);b.box(-.95,.8,i*.6,.34,1.15,.95,'#f6ead7',.15,{x:0,z:.12});b.box(-.4,.72,i*.6,.95,.3,.95,'#f6ead7',.12);b.ball(2.72,.95,i*.86,.1,.22,.22,'#fff3b8',{g:1});b.ball(-2.72,.95,i*.9,.07,.15,.18,'#d2455a');for(const x of [-1.75,1.75]){b.cyl(x,.28,i*1.34,.56,.3,INK,.56,{x:Q});b.cyl(x,.25,i*1.38,.3,.36,'#e9ebf1',.3,{x:Q})}}
  b.box(.92,1.2,0,.08,.95,2.3,'#cfeaf5',.03,{z:.28});b.box(.79,2.1,0,.12,.1,2.44,WH,.04);b.ring(.42,1.35,-.6,.3,.05,INK,{y:Q,z:.3});b.box(2.78,.42,0,.2,.26,2.5,WH,.09);b.box(-2.78,.42,0,.2,.26,2.5,WH,.09);b.box(-2.05,1.36,-.35,.75,.5,1.1,'#c9784a',.1);b.box(-2.05,1.86,-.35,.5,.3,.7,'#f59ab4',.1);b.heart(2.9,.72,0,.16,.03,'#d2455a',{y:Q});b.box(0,.62,1.36,5,.09,.03,D,.01);b.box(0,.62,-1.36,5,.09,.03,D,.01)});
// 움직이는 차는 그림자를 다시 그리지 않고 밑에 납작한 그림자를 깔아 둔다
car.children[0].castShadow=false;{const s=new T.Mesh(new T.PlaneGeometry(6,3.5),new T.MeshBasicMaterial({color:'#2a1a14',transparent:true,opacity:.22,depthWrite:false}));s.rotation.x=-Q;s.position.y=.03;car.add(s)}
export const SEAT=[[-.45,.98,-.6],[-.45,.98,.6]];
export const PARK=[[6.5,17.4,0],[11,9.5,Math.PI]];                     // 집 앞과 근교에서 차가 서는 곳
/* ---------- 근교 ---------- */
const stone=(b,x,z,r,i)=>b.ball(x,r*.25,z,r,r*.62,r*.85,['#b7b1a8','#a39d96','#c9c1b3','#9a98a5'][i%4],{y:i});
const gift={4(b){b.ball(0,.12,0,.3,.16,.26,'#ffd3c2');for(let i=-2;i<3;i++)b.box(i*.09,.2,.1-Math.abs(i)*.03,.03,.08,.3,'#f59a8a',.01,{y:i*.25});b.ball(.5,.08,.25,.16,.1,.14,WH)},5(b){for(const [x,z] of [[0,0],[.35,.15],[.1,.4]]){b.ball(x,.16,z,.15,.18,.15,'#c9884a');b.ball(x,.28,z,.17,.09,.17,'#7d5338')}},6(b){b.cyl(0,0,0,.2,1.6,DW,.07);b.ball(0,1.9,0,.4,.44,.4,'#ffcf8a',{g:1});b.cyl(0,2.25,0,.16,.1,INK)}};
const make={
  4(g){const sand=lam('#fff',floorTex(5,true));sand.map.repeat.set(12,8);g.add(plane(160,60,0,0,26.8,sand));
    const slope=plane(160,5,-.22,0,-5.2,lam('#e6cf95'));slope.rotation.x=-Q-.1;g.add(slope);
    const sea=plane(360,220,-.3,0,-114,lam('#4fb3cf'));g.add(sea);const foam=[0,1,2].map(i=>{const q=plane(150,.55-i*.1,-.2,0,-5.5-i*2.6,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75-i*.2}));g.add(q);return q});
    g.add(solid(b=>{
      for(let i=0;i<13;i++)b.box(8.5,-.06,-3.1-i*.66,3,.12,.6,i%2?WD:'#b9804f',.03);for(const z of [-4,-7,-10.6])for(const i of [-1,1])b.cyl(8.5+i*1.45,-.9,z,.13,1.7,DW);
      b.box(-5.4,.02,3.2,3.6,.06,2.6,'#f59ab4',.02);for(let i=-1;i<2;i++)b.box(-5.4+i*1.2,.05,3.2,.5,.05,2.6,WH,.02);b.cyl(-5.4,0,4.9,.07,4.4,WH);b.cyl(-5.4,3.9,4.9,2.3,.9,'#d2455a',.12,{},8);b.cyl(-5.4,3.86,4.9,2.33,.14,WH,2.3,{},8);b.ball(-5.4,4.9,4.9,.13,.13,.13,GOLD);
      b.box(-4,.05,4.2,.8,.5,.6,'#5a86d6',.08);b.ball(-7.6,.4,4.4,.42,.42,.42,'#f6c945');b.ball(-7.6,.4,4.4,.3,.43,.3,'#d2455a');
      b.cyl(1.9,0,6.6,.2,.38,'#d2455a',.26);b.ring(1.9,.38,6.6,.24,.02,WH);
      b.box(-12,.5,-1.5,3.4,1.5,1.8,'#9ed2ea',.12);b.box(-12,1.2,-.56,3,.16,.06,WH,.02);for(const i of [-1,1]){b.cyl(-12+i*1.1,.1,-.55,.42,.16,INK,.42,{x:Q});b.cyl(-12+i*1.5,2,-1.5,.06,1.9,WH)}for(let i=0;i<7;i++)b.box(-13.8+i*.6,3.8,-1.5,.58,.2,2.5,i%2?WH:'#f59ab4',.05);b.cyl(-12,2,-.95,.26,.6,'#e0ab6c',.02,{x:Math.PI});b.ball(-12,2.75,-1.2,.3,.3,.3,'#ffd3e0');b.cyl(-12,2,-1.2,.02,.7,'#e0ab6c',.24);
      b.cyl(14.5,0,-.5,.12,.8,DW);b.box(14.5,.1,-.5,2.2,.14,1,WD,.05);for(const i of [-1,1])b.ball(14.5+i*.5,.45,-.5,.36,.28,.3,'#9ed2ea');
      for(const [x,z,i] of [[-15,2,0],[15,4,1],[-10,8,2],[3,10,3],[-16,9,1]])stone(b,x,z,.4+.1*i,i);
      // 등대와 배
      b.ball(-34,-2,-40,13,7,9,'#8b9a86');b.ball(-26,-2,-38,8,4,7,'#9aa78f');b.cyl(-33,4,-39,2,12,WH,1.45);b.cyl(-33,8,-39,1.75,2.6,'#d2455a',1.6);b.cyl(-33,16,-39,1.9,.4,INK);b.cyl(-33,16.4,-39,1.1,1.8,'#ffe98a',1.1,{g:1});b.cyl(-33,18.2,-39,1.6,1.5,'#d2455a',.05);
      b.box(24,-.6,-34,8,1.6,3,WH,.5);b.box(24,-.2,-34,8.2,.5,3.1,'#d2455a',.2);b.box(23,1,-34,2.6,1.6,2,'#9ed2ea',.2);b.cyl(26,1,-34,.1,4,DW);b.tri(25.9,1.8,-34,3,3.4,.06,'#ffe3ea')}));
    g.userData.step=t=>{foam.forEach((q,i)=>{q.position.z=-4.6-i*2.6+Math.sin(t*.0011+i*1.3)*.75;q.material.opacity=.45+.3*Math.sin(t*.0011+i*1.3+1)-i*.1});sea.position.y=-.3+Math.sin(t*.0011)*.05}},
  5(g){const gr=lam('#fff',floorTex(0,true));gr.map.repeat.set(9,6.5);g.add(plane(36,8,.002,0,-9,gr),plane(36,18,.002,0,4,gr));
    g.add(plane(70,4,-.12,0,-6.5,lam('#a9a79f')));const wm=new T.MeshLambertMaterial({color:env.s===3?'#cfe6f0':'#6cc3cf',transparent:true,opacity:.85}),w=plane(70,3.1,.03,0,-6.5,wm);g.add(w);const rip=[0,1,2,3,4,5].map(i=>{const q=plane(1.7,.07,.05,0,-7.5+i%4*.62,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6}));g.add(q);return q});
    g.add(solid(b=>{
      for(let i=0;i<46;i++)stone(b,-22+i*.98,i%2?-4.9:-8.2,.34+(i*7%4)*.09,i);stone(b,8.3,-4.5,.75,2);stone(b,9.7,-4.5,.78,0);
      for(let i=0;i<7;i++)b.box(3.4+i*.46,.08+Math.sin(i/6*3.14)*.1,-6.5,.42,.14,4,i%2?WD:'#b9804f',.04,{y:0});for(const z of [-4.7,-8.3])for(const x of [3.2,6.4])b.cyl(x,0,z,.12,1.3,DW);for(const x of [3.2,6.4])b.box(x,1.1,-6.5,.12,.12,3.7,DW,.03);
      for(let i=0;i<9;i++){const a=i*.698;b.ball(-4+Math.sin(a)*.8,.12,2+Math.cos(a)*.8,.24,.18,.2,i%2?'#9a98a5':'#b9bcc8')}for(let i=0;i<4;i++)b.cyl(-4+Math.sin(i*1.57)*.2,0,2+Math.cos(i*1.57)*.2,.1,.95,WD,.09,{x:Math.cos(i*1.57)*-.5,z:Math.sin(i*1.57)*.5});b.ball(-4,.75,2,.32,.6,.32,'#ff8a2b',{g:1});b.ball(-4,.6,2.1,.2,.38,.25,'#ffe36b',{g:1});
      for(const x of [-6.1,-1.9]){b.cyl(x,.38,.7,.38,2.6,DW,.38,{x:Q});for(const z of [.68,3.32])b.cyl(x,.38,z-.02,.32,.05,'#e6c79c',.32,{x:Q})}
      const A=.52;for(const i of [-1,1])b.box(-11+i*1.35,-.02,-1,.08,5,4.4,i<0?'#f6c945':'#eeb52f',.03,{z:i*A});b.tri(-11,.05,-3.1,4.9,4.2,.06,'#d99a2c');b.box(-11,.02,-1,4.8,.14,4.4,'#ffe2b8',.07);for(let i=-2;i<3;i++)b.ball(-11+i*.7,3.4-Math.abs(i)*1,1.15,.1,.1,.1,GOLD,{g:1});
      b.cyl(13.5,0,.5,1,.75,DW,1,{},14);b.cyl(13.5,.75,.5,.92,.03,'#e6c79c',.92,{},14);b.cyl(13.5,.78,.5,.2,.35,'#d2455a');
      // 불판과 낚시터
      for(const x of [2.3,4.7])for(const z of [1.4,2.6])b.cyl(x,0,z,.06,.8,INK);b.box(3.5,.72,2,2.7,.42,1.6,INK,.12);b.box(3.5,1.1,2,2.5,.05,1.4,'#e8672c',.02,{g:1});for(let i=0;i<9;i++)b.box(2.4+i*.275,1.16,2,.05,.04,1.45,'#b8bcc6',.01);b.box(5.05,.85,2,.4,.08,.9,WD,.03);
      b.cyl(13.1,0,-3.2,.26,.42,'#5a86d6',.32);b.cyl(13.1,.38,-3.2,.29,.02,'#8fd3e6',.3);b.box(12.3,.3,-3.1,.9,.1,.7,WD,.03);for(const i of [-1,1])b.box(12.3+i*.35,0,-3.1,.08,.32,.6,DW,.02);b.cyl(12.5,.2,-3.8,.03,2.6,'#d8a860',.012,{x:-.7},8);
      // 물 마시러 온 사슴
      const H='#c58a55';b.ball(12,1.45,-10.6,.95,.55,.45,H);for(const [x,z] of [[-.6,.22],[-.6,-.22],[.6,.22],[.6,-.22]])b.cyl(12+x,0,-10.6+z,.08,1.3,H,.11);b.cyl(12.8,1.6,-10.6,.24,1.1,H,.18,{z:-.5});b.ball(13.45,2.75,-10.6,.42,.3,.28,H);b.ball(13.8,2.66,-10.6,.14,.12,.14,'#4a2a16');for(const i of [-1,1]){b.ball(13.2,3,-10.6+i*.3,.1,.09,.22,H);b.cyl(13.25,3,-10.6+i*.14,.04,.8,'#f0dcc0',.03,{x:i*.35});b.cyl(13.4,3.4,-10.6+i*.3,.03,.4,'#f0dcc0',.02,{z:-.7});b.ball(13.62,2.84,-10.6+i*.22,.05,.05,.04,'#2a2028')}
      for(const [x,z] of [[-15,7],[-9,8.5],[1,-10],[-5,-11],[16,5]])for(let i=0;i<5;i++){b.cyl(x+Math.cos(i*1.3)*.6,0,z+Math.sin(i*1.3)*.5,.025,.5,'#3f8057',.02,{},6);b.ball(x+Math.cos(i*1.3)*.6,.55,z+Math.sin(i*1.3)*.5,.12,.09,.12,['#fdfdf4','#ffd1de','#ffe98a'][i%3])}
    }));
    let l=[];for(let i=0;i<13;i++)l.push([-21+i*3.5,-15.5-(i*5%4)*1.3,1.5+(i*3%4)*.22,i]);for(let i=0;i<6;i++){l.push([-21-(i%2)*3,-10+i*5,1.5+(i%3)*.25,i+1]);if(i<4)l.push([22+(i%2)*3,-10+i*4,1.4+(i%3)*.3,i+2])}g.add(solid(b=>l.forEach(a=>tree(b,...a)),false));
    g.userData.step=t=>rip.forEach((q,i)=>{q.position.x=((t*.0022+i*7.3)%38)-19})},
  6(g){const st=lam('#fff',floorTex(3,true));st.map.repeat.set(12,9);g.add(plane(60,42,.002,0,2,st));
    const C=[['#d2455a','과일'],['#5a86d6','빵'],['#6fb57f','꽃'],['#f6c945','국수']];
    g.add(solid(b=>{
      C.forEach(([c],k)=>{const x=-13.2+k*8.8;b.box(x,0,-6.7,6.4,1.5,1.8,WD,.06);b.box(x,1.48,-6.7,6.6,.14,2,'#e6c79c',.04);for(const i of [-1,1])for(const z of [-8.6,-5.7])b.cyl(x+i*3.15,0,z,.09,4.6,WH);for(let i=0;i<8;i++)b.box(x-2.9+i*.83,4.35,-7,.82,.16,3.9,i%2?WH:c,.04,{x:.2});b.box(x,0,-8.7,6.4,4.5,.16,'#f3e6d4',.04);
        if(k===0)for(let i=0;i<15;i++)b.ball(x-2.6+(i%5)*.45+(i/5|0)*.1,1.8+(i/10|0)*.22,-7.2+(i%10/5|0)*.5,.21,.2,.21,['#d2455a','#f6a53c','#8fc65a'][i%3]);
        if(k===0)for(let i=0;i<3;i++)b.ball(x+1+i*.75,1.95,-6.7,.36,.34,.36,'#4f9a5a');
        if(k===1)for(let i=0;i<8;i++)b.ball(x-2.4+(i%4)*1.5,1.75,-7.1+(i/4|0)*.8,.42,.2,.24,['#d99a54','#e6b36c'][i%2]);
        if(k===2)for(let i=0;i<6;i++){b.cyl(x-2.5+i,1.6,-6.7,.24,.5,'#d9805a',.3);for(let j=0;j<5;j++)b.ball(x-2.5+i+Math.cos(j*1.26)*.22,2.35+j%2*.15,-6.7+Math.sin(j*1.26)*.22,.16,.14,.16,['#f59ab4','#f6c945','#a98bd6','#ffffff','#d2455a','#9ed2ea'][i])}
        if(k===3){for(let i=0;i<3;i++){b.cyl(x-1.8+i*1.5,1.6,-6.6,.3,.3,WH,.48);b.cyl(x-1.8+i*1.5,1.84,-6.6,.42,.05,'#f3cf7a',.42)}b.cyl(x+2.3,1.6,-6.9,.5,.8,'#8b8f9c',.5)}});
      // 건물들
      for(const [x,w,h,c,r] of [[-17,9,8,'#f3d9c0','#b5694e'],[-7.5,8.5,10.5,'#d8e6ea','#5f7f98'],[2,9,8.6,'#f7e7b8','#a8603f'],[11.5,8.5,11,'#eccfd6','#7a6a94'],[20,8,8.4,'#dce8cf','#6f8f62']]){b.box(x,0,-14,w,h,7,c,.05);b.box(x,h,-14,w+.5,.5,7.5,r,.08);b.tri(x,h+.5,-17.6,w+.3,2.2,7.2,r);for(let i=0;i<3;i++)for(let j=0;j<(h>9?2:1);j++){const X=x-w/3+i*w/3,Y=5.4+j*2.7;b.box(X,Y,-10.45,1.5,1.7,.1,WH,.03);b.box(X,Y+.14,-10.4,1.2,1.42,.1,(i+j+x|0)%2?'#a9cfe0':'#ffe2a0',.02,(i+j+x|0)%2?{}:{g:1})}}
      b.cyl(-5,0,1,.12,1.6,DW);b.cyl(-5,1.6,1,1.15,.14,WD,1.15);b.cyl(-5,1.74,1,.34,.06,WH,.4);for(const i of [-1,0,1])b.ball(-5+i*.2,1.9,1+i*.1,.2,.12,.13,'#d99a54',{y:i});for(const x of [-6.6,-3.4]){b.cyl(x,0,1,.34,.9,WD,.3);b.cyl(x,.9,1,.42,.2,'#d2455a',.4)}
      for(const i of [-1,1])b.box(8.5+i*1.6,0,1.5,.16,.85,.85,INK,.05);b.box(8.5,.84,1.5,4,.16,1,WD,.05);b.box(8.5,1.4,1.05,4,.5,.12,WD,.05);
      b.cyl(.5,0,-.5,1.5,.6,'#cfcfd8',1.5,{},28);b.cyl(.5,.58,-.5,1.3,.06,'#7cc7e0',1.3,{},28);b.cyl(.5,.3,-.5,.28,1.5,'#cfcfd8',.2);b.cyl(.5,1.75,-.5,.35,.2,'#cfcfd8',.7);b.ball(.5,2.1,-.5,.3,.3,.3,'#9ad8ec');
      for(const x of [-17,17]){b.cyl(x,0,4,.12,5.6,INK);b.ball(x,5.9,4,.42,.46,.42,'#ffe2a0',{g:1})}for(const x of [-17,0,17])b.cyl(x,0,-4.6,.08,6.2,DW);
      for(let s=0;s<2;s++)for(let i=1;i<12;i++){const t=i/12;b.ball(-17+s*17+t*17,6.1-Math.sin(t*3.14)*1.1,-4.6,.14,.16,.14,['#ffe98a','#ffb3c7','#a9dcff'][i%3],{g:1})}
      for(const [x,z] of [[-15,7],[19.5,2.5]]){b.cyl(x,0,z,.7,.7,'#d9805a',.85);b.ball(x,1.5,z,.95,1,.95,env.s===3?'#eef4f9':env.s===2?'#d9893f':'#5fa870')}
    }))}};
export const LAMPS={4:[[-5.4,2,3]],5:[[-4,1.2,2],[-11,2,1.6]],6:[[-13,3,-5],[-4,3,-5],[4.5,3,-5],[13,3,-5]]};
export const root=new T.Group;let cur=null,key='';export const gifts=new T.Group;root.add(gifts);
// 그곳을 처음 갈 때와 계절이 바뀔 때 만든다
export function show(r){const k=r+'/'+env.s;if(k!==key){key=k;if(cur){root.remove(cur);cur.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!==LIT&&o.material!==GLOW){o.material.map?.dispose();o.material.dispose()}}})}cur=null;gifts.clear();if(r){cur=new T.Group;make[r](cur);root.add(cur);const [x,z]=CORE.PLACES[r-4].gp,q=solid(gift[r]);q.position.set(x,0,z);gifts.add(q)}}root.visible=!!r}
// 둘이 지은 모래성과 바다의 조개
const extra=new T.Group;root.add(extra);let sand=null,sk='',pearl=null,pk='';const dump=g=>{extra.remove(g);g.traverse(o=>o.geometry?.dispose())};
export function beach(r,sc,min,mask){const k=r===4?sc:'';if(k!==sk){sk=k;if(sand)dump(sand);sand=null;if(k){sand=solid(b=>{b.cyl(0,0,0,1.75,.05,'#ead09a',1.7);/[1-9]/.test(k)?castle(b,k,0,0,.38):(piece(b,7,0,0,1),piece(b,1,.75,.2,.5),piece(b,2,-.75,.1,.6))});sand.position.set(0,0,6);extra.add(sand)}}
  const q=r===4?min+'.'+mask:'';if(q!==pk){pk=q;if(pearl)dump(pearl);pearl=null;if(q){pearl=new T.Group;CORE.pearls(min).forEach(([x,z],i)=>{if(mask>>i&1)return;const g=solid(b=>{piece(b,6,0,0,1.5);b.ball(0,.2,.12,.14,.14,.14,'#fffdf5',{g:1});b.ring(0,.02,0,.55,.03,'#ffffff',{x:Q,g:1})},false);g.position.set(x,-.2,z);g.userData.i=i;pearl.add(g)});extra.add(pearl)}}}
export const step=t=>{cur?.userData.step?.(t);pearl?.children.forEach(g=>{g.position.y=-.16+Math.sin(t*.0021+g.userData.i)*.09;g.rotation.y=t*.0007+g.userData.i})};
