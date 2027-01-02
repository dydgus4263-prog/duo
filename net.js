// 온라인 방에서 게임 하나를 두 화면에 똑같이 진행시킨다 (락스텝).
// 게임 코드는 그대로 두고 시계, 타이머, 난수, 저장소, 입력만 바꿔 끼운다. 두 화면은 같은 씨앗에서 시작해
// 1/60초 칸마다 두 사람의 입력을 같은 순서로 받으므로 결과가 같다. 온라인이 아니면 아무것도 하지 않는다.
window.NET={on:false};
(()=>{
  let H=null;try{H=parent!==window&&parent.ONLINE&&parent.ONLINE.session}catch{}
  if(!H)return;
  const html=document.documentElement,game=html.dataset.game,seat=H.seat,$=q=>document.querySelector(q);
  const realNow=performance.now.bind(performance),realRaf=window.requestAnimationFrame.bind(window),realTimer=window.setTimeout.bind(window),realEvery=window.setInterval.bind(window);
  const FT=1000/60;
  const NET=window.NET={on:true,seat,from:seat,sum:null,acts:{}};
  // kit.js로 만든 게임은 화면 입력을 가로채지 않고 NET.send로 행동만 보낸다
  const RAW='kit' in html.dataset;
  html.classList.add('online','me'+seat);

  /* ---------- 어느 기기에서나 같은 값이 나오는 수학 함수 ---------- */
  // sin, atan2, exp 등은 브라우저마다 마지막 자리가 달라 두 화면이 어긋날 수 있다. 사칙연산과 sqrt만으로 다시 만든다.
  const kS=x=>{const z=x*x;return x+x*z*(-1.66666666666666324348e-01+z*(8.33333333332248946124e-03+z*(-1.98412698298579493134e-04+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10)))))};
  const kC=x=>{const z=x*x;return 1-.5*z+z*z*(4.16666666666666019037e-02+z*(-1.38888888888741095749e-03+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09-z*1.13596475577881948265e-11)))))};
  const red=x=>{const n=Math.round(x*.6366197723675814);return[((n%4)+4)%4,x-n*1.57079632673412561417-n*6.07710050650619224932e-11]};
  const sin=x=>{const [q,y]=red(x);return q===0?kS(y):q===1?kC(y):q===2?-kS(y):-kC(y)};
  const cos=x=>{const [q,y]=red(x);return q===0?kC(y):q===1?-kS(y):q===2?-kC(y):kS(y)};
  const atan=x=>{ // 반으로 두 번 줄인 뒤 급수
    if(x<0)return-atan(-x);if(x>1)return 1.5707963267948966-atan(1/x);
    let y=x/(1+Math.sqrt(1+x*x));y=y/(1+Math.sqrt(1+y*y));const z=y*y;let s=0;for(let i=27;i>0;i-=2)s=1/i-z*s;return 4*y*s};
  const atan2=(y,x)=>x>0?atan(y/x):x<0?(y<0?atan(y/x)-Math.PI:atan(y/x)+Math.PI):y>0?Math.PI/2:y<0?-Math.PI/2:0;
  const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
  const exp=x=>{if(x<-700)return 0;if(x>700)return Infinity;const n=Math.round(x*1.4426950408889634),r=x-n*6.93147180369123816490e-01-n*1.90821492927058770002e-10;let s=1;for(let i=14;i>0;i--)s=1+s*r/i;f64[0]=0;u32[1]=(n+1023)<<20;return s*f64[0]};
  const log=x=>{if(!(x>0))return x===0?-Infinity:NaN;f64[0]=x;let n=(u32[1]>>>20)-1023;u32[1]=(u32[1]&0xfffff)|(1023<<20);let m=f64[0];if(m>1.4142135623730951){m/=2;n++}const s=(m-1)/(m+1),z=s*s;let t=0;for(let i=25;i>0;i-=2)t=1/i+z*t;return n*.6931471805599453+2*s*t};
  Object.assign(Math,{sin,cos,tan:x=>sin(x)/cos(x),atan,atan2,exp,log,pow:(a,b)=>b===0?1:a===0?0:exp(b*log(a)),cbrt:x=>x<0?-exp(log(-x)/3):x===0?0:exp(log(x)/3),hypot:(...a)=>{let s=0;for(const v of a)s+=v*v;return Math.sqrt(s)}});
  let rs=H.seed>>>0;
  Math.random=()=>{rs=(rs+0x6D2B79F5)>>>0;let t=rs;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};

  /* ---------- 시계와 타이머 ---------- */
  let f=0,vt=0,tid=0,timers=[],rafs=[];
  performance.now=()=>vt;
  const add=(fn,ms,ev,a)=>{const t={id:++tid,at:f*FT+Math.max(1,+ms||0),fn,ev:ev?Math.max(1,+ms||0):0,a};timers.push(t);return t.id},del=id=>{timers=timers.filter(t=>t.id!==id)};
  window.setTimeout=(fn,ms,...a)=>add(fn,ms,false,a);window.setInterval=(fn,ms,...a)=>add(fn,ms,true,a);
  window.clearTimeout=window.clearInterval=del;
  window.requestAnimationFrame=fn=>{rafs.push([++tid,fn]);return tid};window.cancelAnimationFrame=id=>{rafs=rafs.filter(r=>r[0]!==id)};
  const safe=(fn,...a)=>{try{fn(...a)}catch(e){console.error(e)}};
  Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});
  const hiddenNow=()=>document.visibilityState==='hidden';

  /* ---------- 저장소: 방의 기록을 쓴다 ---------- */
  const fake={getItem:k=>H.store.get(k),setItem:(k,v)=>H.store.set(k,String(v)),removeItem:k=>H.store.set(k,null)};
  Object.defineProperty(window,'localStorage',{value:fake,configurable:true});
  // 게임에 원래 있던 이어 하기 기능으로, 한쪽이 새로고침해도 하던 판을 되살린다
  let snap=null;window.claude={hot:{snapshot:fn=>{snap=fn},data:H.snap||{}}};
  NET.snapshot=()=>{try{return snap?JSON.parse(JSON.stringify(snap())):null}catch{return null}};

  /* ---------- 소리: 각자 화면을 처음 누를 때 켠다 ---------- */
  const AC=window.AudioContext||window.webkitAudioContext;let ac=null;
  if(AC)window.AudioContext=function(){return ac=ac||new AC()};
  const wakeAudio=()=>{try{ac=ac||new AC();if(ac.state!=='running')ac.resume()}catch{}};

  /* ---------- 입력 ---------- */
  const mine=[],theirs=new Map(),got={n:0};let D=6,upto=-1,peer={f:-1,upto:-1,at:0},acked=0;
  const queue=c=>{const at=Math.max(f+D,upto+1);mine.push([at,f,c]);send()};
  NET.send=(name,data)=>queue(['x',name,data]);
  const DIR={KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',Space:'a',Enter:'a',KeyF:'a',ShiftRight:'a',KeyG:'b',KeyE:'b',Slash:'b',Period:'b',KeyQ:'c',Comma:'c',Digit1:'1',Digit2:'2',Digit3:'3',Digit8:'1',Digit9:'2',Digit0:'3',Numpad1:'1',Numpad2:'2',Numpad3:'3'};
  const OWN=[{l:'KeyA',r:'KeyD',u:'KeyW',d:'KeyS',a:'KeyF',b:'KeyG',c:'KeyQ',1:'Digit1',2:'Digit2',3:'Digit3'},{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',a:'Enter',b:'Slash',c:'Comma',1:'Digit8',2:'Digit9',3:'Digit0'}][seat];
  const PADGAME=['dino','peng','duo','cook','chick','boat','hockey','land','shoot','run','tank','water'].includes(game),BOARD=['omok','alkkagi'].includes(game);
  const shown=q=>{const e=$(q);return!!e&&!e.closest('[hidden]')};
  const down=new Map();
  let replaying=false;
  function keyCode(code){
    if(code==='Escape'&&!['omok','mini'].includes(game))return code;
    if(code==='KeyR'&&game==='duo')return code;
    const d=DIR[code];
    if('bc123'.includes(d)&&game!=='water')return;
    if(PADGAME)return d==='a'&&['dino','duo','boat'].includes(game)?OWN.u:OWN[d];
    if(game==='mini')return d==='a'||code==='KeyL'||code==='KeyA'?['KeyA','KeyL'][seat]:undefined;
  }
  const clear=()=>{for(const c of down.values())queue(['k',c,0]);down.clear()};
  function onKey(e){
    if(replaying)return;
    if(RAW){if(e.isTrusted&&e.type==='keydown')wakeAudio();return}
    if(e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
    e.stopImmediatePropagation();
    if(e.type==='keydown'){
      if(e.isTrusted)wakeAudio();
      if($('#wish')){if(e.target.tagName!=='BUTTON')e.preventDefault();return}
      const go=(e.code==='Space'||e.code==='Enter')&&(shown('#go')?'#go':null);
      if(go){e.preventDefault();if(!e.repeat&&e.isTrusted)queue(['b',go]);return}
      const c=keyCode(e.code);if(!c)return;e.preventDefault();if(e.repeat||down.has(e.code))return;
      if(c!=='Escape'&&c!=='KeyR')down.set(e.code,c);queue(['k',c,1]);
    }else if(down.has(e.code)){const c=down.get(e.code);down.delete(e.code);if(![...down.values()].includes(c))queue(['k',c,0])}
  }
  addEventListener('keydown',onKey,true);addEventListener('keyup',onKey,true);
  const pathOf=e=>{const p=[];while(e&&!e.id&&e!==document.body){p.unshift(`:nth-child(${[...e.parentNode.children].indexOf(e)+1})`);e=e.parentNode}return[(e&&e.id?'#'+e.id:'body'),...p].join('>')};
  const cvOf=e=>BOARD&&e.target.id==='c'?e.target:null;
  const rect=Element.prototype.getBoundingClientRect;
  const norm=(cv,e)=>{const b=rect.call(cv);return[Math.round((e.clientX-b.left)/b.width*1e4)/1e4,Math.round((e.clientY-b.top)/b.height*1e4)/1e4]};
  let drag=null,moveF=-1,held=null;
  const flushMove=()=>{if(held){const h=held;held=null;moveF=f;queue(['p','pointermove',...h])}};
  function onPointer(e){
    if(replaying||!e.isTrusted)return;
    if(e.type==='pointerdown')wakeAudio();
    if(RAW)return;
    const t=e.target;if(t.closest?.('#pads,.ib,#netw'))return;
    const cv=cvOf(e);
    if(cv&&game==='alkkagi'){
      if(e.type==='pointerdown'){e.stopImmediatePropagation();if(e.button||drag!==null)return;drag=e.pointerId;try{Element.prototype.setPointerCapture.call(cv,drag)}catch{}queue(['p','pointerdown',...norm(cv,e)]);return}
      if(drag===null)return; // 커서 모양만 바뀌므로 그대로 둔다
      e.stopImmediatePropagation();if(e.pointerId!==drag)return;
      if(e.type==='pointermove'){held=norm(cv,e);if(moveF!==f)flushMove()}
      else{flushMove();if(e.type!=='pointerleave'){drag=null;queue(['p',e.type,...norm(cv,e)])}}
      return;
    }
    if(cv&&(e.type==='pointermove'||e.type==='pointerleave'))return;
    e.stopImmediatePropagation();
    const k=game==='mini'&&t.closest?.('.key');
    if(k&&e.type==='pointerdown'){e.preventDefault();if(k.id==='k'+seat){const c=['KeyA','KeyL'][seat];queue(['k',c,1]);const up=()=>{removeEventListener('pointerup',up,true);removeEventListener('pointercancel',up,true);queue(['k',c,0])};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)}}
  }
  for(const t of ['pointerdown','pointermove','pointerup','pointercancel','pointerleave'])addEventListener(t,onPointer,true);
  addEventListener('click',e=>{
    if(replaying)return;
    const t=e.target,b=t.closest?.('button');
    if(RAW&&!b?.classList.contains('wb'))return;
    if(b&&b.closest('.ib,#netw'))return;
    if(b&&b.id==='snd')return;
    const cv=cvOf(e);
    if(cv){e.stopImmediatePropagation();if(game==='omok')queue(['p','click',...norm(cv,e)]);return}
    if(!b)return;
    e.stopImmediatePropagation();e.preventDefault();b.blur();
    if(b.disabled||b.closest('.key'))return;
    queue(['b',pathOf(b)]);
  },true);
  addEventListener('change',e=>{
    if(RAW||replaying||e.target.id==='snd')return;e.stopImmediatePropagation();
    const t=e.target;if(t.id)queue(['v',t.id,t.type==='checkbox'?t.checked:t.value]);
  },true);
  for(const t of ['input','focus'])addEventListener(t,e=>{if(!RAW&&!replaying&&e.target.tagName==='INPUT')e.stopImmediatePropagation()},true);
  addEventListener('blur',e=>{if(e.target===window||e.target===document){e.stopImmediatePropagation();clear()}},true);
  document.addEventListener('visibilitychange',()=>{if(hiddenNow()){clear();if(PADGAME)queue(['k','Escape',1]);send(true)}else{last=realNow();send(true)}});

  function replay(who,[,at,c]){
    replaying=true;NET.from=who;vt=at*FT;
    try{
      const [t,a,b,y]=c;
      if(t==='k')document.body.dispatchEvent(new KeyboardEvent(b?'keydown':'keyup',{code:a,key:a,bubbles:true,cancelable:true}));
      else if(t==='x'){if(Object.hasOwn(NET.acts,a))NET.acts[a](b,who)}
      else if(t==='p'){const cv=$('#c');cv.dispatchEvent(Object.assign(new Event(a,{bubbles:true,cancelable:true}),{clientX:b,clientY:y,button:0,pointerId:1000+who,pointerType:'touch'}))}
      else if(t==='b'){let e=null;try{e=$(a)}catch{}if(e&&!e.disabled&&!e.closest('[hidden]')){e.dispatchEvent(new Event('pointerdown',{bubbles:true}));if(e.isConnected)e.dispatchEvent(new Event('click',{bubbles:true}))}}
      else if(t==='v'){const e=document.getElementById(a);if(e){if(e.type==='checkbox')e.checked=!!b;else e.value=b;e.dispatchEvent(new Event('change',{bubbles:true}))}}
    }catch(e){console.error(e)}
    replaying=false;NET.from=seat;
  }

  /* ---------- 진행 ---------- */
  const sums=new Map();let peerSum=null,bad=false;
  const str=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
  let mi=0;
  function step(){
    const ev=[];
    while(mi<mine.length&&mine[mi][0]===f)ev.push([seat,mine[mi++]]);
    const q=theirs.get(f);if(q){for(const x of q)ev.push([1-seat,x]);theirs.delete(f)}
    ev.sort((a,b)=>a[1][1]-b[1][1]||(a[0]===b[0]?0:(a[0]===f%2?-1:1)));
    for(const [w,x] of ev)replay(w,x);
    vt=f*FT;
    for(;;){let t=null;for(const x of timers)if(x.at<=vt&&(!t||x.at<t.at||(x.at===t.at&&x.id<t.id)))t=x;if(!t)break;if(t.ev)t.at+=t.ev;else del(t.id);safe(t.fn,...t.a)}
    const r=rafs;rafs=[];for(const [,fn] of r)safe(fn,vt);
    if(f%30===0){let s='';try{s=NET.sum?JSON.stringify(NET.sum()):''}catch{}sums.set(f,str(rs+s));if(sums.size>40)sums.delete(sums.keys().next().value);check()}
    f++;upto=Math.max(upto,f+D-1);
    if(held&&moveF!==f)flushMove();
  }
  function check(){if(peerSum&&!bad&&sums.has(peerSum[0])&&sums.get(peerSum[0])!==peerSum[1]){bad=true;console.warn('desync',peerSum[0]);H.desync()}}
  let last=realNow(),budget=0,stall=0,sentAt=0;
  function pump(){
    const now=realNow(),dt=now-last;last=now;
    D=H.delay();upto=Math.max(upto,f+D-1);
    // 앞서 나간 쪽이 조금 천천히 가서 두 화면의 시각을 맞춘다
    const ahead=peer.f<0?0:f-(peer.f+(now-peer.at+H.oneWay())/FT);
    budget=Math.min(8,budget+dt/FT*Math.max(.8,Math.min(1.25,1-ahead*.03)));
    let moved=false;const until=realNow()+12;
    while(budget>=1&&f<=peer.upto){step();budget--;moved=true;if(realNow()>until)break}
    if(moved){stall=now;send()}else if(now-sentAt>100)send();
    wait(now-stall>1500);
  }
  function send(force){
    sentAt=realNow();
    const un=mine.slice(acked,acked+70),hs=sums.size?[...sums].at(-1):null;
    const safeUpto=acked+70<mine.length?mine[acked+70][0]-1:upto;
    H.send([H.e,f,safeUpto,acked,un,got.n,hs],force);
  }
  NET.recv=p=>{
    const [,pf,pu,base,ev,ack,hs]=p;
    acked=Math.max(acked,ack);
    if(base>got.n)return;
    for(let i=got.n-base;i<ev.length;i++){const x=ev[i];if(i<0)continue;if(!theirs.has(x[0]))theirs.set(x[0],[]);theirs.get(x[0]).push(x);got.n++}
    if(pu>=peer.upto)peer.upto=pu;
    if(pf>=peer.f){peer.f=pf;peer.at=realNow()}
    if(hs&&(!peerSum||hs[0]>=peerSum[0])){peerSum=hs;check()}
    if(hiddenNow())pump();
  };
  // 그리기를 진행과 따로 하는 게임용: 진짜 시계와 화면 갱신, 다음 프레임까지 온 정도, 누른 것이 적용될 때까지 남은 프레임
  Object.assign(NET,{now:realNow,raf:realRaf,frac:()=>Math.min(1,budget),lead:()=>Math.max(f+D,upto+1)-f});
  NET.info=()=>({f,D,peer:{...peer},sums:[...sums],bad});
  // 기다림 안내
  let w=null;
  function wait(on){
    if(on&&!w){w=document.createElement('div');w.id='netw';w.innerHTML='<p></p><button type="button">홈으로</button>';w.querySelector('button').onclick=()=>H.home();document.body.append(w)}
    if(w){w.hidden=!on;if(on)w.querySelector('p').textContent=H.peerName()+(peer.f<0?'님 화면을 여는 중이에요':'님을 기다리고 있어요')}
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const cv=$('#c');
    if(cv&&BOARD){cv.getBoundingClientRect=()=>replaying?{left:0,top:0,width:1,height:1}:rect.call(cv);cv.setPointerCapture=()=>{}}
    for(const i of ['n0','n1']){const e=document.getElementById(i);if(e){e.readOnly=true;e.tabIndex=-1}}
    const k=document.querySelectorAll('#keys div')[seat],how={dino:['방향키로 이동','스페이스바나 ↑로 점프'],duo:['방향키로 이동','스페이스바나 ↑로 점프'],chick:['방향키로 이동'],boat:['↑ 젓기, ↓ 뒤로'],peng:['방향키로 이동','스페이스바로 돌진'],cook:['방향키로 이동','스페이스바로 집기, 놓기'],hockey:['방향키로 이동','스페이스바로 세게 치기'],land:['방향키로 이동','스페이스바로 돌진'],shoot:['방향키로 이동','스페이스바로 폭탄'],run:['방향키로 달리기, ↑ 위로 쏘기','스페이스바로 점프'],tank:['방향키로 이동','스페이스바로 발사'],water:['방향키로 이동','스페이스바 풍선, 1 2 3 아이템']}[game];
    if(k&&how&&!html.classList.contains('touch')){const b=document.createElement('b');b.textContent=how[0];k.replaceChildren(b,how[1]||'')}
    if(k){const s=document.createElement('p');s.className='who';const w=({dino:['왼쪽 초록 공룡','오른쪽 파란 공룡'],peng:['왼쪽 빨간 펭귄','오른쪽 파란 펭귄'],hockey:['왼쪽 빨간 채','오른쪽 파란 채']}[game]||['토끼','곰'])[seat];s.textContent='나는 '+w+((w.charCodeAt(w.length-1)-44032)%28?'이에요':'예요');k.parentNode.before(s)}
  });
  addEventListener('load',()=>{
    last=stall=realNow();H.ready(NET);send(true);
    const loop=()=>{realRaf(loop);pump()};realRaf(loop);
    realEvery(()=>{if(hiddenNow())pump()},250);
  });
})();
