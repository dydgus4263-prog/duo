// 우리 집 꾸미기의 놀거리 화면: 장보기, 요리, 밥 먹기. 규칙은 core.js, 입체 무대는 stage.js
import * as ST from './stage.js?v=14';
export default function(X){
const {S,W,C,$,toast,beep,tune,thud,J,un,nim,live,hearts,sheet,put,coin,esc,close}=X,o=()=>1-S.seat,stars=n=>`<i class="sr">${'★'.repeat(n)}<u>${'★'.repeat(3-n)}</u></i>`,ic=(k,i)=>`<img src="${ST.icon(k,i)}" alt="">`;
let kind='',arg=0,G=null,raf=0,ps=0;const here=()=>S.view.u[o()].d.length&&live(o())&&(S.view.av[o()].r>3?S.view.av[o()].r:0)===W.place();
const opts=x=>({...x,me:S.seat,day:S.view.day,looks:[0,1].map(c=>S.view.u[c].l),vis:[0,1].map(c=>c===S.seat||here())});
const title=(t,s='')=>{put($('stt'),esc(t));put($('stc'),s||coin+S.view.coin)};
const panel=h=>{const ch=put($('stp'),h);ST.panel($('stp').offsetHeight+12);return ch};
function show(k,a,x){if(kind==='cook'&&k!=='cook')drop();stopG();kind=k;arg=a;close();$('sto').innerHTML='';W.V.mv=null;ST.open(k,opts(x));W.V.stage=ST.render;document.body.classList.add('stg');$('st').hidden=false;sync()}
function leave(){if(!kind)return;drop();stopG();kind='';ST.close();W.V.stage=null;document.body.classList.remove('stg');$('st').hidden=true;$('stp').h='';$('stp').innerHTML='';$('sto').innerHTML='';lab='';W.wake();X.draw()}
$('stx').onclick=()=>{beep(440);leave()};

/* ---------- 장보기 ---------- */
const need=()=>{const s=S.view;if(s.wl<0)return'';const d=C.DISH[s.wl];return`<div class="wl"><b>${d[0]}</b>${d[1].map(i=>`<span class="${s.fr[i]?'ok':''}">${C.FOOD[i][0]}${s.fr[i]?' 있음':''}</span>`).join('')}</div>`};
function shopP(){const s=S.view,l=C.FOOD.map((f,i)=>f[2]===arg?i:-1).filter(i=>i>=0),w=s.wl<0?[]:C.lack(s,s.wl);title(C.SHOP[arg]+' 가게');
  const tabs=C.SHOP.map((n,k)=>`<button data-sk="${k}" aria-pressed="${k===arg}" class="${w.some(i=>C.FOOD[i][2]===k)?'dot':''}">${n}</button>`).join('');
  panel(`<div class="lt">${tabs}</div><div class="gd" style="--n:${l.length>4?3:4}">${l.map(i=>{const q=C.price(s,i);return`<button data-buy="${i}" class="${w.includes(i)?'nd':''}">${ic('food',i)}<b>${C.FOOD[i][0]}</b><span class="${s.coin<q?'low':''}">${coin}${q}${C.deal(s.day,arg)===i?' 반값':''}</span>${s.fr[i]?`<em>${s.fr[i]}</em>`:''}</button>`}).join('')}</div>${need()||'<p class="mu">만들 요리를 고르면 사야 할 재료를 표시해 줘요.</p>'}<button class="b" data-rc="1">${s.wl<0?'만들 요리 고르기':'요리 바꾸기'}</button>`)}
function buy(i){const r=S.act('buy',{i});if(!r.ok)return toast(r.why);ST.now().buy?.(i);beep(880,.06);beep(1180,.12,'triangle',.1,.07);if(r.ex)toast(`${C.FOOD[i][0]} 하나를 덤으로 받았어요!`);sync()}

/* ---------- 요리 고르기 ---------- */
function recipes(){const s=S.view,home=!W.place();if(s.ck&&home&&kind!=='cook')return show('cook',0,{ck:s.ck});sheet('rc',home?'뭐 해 먹을까?':'무슨 재료가 필요할까?',`<p class="mu">${home?'재료가 다 있으면 바로 만들 수 있어요. 둘이 일을 나눠 하면 더 빨라요.':'고르면 장보기 목록에 재료가 적혀요.'}</p>${s.ds.some(d=>!(d[2]>>S.seat&1))&&home?'<button class="b p" data-eat="1">만들어 둔 음식 먹기</button>':''}<div class="rcs">${C.DISH.map((d,k)=>{const l=C.lack(s,k);return[l.length,`<div class="rcp ${s.wl===k?'on':''}">${ic('dish',k)}<div><b>${d[0]}</b> ${s.rc[k]?stars(s.rc[k]):'<small>처음</small>'}<p>${d[1].map(i=>`<span class="${s.fr[i]?'ok':''}">${C.FOOD[i][0]}</span>`).join('')}</p></div>${home&&!l.length?`<button class="b r" data-ck="${k}">만들기</button>`:`<button class="b" data-wl="${k}">${s.wl===k?'골랐어요':'장보기'}</button>`}</div>`]}).sort((a,b)=>home?a[0]-b[0]:0).map(a=>a[1]).join('')}</div>`)}
function sheetClick(d){if(d.go){start(d.go);return 1}if(d.ck!==undefined){const r=S.act('cook',{k:+d.ck});if(!r.ok)return toast(r.why),1;tune([523,659,784]);show('cook',0,{ck:S.view.ck});return 1}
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
function press(dn){if(kind==='fish')return fishPress(dn);if(!G)return;const now=performance.now(),e=ST.now().st[G.j%2];if(!dn){const was=G.hold;G.hold=false;if(G.ty==='p'&&was&&G.lv>.06){const df=Math.abs(G.lv-G.tg),q=df<.055?3:df<.13?2:1;G.sc.push(q);e.pour=0;beep(q>1?988:330,.15);say(q===3?'딱 맞아요!':G.lv>G.tg?'조금 많아요':'조금 모자라요');if(G.sc.length>1)return end(Math.round((G.sc[0]+G.sc[1]+.1)/2));G.wait=now+750}return}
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

/* ---------- 고기 굽기 ---------- */
let mt=0,treat=-1,lab='';const sec=()=>S.now()/1000;
function grillP(){const s=S.view;ST.now().set(s.gr);title('계곡 불판');panel(treat>=0?`<p>${J(C.MEAT[treat][0],'이','가')} 딱 맛있게 익었어요!</p><div class="bt"><button class="b r" data-fd="0">내가 먹기</button>${here()?`<button class="b p" data-fd="1">${esc(un(o()))} 입에 쏙 넣어 주기</button>`:''}</div>`:`<p>불판의 빈 곳을 눌러 올리고, 초록 칸에 오면 눌러 뒤집어요. 반대쪽도 익으면 눌러서 꺼내요.</p><div class="gd" style="--n:5">${C.MEAT.map((m,i)=>`<button data-mt="${i}" aria-pressed="${i===mt}">${ic('meat',i)}<b>${m[0]}</b></button>`).join('')}</div>`);
  const h=s.gr.map((m,k)=>`<button data-gs="${k}" aria-label="${m?C.MEAT[m[0]][0]+(m[2]?' 꺼내기':' 뒤집기'):'빈 불판'}">${m?'<div class="dn0"><i></i><u></u></div>':'<b>+</b>'}</button>`).join('');if(h!==lab){lab=h;$('sto').innerHTML=h}}
function labels(){if(kind!=='grill')return;const A=ST.now();[...$('sto').children].forEach((e,k)=>{const [x,y]=ST.at(...A.pos(k)),m=S.view.gr[k];e.style.transform=`translate(${x-32}px,${y-28}px)`;if(m){const q=((m[2]?sec()-m[2]:sec()-m[1])/C.MEAT[m[0]][1]),u=e.querySelector('u');if(u){u.style.left=Math.min(98,q/4*100)+'%';e.classList.toggle('ok',q>=1&&q<2.3);e.classList.toggle('bad',q>=2.3)}}});requestAnimationFrame(labels)}
function slot(k){const m=S.view.gr[k];if(treat>=0)return;if(!m){const r=S.act('grill',{k,a:'put',i:mt});if(r.ok){noise(.5);beep(150,.2,'sawtooth',.03)}return sync()}if(!m[2]){const r=S.act('grill',{k,a:'flip'});if(r.ok){noise(.35);beep(520,.06)}return sync()}
  const r=S.act('grill',{k,a:'take'});if(!r.ok)return;const n=C.MEAT[r.i][0];if(r.ok&&r.a===1&&r.b===1){treat=r.i;tune([659,784,1047]);if(r.coin)toast(`잘 구웠어요! 코인 ${r.coin}개를 받았어요.`)}else if(!r.a||!r.b){toast(`${J(n,'이','가')} 덜 익었어요. 다음엔 조금 더 기다려요.`);beep(240,.15)}else if(r.a===3||r.b===3){toast(`${J(n,'이','가')} 까맣게 탔어요.`);beep(130,.3,'square',.06)}else{toast('조금 탔지만 먹을 만해요.');ST.now().feed(S.seat,r.i);beep(440)}sync()}
function feed(you){const c=you?o():S.seat,i=treat;treat=-1;ST.now().feed(c,i);hearts(you?9:5,c);if(you){S.poke('f'+i+'.');toast(`${esc(un(c))}에게 먹여 줬어요.`)}for(let k=0;k<4;k++)beep(200+k%2*60,.07,'sine',.15,.5+k*.25);sync()}
const noise=(d)=>{for(let i=0;i<14;i++)beep(1800+Math.random()*2600,.025,'square',.012,Math.random()*d)};

/* ---------- 낚시 ---------- */
let F=null;const FW=[22,22,18,10,8,10,8,2];
const fishP=()=>{const s=S.view,f=F||(F={s:'idle'}),n=[...C.FISH].filter((_,i)=>s.fi>>i&1).length;title('계곡 낚시터',`도감 ${n} / ${C.FISH.length}`);
  const B={idle:['초록 칸에서 누르면 멀리 던져요.','던지기'],cast:['휘익!',''],wait:['찌를 보고 있다가 쑥 들어가면 채요.','채기'],nib:['톡톡 건드려요. 아직이에요.','채기'],bite:['지금이에요!','채기'],fight:['꾹 눌러 감아요. 줄이 빨간 데까지 가면 끊어져요.','감기']}[f.s];
  if(f.s==='got')return panel(`<h3>${f.nw?'처음 잡은 ':''}${C.FISH[f.i][0]} ${f.cm}cm!</h3><p>${f.i===6?'예쁘게 보고 놓아줬어요.':'냉장고에 생선으로 넣었어요.'}${f.coin?` 코인 ${f.coin}개를 받았어요.`:''}</p><div class="fb">${C.FISH.map((x,i)=>`<span class="${s.fi>>i&1?'ok':''}">${s.fi>>i&1?ic('fish',i)+x[0]:'?'}</span>`).join('')}</div><button class="b r" data-fa="1">또 던지기</button>`);
  panel(`<p id="gt">${B[0]}</p>${f.s==='idle'||f.s==='fight'?`<div class="gz ${f.s==='fight'?'fz':''}"><i id="g0"></i><u id="g1"></u></div>`:''}${f.s==='fight'?'<div class="mt"><i id="g2"></i></div>':''}${B[1]?`<button class="hit ${f.s==='bite'?'go':''}" id="hit">${B[1]}</button>`:''}`)};
const fs=(s,x)=>{F={...F,s,t:performance.now()};ST.now().go(s,x);fishP()};
function fishLoop(now){if(kind!=='fish')return;const dt=Math.min(.05,(now-(F.l||now))/1000),A=ST.now();F.l=now;const e=(now-F.t)/1000,a=$('g0'),b=$('g1');
  if(F.s==='idle'&&b){F.x=(Math.sin(now*.0026)+1)/2;a.style.cssText='left:72%;width:20%';b.style.left=F.x*100+'%'}
  if(F.s==='cast'&&e>1){beep(300,.15,'sine',.16);F.n=Math.random()*3|0;F.w=1.6+Math.random()*3.4-F.pw*.8;fs('wait')}
  else if(F.s==='wait'&&e>F.w){if(F.n-->0){F.w=1+Math.random()*2.2;fs('nib');beep(420,.05,'sine',.08)}else{fs('bite');beep(880,.1,'square',.08);beep(1180,.14,'square',.08,.1);navigator.vibrate?.(120)}}
  else if(F.s==='nib'&&e>.9)fs('wait');
  else if(F.s==='bite'&&e>1.5){toast('한발 늦었어요. 미끼만 먹고 갔어요.');fs('idle')}
  else if(F.s==='fight'){const big=C.FISH[F.i][1]/60,pull=.18+big*.3+.16*Math.sin(now*.0021+F.i)*(1+big);F.v+=((F.hold?1.05:-.95)+pull*(F.hold?1:.35)-F.v*1.9)*dt*1.9;F.lv=Math.max(0,Math.min(1,F.lv+F.v*dt));if(F.lv===0||F.lv===1)F.v=0;const ok=F.lv>.3&&F.lv<.84;F.pr+=(ok?(.21-big*.085):F.lv<=.3?-.1:0)*dt;F.red=F.lv>.93?F.red+dt:0;A.pull=F.lv;A.prog=Math.max(0,F.pr);if(a){a.style.cssText='left:30%;width:54%';b.style.left=F.lv*100+'%';$('g2').style.width=F.pr*100+'%'}if(F.hold&&now-ps>110){ps=now;beep(700+F.lv*500,.02,'square',.025)}
    if(F.red>.75){toast('앗, 줄이 끊어졌어요.');beep(120,.25,'square',.08);fs('idle')}else if(F.pr<=0){toast('물고기가 도망갔어요.');fs('idle')}else if(F.pr>=1){const i=F.i,cm=Math.round(C.FISH[i][1]*(.8+Math.random()*.5)),r=S.act('fish',{i});if(!r.ok)return leave();Object.assign(F,{cm,nw:r.nw,coin:r.coin});tune([523,659,784,1047]);hearts(6);fs('got',i)}}
  requestAnimationFrame(fishLoop)}
function fishPress(dn){if(!F)return;F.hold=dn;if(!dn)return;if(F.s==='idle'){F.pw=F.x>.72&&F.x<.92?1:F.x*.7;beep(500,.2,'sine',.1);return fs('cast',F.pw)}if(F.s==='wait'||F.s==='nib'){toast('너무 빨랐어요. 쑥 들어갈 때 채요.');return fs('idle')}
  if(F.s==='bite'){const w=FW.map((v,i)=>v*(i>2&&i!==6?.5+(F.pw||0):1));let q=Math.random()*w.reduce((a,b)=>a+b),i=0;while((q-=w[i])>0)i++;Object.assign(F,{i,v:0,lv:.45,pr:.3,red:0,hold:true});tune([392,523]);fs('fight',.7+C.FISH[i][1]/50)}}

/* ---------- 모래성 ---------- */
let pc=1;const sandN=()=>S.view.sc.replace(/0/g,'').length;
function sandP(){const n=sandN();ST.now().set(S.view.sc);title('우리 모래성',`${n}조각`);panel(`<div class="gd sd">${C.PIECE.slice(1).map((t,i)=>`<button data-pc="${i+1}" aria-pressed="${pc===i+1}">${ic('piece',i+1)}<b>${t}</b></button>`).join('')}<button data-pc="0" aria-pressed="${!pc}"><b class="er">지우기</b></button></div><div class="bt"><button class="b" data-cl="1" ${n?'':'disabled'}>다 허물기</button><button class="b r" data-cs="1" ${n<12?'disabled':''}>${n<12?`${12-n}조각 더 쌓으면 완성`:'완성하기'}</button></div>`)}
function dig(k){const was=+S.view.sc[k],v=was===pc?0:pc;if(!was&&!v)return;const r=S.act('sand',{k,v});if(!r.ok)return r.why&&toast(r.why);ST.now().pat(S.seat);v?(beep(190,.09,'sine',.22),beep(900,.03,'square',.015)):beep(140,.12,'sine',.18);sync()}
function castle(){const r=S.act('castle',{});if(!r.ok)return toast(r.why);tune([523,659,784,1047]);hearts(10);toast(r.first?`첫 순간, ${C.MOM[r.mo][1]}! 코인 ${r.coin}개를 받았어요.`:r.coin?`멋진 모래성이에요! 코인 ${r.coin}개를 받았어요.`:'멋진 모래성이에요! 해변에 그대로 남아 있어요.')}
function places(){const p=W.place();sheet('pl','계곡에서 뭐 할까?',`<button class="b p" data-go="grill">고기 굽기</button><button class="b p" data-go="fish">낚시하기</button><p class="mu">잡은 생선은 집에서 생선구이를 만들 때 쓸 수 있어요.</p>`)}
const start=k=>{if(k==='grill'){treat=-1;lab='';show('grill',0,{now:()=>S.now()});labels()}if(k==='fish'){F={s:'idle',t:performance.now()};show('fish',0);requestAnimationFrame(fishLoop)}if(k==='sand')show('sand',0)};

/* ---------- 둘레 ---------- */
$('stp').addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.sk!==undefined){beep(520);return show('shop',+d.sk,{k:+d.sk})}if(d.buy!==undefined)return buy(+d.buy);if(d.rc)return recipes();if(d.tk!==undefined)return task(+d.tk);if(d.no){drop();stopG();return sync()}if(d.bite)return bite();if(d.mt!==undefined){mt=+d.mt;beep(600,.05);return sync()}if(d.fd!==undefined)return feed(+d.fd);if(d.fa)return fs('idle');if(d.pc!==undefined){pc=+d.pc;beep(600,.05);return sync()}if(d.cs)return castle();if(d.cl){if(d.sure||e.target.closest('button').textContent==='정말 허물기'){S.act('castle',{w:1});beep(120,.4,'sine',.2);return sync()}e.target.closest('button').textContent='정말 허물기';$('stp').h='';return}if(d.out)return leave()});
$('stp').addEventListener('pointerdown',e=>{if(e.target.id==='hit'){e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch{}press(true)}});for(const k of ['pointerup','pointercancel','lostpointercapture'])$('stp').addEventListener(k,e=>(e.target.id==='hit'||kind==='fish'&&F?.hold)&&press(false));
addEventListener('keydown',e=>{if(!kind||e.target.tagName==='INPUT')return;if(e.key==='Escape'&&$('sh').hidden)return leave();if((e.code==='Space'||e.code==='KeyE')&&(G||kind==='fish')){e.preventDefault();if(!e.repeat)press(true)}});addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='KeyE')press(false)});addEventListener('blur',()=>press(false));for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>kind==='fish'&&F?.hold&&press(false));
$('sto').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.gs;if(k!==undefined)slot(+k)});
const PN={shop:shopP,cook:cookP,eat:eatP,grill:grillP,fish:fishP,sand:sandP};
function sync(){if(!kind)return;const s=S.view,p=W.place();if(W.busy()||kind==='shop'&&p!==6||(kind==='cook'||kind==='eat')&&p||(kind==='grill'||kind==='fish')&&p!==5||kind==='sand'&&p!==4)return leave();
  if(kind==='cook'&&!s.ck){stopG();const d=s.ds.at(-1);return d&&!(d[2]>>S.seat&1)?eatOpen(d[0]):leave()}if(G&&s.ck&&s.ck[1][G.j]!=='ab'[S.seat])stopG();PN[kind]()}
