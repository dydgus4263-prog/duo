// 시험: 둘이 키우기. 브라우저 두 개가 따로, 또 동시에 돌볼 때 상태가 하나로 모이는지 본다.
// 실행: 데이터베이스 에뮬레이터와 node test/srv.js를 켜고 node test/pet.js (MINI=1이면 미니게임 한 판까지만)
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),assert=require('assert');
const U=`http://127.0.0.1:${process.env.PORT||8123}/`,O=process.env.OUT||'/tmp/',errs=[];
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server']});
  const mk=async(w,h,t)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errs.push(t+e.stack));p.on('console',x=>x.type()==='error'&&!/status of 40[13]|DISCONNECTED/.test(x.text())&&errs.push(t+x.text()));return p};
  const A=await mk(390,844,'A '),B=await mk(375,667,'B '),w=ms=>A.waitForTimeout(ms),shot=async n=>{await A.screenshot({path:O+'p'+n+'a.png'});await B.screenshot({path:O+'p'+n+'b.png'})};
  const st=p=>p.evaluate(()=>JSON.stringify(SYNC.view)),same=async m=>{for(let i=0;i<30;i++){if(await A.evaluate(()=>SYNC.pend.length)+await B.evaluate(()=>SYNC.pend.length)===0&&await st(A)===await st(B))return;await w(100)}assert.equal(await st(A),await st(B),m)};
  await A.goto(U+'pet.html');await w(300);await A.screenshot({path:O+'p0a.png'});
  await A.fill('#my','용이');await A.click('#st0');await A.waitForSelector('#in .b:not([data-k])');await A.click('#in .b:not([data-k])');await A.click('[data-o=warm]');
  await w(300);const link=await A.evaluate(()=>location.href);
  await B.goto(link);await B.waitForSelector('.pick');await shot(1);await B.click('.pick >> nth=1');await B.fill('#my','달이');await B.click('#st0');await B.waitForSelector('#top:not([hidden])');
  await B.click('[data-o=warm]');await B.waitForSelector('#in h1');await A.waitForSelector('#in h1');await w(300);await shot(2);
  await B.click('#in button');await B.fill('#ta','몽이');await B.click('[data-a=name]');await A.click('#in button');await w(200);await A.click('#x').catch(()=>{});await same('이름');
  await w(3000);await shot(3);
  // 거의 동시에 누르기
  for(const [p,i] of [[A,0],[B,1]])await p.evaluate(()=>{});
  await Promise.all([A,B].map(async(p,i)=>{await p.click('#acts [data-o=feed]');await p.click(`[data-f="${i}"]`)}));await w(900);await same('밥');
  let s=JSON.parse(await st(A));assert.deepEqual(s.td.fd,[1,1]);
  // 쓰다듬기, 씻기기
  const box=async p=>p.locator('#pt').boundingBox();
  for(const p of [A,B]){const r=await box(p);for(let i=0;i<7;i++){await p.mouse.click(r.x+r.width/2,r.y+r.height*.6);await w(190)}}
  await w(1300);await same('쓰다듬기');s=JSON.parse(await st(A));assert(s.td.pt.every(n=>n>=5),s.td.pt);
  await A.click('#acts [data-o=wash]');{const r=await box(A);await A.mouse.move(r.x+30,r.y+r.height*.5);await A.mouse.down();for(let i=0;i<60&&!(await A.evaluate(()=>document.querySelector('#wm').hidden));i++){await A.mouse.move(r.x+r.width*(i%2?.75:.25),r.y+r.height*(.4+.05*(i%6)));if(i===22)await A.screenshot({path:O+'p4a.png'})}await A.mouse.up()}await w(300);
  await same('씻기');s=JSON.parse(await st(A));assert.equal(s.td.ws[0],1);
  // 질문: 둘 다 답해야 열린다
  await A.click('#acts [data-o=ans]');await A.fill('#ta','맑음 <b>아주</b>');await A.click('[data-a=ans]');await w(400);await B.click('#acts [data-o=ans]');assert.match(await B.textContent('#bd'),/벌써 답했어요/);assert.doesNotMatch(await B.textContent('#bd'),/맑음/);await shot(5);
  await B.fill('#ta','구름 조금');await B.click('[data-a=ans]');await w(600);assert.match(await A.textContent('#bd'),/구름 조금/);await A.waitForFunction(()=>SYNC.view.q.ar===1);await same('질문');await A.screenshot({path:O+'p6a.png'});
  for(const p of [A,B])await p.click('#x');
  await B.click('#top [data-o=book]');await B.click('[data-b=ans]');await B.waitForSelector('#di .an');assert.match(await B.textContent('#di'),/맑음/);await B.click('[data-b=dex]');await B.screenshot({path:O+'p6b.png'});await B.click('#x');
  // 쪽지
  await A.click('#top [data-o=note]');await A.fill('#ta','잘 자!');await A.click('[data-a=note]');await A.click('#x');await B.waitForSelector('#top .ic.dot');await w(3300);await B.screenshot({path:O+'p7b.png'});await B.click('#top [data-o=note]');assert.match(await B.textContent('#bd'),/잘 자!/);await B.click('#x');await same('쪽지');
  // 미니게임
  const game=async(p,n)=>{await p.click('#acts [data-o=play]');if(n===8)await p.screenshot({path:O+'p8s.png'});await p.click('[data-a=go]');await w(5500);await p.screenshot({path:O+'p'+n+'g.png'});for(let i=0;i<140&&await p.locator('#gm').count();i++){const r=await p.locator('#gm').boundingBox().catch(()=>null);if(r)await p.mouse.click(r.x+20+Math.random()*(r.width-40),r.y+r.height*.7);await w(200)}await p.waitForSelector('#bd .big',{timeout:45000})};
  if(!process.env.MINI)await A.evaluate(()=>SYNC.act('play',{k:20}));else{await game(A,8);await w(300);await A.screenshot({path:O+'p9a.png'});await A.click('[data-a=x]')}await same('놀기');s=JSON.parse(await st(A));assert.equal(s.td.pl[0],1);if(process.env.MINI){console.log('미니게임',s.td.bs,errs);await b.close();process.exit(errs.length?1:0)}
  // 끊긴 채로 한 일이 나중에 저장된다
  await B.context().setOffline(true);await B.click('#acts [data-o=wash]');await B.evaluate(()=>{document.querySelector('#wm').hidden=true;document.querySelector('#who').hidden=false;SYNC.act('wash')});await A.evaluate(()=>SYNC.act('note',{x:'끊긴 사이'}));await w(900);await B.context().setOffline(false);await w(3000);await same('끊김');s=JSON.parse(await st(A));assert.deepEqual(s.td.ws,[1,1]);assert.equal(s.nt[1][0][0],'끊긴 사이');
  // 사건, 상자, 가게
  await w(3000);if(await A.locator('[data-e="0"]').count()){await A.click('[data-e="0"]');await w(400);await A.screenshot({path:O+'p10a.png'})}
  await same('사건');const n=await A.evaluate(()=>CORE.dots(SYNC.view));console.log('할 일',n);if(n>=8){await B.click('#box');await w(300);await B.screenshot({path:O+'p11b.png'});await B.click('[data-a=x]')}
  await A.click('#acts [data-o=deco]');await A.click('[data-i=h4]');await A.click('[data-t=f]');await w(200);await A.screenshot({path:O+'p12a.png'});await A.click('#x');await same('가게');
  // 다음 날들을 앞당겨 모습을 본다: 다 자란 뒤 둘 다 눌러야 떠난다
  await B.reload();await B.waitForSelector('#top:not([hidden])');assert.equal(await B.locator('.pick').count(),0,'같은 기기는 다시 묻지 않는다');
  for(const p of [A,B])await p.evaluate(()=>{SYNC.skew+=864e5*3});await A.evaluate(()=>SYNC.on.wake());await w(500);assert.equal(await A.evaluate(()=>SYNC.view.q.i),1);assert.equal(await A.evaluate(()=>SYNC.view.td.box),0);await same('다음 날');await A.screenshot({path:O+'p13a.png'});
  // 셋째 기기: 누구인지 고르고 들어온다
  const D=await mk(820,1100,'D ');await D.goto(link);await D.waitForSelector('.pick');await D.click('.pick >> nth=0');await D.waitForSelector('#top:not([hidden])');await w(600);await D.screenshot({path:O+'p14d.png'});assert.equal(await D.evaluate(()=>SYNC.seat),0);
  await D.goto(U+'pet.html?r=aaaaaaaaaaaaaaa');await D.waitForSelector('#st0');
  // 둘이 한판 첫 화면에서 같은 링크가 통한다
  await D.goto(link.replace('pet.html?','index.html?play&'));await D.waitForSelector('#rm0:not([hidden])');
  console.log('errs',errs,'크기',(await st(A)).length);await b.close();if(errs.length)process.exit(1);
})().catch(e=>{console.error(e,errs);process.exit(1)});
