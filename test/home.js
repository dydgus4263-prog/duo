// 시험: 우리 집 꾸미기. 브라우저 두 개가 따로, 또 동시에 꾸밀 때 집이 하나로 모이는지 본다.
// 실행: 데이터베이스 에뮬레이터와 node test/srv.js를 켜고 여덟 부분을 세 개씩 돌린다: for i in 1 2 3; do PART=$i node test/home.js & done; wait
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),assert=require('assert');
const U0=`http://127.0.0.1:${process.env.PORT||8123}/`,O=process.env.OUT||'/tmp/',errs=[],PART=+process.env.PART||1;
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const mk=async(w,h,t)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await c.newPage();await p.addInitScript(()=>{window.STILL=1});p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(t+e.message+e.stack));p.on('console',x=>x.type()==='error'&&!/status of 40[13]|DISCONNECTED/.test(x.text())&&errs.push(t+x.text()));return p};
  const A=await mk(390,844,'A '),B=await mk(375,667,'B '),w=ms=>A.waitForTimeout(ms),shot=(p,n)=>p.screenshot({path:O+'h'+n+'.png'});
  const st=p=>p.evaluate(()=>CORE.pack(SYNC.view)),act=(p,t,x)=>p.evaluate(([t,x])=>{const r=SYNC.act(t,x);return r.ok?'ok':r.why},[t,x]);
  const same=async m=>{for(let i=0;i<50;i++){if(await A.evaluate(()=>SYNC.pend.length)+await B.evaluate(()=>SYNC.pend.length)===0&&await st(A)===await st(B))return JSON.parse(await A.evaluate(()=>JSON.stringify(SYNC.view)));await w(100)}assert.equal(await st(A),await st(B),m)};
  // 이사, 초대
  await A.goto(U0+'home.html');await A.fill('#my','용이');await A.click('#st0');await A.click('#in [data-n]');await A.click('#in [data-i=lp]');
  const link=await A.evaluate(()=>location.href);
  await B.goto(link);await B.click('.pick >> nth=1');await B.fill('#my','달이');await B.click('#st0');await B.click('#in [data-i=pm]');await w(700);
  let s=await same('초대');assert.deepEqual(s.u.map(u=>u.n),['용이','달이']);assert.equal(s.coin,500+30+50);assert.equal(s.inv.length,2);
  if(PART===1){
  // 화면에서 손가락으로: 소파 사서 놓기, 끌어 옮기기, 돌리기, 색, 창고, 되돌리기
  await w(4200);await shot(A,0);await A.click('#rooms [data-r="0"]');await w(900);await A.click('[data-m=edit]');await A.click('[data-k=sit]');await A.click('.tray [data-i=so]');await shot(A,1);await A.click('[data-b=put]');await w(500);s=await same('소파');
  const so=s.it.filter(o=>o.i==='so').pop();assert(so);assert.equal(s.coin,520);
  const at=(p,u)=>p.evaluate(u=>{const c=document.getElementById('cv').getBoundingClientRect();for(let y=150;y<c.height-10;y+=6)for(let x=6;x<c.width-6;x+=6)if(HOME.W.pick(x,y).u===u)return[x+c.left+8,y+c.top+8]},u);
  let q=await at(A,so.u);assert(q,'소파가 보인다');await A.mouse.move(...q);await A.mouse.down();for(let i=1;i<9;i++)await A.mouse.move(q[0]+i*4,q[1]+i*7);await shot(A,2);await A.mouse.up();await w(300);s=await same('옮기기');const s2=s.it.find(o=>o.u===so.u);assert(s2.x!==so.x||s2.y!==so.y,'끌어서 옮겨졌다');
  await A.click('[data-b=turn]');await A.click('#bar [data-c="6"]');s=await same('돌리기');assert.equal(s.it.find(o=>o.u===so.u).c,6);assert.notEqual(s.it.find(o=>o.u===so.u).d,so.d);
  await A.click('[data-b=store]');s=await same('창고');assert(!s.it.some(o=>o.u===so.u));await A.click('#cam0');s=await same('되돌리기');assert(s.it.some(o=>o.i==='so'&&o.c===6));assert.equal(s.coin,520);
  // 같은 자리에 동시에 놓으면 하나만 놓이고 코인도 한 번만 나간다
  for(const o of s.it.filter(o=>['bx','mt'].includes(o.i)))await act(A,'store',{u:o.u});await same('비우기');
  await Promise.all([act(A,'put',{u:'qa1',i:'bb',r:0,x:10,y:10,d:0,k:4}),act(B,'put',{u:'qb1',i:'st',r:0,x:10,y:10,d:0,k:3})]);s=await same('겹침');const won=s.it.filter(o=>o.u==='qa1'||o.u==='qb1');assert.equal(won.length,1);assert.equal(s.coin,520-(won[0].i==='bb'?25:10));
  // 둘이 마구 꾸미기: 겹치는 물건이 없어야 한다
  const mad=(p,n)=>p.evaluate(async n=>{const C=CORE,R=n=>Math.random()*n|0;for(let i=0;i<n;i++){const s=SYNC.view,L=s.it,o=L[R(L.length)],q=Math.random(),r=C.K(o.i)==='w'?R(3):R(4);if(q<.6)SYNC.act('move',{u:o.u,r,x:R(C.SZ[r][0]),y:R(C.K(o.i)==='w'?6:C.SZ[r][1]),d:R(4)});else if(q<.8)SYNC.act('paint',{u:o.u,k:R(10)});else if(s.inv.length){const v=s.inv[0],t=C.spot(s,v[0],r<3?r:0);if(t)SYNC.act('put',{u:SYNC.rnd(3),i:v[0],r:r<3?r:0,...t,k:v[1]})}else SYNC.act('store',{u:o.u});await new Promise(r=>setTimeout(r,30))}},n);
  await Promise.all([mad(A,40),mad(B,40)]);s=await same('마구');assert.deepEqual(await A.evaluate(()=>SYNC.view.it.map(o=>CORE.can(SYNC.view,o,CORE.kids(SYNC.view,o).map(k=>k.u))).filter(Boolean)),[]);
  // 오늘: 서로 모르게 고르기, 손님
  await A.click('[data-m=live]');await A.click('#nav [data-o=day]');await shot(A,3);await A.click('[data-p="1"]');await w(500);await B.click('#nav [data-o=day]');assert.match(await B.textContent('#bd'),/벌써 골랐어요/);assert(!await B.locator('#bd .me').count());const c0=(await same('고르기')).coin;await B.click('[data-p="1"]');s=await same('마음');assert.equal(s.td.pr[1],1);assert.equal(s.coin,c0+40);await w(300);await shot(B,4);assert.match(await A.textContent('#bd'),/마음이 통했어요/);
  for(const p of [A,B])await p.click('#x');
  }
  if(PART===2){
  // 꾸며 둔 집에서 나란히 앉기: 따로 들어와도 순간이 생긴다
  await A.evaluate(()=>{for(const o of [...SYNC.view.it])SYNC.act('store',{u:o.u})});
  await same('비움');await A.evaluate(()=>{SYNC.base.coin=SYNC.view.coin=9999;SYNC.act('home',{x:'용달이네'})});await same('돈');
  const set=[['rs',0,3,5,0,0],['so',0,3,8,2,2],['tv',0,4,0,0,1],['tl',0,4,5,0,1],['ck',0,5,5,0,0],['pm',0,0,0,0,0],['bs',0,8,0,0,1],['fl',0,11,0,0,4],['lp',0,10,3,0,3],['ca',0,9,5,0,4],['fp',0,0,4,1,0],['gl',0,7,5,0,4],['wn',0,3,2,0,0],['wn',1,5,2,0,0],['kc',2,1,0,0,0],['ko',2,4,0,0,0],['fr',2,7,0,0,7],['tr',2,4,5,0,1],['ch',2,5,4,0,1],['ch',2,5,8,2,1],['bt',1,7,1,0,0],['bd',1,1,1,0,2],['mo',1,5,1,0,4],['cf',3,22,7,0,3],['ap',3,2,3,0,3],['tn',3,28,5,0,2],['pd',3,5,8,0,0],['te',3,12,9,0,6]];
  for(const [n,[i,r,x,y,d,k]] of set.entries()){const e=await act(A,'put',{u:'s'+String(n).padStart(2,'0'),i,r,x,y,d,k});assert.equal(e,'ok',i+e)}
  await act(A,'wall',{r:0,w:3,k:5});s=await same('가구');
  await act(A,'go',{r:0,x:0,y:0,u:'s01',s:0});await act(B,'go',{r:0,x:0,y:0,u:'s01',s:1});await act(B,'say',{x:'오늘 영화 뭐 봐?'});s=await same('영화');assert(s.mo.movie);await w(4200);
  for(const p of [A,B])if(await p.locator('#in .b').count())await p.click('#in .b');await shot(A,5);await shot(B,6);
  const U=i=>s.it.find(o=>o.i===i).u;const room=(p,r)=>p.click(`#rooms [data-r="${r}"]`),hour=(p,h)=>p.evaluate(h=>{HOME.fix={h:h+1/6,sn:1,wx:0,sd:1};HOME.tickClock()},h);
  await A.click('#roof');await w(2200);await hour(A,13);await w(300);await shot(A,15);await hour(A,21);await w(300);await shot(A,16);await A.click('#roof');for(const p of [A,B])await room(p,3);await act(A,'go',{r:3,x:0,y:0,u:U('cf'),s:0});await act(B,'go',{r:3,x:0,y:0,u:U('cf'),s:1});s=await same('불멍');assert(s.mo.fire);await w(6500);for(const p of [A,B])if(await p.locator('#in .b').count())await p.click('#in .b');await hour(A,21);await w(300);await shot(A,7);
  await room(A,-1);await w(900);await hour(A,21);await w(300);await shot(A,14);for(const p of [A,B])await room(p,1);await act(A,'go',{r:1,x:0,y:0,u:U('bd'),s:0});await act(B,'go',{r:1,x:0,y:0,u:U('bd'),s:1});await act(A,'lamp',{r:1,v:0});s=await same('잠');assert(s.mo.sleep);await w(6500);for(const p of [A,B])if(await p.locator('#in .b').count())await p.click('#in .b');await hour(A,22);await w(300);await shot(A,8);
  await A.click('#pho');await A.waitForSelector('#pic');await w(300);await shot(A,9);await A.click('#x');await A.click('#top [data-o=book]');await shot(A,10);await A.click('#x');await A.click('#top [data-o=set]');await shot(A,11);await A.click('#x');
  // 끊긴 채로 꾸민 것이 나중에 저장된다
  await B.context().setOffline(true);await act(B,'paint',{u:U('bd'),k:8});await act(A,'paint',{u:'s01',k:6});await w(700);await B.context().setOffline(false);await w(2500);s=await same('끊김');assert.equal(s.it.find(o=>o.i==='bd').c,8);assert.equal(s.it.find(o=>o.u==='s01').c,6);
  // 다시 들어오기, 다음 날
  await B.reload();await B.waitForSelector('#top:not([hidden])');assert.equal(await B.locator('.pick').count(),0);await same('다시');
  for(const p of [A,B])await p.evaluate(()=>{SYNC.skew+=864e5});await A.evaluate(()=>SYNC.on.wake());s=await same('다음 날');assert.equal(s.td.pr,null);assert.deepEqual(s.td.v,[1,0]);
  // 같은 링크로 둘이 키우기, 둘이 한판도 열린다. 없는 링크는 처음 화면
  await B.goto(link.replace('home.html','pet.html'));await B.waitForSelector('#in h1');await B.goto(link.replace('home.html?','index.html?play&'));await B.waitForSelector('#rm0:not([hidden])');
  await B.goto(U0+'home.html?r=aaaaaaaaaaaaaaa');await B.waitForSelector('#st0');
  }
  if(PART===3){
  // 방을 하나씩 늘리던 첫 모양(0번 칸)은 처음 열 때 전원주택으로 옮겨진다
  const E=await mk(390,844,'E '),R='m'.repeat(15);await E.goto(U0+'home.html');await E.evaluate(async R=>{const H=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('duo-home:'+R))).slice(0,15),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
    for(const n of [0,1])await fetch('http://127.0.0.1:9000/rooms/'+H+n+'.json?ns=demo-duo-default-rtdb',{method:'DELETE',headers:{Authorization:'Bearer owner'}});
    const j=JSON.stringify({v:1,u:[{n:'하나',d:[SYNC.me]},{n:'둘',d:[]}],coin:100,own:9,it:'a0ado010111'+'qq1so042021'+'qq2cf345031',inv:'gt1',td:{},born:20820,day:20820,br:['gt',0]});await fetch('http://127.0.0.1:9000/rooms/'+H+'0/s.json?ns=demo-duo-default-rtdb',{method:'PUT',headers:{Authorization:'Bearer owner'},body:JSON.stringify({n:1,j})})},R);
  await E.goto(U0+'home.html?r='+R);await E.waitForSelector('#top:not([hidden])');const m=await E.evaluate(()=>SYNC.view);const so2=m.it.find(o=>o.u==='qq1'),cf2=m.it.find(o=>o.u==='qq2');assert.deepEqual([so2.r,so2.x,so2.y,so2.c],[0,4,2,2]);assert.deepEqual([cf2.r,cf2.x,cf2.y],[3,16,7]);assert(m.it.some(o=>o.r===2&&o.i==='kc'));assert.equal(m.coin,100+480+30);assert.equal(m.u[0].n,'하나');
  // 문으로 나가기
  await E.evaluate(()=>SYNC.act('go',{r:0,x:5,y:8}));await w(4500);const q2=await E.evaluate(()=>{const c=document.getElementById('cv').getBoundingClientRect();for(let y=150;y<c.height-10;y+=4)for(let x=6;x<c.width-6;x+=4){const d=HOME.W.pick(x,y).door;if(d&&d.to&&d.to[0][1]===11)return[x+c.left+2,y+c.top+4]}});assert(q2,'현관문이 보인다');await E.touchscreen.tap(...q2);await w(300);assert.deepEqual(await E.evaluate(()=>{const a=SYNC.view.av[0];return[a.r,a.y]}),[3,0]);await w(900);await shot(E,17);
  }
  if(PART===4){
  // 첫 화면은 우리 집이다. 집에서 게임을 고르면 상대 화면에도 묻고, 둘이 모이면 그 게임이 열린다
  await B.click('#nav [data-o=play]');await B.click('[data-gm=four]');await A.click('#in [data-j="1"]');for(const p of [A,B]){await p.waitForURL(/index\.html\?play/);await p.waitForFunction(()=>document.querySelector('#play').dataset.id==='four')}await shot(B,31);
  await A.goto(U0);await A.waitForURL(/home\.html/);await A.waitForSelector('#top:not([hidden])');await B.goto(link.replace('home.html?','index.html?'));await B.waitForURL(/home\.html\?r=/);await B.waitForSelector('#top:not([hidden])');await w(600);if(await A.locator('#in [data-j="0"]').count())await A.click('#in [data-j="0"]');await same('돌아온 집');
  // 넓은 화면
  await B.close();  const D=await mk(1280,800,'D ');await D.goto(link);
  // 둘이 다 들어온 집은 잠긴다: 모르는 기기는 거절당하고, 허락하면 들어온다
  await D.click('.pick >> nth=0');await A.click('#in [data-y="0"]');await D.waitForSelector('#in [data-new]');assert.equal(await A.evaluate(()=>SYNC.view.u[0].d.length),1);await A.reload();await A.waitForSelector('#top:not([hidden])');await w(500);await D.click('.pick >> nth=0');await A.click('#in [data-y="1"]');await D.waitForSelector('#top:not([hidden])');assert.equal(await A.evaluate(()=>SYNC.view.u[0].d.length),2);await w(4200);await shot(D,13);await D.click('#rooms [data-r="0"]');await D.click('[data-m=edit]');await D.click('[data-k=style]');await w(700);await shot(D,12);
  }
  if(PART===5){
  // 겉모습 고르기가 상대에게도 보인다
  const fix=(p,h,sn,wx)=>p.evaluate(f=>{HOME.fix=f;HOME.tickClock()},{h,sn,wx,sd:1});for(const p of [A,B])await p.evaluate(()=>{HOME.W.V.adapt=false;HOME.W.V.quick=true});   // quick: 운전하는 길은 건너뛴다
  await A.click('#nav [data-o=look]');await A.click('[data-lk="0,8"]');await A.click('[data-lt="1"]');await A.click('[data-lk="1,4"]');await A.click('[data-lk="2,2"]');await A.click('[data-lt="5"]');await A.click('[data-lk="5,5"]');await shot(A,20);await A.click('[data-a=look]');s=await same('겉모습');assert.equal(s.u[0].l,'84200530000');assert.equal(await act(A,'look',{l:'9'}),'');
  // 키보드로 문을 지나 마당까지 걷기: 벽은 지나가지 못한다
  await w(3500);await A.evaluate(()=>{HOME.W.V.az=0});const av=p=>p.evaluate(()=>SYNC.view.av[0]);await A.keyboard.down('s');for(let i=0;i<60&&(await av(A)).r!==3;i++)await w(150);await w(500);await shot(A,21);await A.keyboard.up('s');s=await same('걷기');assert.equal(s.av[0].r,3);
  await A.keyboard.down('d');await w(1500);await A.keyboard.up('d');await A.keyboard.down('w');await w(3500);await A.keyboard.up('w');s=await same('벽');assert(s.av[0].r===3&&s.av[0].y<3,'벽 앞에서 멈춘다 '+JSON.stringify(s.av[0]));await w(1300);assert.equal(await A.evaluate(()=>HOME.W.roofOn()),true,'마당에서는 지붕이 덮인다');
  // 조이스틱
  const j=await B.locator('#joy').boundingBox(),b0=JSON.stringify(s.av[1]);await B.mouse.move(j.x+58,j.y+58);await B.mouse.down();await B.mouse.move(j.x+20,j.y+58);await w(1800);await B.mouse.up();s=await same('조이스틱');assert.notEqual(JSON.stringify(s.av[1]),b0);
  // 흔들그네: 타면 흔들린다
  await A.evaluate(()=>{SYNC.base.coin=SYNC.view.coin=900;SYNC.act('home',{x:'그네집'})});await same('돈');assert.equal(await act(A,'put',{u:'sw1',i:'sw',r:3,x:10,y:6,d:0,k:3}),'ok');await same('그네');await act(A,'go',{r:3,x:0,y:0,u:'sw1',s:0});await act(B,'go',{r:3,x:0,y:0,u:'sw1',s:1});s=await same('타기');assert(s.mo.swing);await w(7000);if(await A.locator('#in .b').count())await A.click('#in .b');await A.waitForFunction(()=>HOME.W.V.hang);await fix(A,13,0,2);await A.click('#rooms [data-r="3"]');await w(1200);await shot(A,22);
  // 차 타고 둘이 바다로: 상대 화면도 같이 간다
  await A.evaluate(()=>HOME.W.free());await act(A,'trip',{r:4,w:1});s=await same('바다');assert.deepEqual(s.av.map(a=>a.r),[4,4]);await w(1100);await shot(A,23);await w(6500);assert.equal(await B.evaluate(()=>HOME.W.place()),4);assert.equal(await act(A,'go',{r:0,x:1,y:1}),'거기는 밖으로 나가서 가야 해요.');
  await act(A,'go',{r:4,s:1,x:0,y:0});await act(B,'go',{r:4,s:2,x:0,y:0});s=await same('파도');assert(s.mo.sea);assert.equal(await act(A,'gift'),'ok');await same('줍기');assert.notEqual(await act(B,'gift'),'ok');await fix(A,18,1,0);await w(4500);if(await A.locator('#in .b').count())await A.click('#in .b');await shot(A,24);await B.reload();await B.waitForSelector('#top:not([hidden])');await B.evaluate(()=>{HOME.W.V.quick=true});await w(1200);assert.equal(await B.evaluate(()=>HOME.W.place()),4);await shot(B,25);
  await A.click('#nav [data-o=trip]');await A.click('[data-pin="0"]');await A.click('[data-tr="0,1"]');s=await same('집으로');assert.deepEqual(s.av.map(a=>a.r),[3,3]);await w(6500);assert.equal(await A.evaluate(()=>HOME.W.place()),0);
  // 같이 누우면 다음 날 아침이 된다
  const mt=s.it.find(o=>o.i==='mt').u;await act(A,'go',{r:1,x:0,y:0,u:mt,s:0});await same('눕기');const d0=await A.evaluate(()=>CORE.world(SYNC.view,SYNC.now()).d);assert.match(await act(A,'night',{both:1,m:await A.evaluate(()=>CORE.morning(SYNC.view,SYNC.now()))}),/누우면/);await act(B,'go',{r:1,x:0,y:0,u:mt,s:1});await same('둘 다');await A.evaluate(()=>{HOME.fix=null});assert.equal(await act(A,'night',{both:1,m:await A.evaluate(()=>CORE.morning(SYNC.view,SYNC.now()))}),'ok');await same('아침');const W1=await B.evaluate(()=>CORE.world(SYNC.view,SYNC.now()));assert.equal(W1.d,d0+1);assert(W1.h>=7&&W1.h<7.5);await w(600);await shot(A,26);
  }
  if(PART===6){
  // 말풍선은 10초 뒤에 사라진다
  const tags=p=>p.locator('#tags p').count();await act(A,'say',{x:'운전은 내가'});await w(900);assert.equal(await tags(A),1);assert.equal(await tags(B),1);await w(10500);assert.equal(await tags(A)+await tags(B),0);
  // 섬 돌아다니기: 대문으로 걸어 나가고, 탈것을 바꾸고, 상대 화면에도 같은 자리에 보인다
  for(const p of [A,B])await p.evaluate(()=>{HOME.W.V.adapt=false});const P=(p,c)=>p.evaluate(c=>{const a=HOME.W.where(c);return{x:a[0],z:a[1],r:SYNC.view.av[c].r,s:SYNC.view.av[c].s,pl:HOME.W.place(),v:HOME.W.mine().v}},c),put=(p,x,z)=>p.evaluate(([x,z])=>{const a=HOME.W.mine();a.x=x;a.z=z},[x,z]),far=(a,c)=>Math.hypot(a.x-c.x,a.z-c.z),until=async(f,m)=>{for(let i=0;i<60;i++){if(await f())return;await w(250)}assert(0,m)};
  await act(A,'go',{r:3,x:17,y:12});await w(600);await put(A,-.5,11.6);await A.keyboard.down('s');await until(async()=>(await P(A,0)).pl===7,'대문으로 나간다');await until(async()=>(await P(A,0)).z>16,'대문 밖까지 걸어 나온다');await A.keyboard.up('s');s=await same('밖');assert.equal(s.av[0].r,7);await A.click('#mv [data-mv="2"]');await A.keyboard.down('d');await w(5000);const a1=await P(A,0);assert(a1.x>3,'오토바이가 나아간다 '+a1.x);await w(600);assert(far(await P(A,0),await P(B,0))<30,'상대 화면에서도 따라간다');await shot(B,27);await A.keyboard.up('d');await w(1500);await shot(A,28);assert((await P(A,0)).v<1,'손을 떼면 멈춘다');
  // 상대가 옆에 오면 같이 탄다
  await B.evaluate(()=>HOME.W.mode(0));await until(async()=>(await P(B,1)).pl===7,'B도 나간다');const q=await P(A,0);await put(B,q.x+2,q.z+1);await A.click('#mv [data-mv="3"]');await same('차로');await w(700);assert.equal(await B.evaluate(()=>HOME.W.near()?.k),'with');await B.evaluate(()=>HOME.W.mode(4));s=await same('같이');assert.deepEqual(s.av.map(a=>a.s),[3,4]);
  await put(A,120,12);await A.keyboard.down('d');await w(3500);await shot(A,29);await shot(B,30);assert(far(await P(A,0),await P(B,1))<25,'같은 차에 있다');await A.keyboard.up('d');await w(1200);
  // 시장에 걸어 들어가고 걸어 나온다. 운전하던 사람이 내리면 상대도 내린다
  await A.evaluate(()=>HOME.W.mode(0));s=await same('내리기');assert.deepEqual(s.av.map(a=>a.s),[0,0]);await put(A,190,-545);await A.keyboard.down('w');await until(async()=>(await P(A,0)).pl===6,'시장에 들어간다');await A.keyboard.up('w');s=await same('시장');assert.equal(s.av[0].r,6);await w(900);await shot(A,31);
  await A.keyboard.down('s');await until(async()=>(await P(A,0)).pl===7,'시장에서 나온다');await A.keyboard.up('s');
  // 막히는 곳: 바다로는 차가 못 들어간다
  await A.evaluate(()=>HOME.W.mode(3));await put(A,60,50);await A.keyboard.down('s');await w(3000);await A.keyboard.up('s');assert(await A.evaluate(()=>{const a=HOME.W.mine();return HOME.W.world.shore(a.x,a.z)})>0,'차는 물에 안 들어간다');
  // 지도에서 길 안내, 바로 가기
  await A.click('#nav [data-o=trip]');await A.click('[data-pin="4"]');await A.click('[data-guide]');await w(500);assert.match(await A.textContent('#dt'),/바다까지 \d+m/);await A.click('#nav [data-o=trip]');await shot(A,32);await A.click('[data-tr="4,1"]');for(const p of [A,B])await until(async()=>(await p.evaluate(()=>HOME.W.place()===4&&!HOME.W.busy())),'둘이 바다');s=await same('둘이 바다');assert.deepEqual(s.av.map(a=>a.r),[4,4]);await act(A,'trip',{r:0,w:1});s=await same('집으로');assert.deepEqual(s.av.map(a=>a.r),[3,3]);
  }
  if(PART===7){
  // 장을 봐 와서 둘이 일을 나눠 요리하고 같이 먹는다
  for(const p of [A,B])await p.evaluate(()=>{HOME.W.V.adapt=false;HOME.W.V.quick=true});const at=async k=>{for(const p of [A,B])await p.waitForFunction(k=>HOME.W.place()===k&&!HOME.W.busy(),k,{timeout:20000})};
  await act(A,'want',{k:4});await act(A,'trip',{r:6,w:1});await same('시장');await at(6);for(const [p,k,i] of [[A,2,12],[B,3,16]]){await p.click('#nav [data-o=job]');await p.click(`[data-sk="${k}"]`);await p.click(`[data-buy="${i}"]`);await w(300);if(p===A)await shot(A,32);await p.click('#stx')}s=await same('장보기');assert(s.fr[12]&&s.fr[16]);
  await act(B,'trip',{r:0,w:1});await same('집');await at(0);await A.click('#nav [data-o=job]');await A.click('[data-ck="4"]');await same('요리 시작');await B.click('#nav [data-o=job]');
  const auto=p=>p.evaluate(()=>new Promise(r=>{const f=()=>{const P=HOME.PY,g=P.game;if(!g)return r();if(g.ty==='c'||g.ty==='f')P.press(!g.hold&&g.x>g.z+.03&&g.x<g.z+g.zw-.03);else P.press(g.ty==='h'?g.lv+g.v*.35<g.z+g.zw/2:g.lv<g.tg-.012);setTimeout(f,12)};f()}));
  await A.click('[data-tk="0"]');await B.waitForSelector('[data-tk="0"]:disabled');await B.click('[data-tk="1"]');await w(900);await shot(A,33);await shot(B,34);await Promise.all([auto(A),auto(B)]);s=await same('썰기');assert.match(s.ck[1],/^[123]{2}/);
  await B.click('[data-tk="2"]');await auto(B);await same('붓기');await A.click('[data-tk="3"]');await auto(A);s=await same('완성');assert(!s.ck&&s.ds.length===1&&s.mo.cook);
  for(const p of [A,B]){await p.click('[data-bite]');await w(400)}await shot(B,35);s=await same('먹기');assert(s.mo.eat&&!s.ds.length);for(const p of [A,B])await p.click('[data-out]');assert.equal(await A.evaluate(()=>HOME.PY.on()),false);
  }
  if(PART===9){
  // 자연: 잡고 줍고 캐고 따서 도감을 채우고, 부탁을 들어주고, 시장에서 판다
  for(const p of [A,B])await p.evaluate(()=>{HOME.W.V.adapt=false;HOME.fix={h:12,sn:0,wx:0,sd:1};HOME.tickClock()});
  await act(A,'out',{x:1040,y:1022,s:0});await act(B,'out',{x:1036,y:1024,s:0});await same('밖');for(const p of [A,B])await p.waitForFunction(()=>HOME.W.place()===7&&!HOME.W.busy());
  const vw=p=>p.evaluate(()=>JSON.parse(JSON.stringify(SYNC.view)));const find=(p,t)=>p.evaluate(async t=>{const V=HOME.W,a=V.mine();for(const [x,z] of [[40,22],[-60,34],[-130,-60],[-420,-76],[-170,-150],[100,-90]]){a.x=x;a.z=z;while(V.world.build(x,z,6));for(let n=0;n<40;n++){await new Promise(r=>setTimeout(r,120));const o=V.wild.list().find(o=>o.t===t&&!o.fl&&Math.hypot(o.X-x,o.Z-z)<60);if(o){a.x=o.X;a.z=o.Z+1;await new Promise(r=>setTimeout(r,600));if(V.near()?.k==='wild'&&V.near().o.t===t)return V.near().o.k}}}return-1},t);
  for(const t of ['g','d','b']){let k=-1;for(let n=0;n<4&&!(k>=0&&(await vw(A)).ct[k]>'0');n++){k=await find(A,t);assert(k>=0,'찾기 '+t);await A.evaluate(()=>document.querySelector('#act').click());await w(t==='d'?700:250);if(t==='d')await shot(A,50);await w(1500)}s=await same('얻기 '+t);assert.equal(s.ct[k],'1');assert.equal(s.bk[k],'1');await shot(A,51+'gdb'.indexOf(t))}
  await B.click('#nav [data-o=wild]');await w(600);await shot(B,54);await B.click('#x');
  // 부탁: 물건이 없으면 말만 하고, 있으면 건넨다. 같은 부탁은 한 번만
  const ask=await A.evaluate(()=>CORE.asks(SYNC.view.day)[0]),c0=(await vw(A)).coin;const had=+(await vw(A)).ct[ask[1]];if(!had)await act(A,'take',{k:ask[1]});await same('부탁 물건');
  const c1=(await vw(A)).coin,n1=+(await vw(A)).ct[ask[1]];const fk=await A.evaluate(i=>HOME.W.ride.FOLK[i][2],ask[0]);await A.evaluate(([x,z])=>{const a=HOME.W.mine();a.x=x;a.z=z;while(HOME.W.world.build(x,z,6));},fk);await w(900);await A.evaluate(i=>{const f=HOME.W.ride.folkAt(i),a=HOME.W.mine();a.x=f.x+1;a.z=f.z+1},ask[0]);await A.waitForFunction(()=>HOME.W.near()?.k==='talk');await w(500);await shot(A,55);await A.click('#act');s=await same('부탁');assert.equal(s.coin,c1+ask[2]);assert.equal(+s.ct[ask[1]],n1-1);assert.equal(s.rq[1],1);await shot(A,56);
  const r2=await A.evaluate(()=>SYNC.act('give',{i:0}).ok);assert.equal(r2,false);
  // 시장이 아니면 못 팔고, 시장에서는 모두 판다
  assert.equal(await A.evaluate(()=>SYNC.act('sell',{k:-1}).ok),false);await act(A,'trip',{r:6,w:1});await same('시장');await A.waitForFunction(()=>HOME.W.place()===6&&!HOME.W.busy());const sum=await A.evaluate(()=>[...SYNC.view.ct].reduce((t,n,i)=>t+n*CORE.WILD[i][2],0)),c2=(await vw(A)).coin;assert(sum>0);await A.click('#nav [data-o=wild]');await shot(A,57);await A.click('[data-sell]');s=await same('팔기');assert.equal(s.coin,c2+sum);assert(!/[1-9]/.test(s.ct));
  }
  if(PART===8){
  // 계곡: 고기를 같이 굽고 먹여 주고, 낚시한다. 바다: 모래성을 같이 짓고 조개를 줍는다
  for(const p of [A,B])await p.evaluate(()=>{HOME.W.V.adapt=false;HOME.W.V.quick=true});const at=async k=>{for(const p of [A,B])await p.waitForFunction(k=>HOME.W.place()===k&&!HOME.W.busy(),k,{timeout:20000})};
  await act(A,'trip',{r:5,w:1});await same('계곡');await at(5);for(const p of [A,B]){await p.click('#nav [data-o=job]');await p.click('[data-go=grill]')}
  await A.click('[data-mt="4"]');await A.click('[data-gs="1"]');await same('올리기');await B.waitForSelector('[data-gs="1"].ok');await B.click('[data-gs="1"]');await w(200);await B.waitForSelector('[data-gs="1"].ok');await w(900);await shot(B,36);await B.click('[data-gs="1"]');await B.click('[data-fd="1"]');await w(300);await shot(A,37);s=await same('먹여 주기');assert(s.mo.grill&&!s.gr[1]);assert.match(await A.textContent('#ts'),/먹여/);
  await A.click('#stx');await A.click('#nav [data-o=job]');await A.click('[data-go=fish]');await A.evaluate(()=>new Promise((r,j)=>{const T=Date.now(),f=()=>{const P=HOME.PY,F=P.fishing;if(F.s==='got')return r();if(Date.now()-T>45000)return j('못 잡음');if(F.s==='bite')P.press(true);else if(F.s==='fight')P.press(F.lv+F.v*.3<.57);else if(F.s==='idle')P.press(!F.hold);else if(F.hold)P.press(false);setTimeout(f,15)};f()}));s=await same('낚시');assert(s.fi);for(const p of [A,B])await p.click('#stx');
  await act(B,'trip',{r:4,w:1});await same('바다');await at(4);for(const p of [A,B])await p.click('#nav [data-o=job]');for(let i=0;i<14;i++)await act(i%2?A:B,'sand',{k:i+14,v:1+i%8});await same('모래');await w(500);await shot(A,38);await A.click('[data-cs]');s=await same('완성');assert(s.mo.castle);for(const p of [A,B])await p.click('#stx');
  const q=await A.evaluate(()=>{const m=Math.floor(SYNC.now()/6e4);return{m,k:2,r:SYNC.act('pearl',{m,k:2}).ok}});assert(q.r);s=await same('조개');assert.equal(s.pe[1],4);await w(900);await shot(B,39);
  }
  console.log(PART,'errs',errs,'크기',(await st(A)).length);await b.close();if(errs.length)process.exit(1);
})().catch(e=>{console.error(e,errs);process.exit(1)});