return{on:()=>!!kind,sync,leave,recipes,sheetClick,shop:k=>show('shop',k,{k}),eat:eatOpen,tap(x,y){const i=ST.pick(x,y);if(kind==='shop'&&typeof i==='number')buy(i);if(kind==='sand'&&i!==null)dig(i)},start,fed(i){if(kind==='grill')ST.now().feed(S.seat,i);hearts(8);tune([660,880]);toast(`${esc(J(nim(o()),'이','가'))} ${J(C.MEAT[i]?.[0]||'고기','을','를')} 먹여 줬어요.`)},bitten(c){if(kind==='eat')ST.now().bite(c);hearts(4,c)},get game(){return G},get fishing(){return F},press,
  // 지금 곳에서 할 일: [단추 이름, 빨간 점]
  nav(){const s=S.view,p=W.place();return p===6?['장보기',s.wl>=0&&C.lack(s,s.wl).length]:p===5?['놀거리',0]:p===4?['모래성',0]:['요리',s.ck||mine()]},
  go(){const p=W.place();if(p===6){const s=S.view,w=s.wl<0?[]:C.lack(s,s.wl);return show('shop',w.length?C.FOOD[w[0]][2]:0,{k:w.length?C.FOOD[w[0]][2]:0})}if(p===5)return places();if(p===4)return start('sand');if(S.view.ck)return show('cook',0,{ck:S.view.ck});recipes()}}}
