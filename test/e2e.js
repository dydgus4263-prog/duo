// 시험: 두 브라우저로 방을 만들고 게임마다 양쪽 조작을 넣은 뒤, 두 화면의 검산값이 같은지 본다.
// 실행: node test/e2e.js [게임,게임]   (PORT=8124면 WebRTC 없이 우편함만)
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),assert=require('assert');
const U=`http://127.0.0.1:${process.env.PORT||8123}/`,OUT=process.env.OUT||'/tmp/';
const GAMES=(process.argv[2]||'duo,peng,cook,dino,chick,color,boat,alkkagi,mini,omok').split(',');
const errs=[];
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server','--disable-features=WebRtcHideLocalIpsWithMdns']});
  const mk=async(vp,m,tag)=>{const c=await b.newContext({viewport:vp,hasTouch:m,isMobile:m});if(process.env.LAT)await c.route(u=>u.port==='9000'&&u.search.includes('override'),async r=>{await new Promise(z=>setTimeout(z,+process.env.LAT));r.continue()});const p=await c.newPage();p.on('pageerror',e=>errs.push(tag+e.message));p.on('console',x=>['error','warning'].includes(x.type())&&errs.push(tag+x.text()));p.setDefaultTimeout(9000);return p};
  const A=await mk({width:844,height:390},true,'A '),B=await mk({width:1180,height:720},false,'B ');
  await A.goto(U);await A.click('#far');await A.waitForFunction(()=>document.querySelector('#lk').value.includes('r='));
  await A.screenshot({path:OUT+'room.png'});
  const link=await A.inputValue('#lk');await B.goto(link);
  for(const p of [A,B])await p.waitForSelector('#rm0.on');
  await B.fill('#a1','철수');await B.press('#a1','Enter');await A.waitForFunction(()=>document.querySelector('#a1').value==='철수');
  await A.waitForTimeout(800);console.log('direct',await A.evaluate(()=>ONLINE.direct()),await B.evaluate(()=>ONLINE.direct()));
  const fr=(p,g)=>p.frames().find(f=>f.url().includes('/g/'+g));
  const info=async g=>{const r=[];for(const p of [A,B]){const f=fr(p,g);r.push(f?await f.evaluate(()=>NET.info()):null)}return r};
  let turn=0;
  for(const g of GAMES){
    const S=turn++%2?B:A;await S.click(`#gs [data-id=${g}]`);
    for(const p of [A,B])await p.waitForFunction(g=>{const f=document.querySelector('#play iframe');return f&&f.contentWindow.NET&&f.contentWindow.NET.info&&f.contentWindow.NET.info().f>20},g);
    const fa=fr(A,g),fb=fr(B,g);
    await A.screenshot({path:OUT+g+'-menu-a.png'});
    if(g==='omok'){
      const put=async(p,_,x,y)=>{const f=fr(p,g),c=await f.locator('#c').boundingBox();const q=v=>(50+v*900/14)/1000;await p.mouse.click(c.x+c.width*q(x),c.y+c.height*q(y));await p.waitForTimeout(350)};
      await put(B,fb,0,0); // 남의 차례에는 안 놓인다
      for(let i=0;i<5;i++){await put(A,fa,3+i,7);if(i<4)await put(B,fb,3+i,9);if(i===2){await B.screenshot({path:OUT+'omok-b.png'});await B.reload();await B.waitForSelector('#play iframe');await B.waitForTimeout(1500);}}
      const f2=fr(B,g),t=[await fr(A,g).textContent('#end .big'),await f2.textContent('#end .big')];console.log('omok',t);assert.equal(t[0],t[1]);assert(t[0].includes('승리'));
      assert.equal(await f2.evaluate(()=>NET.info().bad),false);await f2.waitForSelector('#wb');await f2.click('#wb');await B.waitForTimeout(300);assert.equal(await f2.locator('#wish').count(),0,'진 사람이 카드를 뽑음');
      await fr(A,g).click('#wb');await f2.waitForSelector('#wish');await B.screenshot({path:OUT+'wish-b.png'});
      await A.waitForTimeout(300);assert.equal(await fr(A,g).textContent('.cd'),await f2.textContent('.cd'));await fr(A,g).click('#wish .wb:not(.w)');await A.waitForTimeout(400);
    }else if(g==='alkkagi'){
      for(const [p,f,x,dx] of [[A,fa,150,-1],[B,fb,850,1],[B,fb,850,1]]){const c=await f.locator('#c').boundingBox(),u=c.width/1190,i=p===A?75:145,px=c.x+(x+95)*u;
        const idx=p===A?2:1+Math.random()*3|0,py=c.y+(i+780*idx/4+95)*u;await p.mouse.move(px,py);await p.mouse.down();await p.mouse.move(px+dx*200*u,py+4,{steps:6});await p.waitForTimeout(500);await B.screenshot({path:OUT+'alk-b.png'});await p.mouse.up();await p.waitForTimeout(3200)}
      console.log('alkkagi',await fa.evaluate(()=>[...document.querySelectorAll('.turn')].map(e=>e.textContent+getComputedStyle(e).visibility)));
    }else{
      if(g==='mini'){
        await fa.click('#go');await B.keyboard.press('a');await B.waitForTimeout(400);const t=[await fa.textContent('#sig'),await fb.textContent('#sig')];console.log('mini',t);assert.equal(t[0],t[1]);
        await A.waitForTimeout(1000);await fb.click('[data-g=tug]');await A.waitForTimeout(300);
      }
      await (turn%2?fa:fb).click('#go');await A.waitForTimeout(g==='color'?400:2600);
      if(g==='color'){for(const k of ['Q','W','R'])await fa.click(`[data-k=${k}]`);for(const k of ['y','i','o','p'])await B.keyboard.press(k);await B.screenshot({path:OUT+'color-b.png'});await A.screenshot({path:OUT+'color-a.png'});await fa.click('#f0 .ok');await fb.click('#f1 .ok')}
      const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyD','KeyW','Space'],ka=['.lr','.st','.bt'];
      for(let i=0;i<14;i++){
        const k=keys[Math.random()*keys.length|0];await B.keyboard.down(k);
        for(const s of ka){const l=fa.locator('.pad.l '+s).first();if(await l.count()){const c=await l.boundingBox();await A.mouse.move(c.x+c.width*(.2+.6*Math.random()),c.y+c.height*(.2+.6*Math.random()));await A.mouse.down();await A.waitForTimeout(90);await A.mouse.up()}}
        if(g==='mini')await fa.locator('#k0').click();
        await B.waitForTimeout(100);await B.keyboard.up(k);
        if(i===7){await A.screenshot({path:OUT+g+'-a.png'});await B.screenshot({path:OUT+g+'-b.png'})}
      }
      if(['peng','cook'].includes(g)){await fa.evaluate(()=>document.querySelectorAll('#bar .ib')[1].click());await B.waitForTimeout(400);assert.equal(await fb.evaluate(()=>document.querySelector('#box').hidden),false,'멈춤이 전달되지 않음');await B.keyboard.press('Space');await A.waitForTimeout(400);assert.equal(await fa.evaluate(()=>document.querySelector('#box').hidden),true)}
    }
    await A.waitForTimeout(600);
    const [x,y]=await info(g);const my=new Map(y.sums),both=x.sums.filter(q=>my.has(q[0]));
    console.log(g,'frames',x.f,y.f,'D',x.D,y.D,'compared',both.length,'same',both.every(q=>my.get(q[0])===q[1]),'rtt',await A.evaluate(()=>Math.round(ONLINE.debug().rtt)));
    assert(both.length>3&&both.every(q=>my.get(q[0])===q[1]),g+' 어긋남');assert(!x.bad&&!y.bad);
    if(process.env.PORT!=='8124')assert(await A.evaluate(()=>ONLINE.direct()),'직접 연결 안 됨');
    const H=turn%2?A:B;await fr(H,g).click('.ib[aria-label="홈으로"]');
    for(const p of [A,B])await p.waitForFunction(()=>!document.querySelector('#play iframe'));
    await A.waitForTimeout(300);
  }
  const rec=await Promise.all([A,B].map(p=>p.evaluate(()=>ONLINE.room.rec.s.couple1)));assert.equal(rec[0],rec[1]);console.log(rec[0].slice(0,200));
  await A.screenshot({path:OUT+'home-a.png'});
  // 세 번째 사람, 없는 방, 한 기기 게임
  const C=await mk({width:390,height:844},true,'C ');await C.goto(link);await C.waitForTimeout(1500);console.log('3rd:',await C.textContent('#ts'));
  await C.goto(U+'?r=aaaaaaaaaaaaaaa');await C.waitForTimeout(600);console.log('none:',await C.textContent('#ts'));await C.screenshot({path:OUT+'home-m.png'});
  await C.goto(U+'#dino');await C.waitForTimeout(700);assert.equal(await fr(C,'dino').evaluate(()=>NET.on),false);assert.equal(await fr(C,'dino').locator('.pad').count(),2);
  console.log('errs',errs);await b.close();
})().catch(e=>{console.error(e,errs);process.exit(1)});
