// 우리 집 꾸미기의 놀거리 화면: 장보기, 요리, 밥 먹기. 규칙은 core.js, 입체 무대는 stage.js
import * as ST from './stage.js?v=10';
export default function(X){
const {S,W,C,$,toast,beep,tune,thud,J,un,nim,live,hearts,sheet,put,coin,esc,close}=X,o=()=>1-S.seat,stars=n=>`<i class="sr">${'★'.repeat(n)}<u>${'★'.repeat(3-n)}</u></i>`,ic=(k,i)=>`<img src="${ST.icon(k,i)}" alt="">`;
let kind='',arg=0,G=null,raf=0,ps=0;const here=()=>S.view.u[o()].d.length&&live(o())&&(S.view.av[o()].r>3?S.view.av[o()].r:0)===W.place();
const opts=x=>({...x,me:S.seat,day:S.view.day,looks:[0,1].map(c=>S.view.u[c].l),vis:[0,1].map(c=>c===S.seat||here())});
const title=(t,s='')=>{put($('stt'),esc(t));put($('stc'),s||coin+S.view.coin)};
const panel=h=>{const ch=put($('stp'),h);ST.panel($('stp').offsetHeight+12);return ch};
function show(k,a,x){if(kind==='cook'&&k!=='cook')drop();stopG();kind=k;arg=a;close();W.V.mv=null;ST.open(k,opts(x));W.V.stage=ST.render;document.body.classList.add('stg');$('st').hidden=false;sync()}
function leave(){if(!kind)return;drop();stopG();kind='';ST.close();W.V.stage=null;document.body.classList.remove('stg');$('st').hidden=true;$('stp').h='';$('stp').innerHTML='';W.wake();X.draw()}
$('stx').onclick=()=>{beep(440);leave()};

/* ---------- 장보기 ---------- */
const need=()=>{const s=S.view;if(s.wl<0)return'';const d=C.DISH[s.wl];return`<div class="wl"><b>${d[0]}</b>${d[1].map(i=>`<span class="${s.fr[i]?'ok':''}">${C.FOOD[i][0]}${s.fr[i]?' 있음':''}</span>`).join('')}</div>`};
function shopP(){const s=S.view,l=C.FOOD.map((f,i)=>f[2]===arg?i:-1).filter(i=>i>=0),w=s.wl<0?[]:C.lack(s,s.wl);title(C.SHOP[arg]+' 가게');
  const tabs=C.SHOP.map((n,k)=>`<button data-sk="${k}" aria-pressed="${k===arg}" class="${w.some(i=>C.FOOD[i][2]===k)?'dot':''}">${n}</button>`).join('');
  panel(`<div class="lt">${tabs}</div><div class="gd" style="--n:${l.length>4?3:4}">${l.map(i=>{const q=C.price(s,i);return`<button data-buy="${i}" class="${w.includes(i)?'nd':''}">${ic('food',i)}<b>${C.FOOD[i][0]}</b><span class="${s.coin<q?'low':''}">${coin}${q}${C.deal(s.day,arg)===i?' 반값':''}</span>${s.fr[i]?`<em>${s.fr[i]}</em>`:''}</button>`}).join('')}</div>${need()||'<p class="mu">만들 요리를 고르면 사야 할 재료를 표시해 줘요.</p>'}<button class="b" data-rc="1">${s.wl<0?'만들 요리 고르기':'요리 바꾸기'}</button>`)}
function buy(i){const r=S.act('buy',{i});if(!r.ok)return toast(r.why);ST.now().buy?.(i);beep(880,.06);beep(1180,.12,'triangle',.1,.07);if(r.ex)toast(`${C.FOOD[i][0]} 하나를 덤으로 받았어요!`);sync()}

/* ---------- 요리 고르기 ---------- */
function recipes(){const s=S.view,home=!W.place();if(s.ck&&home&&kind!=='cook')return show('cook',0,{ck:s.ck});sheet('rc',home?'뭐 해 먹을까?':'무슨 재료가 필요할까?',`<p class="mu">${home?'재료가 다 있으면 바로 만들 수 있어요. 둘이 일을 나눠 하면 더 빨라요.':'고르면 장보기 목록에 재료가 적혀요.'}</p>${s.ds.some(d=>!(d[2]>>S.seat&1))&&home?'<button class="b p" data-eat="1">만들어 둔 음식 먹기</button>':''}<div class="rcs">${C.DISH.map((d,k)=>{const l=C.lack(s,k);return[l.length,`<div class="rcp ${s.wl===k?'on':''}">${ic('dish',k)}<div><b>${d[0]}</b> ${s.rc[k]?stars(s.rc[k]):'<small>처음</small>'}<p>${d[1].map(i=>`<span class="${s.fr[i]?'ok':''}">${C.FOOD[i][0]}</span>`).join('')}</p></div>${home&&!l.length?`<button class="b r" data-ck="${k}">만들기</button>`:`<button class="b" data-wl="${k}">${s.wl===k?'골랐어요':'장보기'}</button>`}</div>`]}).sort((a,b)=>home?a[0]-b[0]:0).map(a=>a[1]).join('')}</div>`)}
function sheetClick(d){if(d.ck!==undefined){const r=S.act('cook',{k:+d.ck});if(!r.ok)return toast(r.why),1;tune([523,659,784]);show('cook',0,{ck:S.view.ck});return 1}
  if(d.wl!==undefined){const k=+d.wl,s=S.view;S.act('want',{k:s.wl===k?-1:k});beep(660);if(kind==='shop'){close();sync()}else if(S.view.wl===k){close();toast(`${C.DISH[k][0]} 재료를 장보기 목록에 적었어요. ${W.place()===6?'가게에서 사면 돼요.':'차를 타고 읍내 시장으로 가요.'}`)}else recipes();return 1}
  if(d.eat){eatOpen();return 1}}

/* ---------- 요리하기 ---------- */
const HOW={c:['초록 칸에 올 때 눌러요','썰기'],f:['초록 칸에 올 때 눌러요','뒤집기'],h:['누르면 불이 세져요. 초록 칸을 지켜요','불 올리기'],p:['꾹 눌러 붓고, 검은 선에서 놓아요','붓기']},GOOD=['','괜찮아요','잘했어요','완벽해요'];
const drop=()=>{const k=S.view?.ck;if(kind==='cook'&&G&&k)S.act('task',{k:k[0],j:G.j,x:1});G=null},stopG=()=>{cancelAnimationFrame(raf);raf=0;G=null};
function cookP(){const s=S.view,k=s.ck;if(!k)return;ST.now().set(k);const d=C.DISH[k[0]];title(d[0]);if(G)return gameP();ST.now().look(-1);
  panel(`<p>${here()?'둘이 하나씩 맡아요.':'재료를 차례대로 손질해요.'}</p><div class="tk">${d[2].map((t,j)=>{const v=k[1][j],dn=+v>0,w='ab'.indexOf(v),ok=C.ready(k,j);return`<button data-tk="${j}" ${dn||!ok||w===o()&&here()?'disabled':''} class="${dn?'dn':ok&&w<0?'go':''}"><b>${t[1]}</b><span>${dn?stars(+v):w===o()&&here()?`${esc(un(w))} 하는 중`:w>=0?'이어서 하기':ok?'할 수 있어요':'앞의 일이 끝나면'}</span></button>`}).join('')}</div>`)}
const gameP=()=>{panel(`<p id="gt">${G.w}</p><div class="gz ${G.ty==='p'?'pz':''}"><i id="g0"></i><u id="g1"></u></div><p class="mu" id="gs"></p><div class="bt"><button class="b" data-no="1">그만하기</button><button class="hit" id="hit">${HOW[G.ty][1]}</button></div>`)};
function task(j){const k=S.view.ck,ty=C.DISH[k[0]][2][j][0],by='ab'.indexOf(k[1][j]),r=S.act('task',{k:k[0],j,f:by===o()&&!here()?1:0});if(!r.ok)return r.why&&toast(r.why);
  G={j,ty,w:`${C.DISH[k[0]][2][j][1]}. ${HOW[ty][0]}`,t0:performance.now(),hit:0,miss:0,x:0,d:1,v:0,lv:0,in:0,burn:0,z:.4,n:0,sc:[],last:performance.now(),hold:false,tg:.6+Math.random()*.25};if(ty==='c'||ty==='f')zone();ps=1;beep(620);sync();ST.now().look(j%2);const e=ST.now().st[j%2];e.p=0;e.lvl=0;e.heat=.1;raf=requestAnimationFrame(loop)}
const zone=()=>{const w=G.ty==='c'?.25:.2;G.zw=w;let z;do z=.06+Math.random()*(.88-w);while(Math.abs(z-G.z)<.15);G.z=z};
function press(dn){if(!G)return;const now=performance.now(),e=ST.now().st[G.j%2];if(!dn){const was=G.hold;G.hold=false;if(G.ty==='p'&&was&&G.lv>.06){const df=Math.abs(G.lv-G.tg),q=df<.055?3:df<.13?2:1;G.sc.push(q);e.pour=0;beep(q>1?988:330,.15);say(q===3?'딱 맞아요!':G.lv>G.tg?'조금 많아요':'조금 모자라요');if(G.sc.length>1)return end(Math.round((G.sc[0]+G.sc[1]+.1)/2));G.wait=now+750}return}
  if(G.hold)return;G.hold=true;if(G.ty==='c'||G.ty==='f'){if(G.wait>now)return;const ok=G.x>=G.z-.015&&G.x<=G.z+G.zw+.015;if(ok){G.hit++;if(G.ty==='c'){e.hit=now;e.p=G.hit/7;thud()}else{e.toss=now;e.n++;beep(300,.12,'sine',.2);beep(520,.2,'triangle',.08,.15);G.wait=now+650}zone();say(['좋아요','딱 좋아요','그렇지!'][G.hit%3])}else{G.miss++;beep(160,.12,'square',.07);say('조금만 더 맞춰 봐요');G.wait=now+220}
    const n=G.ty==='c'?7:4;if(G.hit>=n){const a=G.ty==='c'?[1,4]:[0,2];G.ty==='f'?(G.over=1,setTimeout(()=>G&&end(G.miss<=a[0]?3:G.miss<=a[1]?2:1),700)):end(G.miss<=a[0]?3:G.miss<=a[1]?2:1)}}}
const say=t=>{const e=$('gs');if(e)e.textContent=t};
function loop(now){if(!G||kind!=='cook')return;const dt=Math.min(.05,(now-G.last)/1000);G.last=now;const e=ST.now().st[G.j%2],a=$('g0'),b=$('g1');if(!e||!a||G.over)return raf=requestAnimationFrame(loop);
  if(G.ty==='c'||G.ty==='f'){if(!(G.wait>now&&G.ty==='f')){G.x+=G.d*dt*(G.ty==='c'?.95+G.hit*.04:.85+G.hit*.1);if(G.x>1){G.x=1;G.d=-1}if(G.x<0){G.x=0;G.d=1}}a.style.cssText=`left:${G.z*100}%;width:${G.zw*100}%`;b.style.left=G.x*100+'%';$('gt').textContent=`${G.w} (${G.hit}/${G.ty==='c'?7:4})`}
  if(G.ty==='h'){G.v+=((G.hold?.75:-.55)-G.v*1.5)*dt*2.1;G.lv=Math.max(0,Math.min(1,G.lv+G.v*dt*1.5));if(G.lv===0||G.lv===1)G.v=0;G.z=.48+.14*Math.sin((now-G.t0)*.0006);G.zw=.24;const ok=G.lv>=G.z&&G.lv<=G.z+G.zw;if(ok)G.in+=dt;if(G.lv>.92)G.burn+=dt;e.heat=G.lv;a.style.cssText=`left:${G.z*100}%;width:${G.zw*100}%`;b.style.left=G.lv*100+'%';$('gt').textContent=`${G.w} (${Math.min(100,Math.round(G.in/6*100))}%)`;say(ok?'보글보글, 딱 좋아요':G.lv>G.z+G.zw?'너무 세요':'불이 약해요');if(now-ps>380){ps=now;if(ok)beep(180+Math.random()*120,.05,'sine',.07)}if(G.in>=6){const s=(now-G.t0)/1000;return end(s<11&&G.burn<.6?3:s<18&&G.burn<2.5?2:1)}}
  if(G.ty==='p'){if(G.wait){if(now>G.wait){G.wait=0;G.lv=0;G.v=0;G.tg=.55+Math.random()*.32;say('한 번 더 부어요')}}else if(G.hold){G.v=Math.min(.75,G.v+dt*.55);G.lv=Math.min(1.12,G.lv+(.16+G.v)*dt);if(now-ps>90){ps=now;beep(260+G.lv*420,.05,'sine',.04)}if(G.lv>=1.12)press(false)}if(!G)return;e.pour=G.hold&&!G.wait?1:0;e.lvl=G.lv;e.line.scale.setScalar(.94*(.62+.38*G.tg)/.72);a.style.cssText=`left:${G.tg*100/1.12-1}%;width:2%`;b.style.width=G.lv*100/1.12+'%'}
  raf=requestAnimationFrame(loop)}
function end(q){const g=G;stopG();const r=S.act('task',{k:S.view.ck[0],j:g.j,q});tune(q===3?[659,784,1047]:q===2?[659,784]:[523]);toast(GOOD[q]+(q===3?'!':''));if(r.ok&&r.dish!==undefined)return done(r);sync()}
function done(r){tune([523,659,784,1047]);eatOpen(r.dish);toast(`${C.DISH[r.dish][0]} 완성!${r.nw?' 처음 만든 요리라 코인 30개를 받았어요.':''}`);hearts(8)}

/* ---------- 밥 먹기 ---------- */
let ate=0;const mine=()=>S.view.ds.find(d=>!(d[2]>>S.seat&1));
function eatOpen(k){const d=k!==undefined?S.view.ds.findLast(d=>d[0]===k):mine();if(!d)return toast('차려 둔 음식이 없어요.');ate=0;show('eat',d[0],{dish:d[0]});eatQ=d[1];sync()}
let eatQ=1;
function eatP(){const s=S.view,d=s.ds.find(d=>d[0]===arg),left=d&&!(d[2]>>S.seat&1);title(C.DISH[arg][0],stars(eatQ));panel(`<p>${ate?`잘 먹었습니다! ${d&&!(d[2]>>o()&1)?`${esc(J(nim(o()),'이','가'))} 먹을 몫은 남겨 뒀어요.`:''}`:here()?'둘이 같이 먹어요.':'내 몫을 먹고, 상대 몫은 남겨 둬요.'}</p><div class="bt">${left?'<button class="b r" data-bite="1">잘 먹겠습니다</button>':'<button class="b p" data-out="1">다 먹었어요</button>'}</div>`)}
function bite(){const r=S.act('eat');if(!r.ok)return;ate=1;ST.now().bite(S.seat);S.poke('y'+S.seat);for(let i=0;i<5;i++)beep(200+i%2*60,.07,'sine',.16,i*.5);hearts(5);if(r.coin)toast(`맛있게 먹고 코인 ${r.coin}개를 받았어요.`);if(r.first)setTimeout(()=>toast(`첫 순간, ${C.MOM[r.mo][1]}!`),2500);sync()}

/* ---------- 둘레 ---------- */
$('stp').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.sk!==undefined){beep(520);return show('shop',+d.sk,{k:+d.sk})}if(d.buy!==undefined)return buy(+d.buy);if(d.rc)return recipes();if(d.tk!==undefined)return task(+d.tk);if(d.no){drop();stopG();return sync()}if(d.bite)return bite();if(d.out)return leave()});
$('stp').addEventListener('pointerdown',e=>{if(e.target.id==='hit'){e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}press(true)}});for(const k of ['pointerup','pointercancel','lostpointercapture'])$('stp').addEventListener(k,e=>e.target.id==='hit'&&press(false));
addEventListener('keydown',e=>{if(!kind||e.target.tagName==='INPUT')return;if(e.key==='Escape'&&$('sh').hidden)return leave();if((e.code==='Space'||e.code==='KeyE')&&G){e.preventDefault();if(!e.repeat)press(true)}});addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='KeyE')press(false)});addEventListener('blur',()=>press(false));
const PN={shop:shopP,cook:cookP,eat:eatP};
function sync(){if(!kind)return;const s=S.view,p=W.place();if(W.busy()||kind==='shop'&&p!==6||(kind==='cook'||kind==='eat')&&p)return leave();
  if(kind==='cook'&&!s.ck){stopG();const d=s.ds.at(-1);return d&&!(d[2]>>S.seat&1)?eatOpen(d[0]):leave()}if(G&&s.ck&&s.ck[1][G.j]!=='ab'[S.seat])stopG();PN[kind]()}
return{on:()=>!!kind,sync,leave,recipes,sheetClick,shop:k=>show('shop',k,{k}),eat:eatOpen,tap(x,y){const i=ST.pick(x,y);if(kind==='shop'&&typeof i==='number')buy(i)},bitten(c){if(kind==='eat')ST.now().bite(c);hearts(4,c)},get game(){return G},press,
  // 지금 곳에서 할 일: [단추 이름, 빨간 점]
  nav(){const s=S.view,p=W.place();return p===6?['장보기',s.wl>=0&&C.lack(s,s.wl).length]:p?null:['요리',s.ck||mine()]},
  go(){const p=W.place();if(p===6){const s=S.view,w=s.wl<0?[]:C.lack(s,s.wl);return show('shop',w.length?C.FOOD[w[0]][2]:0,{k:w.length?C.FOOD[w[0]][2]:0})}if(S.view.ck)return show('cook',0,{ck:S.view.ck});recipes()}}}
