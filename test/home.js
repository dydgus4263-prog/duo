// 시험: 우리 집 꾸미기. 브라우저 두 개가 따로, 또 동시에 꾸밀 때 집이 하나로 모이는지 본다.
// 실행: 데이터베이스 에뮬레이터와 node test/srv.js를 켜고 node test/home.js
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),assert=require('assert');
const U=`http://127.0.0.1:${process.env.PORT||8123}/`,O=process.env.OUT||'/tmp/',errs=[];
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const mk=async(w,h,t)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(t+e.message+e.stack));p.on('console',x=>x.type()==='error'&&!/status of 40[13]|DISCONNECTED/.test(x.text())&&errs.push(t+x.text()));return p};
  const A=await mk(390,844,'A '),B=await mk(375,667,'B '),w=ms=>A.waitForTimeout(ms),shot=(p,n)=>p.screenshot({path:O+'h'+n+'.png'});
  const st=p=>p.evaluate(()=>CORE.pack(SYNC.view)),act=(p,t,x)=>p.evaluate(([t,x])=>{const r=SYNC.act(t,x);return r.ok?'ok':r.why},[t,x]);
  const same=async m=>{for(let i=0;i<50;i++){if(await A.evaluate(()=>SYNC.pend.length)+await B.evaluate(()=>SYNC.pend.length)===0&&await st(A)===await st(B))return JSON.parse(await A.evaluate(()=>JSON.stringify(SYNC.view)));await w(100)}assert.equal(await st(A),await st(B),m)};
  // 이사, 초대
  await A.goto(U+'home.html');await A.fill('#my','용이');await A.click('#st0');await A.click('#in [data-n]');await A.click('#in [data-i=lp]');
  const link=await A.evaluate(()=>location.href);
  await B.goto(link);await B.click('.pick >> nth=1');await B.fill('#my','달이');await B.click('#st0');await B.click('#in [data-i=pm]');await w(700);
  let s=await same('초대');assert.deepEqual(s.u.map(u=>u.n),['용이','달이']);assert.equal(s.coin,300+30+50);assert.equal(s.inv.length,2);
  // 화면에서 손가락으로: 소파 사서 놓기, 끌어 옮기기, 돌리기, 색, 창고, 되돌리기
  await A.click('[data-m=edit]');await A.click('[data-k=sit]');await A.click('.tray [data-i=so]');await shot(A,1);await A.click('[data-b=put]');await w(500);s=await same('소파');
  const so=s.it.find(o=>o.i==='so');assert(so);assert.equal(s.coin,320);
  const at=(p,u)=>p.evaluate(u=>{const c=document.getElementById('cv').getBoundingClientRect();for(let y=150;y<c.height-10;y+=6)for(let x=6;x<c.width-6;x+=6)if(HOME.W.pick(x,y).u===u)return[x+c.left+8,y+c.top+8]},u);
  let q=await at(A,so.u);assert(q,'소파가 보인다');await A.mouse.move(...q);await A.mouse.down();for(let i=1;i<9;i++)await A.mouse.move(q[0]+i*4,q[1]+i*7);await shot(A,2);await A.mouse.up();await w(300);s=await same('옮기기');const s2=s.it.find(o=>o.u===so.u);assert(s2.x!==so.x||s2.y!==so.y,'끌어서 옮겨졌다');
  await A.click('[data-b=turn]');await A.click('#bar [data-c="6"]');s=await same('돌리기');assert.equal(s.it.find(o=>o.u===so.u).c,6);assert.notEqual(s.it.find(o=>o.u===so.u).d,so.d);
  await A.click('[data-b=store]');s=await same('창고');assert(!s.it.some(o=>o.u===so.u));await A.click('#cam0');s=await same('되돌리기');assert(s.it.some(o=>o.i==='so'&&o.c===6));assert.equal(s.coin,320);
  // 같은 자리에 동시에 놓으면 하나만 놓이고 코인도 한 번만 나간다
  for(const o of s.it.filter(o=>['bx','mt'].includes(o.i)))await act(A,'store',{u:o.u});await same('비우기');
  await Promise.all([act(A,'put',{u:'qa1',i:'bb',r:0,x:10,y:10,d:0,k:4}),act(B,'put',{u:'qb1',i:'st',r:0,x:10,y:10,d:0,k:3})]);s=await same('겹침');const won=s.it.filter(o=>o.u==='qa1'||o.u==='qb1');assert.equal(won.length,1);assert.equal(s.coin,320-(won[0].i==='bb'?25:10));
  // 둘이 마구 꾸미기: 겹치는 물건이 없어야 한다
  const mad=(p,n)=>p.evaluate(async n=>{for(let i=0;i<n;i++){const s=SYNC.view,C=CORE,L=s.it.filter(o=>o.r===0),o=L[Math.random()*L.length|0],q=Math.random();if(q<.6)SYNC.act('move',{u:o.u,r:0,x:Math.random()*12|0,y:Math.random()*12|0,d:C.K(o.i)==='w'?Math.random()*4|0:Math.random()*4|0});else if(q<.8)SYNC.act('paint',{u:o.u,k:Math.random()*10|0});else if(s.inv.length){const v=s.inv[0],t=C.spot(s,v[0],0);if(t)SYNC.act('put',{u:SYNC.rnd(3),i:v[0],r:0,...t,k:v[1]})}else SYNC.act('store',{u:o.u});await new Promise(r=>setTimeout(r,30))}},n);
  await Promise.all([mad(A,40),mad(B,40)]);s=await same('마구');assert.deepEqual(await A.evaluate(()=>SYNC.view.it.filter(o=>!o.r).map(o=>CORE.can(SYNC.view,o,CORE.kids(SYNC.view,o).map(k=>k.u))).filter(Boolean)),[]);
  // 오늘: 서로 모르게 고르기, 손님
  await A.click('[data-m=live]');await A.click('#nav [data-o=day]');await shot(A,3);await A.click('[data-p="1"]');await w(500);await B.click('#nav [data-o=day]');assert.match(await B.textContent('#bd'),/벌써 골랐어요/);assert(!await B.locator('#bd .me').count());const c0=(await same('고르기')).coin;await B.click('[data-p="1"]');s=await same('마음');assert.equal(s.td.pr[1],1);assert.equal(s.coin,c0+40);await w(300);await shot(B,4);assert.match(await A.textContent('#bd'),/마음이 통했어요/);
  for(const p of [A,B])await p.click('#x');
  // 꾸며 둔 집에서 나란히 앉기: 따로 들어와도 순간이 생긴다
  for(const o of s.it.filter(o=>!['do','wn'].includes(o.i)))await act(A,'store',{u:o.u});
  await same('비움');await A.evaluate(()=>{SYNC.base.coin=SYNC.view.coin=9999;SYNC.act('home',{x:'용달이네'})});await same('돈');
  const set=[['rs',0,3,5,0,0],['so',0,3,8,2,2],['tv',0,4,0,0,1],['tl',0,4,5,0,1],['ck',0,5,5,0,0],['pm',0,0,0,0,0],['bs',0,0,4,1,1],['fl',0,8,0,0,4],['lp',0,9,9,0,3],['ca',0,9,5,0,4],['fp',0,0,8,1,0],['gl',0,7,5,0,4],['bt',1,7,1,0,0],['bd',1,1,1,0,2],['mo',1,5,1,0,4],['cf',3,4,5,0,3],['ap',3,1,1,0,3],['tn',3,7,1,0,2],['pd',3,0,8,0,0],['te',3,9,8,0,6]];
  for(const r of [1,2,3])assert.equal(await act(A,'room',{r}),'ok');
  for(const [n,[i,r,x,y,d,k]] of set.entries()){const e=await act(A,'put',{u:'s'+String(n).padStart(2,'0'),i,r,x,y,d,k});assert.equal(e,'ok',i+e)}
  await act(A,'wall',{r:0,w:3,k:5});s=await same('가구');
  await act(A,'go',{r:0,x:0,y:0,u:'s01',s:0});await act(B,'go',{r:0,x:0,y:0,u:'s01',s:1});await act(B,'say',{x:'오늘 영화 뭐 봐?'});s=await same('영화');assert(s.mo.movie);await w(4200);
  for(const p of [A,B])if(await p.locator('#in .b').count())await p.click('#in .b');await shot(A,5);await shot(B,6);
  const room=(p,r)=>p.click(`#rooms [data-r="${r}"]`),hour=(p,h)=>p.evaluate(h=>{HOME.W.clock(h,10)},h);
  for(const p of [A,B]){await room(p,3);await hour(p,21)}await act(A,'go',{r:3,x:0,y:0,u:'s15',s:0});await act(B,'go',{r:3,x:0,y:0,u:'s15',s:1});s=await same('불멍');assert(s.mo.fire);await w(4000);for(const p of [A,B])if(await p.locator('#in .b').count())await p.click('#in .b');await hour(A,21);await w(300);await shot(A,7);
  for(const p of [A,B])await room(p,1);await act(A,'go',{r:1,x:0,y:0,u:'s13',s:0});await act(B,'go',{r:1,x:0,y:0,u:'s13',s:1});await act(A,'lamp',{r:1});s=await same('잠');assert(s.mo.sleep);await w(4000);for(const p of [A,B])if(await p.locator('#in .b').count())await p.click('#in .b');await hour(A,22);await w(300);await shot(A,8);
  await A.click('#nav [data-o=photo]');await A.waitForSelector('#pic');await w(300);await shot(A,9);await A.click('#x');await A.click('#top [data-o=book]');await shot(A,10);await A.click('#x');await A.click('#top [data-o=set]');await shot(A,11);await A.click('#x');
  // 끊긴 채로 꾸민 것이 나중에 저장된다
  await B.context().setOffline(true);await act(B,'paint',{u:'s13',k:8});await act(A,'paint',{u:'s01',k:6});await w(700);await B.context().setOffline(false);await w(2500);s=await same('끊김');assert.equal(s.it.find(o=>o.u==='s13').c,8);assert.equal(s.it.find(o=>o.u==='s01').c,6);
  // 다시 들어오기, 다음 날
  await B.reload();await B.waitForSelector('#top:not([hidden])');assert.equal(await B.locator('.pick').count(),0);await same('다시');
  const g=s.td;for(const p of [A,B])await p.evaluate(()=>{SYNC.skew+=864e5});await A.evaluate(()=>SYNC.on.wake());s=await same('다음 날');assert.equal(s.td.pr,null);assert.deepEqual(s.td.v,[1,0]);
  // 같은 링크로 둘이 키우기, 둘이 한판도 열린다. 없는 링크는 처음 화면
  await B.goto(link.replace('home.html','pet.html'));await B.waitForSelector('#in h1');await B.goto(link.replace('home.html','index.html'));await B.waitForSelector('#rm0:not([hidden])');
  await B.goto(U+'home.html?r=aaaaaaaaaaaaaaa');await B.waitForSelector('#st0');
  // 넓은 화면
  const D=await mk(1280,800,'D ');await D.goto(link);await D.click('.pick >> nth=0');await D.waitForSelector('#top:not([hidden])');await D.click('#rooms [data-r="0"]');await D.click('[data-m=edit]');await D.click('[data-k=style]');await w(700);await shot(D,12);
  console.log('errs',errs,'크기',(await st(A)).length);await b.close();if(errs.length)process.exit(1);
})().catch(e=>{console.error(e,errs);process.exit(1)});
