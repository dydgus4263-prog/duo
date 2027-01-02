// 우리 집 꾸미기의 화면과 조작
import * as W from './view.js?v=11';
import {wallTex,floorTex} from './models.js?v=11';
import RAD from './radio.js?v=11';
import play from './play.js?v=11';
const C=CORE,S=SYNC,V=W.V,$=i=>document.getElementById(i),ls=S.ls,IT=C.ITEMS,N=C.N;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const bat=w=>{const c=String(w).charCodeAt(String(w).length-1);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:/[013678lmnr]$/i.test(w)?1:0};
const J=(w,a,b)=>w+(bat(w)?a:b),ANI=['토끼','곰'];
const un=c=>S.view.u[c].n||(c===S.seat?ANI[c]:'상대'),nim=c=>S.view.u[c].n?un(c)+'님':un(c),hn=()=>S.view.nm||'우리 집';
const live=c=>c===S.seat||(S.p[c]&&S.now()-S.p[c]<55000);
const ago=t=>{const m=Math.round((S.now()-t)/6e4);return m<2?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
const kst=()=>new Date(S.now()+9*36e5);
let tt;const toast=t=>{if(!t)return;$('ts').textContent=t;$('ts').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('ts').hidden=true,3400)};
const P=(d,w=6)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,ic=h=>`<svg viewBox="0 0 64 64" aria-hidden="true">${h}</svg>`;
const I={home:P('M8 30 32 10l24 20M14 26v28h36V26'),book:P('M12 10h34q6 0 6 6v38H18q-6 0-6-6ZM14 44h36')+'<path d="M32 36C20 28 23 18 28 19c3 0 4 4 4 4s1-4 4-4c5-1 8 9-4 17Z" fill="#d2355a"/>',set:P('M12 18h40M12 32h40M12 46h40'),
  edit:P('M8 34v16M56 34v16M8 44h48M14 34V20q0-6 6-6h24q6 0 6 6v14M14 30h36v10H14Z',5),day:P('M10 24h44v32H10ZM10 24l6-12h32l6 12M32 24v32',5),say:P('M10 12h44v30H32L20 54V42H10Z',5),cam:P('M8 20h12l4-8h16l4 8h12v32H8Z',5)+'<circle cx="32" cy="35" r="9" fill="none" stroke="currentColor" stroke-width="5"/>',
  roof:P('M4 30 32 10l28 20M12 28v26h40V28M28 54V40h9v14',5),
  game:P('M20 20h24q12 0 14 22c1 12-9 12-14 2H20c-5 10-15 10-14-2Q8 20 20 20ZM20 28v10M15 33h10',5)+'<circle cx="44" cy="32" r="4" fill="currentColor"/>',sand:P('M8 54h48M14 54V34h10v-8h16v8h10v20M14 34v-6M50 34v-6M32 26V10l10 5-10 5',5),fire:P('M32 8q16 16 12 28-4 12-12 12t-12-12q-1-8 5-14 1 6 5 8 4-10 2-22ZM12 56h40',5),pot:P('M12 28h40v16q0 10-10 10H22q-10 0-10-10ZM6 34h6M52 34h6M10 24h44M26 24v-5h12v5',5),bag:P('M12 22h40l-4 32H16ZM22 22q0-12 10-12t10 12',5),look:P('M24 12 10 20l5 11 6-3v26h22V28l6 3 5-11-14-8q-8 8-16 0Z',5),car:P('M8 42V30l8-2 8-12h18l8 12 6 3v11ZM18 42a5 5 0 1 0 .1 0M46 42a5 5 0 1 0 .1 0M25 28h22',5),
  lamp:P('M22 42q-10-8-8-20A18 18 0 0 1 50 22q2 12-8 20v4H22ZM25 55h14',5),eye:P('M14 40A19 19 0 1 0 16 20M14 8v14h14',5),view:P('M6 32Q32 4 58 32Q32 60 6 32Z',5)+'<circle cx="32" cy="32" r="8" fill="currentColor"/>'};
const HEART=ART.svg('0 0 64 64',ART.heart(32,32,2.2,'#ff5f8d')),coin='<i class="co"></i>';
// 소리
let ac,mute=!!ls.get('home:mute');
const beep=(f,d=.08,w='triangle',v=.12,at=0)=>{if(mute)return;try{ac=ac||new AudioContext;if(ac.state==='suspended')ac.resume();const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch{}};
// 빗소리와 파도 소리: 흰 소음을 걸러 만든다
let air=null;const noise=()=>{const w=S.view&&ready&&!mute&&!document.hidden?wNow:null,v=!w?0:w.wx===2?.05:W.place()===4?.035:0;if(!ac||!air&&!v)return;if(!air){const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';g.gain.value=0;s.connect(f).connect(g).connect(ac.destination);s.start();air={f,g}}air.f.frequency.value=w?.wx===2?1500:520;const wave=w?.wx!==2&&v?.6+.4*Math.sin(performance.now()*.0011):1;air.g.gain.setTargetAtTime(v*wave,ac.currentTime,.5)};
const tune=a=>a.forEach((f,i)=>beep(f,.2,'triangle',.12,i*.1)),thud=()=>{beep(170,.13,'sine',.3);beep(520,.05,'triangle',.06)};
// 레코드를 켜면 나오는 잔잔한 음악: 코드 네 개를 돌며 그 자리에서 만든다
const CH=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,349.2]];let beat=0;
setInterval(()=>{const s=S.view;if(!s||S.seat<0||mute||!ac||document.hidden||rd||!s.it.some(o=>o.i==='lp'&&o.o&&(V.focus<0||o.r===V.focus)))return;const c=CH[beat++%4];beep(c[0]/2,2,'sine',.09);c.forEach((f,i)=>beep(f,1.7,'triangle',.022,.03*i));for(let i=0;i<4;i++)if(Math.random()<.6)beep(c[Math.random()*4|0]*2,.5,'sine',.035,i*.55+(i%2)*.06)},2200);

/* ---------- 둘레 ---------- */
let mode='live',cat='',sel=null,undo=[],hint='',hintT=0;
const say=(t,ms=4200)=>{hint=t;$('hint').textContent=$('bar').hidden?t:'';clearTimeout(hintT);if(ms)hintT=setTimeout(()=>{hint='';$('hint').textContent=''},ms)};
const lit=()=>S.view.rm.some((m,r)=>r<3&&(V.focus<0||V.focus===r)&&m.l);
const today=()=>{const s=S.view,t=s.td;return(!t.pr&&t.pk[S.seat]<0?1:0)+(!t.gd&&C.guestN(s)>=C.GUEST[t.g][3]?1:0)};
// 바뀐 것이 있을 때만 다시 그린다. 누르는 도중에 단추가 새것으로 바뀌면 눌리지 않는다
const put=(e,h)=>{if(e.h===h)return false;e.h=h;e.innerHTML=h;return true};
function draw(){
  const s=S.view;if(!s||S.seat<0)return;const o=1-S.seat;
  $('top').hidden=$('nav').hidden=$('side').hidden=false;
  $('hn').textContent=hn();$('hs').textContent=!s.u[o].d.length?'상대가 아직 안 왔어요':live(o)?`${nim(o)} 접속 중`:`${nim(o)} ${S.p[o]?ago(S.p[o])+' 다녀감':'기다리는 중'}`;
  $('cn').innerHTML=coin+s.coin;
  const rf=W.roofOn(),pl=W.place();$('side').hidden=W.busy();put($('rooms'),pl?`<p>${C.PLACES[pl-4].n}에 놀러 왔어요</p>`:[['전체',-1],...C.ROOMS.map((n,r)=>[n,r])].map(([n,r])=>{const h=r<0?[]:[0,1].filter(c=>s.av[c].r===r&&s.u[c].d.length);return`<button data-r="${r}" aria-pressed="${r===V.focus}">${n}${h.map(c=>`<img class="h${c}" src="${W.face(s.u[c].l)}" alt="">`).join('')}</button>`}).join(''));
  $('lamp').classList.toggle('on',lit());$('lamp').hidden=mode==='edit'||pl>0||V.focus===3||rf;$('roof').classList.toggle('on',rf);$('roof').hidden=mode==='edit'||pl>0;$('joy').hidden=mode==='edit';
  if(mode==='live'){const n=today();put($('nav'),`<div class="main">${pl?`<button class="p" data-o="home">${ic(I.home)}집으로</button>`:`<button class="p" data-m="edit">${ic(I.edit)}꾸미기</button>`}${(a=>a?`<button data-o="job" class="${a[1]?'dot':''}">${ic(pl===6?I.bag:pl===5?I.fire:pl===4?I.sand:I.pot)}${a[0]}</button>`:'')(PY.nav())}<button data-o="play">${ic(I.game)}게임</button><button data-o="look">${ic(I.look)}캐릭터</button><button data-o="day" class="${n?'dot':''}">${ic(I.day)}오늘</button><button data-o="say">${ic(I.say)}한마디</button></div>`)}
  else tray();
  tags();
}
// 한마디는 머리 위에 10초 떠 있다가 사라진다. 상대가 없을 때 한 말은 상대가 들어왔을 때 10초 보인다
const SAYFOR=1e4,heard=[null,null];
function fresh(c){const m=S.view.say[c],k=m.join('|');if(!heard[c]){const n='home:said:'+S.R+c,old=ls.get(n);heard[c]={k:c===S.seat||old===k||!m[0]?k:'',t:0,n}}const h=heard[c];if(h.k!==k&&!document.hidden){h.k=k;h.t=performance.now();ls.set(h.n,k);setTimeout(()=>S.view&&tags(),SAYFOR+60)}return m[0]&&performance.now()-h.t<SAYFOR&&h.t>0}
function tags(){const s=S.view,b=$('tags');const h=[0,1].map(c=>{const m=s.say[c];return`<div class="c${c} ${live(c)?'':'off'}">${fresh(c)?`<p>${esc(m[0])}</p>`:''}<i>${esc(un(c))}${live(c)?'':', 자리 비움'}</i></div>`}).join('');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}seatTags()}
function seatTags(){const m=$('sc').clientWidth,l=[0,1].map(c=>{const e=$('tags').children[c],p=e&&mode==='live'&&W.head(c);if(!e)return null;e.style.visibility=p?'visible':'hidden';return p?{e,w:e.offsetWidth,h:e.offsetHeight,x:p[0]-e.offsetWidth/2,y:p[1]-e.offsetHeight}:null});
  // 나란히 앉으면 이름표와 말풍선이 겹치지 않게 좌우로 벌린다
  const [a,b]=l;if(a&&b&&a.y<b.y+b.h&&b.y<a.y+a.h){const [L,R]=a.x+a.w/2<=b.x+b.w/2?[a,b]:[b,a],o=L.x+L.w+5-R.x;if(o>0){L.x-=o/2;R.x+=o/2;const d=Math.max(0,6-L.x)-Math.max(0,R.x+R.w+6-m);L.x+=d;R.x+=d}}
  for(const t of l)if(t)t.e.style.transform=`translate(${Math.max(6,Math.min(m-t.w-6,t.x))}px,${t.y}px)`}
V.onframe=seatTags;
const hearts=(n,c=S.seat)=>{const p=W.head(c)||[$('sc').clientWidth/2,$('sc').clientHeight/2];for(let i=0;i<n;i++)setTimeout(()=>{const e=document.createElement('div');e.innerHTML=HEART;e.style.left=p[0]+(Math.random()-.5)*90+'px';e.style.top=p[1]+20+(Math.random()-.5)*40+'px';$('fx').append(e);setTimeout(()=>e.remove(),1250)},i*110)};

/* ---------- 꾸미기: 가구 고르고 놓기 ---------- */
let sc0={};
const have=i=>S.view.inv.filter(v=>v[0]===i);
function tray(){
  const s=S.view,own=s.inv.length,cs=[['box','창고'+(own?' '+own:'')],['style',V.focus===3?'마당 바닥':'벽과 바닥'],...C.CATS];if(!cat)cat=own?'box':'sit';
  const cx=$('nav').querySelector('.cats')?.scrollLeft||0,old=$('nav').querySelector('.tray');if(old)sc0[old.dataset.c]=old.scrollLeft;
  let h='';
  if(cat==='style')h=style();
  else{const l=cat==='box'?[...new Set(s.inv.map(v=>v[0]))]:C.IDS.filter(i=>IT[i][1]===cat&&(IT[i][3]||have(i).length));
    h=l.map(i=>{const v=have(i),q=IT[i][3],c=v[0]?v[0][1]:IT[i][6];return`<button data-i="${i}" class="${v.length?'hv':''}"><img src="${W.thumb(i,c)}" alt="">${v.length>1||cat==='box'&&v.length?`<em>${v.length}</em>`:''}<b>${IT[i][2]}</b>${v.length?'<span>창고에 있음</span>':`<span class="${s.coin<q?'low':''}">${coin}${q}</span>`}</button>`}).join('')||'<p>창고가 비었어요. 오른쪽 갈래에서 골라 보세요.</p>'}
  if(!put($('nav'),`<div class="cats"><button class="p" data-m="live">다 했어요</button>${cs.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===cat}">${n}</button>`).join('')}</div><div class="tray" data-c="${cat}">${h}</div>`))return;
  $('nav').querySelector('.cats').scrollLeft=cx;$('nav').querySelector('.tray').scrollLeft=sc0[cat]||0;
}
const swc=new Map,sw=(k,f)=>{if(!swc.has(k)){const t=f();const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d').drawImage(t.image,0,0,t.image.width*.5,t.image.height*.5,0,0,96,96);swc.set(k,c.toDataURL());t.dispose()}return swc.get(k)};
function style(){const s=S.view,r=V.focus,m=s.rm[r],y=r===3;if(!m)return'<p>위에서 방을 먼저 골라 주세요.</p>';
  const fl=(y?C.YARDS:C.FLOORS).map((n,i)=>`<button data-fl="${i}" aria-pressed="${m.f===i}"><div class="sw" style="background-image:url(${sw('f'+y+i,()=>floorTex(i,y))})"></div>${n}</button>`).join('');if(y)return fl;
  return C.COL.map(([n],i)=>`<button data-wc="${i}" aria-pressed="${m.c===i}"><div class="sw" style="background-image:url(${sw('w'+m.w+i,()=>wallTex(m.w,i))})"></div>${n} 벽</button>`).join('')+'<i class="gap"></i>'+C.WALLS.map((n,i)=>`<button data-wp="${i}" aria-pressed="${m.w===i}"><div class="sw" style="background-image:url(${sw('w'+i+m.c,()=>wallTex(i,m.c))})"></div>${n}</button>`).join('')+'<i class="gap"></i>'+fl}
// sel: {o 물건, neu 새로 놓는 중, drag}
function bar(){
  const b=$('bar');b.hidden=!sel||mode!=='edit';$('hint').textContent=b.hidden?hint:'';if(b.hidden){W.ghost(null);V.hide='';return}
  const o=sel.o,q=IT[o.i],free=have(o.i).length,why=sel.why;
  b.innerHTML=`<p class="${why?'bad':''}">${why?esc(why):sel.neu?`${q[2]}${free?'':` <span>${coin.replace('co"','co" style="width:14px;height:14px;border-width:2px;vertical-align:-1px"')} ${q[3]}</span>`}: 끌어서 자리를 정해요`:q[2]}</p><div class="sws">${C.COL.map(([n,h],i)=>`<button data-c="${i}" style="background:${h}" aria-label="${n}" aria-pressed="${o.c===i}"></button>`).join('')}</div><div class="bt">${sel.neu?`<button class="b" data-b="x">취소</button>${q[0]==='w'||q[4]===q[5]&&q[0]==='r'?'':'<button class="b" data-b="turn">돌리기</button>'}<button class="b r" data-b="put" ${why?'disabled':''}>여기 놓기</button>`:`${q[0]==='w'?'':'<button class="b" data-b="turn">돌리기</button>'}${q[7].on?`<button class="b" data-b="tog">${o.o?'끄기':'켜기'}</button>`:''}<button class="b" data-b="store">창고에 넣기</button><button class="b p" data-b="x">됐어요</button>`}</div>`}
function check(){if(!sel)return;const s=S.view,o=sel.o;
  if(!sel.neu){const p=s.it.find(q=>q.u===o.u);if(!p){sel=null;toast('상대가 방금 치웠어요.');V.hide='';W.sync(s);return bar()}
    if(!sel.drag)sel.o={...p};else{sel.kids=C.carry(s,p,o);sel.why=C.can(s,o,sel.kids.map(k=>k.u));W.ghost(o,sel.why,sel.kids);return bar()}
    W.ghost(null);W.peer(p.u,S.seat);return bar()}
  sel.why=C.can(s,o);if(!sel.why&&!have(o.i).length&&s.coin<IT[o.i][3])sel.why=`코인이 ${IT[o.i][3]-s.coin}개 모자라요.`;W.ghost(o,sel.why);bar()}
function choose(i){const s=S.view,c=have(i)[0]?.[1]??IT[i][6],wl=C.K(i)==='w';let r=V.focus<0?s.av[S.seat].r:V.focus;if(wl&&r===3){r=0;W.focus(0);draw()}
  const near=W.centre(r),d=wl?0:0,p=C.spot(s,i,r,d,near,wl?W.fronts(r):undefined)||(wl?C.spot(s,i,r,0):null)||{x:4,y:wl?1:4,d};
  sel={neu:1,o:{u:'',i,r,...p,c,o:1}};beep(660);check()}
function grab(u){const p=S.view.it.find(q=>q.u===u);if(!p)return;sel={o:{...p}};S.poke('e'+u);beep(600);check()}
function drop0(){sel=null;V.hide='';W.ghost(null);W.peer('');W.sync(S.view);bar()}
const uid=()=>{let u;do u=S.rnd(3);while(S.view.it.some(p=>p.u===u));return u};
function back(f){undo.push(f);undo=undo.slice(-20)}
function turn(){const o=sel.o,[RW,RH]=C.SZ[o.r],[w,h]=C.dim(o.i,o.d),n=(o.d+1)&3,x=Math.max(0,Math.min(RW-h,o.x+((w-h)>>1))),y=Math.max(0,Math.min(RH-w,o.y+((h-w)>>1)));
  if(sel.neu){Object.assign(o,{d:n,x,y});beep(500);return check()}
  // 그 자리에서 안 돌아가면 가까운 곳을 찾는다
  const s=S.view,p=s.it.find(q=>q.u===o.u);for(let k=1;k<4;k++)for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const e=(o.d+k)&3,[W2,H2]=C.dim(o.i,e),t={...p,d:e,x:Math.max(0,Math.min(RW-W2,(k&1?x:o.x)+a)),y:Math.max(0,Math.min(RH-H2,(k&1?y:o.y)+b))};if(!C.can(s,t,C.carry(s,p,t).map(q=>q.u)))return move(t)}
  toast('좁아서 돌릴 수 없어요.')}
function move(t){const p={...S.view.it.find(q=>q.u===t.u)},r=S.act('move',{u:t.u,r:t.r,x:t.x,y:t.y,d:t.d});if(!r.ok){toast(r.why);return check()}thud();back(()=>S.act('move',{u:p.u,r:p.r,x:p.x,y:p.y,d:p.d}));check()}
$('bar').onclick=e=>{const b=e.target.closest('button');if(!b||!sel)return;const o=sel.o;
  if(b.dataset.c){const k=+b.dataset.c;if(sel.neu){o.c=k;return check()}const c=S.view.it.find(q=>q.u===o.u)?.c;const r=S.act('paint',{u:o.u,k});if(r.ok){beep(720);back(()=>S.act('paint',{u:o.u,k:c}))}return check()}
  const k=b.dataset.b;if(k==='x')drop0();if(k==='turn')turn();
  if(k==='tog'){S.act('tog',{u:o.u});beep(880);check()}
  if(k==='store'){const r=S.act('store',{u:o.u});if(r.ok){beep(330);const q={...o};back(()=>S.act('put',{u:uid(),i:q.i,r:q.r,x:q.x,y:q.y,d:q.d,k:q.c}));drop0();toast(`${J(IT[o.i][2],'을','를')} 창고에 넣었어요.`)}else toast(r.why)}
  if(k==='put'){const u=uid(),r=S.act('put',{u,i:o.i,r:o.r,x:o.x,y:o.y,d:o.d,k:o.c});if(!r.ok){toast(r.why);return check()}thud();back(()=>S.act('store',{u}));drop0();if(r.bought)beep(1180,.18,'triangle',.08,.08)}};
function setMode(m){if(m==='edit'&&(W.place()||W.busy()))return;mode=m;V.mv=null;W.free();if(m==='edit'&&V.fol)W.focus(V.focus);V.edit=m==='edit';sel=null;V.hide='';W.ghost(null);W.peer('');cat='';W.sync(S.view);bar();draw();vmenu(0);$('cam0').innerHTML=ic(m==='edit'?I.eye:I.view);if(m==='edit')say('물건을 누르고 끌면 옮겨요. 방과 마당 사이로도 옮길 수 있어요.');else{say('')}edge()}
const edge=()=>{const e=mode==='edit';$('lamp').hidden=e||V.focus===3;$('cam0').setAttribute('aria-label',e?'되돌리기':'시점 고르기')};
// 시점: 휴대폰에서는 처음부터 고정해 두어 화면이 저절로 돌아가지 않는다
const VW=[['side','비스듬히 고정'],['top','위에서 고정'],['front','정면에서 고정'],['free','자유롭게 돌리기']];let vw=ls.get('home:view')||(matchMedia('(pointer:coarse)').matches?'side':'free');V.lock=vw==='free'?'':vw;
const vmenu=on=>{$('vm').hidden=!on;if(on)put($('vm'),VW.map(([k,n])=>`<button data-v="${k}" aria-pressed="${k===vw}">${n}</button>`).join('')+`<button data-v="reset">처음 위치로</button><p>${vw==='free'?'한 손가락으로 끌면 돌아가요.':'끌면 옆으로 움직이고, 두 손가락으로 크기를 바꿔요.'}</p>`)};
$('vm').onclick=e=>{const k=e.target.closest('button')?.dataset.v;if(!k)return;beep(600);if(k==='reset')W.resetCam();else{vw=k;ls.set('home:view',k);W.lock(k)}vmenu(0);draw()};
$('cam0').onclick=()=>{if(mode==='live')return vmenu($('vm').hidden);const f=undo.pop();if(!f)return toast('되돌릴 것이 없어요.');const r=f();sel=null;V.hide='';toast(r&&!r.ok?'이제는 되돌릴 수 없어요.':'되돌렸어요.');W.sync(S.view);W.peer('');bar()};
$('lamp').onclick=()=>{S.act('lamp',{r:V.focus,v:lit()?0:1});beep(900)};
$('roof').onclick=()=>{const on=!W.roofOn();W.roof(on);beep(on?300:520,.2,'sine',.2);draw()};
V.sound=k=>k==='bump'?(beep(110,.16,'square',.14),beep(75,.22,'sawtooth',.1,.03)):k==='heart'?(beep(988,.08),beep(1319,.14,'triangle',.11,.07)):k==='car'?[0,.12,.24,.5,.8,1.1].forEach((t,i)=>beep(i<2?520:70+i*14,i<2?.1:.4,i<2?'square':'sawtooth',i<2?.05:.035,t)):k==='open'?(beep(240,.16,'sine',.16),beep(330,.1,'triangle',.05,.07)):beep(140,.12,'sine',.22);

/* ---------- 손가락과 마우스 ---------- */
const pt=new Map;let g=null;const cv=$('cv'),at=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
cv.addEventListener('pointerdown',e=>{if(!S.view||S.seat<0)return;if(PY.on())return PY.tap(...at(e));vmenu(0);try{cv.setPointerCapture(e.pointerId)}catch{}const p=at(e);pt.set(e.pointerId,p);if(pt.size>1){if(g?.item)cancelDrag();g={two:1};return}
  g={p,t:performance.now(),moved:0,slide:e.button===2||e.shiftKey};
  if(mode==='edit'&&!g.slide){const h=W.pick(...p);if(sel?.neu){const q=W.drop(...p,sel.o),[w,k]=C.dim(sel.o.i,sel.o.d);if(q&&q.d===sel.o.d&&q.r===sel.o.r&&Math.abs(q.x-sel.o.x)<=Math.max(1,w/2)&&Math.abs(q.y-sel.o.y)<=Math.max(1,k/2))g.item=1}else if(h.u){g.hit=h.u;if(sel&&sel.o.u===h.u)g.item=1}if(g.item){const q=W.drop(...p,sel.o);g.off=q&&q.d===sel.o.d&&q.r===sel.o.r?[sel.o.x-q.x,sel.o.y-q.y]:[0,0]}}});
function cancelDrag(){if(sel&&!sel.neu){sel.drag=0;V.hide='';W.sync(S.view);check()}}
cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o||!g)return;const p=at(e);
  if(pt.size>1){const q=[...pt].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(p[0]-q[0],p[1]-q[1]);if(a>5&&b>5)W.zoom(a/b);W.slide((p[0]-o[0])/2,(p[1]-o[1])/2);pt.set(e.pointerId,p);return}
  pt.set(e.pointerId,p);if(g.two)return;if(!g.moved&&Math.hypot(p[0]-g.p[0],p[1]-g.p[1])<7)return;
  if(!g.moved){g.moved=1;o[0]=p[0];o[1]=p[1];
    // 고르지 않은 가구도 꾹 누르지 않고 바로 끌 수 있다
    if(mode==='edit'&&!sel&&g.hit){grab(g.hit);if(sel){g.item=1;const q=W.drop(...g.p,sel.o);g.off=q&&q.d===sel.o.d&&q.r===sel.o.r?[sel.o.x-q.x,sel.o.y-q.y]:[0,0]}}
    if(g.item&&sel&&!sel.neu){sel.drag=1;const ks=C.kids(S.view,sel.o);V.hide=sel.o.u;V.hk=ks;W.peer('');W.sync(hidden(S.view,ks))}}
  if(g.item&&sel){const q=W.drop(...p,sel.o);if(q){const [w,h]=C.dim(sel.o.i,q.d),[RW,RH]=C.SZ[q.r],m=C.K(sel.o.i)==='w'?C.ROWS:RH,f=q.d===sel.o.d&&q.r===sel.o.r?g.off:[0,0],x=Math.max(0,Math.min(RW-w,q.x+f[0])),y=Math.max(0,Math.min(m-h,q.y+f[1]));if(x!==sel.o.x||y!==sel.o.y||q.d!==sel.o.d||q.r!==sel.o.r){if(q.d!==sel.o.d||q.r!==sel.o.r)g.off=[0,0];Object.assign(sel.o,{x,y,d:q.d,r:q.r});beep(300,.02,'square',.02);check()}}return}
  if(g.slide)W.slide(p[0]-o[0],p[1]-o[1]);else W.orbit(p[0]-o[0],p[1]-o[1])});
const hidden=(s,ks)=>({...s,it:s.it.filter(o=>!ks.some(k=>k.u===o.u))});
const up=e=>{const p=pt.get(e.pointerId);pt.delete(e.pointerId);if(!p||!g)return;const q=g;if(pt.size)return;g=null;if(q.two)return;
  if(q.item&&q.moved&&sel&&!sel.neu){const t={...sel.o},bad=sel.why;sel.drag=0;V.hide='';if(bad){toast(bad);W.sync(S.view);check()}else{move(t);W.sync(S.view)}return}
  if(q.moved||e.type==='pointercancel'||performance.now()-q.t>700)return;tap(...p)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();W.zoom(e.deltaY>0?1.08:.93)},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||!S.view)return;if(e.key==='Escape'){if(!$('sh').hidden)close();else if(sel)drop0()}if(sel&&mode==='edit'&&$('sh').hidden){if(e.key==='r')turn();if(e.key==='Delete'&&!sel.neu)$('bar').querySelector('[data-b=store]').click()}});
function tap(x,y){
  if(W.busy())return;
  const h=W.pick(x,y),s=S.view;if(W.busy())return;if(h.car)return open('trip');if(h.gift)return gift();if(h.stall>=0)return PY.shop(h.stall);if(h.spot&&h.who===null)return go({r:W.place(),s:h.spot,x:0,y:0});if(h.roof){W.roof(false);beep(520);return draw()}
  if(mode==='edit'){if(sel?.neu){const q=W.drop(x,y,sel.o);if(q){const [w,k]=C.dim(sel.o.i,q.d);Object.assign(sel.o,q);check()}return}if(h.u&&h.u!==sel?.o.u)return grab(h.u);return sel&&h.u!==sel.o.u?drop0():0}
  if(h.who===S.seat)return open('look');if(h.who!==null){hearts(5,h.who);W.wave(h.who);tune([660,880]);S.poke('h'+h.who);return}
  const o=h.u&&s.it.find(p=>p.u===h.u);
  if(o){const q=C.O(o.i);if(['kc','ko','fr'].includes(o.i)&&!h.door)return PY.go();
    if(q.seat&&!(s.av[S.seat].u===o.u&&q.on)){let b=0,bd=1e9;q.seat.forEach((_,k)=>{if(s.av[1-S.seat].u===o.u&&s.av[1-S.seat].s===k)return;const e=W.seat(o,k),d=Math.hypot(e.x-h.at.x,e.z-h.at.z,(e.y-h.at.y)*1.5);if(d<bd){bd=d;b=k}});return go({u:o.u,s:b,r:o.r,x:o.x,y:o.y})}
    if(q.on){const r=S.act('tog',{u:o.u});beep(o.o?520:900);if(r.ok)after(r);return}
    if(o.i==='ca')return beep(880,.25,'sine',.1),beep(1180,.2,'sine',.08,.1),toast('야옹.');if(o.i==='dg')return beep(330,.1,'square',.06),beep(330,.1,'square',.06,.18),toast('멍멍!');
    if(o.i==='pn')return}
  if(h.door)return go(W.through(h.door,S.seat));
  if(h.floor)go(h.floor)}
function go(x){const r=S.act('go',x);if(!r.ok)return toast(r.why);beep(420,.05,'triangle',.06);pend=r.mo!==undefined?r:null}
// 둘의 순간은 걸어가서 앉았을 때 보여 준다
let pend=null,lastMo='';
V.arrive=(c,u)=>{const s=S.view,k=C.moment(s);if(k<0){lastMo='';return}const key=k+JSON.stringify(s.av);if(key===lastMo)return;lastMo=key;hearts(6,0);hearts(6,1);const m=C.MOM[k];if(pend?.first){pend=null;tune([523,659,784,1047]);big(`<h1>${m[1]}</h1><p>처음 생긴 둘의 순간이에요. 일지에 남겼고 코인 25개를 받았어요.</p><button class="b r">좋아요</button>`)}else{pend=null;toast(m[1])}};
function after(r){if(r.mo!==undefined&&r.first){tune([523,659,784,1047]);toast(`${C.MOM[r.mo][1]}! 코인 25개를 받았어요.`);hearts(6,0);hearts(6,1)}}

/* ---------- 걷기: 키보드와 손가락 조이스틱 ---------- */
const KEY={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},held=new Set;
const can0=()=>S.view&&ready&&mode==='live'&&$('sh').hidden&&!$('in').innerHTML&&!W.busy()&&!PY.on();
const walk=()=>{let x=0,y=0;for(const k of held){x+=KEY[k][0];y+=KEY[k][1]}if((x||y)&&can0()){V.mv=[x,y];pend=null}else if(V.mv)W.halt()};
V.walked=x=>{S.act('go',x)};V.moved=()=>ready&&draw();
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey)return;V.run=e.shiftKey;if(rd){if(KEY[e.code]){e.preventDefault();held.add(e.code);steerIn()}else if(e.code==='Space'&&!e.repeat){e.preventDefault();horn()}else if(e.code==='KeyC'&&!e.repeat)W.view();return}if(KEY[e.code]){if(!can0())return;e.preventDefault();held.add(e.code);walk()}else if((e.code==='KeyE'||e.code==='Space')&&can0()&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();act()}});
addEventListener('keyup',e=>{V.run=e.shiftKey;if(held.delete(e.code))rd?steerIn():walk()});addEventListener('blur',()=>{held.clear();rd?steerIn():walk()});
{const J=$('joy'),K=J.firstElementChild;let id=null;const mv=e=>{const b=J.getBoundingClientRect(),R=b.width/2;let x=(e.clientX-b.left-R)/R,y=(e.clientY-b.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}K.style.transform=`translate(${x*R*.55}px,${y*R*.55}px)`;if(l>.2&&can0()){V.mv=[x,-y];V.run=l>.95;pend=null}else if(V.mv)W.halt()};
  J.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{J.setPointerCapture(id)}catch{}mv(e)});J.addEventListener('pointermove',e=>e.pointerId===id&&mv(e));const end=e=>{if(e.pointerId!==id)return;id=null;K.style.transform='';V.run=false;if(V.mv)W.halt()};J.addEventListener('pointerup',end);J.addEventListener('pointercancel',end);J.addEventListener('lostpointercapture',end)}
let nr=null;const LB={up:()=>'일어나기',bed:()=>'아침까지 자기',gift:()=>J(C.PLACES[W.place()-4].gn,'','')+' 줍기',car:()=>W.place()?'집으로 가기':'차 타기',spot:()=>'앉기',shop:()=>C.SHOP[nr.s]+' 사기',grill:()=>'고기 굽기',fish:()=>'낚시하기',sand:()=>'모래성 짓기',cook:()=>S.view.ck?'같이 요리하기':'요리하기',lie:()=>'눕기',sit:()=>nr.o.i==='sw'?'그네 타기':nr.o.i==='te'?'별 보기':nr.o.i==='bt'?'목욕하기':'앉기',tog:()=>`${IT[nr.o.i][2]} ${nr.o.o?'끄기':'켜기'}`};
// 바다에서 헤엄치다 조개에 닿으면 줍는다
const pearls=()=>{const s=S.view;if(!s||!ready)return;const m=Math.floor(S.now()/6e4),k=s.pe[0]===m?s.pe[1]:0;W.beach(m,k);if(W.place()!==4||W.busy())return;const a=W.mine();if(!W.inSea(a.x,a.z))return;C.pearls(m).forEach(([x,z],i)=>{if(k>>i&1||Math.hypot(a.x-x,a.z-z)>1.3)return;const r=S.act('pearl',{m,k:i});if(r.ok){beep(988,.08);beep(1319,.16,'triangle',.1,.08);hearts(2);toast(r.coin?`조개를 주웠어요. 코인 ${r.coin}개를 받았어요.`:'조개를 주웠어요. 오늘 코인은 다 받았어요.')}})};
setInterval(()=>{pearls();const b=$('act');nr=can0()&&!document.hidden?W.near():null;b.hidden=!nr;if(nr)put(b,`<kbd>E</kbd>${LB[nr.k]()}`);$('hint').classList.toggle('hi',!!nr)},220);
function act(){const n=nr;if(!n)return;const a=S.view.av[S.seat];if(n.k==='shop')return PY.shop(n.s);if(n.k==='cook')return PY.go();if(['grill','fish','sand'].includes(n.k))return PY.start(n.k);
  if(n.k==='up'){const P=W.place(),p=P?{r:P,...W.foot()}:{r:a.r,...W.foot()};return go(p)}
  if(n.k==='bed')return nights();if(n.k==='gift')return gift();if(n.k==='car')return open('trip');if(n.k==='spot')return go({r:W.place(),s:n.s,x:0,y:0});
  if(n.k==='tog'){const r=S.act('tog',{u:n.u});beep(n.o.o?520:900);if(r.ok)after(r);return}go({u:n.u,s:n.s,r:n.o.r,x:n.o.x,y:n.o.y})}
$('act').onclick=act;
const fade=(on,t='')=>{$('fd').textContent=t;$('fd').classList.toggle('on',!!on)};V.fade=on=>{fade(on);if(!on)draw()};V.ondrive=on=>{if(on){close();held.clear()}draw()};

/* ---------- 운전: 차가 길에 있는 동안만 ---------- */
let rd=null,radio=!ls.get('home:radio'),eng=null,wx=0;const ped={gas:0,brk:0};
const steerIn=()=>{let x=wx,y=ped.gas-ped.brk;for(const k of held){x+=KEY[k][0];y+=KEY[k][1]}V.dr=[Math.max(-1,Math.min(1,x)),$('sh').hidden?Math.max(-1,Math.min(1,y)):0]};
const horn=()=>{for(const f of [392,494])beep(f,.32,'square',.07);S.poke('b')};
function engine(v){if(!ac||mute&&!eng)return;if(!eng){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=240;g.gain.value=0;o.connect(f).connect(g).connect(ac.destination);o.start();eng={o,f,g}}const on=v!==null&&!mute&&!document.hidden;eng.g.gain.setTargetAtTime(on?.035+Math.min(25,Math.abs(v))*.0012:0,ac.currentTime,.12);if(on){eng.o.frequency.setTargetAtTime(42+Math.abs(v)*3.1,ac.currentTime,.1);eng.f.frequency.setTargetAtTime(200+Math.abs(v)*14,ac.currentTime,.1)}}
const C4=n=>Math.max(0,Math.round(n)).toString(36);
V.now=()=>S.now();V.send=a=>S.poke(typeof a==='string'?'z'+a+'.':'d'+[(a[0]+1000)*4,(a[1]+1200)*4,a[2]*10+200,(a[3]+4)*100].map(C4).join('.')+'.');
V.drove=(r,w)=>{const q=S.view.av[S.seat].r;if((q>3?q:0)!==r){const x=S.act('trip',{r,w:w?1:0});if(!x.ok)toast(x.why)}};
V.onroad=(r,i)=>{rd=r;document.body.classList.toggle('rd',!!r);$('dr').hidden=!r;held.clear();wx=ped.gas=ped.brk=0;V.dr=[0,0];$('dm').classList.remove('big');if(r){close();$('dw').hidden=$('dp').hidden=!r.mine;const go=matchMedia('(pointer:coarse)').matches?'오른쪽 페달을 밟으면 출발해요. 핸들은 왼쪽에서 돌려요.':'W를 누르면 출발해요. A와 D로 핸들을 돌리고 S로 멈춰요.';$('dh').textContent=r.mine?go:`${J(un(i.mate??1-S.seat),'이','가')} 운전하고 있어요. 바람을 즐겨요.`;dhT=S.now()+7000;tune([392,523,659]);rbtn();hk='';if(radio)setTimeout(()=>rd&&tuneIn(),900)}else{engine(null);RAD.stop();if(i.at>=0){tune([523,659,784,1047]);setTimeout(()=>toast(`${J(i.at?C.PLACES[i.at-4].n:'우리 집','에','에')} 도착했어요.${i.got?` 오는 길에 하트 ${i.got}개를 모았어요.`:''}`),900)}}};
let dhT=0;const tuneIn=()=>{if(mute)return;beep(1,.01,'sine',.0001);RAD.start(ac);$('dh').textContent=`라디오: ${RAD.title()}`;dhT=Math.max(dhT,S.now()+4500)};RAD.onsong=n=>{if(rd){$('dh').textContent='라디오: '+n;dhT=S.now()+4500}};
const rbtn=()=>{put($('db'),`<button data-d="horn">빵빵</button><button data-d="view">시점</button><button data-d="radio" class="${radio?'on':''}">라디오</button>${radio?'<button data-d="next">다음 곡</button>':''}<button data-d="photo">사진</button><button data-d="skip">바로 도착</button>`)};
// 길 안내: 남은 거리, 다음 갈림길, 오른쪽 위의 작은 지도
let hk='',hkT=0;const LN=k=>W.world.LOT[k].n;V.hud=(r,g)=>{engine(r.v);const now=performance.now();if($('dh').textContent&&S.now()>dhT)$('dh').textContent='';if(now-hkT<160)return;hkT=now;const w=W.world,q=w.route(r.x,r.z,r.to),m=Math.round(q.d/10)*10,k=Math.round(Math.abs(r.v)*3.2),here=r.mine&&r.near>=0;
  $('dt').textContent=m<30?`${LN(r.to)} 앞이에요`:`${LN(r.to)}까지 ${m}m`;$('dv').textContent=k+' km/h';$('dg').textContent=`하트 ${g}`;$('dn').textContent=here?'차를 멈추면 내려요':w.turn(r.x,r.z,r.psi,r.to);const b=$('dk');b.hidden=!here;if(here)put(b,`${LN(r.near)}에 세우기`);
  const c=$('dc'),big=$('dm').classList.contains('big');w.drawMap(c,[r.x,r.z,r.psi],r.to,big?undefined:[r.x-210,r.z-210,420,420])};
$('dk').onclick=()=>W.halfway();
const bigMap=on=>{const m=$('dm'),M=W.world.MAP;m.classList.toggle('big',on);const c=$('dc');c.width=on?900:300;c.height=on?Math.round(900*M.h/M.w):300;hkT=0;put($('dq'),on&&rd?.mine?pins(rd.to):'')};
$('dc').onclick=()=>bigMap(!$('dm').classList.contains('big'));$('dq').onclick=e=>{const b=e.target.closest('[data-pin]');if(!b||!rd)return;rd.to=+b.dataset.pin;beep(760);bigMap(false)};
const pins=(sel,here)=>{const w=W.world,M=w.MAP;return[0,4,5,6].map(k=>{const [x,z]=w.LOT[k].p;return`<button class="pin" data-pin="${k}" aria-pressed="${k===sel}" style="left:${(x-M.x)/M.w*100}%;top:${(z-M.z)/M.h*100}%">${LN(k)}${k===here?'<i>지금 여기</i>':''}</button>`}).join('')};
$('db').onclick=e=>{const k=e.target.closest('button')?.dataset.d;if(k==='horn')horn();if(k==='view'){W.view();beep(600)}if(k==='radio'){radio=!radio;ls.set('home:radio',!radio);radio?tuneIn():RAD.stop();rbtn()}if(k==='next'){RAD.next();$('dh').textContent='라디오: '+RAD.title();dhT=S.now()+4500}if(k==='photo')open('photo');if(k==='skip')W.skip()};
{const w=$('dw'),K=w.firstElementChild;let id=null,x0=0;const end=e=>{if(e.pointerId!==id)return;id=null;wx=0;K.style.transform='';steerIn()};w.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;x0=e.clientX;try{w.setPointerCapture(id)}catch{}});w.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;wx=Math.max(-1,Math.min(1,(e.clientX-x0)/62));K.style.transform=`rotate(${wx*110}deg)`;steerIn()});for(const t of ['pointerup','pointercancel','lostpointercapture'])w.addEventListener(t,end);
  for(const k of ['gas','brk']){const b=$(k),set=v=>e=>{e.preventDefault();ped[k]=v;b.classList.toggle('dn',!!v);steerIn()};b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch{}set(1)(e)});for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,set(0));b.addEventListener('contextmenu',e=>e.preventDefault())}}

/* ---------- 단추 ---------- */
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.m)return setMode(d.m);if(d.o)return open(d.o);if(d.k){cat=d.k;beep(500,.04);if(cat==='style'&&V.focus<0){if(sel)drop0();W.focus(S.view.av[S.seat].r);return draw()}return tray()}if(d.i)return choose(d.i);
  const m=S.view.rm[V.focus],was={...m},r=V.focus,w=(a,c)=>{const q=S.act('wall',{r,w:a,k:c});if(q.ok){beep(600);back(()=>S.act('wall',{r,w:was.w,k:was.c}))}};
  if(d.wc)w(m.w,+d.wc);if(d.wp)w(+d.wp,m.c);if(d.fl){S.act('floor',{r,f:+d.fl});beep(600);back(()=>S.act('floor',{r,f:was.f}))}};
$('rooms').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!b.dataset.r)return;W.free();W.focus(+b.dataset.r);beep(440);edge();draw()};
for(const b of document.querySelectorAll('#top [data-o]'))b.onclick=()=>open(b.dataset.o);$('nm').onclick=()=>open('set');
$('pho').innerHTML=ic(I.cam);document.querySelector('[data-o=book]').innerHTML=ic(I.book);document.querySelector('[data-o=set]').innerHTML=ic(I.set);$('lamp').innerHTML=ic(I.lamp);$('roof').innerHTML=ic(I.roof);$('cam0').innerHTML=ic(I.view);

/* ---------- 판 ---------- */
let cur='';const sheet=(k,t,h)=>{cur=k;$('sh').hidden=false;document.querySelector('#sheet h2').textContent=t;$('bd').innerHTML=h};
const close=()=>{cur='';$('sh').hidden=true;$('bd').innerHTML=''};$('x').onclick=close;$('sh').onclick=e=>e.target.id==='sh'&&close();
const open=k=>{if(k==='job')return PY.go();if(mode==='edit'&&sel)drop0();PG[k]()};
const QK=['사랑해','뽀뽀','같이 눕자','배고파','여기 어때?','잘했다!','나 씻고 올게','잘 자'];
const day=d=>{const x=new Date(d*864e5);return x.getUTCMonth()+1+'월 '+x.getUTCDate()+'일'};
function line(l){const a=l[3],n=IT[a]?.[2],G=C.GUEST;return{put:()=>`${J(n,'을','를')} 놓았어요`,move:()=>`${J(n,'을','를')} 옮겼어요`,store:()=>`${J(n,'을','를')} 창고에 넣었어요`,paint:()=>`${n} 색을 바꿨어요`,wall:()=>'벽을 새로 칠했어요',floor:()=>'바닥을 바꿨어요',home:()=>'집 이름을 지었어요',look:()=>'모습을 바꿨어요',trip:()=>a?`${C.PLACES[a-4]?.n}에 놀러 갔어요`:'집에 돌아왔어요',gift:()=>`${J(n,'을','를')} 주워 왔어요`,bring:()=>`${J(n,'을','를')} 가져왔어요`,mo:()=>`둘의 순간 '${C.MOM[a]?.[1]}'`,guest:()=>`${G[a]?.[0]}의 부탁을 들어줬어요`,same:()=>`마음이 통해 ${J(n,'을','를')} 받았어요`,diff:()=>`제비뽑기로 ${J(n,'이','가')} 왔어요`,buy:()=>`${J(C.FOOD[a]?.[0],'을','를')} 샀어요`,cook:()=>`${J(C.DISH[a]?.[0],'을','를')} 완성했어요`,eat:()=>`${J(C.DISH[a]?.[0],'을','를')} 맛있게 먹었어요`,grill:()=>`${J(C.MEAT[a]?.[0],'을','를')} 구웠어요`,fish:()=>`${J(C.FISH[a]?.[0],'을','를')} 낚았어요`,sand:()=>'모래성을 완성했어요'}[l[2]]?.()||''}
const gift=()=>{const r=S.act('gift'),P=C.PLACES[W.place()-4];if(!r.ok)return toast(r.why);tune([659,784,988]);toast(`${J(P.gn,'을','를')} 주웠어요. ${J(IT[P.gift][2],'이','가')} 창고에 들어갔고 코인 20개를 받았어요.`)};
const nights=()=>{const s=S.view,both=live(1-S.seat)&&s.u[1-S.seat].d.length;const m=C.morning(s,S.now());if(both&&!C.inBed(s,1-S.seat))return toast(`${J(nim(1-S.seat),'이','가')} 누우면 같이 잘 수 있어요.`);S.act('night',{m,both:both?1:0})};
const dawn=()=>{fade(1,'쿨쿨...');tune([392,330,262]);setTimeout(()=>{tickClock();draw()},600);setTimeout(()=>{fade(0);const w=C.world(S.view,S.now());tune([523,659,784]);toast(`${C.SEASON[w.sn]} ${w.sd}일째 아침이에요. 오늘은 ${C.WX[w.wx]}.`)},2100)};
const trip=(r,w)=>{clearInterval(warmT);close();const q=S.act('trip',{r,w});if(!q.ok)toast(q.why)};
let lk='',lt=0,pt0='',tripTo=4,warmT=0;
const goPlay=g=>{location.href='index.html?play'+(g?'='+g:'')+'&r='+S.R},gname=g=>GAMES.find(x=>x[0]===g)?.[2];
function pickGame(g){const o=1-S.seat;if(live(o)&&S.view.u[o].d.length){S.poke('g'+g+'.');fade(1,'게임하러 가는 중');return setTimeout(()=>goPlay(g),500)}
  sheet('pg',gname(g),`<p>상대가 지금 집에 없어요. 어떻게 할까요?</p><button class="b r" data-solo="${g}">이 기기로 둘이 하기</button><button class="b p" data-wait="${g}">게임방에서 상대 기다리기</button>`)}
// 상대가 게임방에서 기다린다
function invited(g){if($('in').innerHTML)return;close();tune([523,659,784]);const n=nim(1-S.seat);In(`<h1>${g?esc(gname(g)):'게임 한 판'}</h1><p>${esc(J(n,'이','가'))} ${g?'같이 하자고 해요.':'게임방에서 기다려요.'}</p><button class="b r" data-j="1">같이 하러 가기</button><button class="b" data-j="0">나중에 할래요</button>`);$('in').onclick=e=>{const b=e.target.closest('[data-j]');if(!b)return;$('in').onclick=null;if(b.dataset.j==='1')return goPlay('');$('in').innerHTML=''}}
const PG={
  look(){const u=S.view.u[S.seat];lk=u.l;const H=()=>{const man=lk[0]==='8',L=C.LOOK,cols=[2,4,6,8],tabs=[0,1,3,5,7,9].filter(i=>man||i!==1);if(!tabs.includes(lt))lt=0;const grp={0:man?[0,4]:[0],1:[1,2],3:[3],5:[5,6],7:[7,8],9:[9,10]}[lt];
      $('bd').innerHTML=`<div class="lk"><img src="${W.face(lk,1)}" alt="내 캐릭터"><div><div class="lt">${tabs.map(i=>`<button data-lt="${i}" aria-pressed="${i===lt}">${({0:'종류',1:'머리',3:'눈',5:'윗옷',7:'아래옷',9:'장식'})[i]}</button>`).join('')}</div>${grp.map(i=>`<h3>${L[i][0]}</h3>`+(cols.includes(i)?`<div class="sws">${L[i][1].map((h,k)=>`<button data-lk="${i},${k}" style="background:${h}" aria-label="${L[i][0]} ${k+1}" aria-pressed="${+lk[i]===k}"></button>`).join('')}</div>`:`<div class="lo">${L[i][1].map((n,k)=>`<button data-lk="${i},${k}" aria-pressed="${+lk[i]===k}"><img src="${W.face(lk.slice(0,i)+k+lk.slice(i+1),i>4&&i!==9?1:0)}" alt="">${n}</button>`).join('')}</div>`)).join('')}${lt===7&&lk[5]==='5'?'<p class="mu">원피스를 입고 있어서 아래옷은 안 보여요.</p>':''}</div></div><button class="b r" data-a="look">이 모습으로 할래요</button>`};
    sheet('look','캐릭터 꾸미기','');PG.lk=H;H()},
  trip(){const pl=W.place(),s=S.view,o=1-S.seat,two=s.u[o].d.length&&(s.av[o].r>3?s.av[o].r:0)===pl;if(tripTo===pl||tripTo<0)tripTo=pl?0:4;const w=W.world,k=tripTo,p=C.PLACES[k-4],[x,z]=w.LOT[pl].p,d=w.route(x,z,k).d;
    sheet('trip','어디로 갈까?',`<div class="mapb"><canvas id="mp" width="1000" height="${Math.round(1000*w.MAP.h/w.MAP.w)}"></canvas>${pins(k,pl)}</div><h3>${LN(k)} <span class="mu">${Math.round(d/10)*10}m, ${Math.max(1,Math.round(d/20/10)*10)}초쯤</span></h3><p>${p?`${['헤엄치며 조개를 줍고, 둘이 모래성을 지어요.','고기를 굽고, 낚시하고, 모닥불 곁에 앉아요.','가게 네 곳에서 장을 보고, 분수 옆에서 붕어빵을 먹어요.'][k-4]} 하루에 한 번 ${J(p.gn,'을','를')} 주워 올 수 있어요.`:'집 앞까지 직접 몰고 들어가요.'}</p><div class="bt">${two?`<button class="b r" data-tr="${k},1">둘이 가기</button>`:''}<button class="b ${two?'':'r'}" data-tr="${k},0">${two?'혼자 가기':'출발하기'}</button></div><p class="mu">누른 사람이 운전하고, 상대는 옆자리에 타요. 가다가 다른 곳에 세워도 돼요.</p>`);
    w.drawMap($('mp'),[x,z,pl?-1.57:1.57],k);clearInterval(warmT);warmT=setInterval(()=>{if(cur!=='trip'||!w.warm(x,z))clearInterval(warmT)},30)},
  // 집에서 고르는 게임. 상대가 집에 있으면 같이 하자고 묻고, 게임 화면에서 둘이 모이면 바로 시작한다
  play(){const o=1-S.seat,on=live(o)&&S.view.u[o].d.length,G=GAMES.filter(g=>!pt0||g[1]===pt0),pk=ls.get('pet:last');sheet('play','같이 할 게임',`<p>${on?`${esc(J(nim(o),'이','가'))} 집에 있어요. 고르면 상대에게도 같이 하자고 물어봐요.`:'상대가 집에 없어요. 이 기기 하나로 둘이 하거나, 먼저 가서 기다릴 수 있어요.'}</p><div class="lt">${[['','전체'],['co','협동'],['vs','대결']].map(([k,n])=>`<button data-pt="${k}" aria-pressed="${k===pt0}">${n}</button>`).join('')}</div><div class="gl"><a class="pk" href="pet.html?r=${S.R}">${ART.svg('10 0 220 220',ART.pet(pk?.pet||{st:0},{face:'happy',hat:pk?.hat}))}<b>둘이 키우기</b><span>매일 들러 같이 키우는 친구</span></a>${G.map(g=>`<button data-gm="${g[0]}"><img src="img/${g[0]}.jpg" alt="" loading="lazy"><b>${g[2]}</b><span>${g[1]==='vs'?'대결':'협동'}${GAMES_NEW.includes(g[0])?', 새 게임':''}</span></button>`).join('')}</div>`)},
  home(){tripTo=0;PG.trip()},
  day(){const s=S.view,t=s.td,c=S.seat,mine=t.pk[c],his=t.pk[1-c],G=C.GUEST[t.g],n=C.guestN(s);
    const pick=t.pr?`<h3>${t.pr[1]?'마음이 통했어요!':'서로 달랐어요'}</h3><p>${t.pr[1]?`둘 다 ${J(IT[t.pr[0]][2],'을','를')} 골랐어요. 가구는 공짜, 코인도 40개 받았어요.`:`제비뽑기로 ${esc(J(nim(t.pr[2]),'이','가'))} 고른 ${J(IT[t.pr[0]][2],'이','가')} 왔어요.`} 창고에 있어요.</p>`:mine<0?`<h3>오늘의 가구, 뭐가 좋아?</h3><p>서로 모르게 하나씩 골라요. 같은 걸 고르면 공짜에 코인 40개, 다르면 제비뽑기로 하나가 와요.${his>=0?` ${esc(J(nim(1-c),'은','는'))} 벌써 골랐어요.`:''}</p>`:`<h3>골랐어요!</h3><p>${esc(J(nim(1-c),'이','가'))} 고르면 결과가 나와요. 무엇을 골랐는지는 비밀!</p>`;
    sheet('day','오늘',`<div class="cd a">${pick}<div class="gr">${t.op.map((i,k)=>`<button data-p="${k}" ${mine>=0||t.pr?'disabled':''} class="${mine===k?'me':''}"><img src="${W.thumb(i,IT[i][6])}" alt=""><b>${IT[i][2]}</b><span class="mu">${t.pr?[0,1].filter(q=>t.pk[q]===k).map(q=>esc(un(q))).join(', ')||'':mine===k?'내 선택':coin+' '+IT[i][3]}</span></button>`).join('')}</div></div>
    <div class="cd g"><h3>오늘의 손님, ${G[0]}</h3><p>"${G[1]}"</p>${t.gd?'<p>아주 만족하고 돌아갔어요. 내일 다른 손님이 와요.</p>':`<div class="mt"><i style="width:${n/G[3]*100}%"></i></div><p>${n} / ${G[3]}</p><button class="b r" data-a="guest" ${n<G[3]?'disabled':''}>${n<G[3]?'들어주면 코인 50개':'집 보여 주고 코인 50개 받기'}</button>`}</div>
    <p class="mu">${t.v[1-c]?'오늘은 둘 다 들렀어요.':`오늘 ${esc(J(nim(1-c),'이','가'))} 들르면 코인 50개가 더 들어와요.`} 지금까지 손님 ${s.gs}명을 맞았어요.</p>`)},
  say(){sheet('say','한마디',`<p>머리 위에 10초 동안 떠 있다가 사라져요. 상대가 없으면 들어왔을 때 보여요.</p><input id="ta" maxlength="40" placeholder="하고 싶은 말" aria-label="하고 싶은 말"><div class="qk">${QK.map(q=>`<button data-q="${q}">${q}</button>`).join('')}</div><button class="b r" data-a="say">말하기</button>`);$('ta').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('bd').querySelector('[data-a=say]').click()}},
  book(){const MO=C.MOM,s=S.view,n=Object.keys(s.mo).length;sheet('book','우리 집 일지',`<p>같이 산 지 ${s.day-s.born+1}일째, 물건 ${s.it.length}개, 손님 ${s.gs}명.</p><h3>둘의 순간 ${n} / ${MO.length}</h3><p class="mu">같은 시간에 없어도 돼요. 내가 먼저 앉아 있으면 상대가 나중에 옆에 앉아도 생겨요.</p><div class="gr2">${MO.map(m=>s.mo[m[0]]?`<div class="mo"><b>${m[1]}</b>${day(s.mo[m[0]])}</div>`:`<div class="mo no"><b>아직이에요</b>${m[2]}</div>`).join('')}</div><h3>있었던 일</h3><div class="lg">${s.lg.map(l=>`<p><time>${ago(l[0]*6e4)}</time><span>${esc(un(l[1]))}: ${esc(line(l))}</span></p>`).join('')||'<p class="mu">아직 없어요.</p>'}</div>`)},
  set(){const s=S.view;sheet('set','설정',`<label for="hm">우리 집 이름</label><input id="hm" maxlength="12" placeholder="우리 집" value="${esc(s.nm)}"><label for="my">내 이름</label><input id="my" maxlength="8" value="${esc(s.u[S.seat].n)}"><button class="b p" data-a="names">저장</button><h3>같이 꾸밀 사람 부르기</h3><p>이 링크로 우리 집에 들어와요. 둘만 아는 곳에 보내세요.</p><button class="b r" data-a="share">링크 보내기</button><p class="mu">${s.u.every(u=>u.d.length)?'둘이 다 들어와서 집이 잠겼어요. 새 기기는 둘 중 한 명이 들여보내야 들어올 수 있어요.':'상대가 들어오면 집이 잠기고, 새 기기는 허락을 받아야 들어와요.'}</p>${s.u[S.seat].d.length>1?`<button class="b" data-a="only">내 다른 기기 ${s.u[S.seat].d.length-1}대 내보내기</button>`:''}<button class="b" data-a="mute">${mute?'소리 켜기':'소리 끄기'}</button><p class="mu">이름, 방 모습, 한마디는 Firebase(구글)에 저장돼요. 광고나 추적은 없어요. 둘이 한판, 둘이 키우기와 같은 링크를 써요.</p>`)},
  photo(){const c=W.photo(1080,1350),x=c.getContext('2d'),s=S.view,k=kst();const fin=()=>{x.fillStyle='#fff';x.fillRect(0,1210,1080,140);x.strokeStyle='#fff';x.lineWidth=36;x.strokeRect(18,18,1044,1314);x.fillStyle='#24161a';x.textBaseline='middle';x.font='54px Jua,sans-serif';x.fillText(hn(),54,1276,480);x.font='34px Jua,sans-serif';x.textAlign='right';x.fillText(`${s.u[0].n||ANI[0]} ♥ ${s.u[1].n||ANI[1]}   ${k.getUTCFullYear()}.${k.getUTCMonth()+1}.${k.getUTCDate()}`,1026,1278,480);
      sheet('photo','찰칵!',`<img id="pic" alt="우리 방 사진" src="${c.toDataURL('image/jpeg',.92)}"><button class="b r" data-a="shot">보내거나 저장하기</button><p class="mu">단추가 안 되면 사진을 길게 눌러 저장하세요.</p>`);shot=c};
    beep(1400,.05,'square',.05);beep(900,.06,'square',.05,.07);fin()}
};
let shot=null;
async function share(){const u=location.origin+location.pathname+'?r='+S.R;if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'우리 같이 살 집 꾸미자!',url:u});return}catch(e){if(e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(u);toast('링크를 복사했어요. 상대에게 붙여 넣어 보내세요.')}catch{sheet('link','링크',`<p>길게 눌러 복사하세요.</p><input readonly value="${esc(u)}">`);$('bd').querySelector('input').select()}}
$('bd').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(PY.sheetClick(d))return;
  if(d.p){const r=S.act('pick',{k:+d.p,day:S.view.td&&S.view.day});if(!r.ok)toast(r.why);else if(r.pr)S.view.td.pr[1]?tune([523,659,784,1047]):tune([392,523]);else beep(700);return PG.day()}
  if(d.pt!==undefined){pt0=d.pt;return PG.play()}if(d.gm)return pickGame(d.gm);if(d.solo)return void(location.href='index.html?play#'+d.solo);if(d.wait)return goPlay(d.wait);
  if(d.pin){if(+d.pin!==W.place()){tripTo=+d.pin;beep(640,.05);PG.trip()}return}
  if(d.tr){const [r,w]=d.tr.split(',').map(Number);return trip(r,w)}
  if(d.lt){lt=+d.lt;beep(500,.04);return PG.lk()}
  if(d.lk){const [i,k]=d.lk.split(',').map(Number),y=$('bd').querySelector('.lk>div').scrollTop;lk=lk.slice(0,i)+k+lk.slice(i+1);beep(640,.05);PG.lk();$('bd').querySelector('.lk>div').scrollTop=y;return}
  if(d.q){$('ta').value=d.q;return}
  switch(d.a){
    case'guest':{const r=S.act('guest',{day:S.view.day});if(!r.ok)return toast(r.why);tune([523,659,784]);toast('손님이 집이 참 예쁘대요. 코인 50개를 받았어요.');return PG.day()}
    case'say':{const t=$('ta').value.trim();S.act('say',{x:t});close();beep(760);return}
    case'names':{const h=$('hm').value.trim(),m=$('my').value.trim();if(h!==S.view.nm)S.act('home',{x:h});if(m&&m!==S.view.u[S.seat].n)S.act('claim',{d:S.me,n:m});close();return toast('저장했어요.')}
    case'share':return share();
    case'only':S.act('only',{d:S.me});toast('이 기기만 남겼어요.');return PG.set();
    case'mute':mute=!mute;if(mute)RAD.stop();ls.set('home:mute',mute);return PG.set();
    case'look':{if(lk!==S.view.u[S.seat].l){S.act('look',{l:lk});tune([659,880]);hearts(4)}return close()}
    case'x':return close();
    case'shot':shot.toBlob(async f=>{const F=new File([f],'우리집.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[F]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[F]});return}catch(x){if(x.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='우리집.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},'image/jpeg',.92)
  }};
const big=(h,f)=>{$('in').innerHTML=`<div>${h}</div>`;$('in').onclick=e=>{const b=e.target.closest('button');if(b&&!b.dataset.k){$('in').innerHTML='';f?.(b)}}};

/* ---------- 상대의 변화 ---------- */
let prev=null;
let mine=false;
S.on.change=remote=>{const s=S.view,o=prev;if(ready&&S.seat>=0){if(s.u[S.seat].d.includes(S.me))mine=true;else if(mine){ready=false;return location.reload()}}prev=JSON.parse(JSON.stringify(s));if(S.seat<0||!ready)return;
  if(o&&s.sk>o.sk)dawn();if(o&&mode==='edit'&&(o.av[S.seat].r>3)!==(s.av[S.seat].r>3)){close();setMode('live')}
  if(remote&&o&&o.av[S.seat].r!==s.av[S.seat].r&&(s.av[S.seat].r>3||o.av[S.seat].r>3))setTimeout(()=>toast(`${J(un(1-S.seat),'이','가')} 차에 태워 ${s.av[S.seat].r>3?C.PLACES[s.av[S.seat].r-4].n:'집'}${s.av[S.seat].r===5?'으':''}로 가요.`),50);
  W.sync(sel?.drag?hidden(s,C.kids(s,s.it.find(q=>q.u===sel.o.u)||sel.o)):s);draw();PY.sync();
  if(remote&&o){const l=s.lg[0],c=1-S.seat;
    if(l&&l[1]===c&&(!o.lg[0]||l[0]!==o.lg[0][0]||l[2]!==o.lg[0][2]||l[3]!==o.lg[0][3])&&!['mo','same','diff','move','paint'].includes(l[2])){toast(`${esc(un(c))}: ${line(l)}`);if(l[2]==='put')thud()}
    if(!o.td.pr&&s.td.pr&&o.day===s.day){toast(s.td.pr[1]?`마음이 통했어요! ${J(IT[s.td.pr[0]][2],'이','가')} 공짜로 왔어요.`:`제비뽑기로 ${J(IT[s.td.pr[0]][2],'이','가')} 왔어요. 창고에 있어요.`);tune(s.td.pr[1]?[523,659,784,1047]:[392,523])}
    if(s.ck&&!o.ck&&!PY.on()){toast(`${J(nim(c),'이','가')} ${J(C.DISH[s.ck[0]][0],'을','를')} 만들어요. 요리 단추를 누르면 같이 할 수 있어요.`);beep(820)}if(!s.ck&&o.ck&&s.ds.length&&!PY.on())toast(`${J(C.DISH[o.ck[0]][0],'이','가')} 다 됐어요. 같이 먹어요!`);
    if(s.say[c][0]&&s.say[c].join()!==o.say[c].join())beep(820);
    if(!o.u[c].d.length&&s.u[c].d.length)toast(`${J(nim(c),'이','가')} 우리 집에 왔어요!`);
    for(const m of C.MOM)if(s.mo[m[0]]&&!o.mo[m[0]]){tune([523,659,784,1047]);toast(`첫 순간, ${m[1]}!`)}
    if(cur==='day')PG.day();
    if(sel)check();
  }};
let cut=false,ready=false;
S.on.seen=()=>{if(S.seat<0||!S.view||!ready)return;draw();if(S.cut&&!cut)toast('인터넷 연결을 확인하고 있어요. 꾸민 것은 이어지면 저장돼요.');cut=S.cut};
S.on.poke=d=>{if(typeof d==='string'&&d[1]==='k'&&ready&&!document.hidden)return knocked(+d[0]?1:0,d.slice(2).split('.')[0]);if(typeof d!=='string'||+d[0]===S.seat||!ready||document.hidden)return;if(d[1]==='d'){const a=d.slice(2).split('.').map(n=>parseInt(n,36));if(a.length>3)W.signal([a[0]/4-1000,a[1]/4-1200,(a[2]-200)/10,a[3]/100-4]);return}if(d[1]==='g'){const g=d.slice(2).split('.')[0];if(gname(g))invited(g);return}if(d[1]==='z')return W.signal(d.slice(2).split('.')[0]);if(d[1]==='b'){for(const f of [392,494])beep(f,.32,'square',.05);if(rd)W.wave(1-S.seat);return}
  if(d[1]==='f')return PY.fed(parseInt(d.slice(2)));
  if(d[1]==='y')return PY.bitten(1-S.seat);
  if(d[1]==='h'&&mode==='live'){const c=+d[2]?1:0;hearts(5,c);W.wave(c);tune([660,880])}
  if(d[1]==='e'&&mode==='edit'&&!sel){const u=d.slice(2,5);W.peer(u,1-S.seat);clearTimeout(S.pt);S.pt=setTimeout(()=>!sel&&W.peer(''),9000)}};
S.on.wake=()=>arrive();
let wNow=null;
const tickClock=()=>{const w=wNow=window.HOME?.fix||C.world(S.view,S.now());W.clock({h:Math.floor(w.h),m:Math.floor(w.h*60%60),sn:w.sn,wx:w.wx});const h=Math.floor(w.h),m=Math.floor(w.h*60%60/10)*10;$('when').textContent=`${C.SEASON[w.sn]} ${w.sd||1}일째, ${h<5?'새벽':h<12?'아침':h<17?'낮':h<20?'저녁':'밤'} ${h%12||12}시${m?' '+m+'분':''}, ${C.WX[w.wx]}`;noise()};
setInterval(()=>{if(!document.hidden&&ready)tickClock()},1000);
setInterval(()=>{if(document.hidden||!ready)return;if(C.dayOf(S.now())>S.view.day)arrive();else if(mode==='live')draw()},15000);
function arrive(){if(!ready)return;const r=S.act('hi');if(r.ok){toast(r.both?`오늘 둘 다 들렀어요! 코인 ${r.coin}개를 받았어요.`:`오늘의 코인 ${r.coin}개를 받았어요.`);tune([523,659])}}
// 지난번에 본 뒤로 상대가 한 일
function news(){const k='home:seen:'+S.R,t=ls.get(k)||0,l=S.view.lg.filter(x=>x[1]!==S.seat&&x[0]>t&&line(x));const save=()=>ls.set(k,Math.floor(S.now()/6e4));save();addEventListener('pagehide',save);document.addEventListener('visibilitychange',save);
  if(t&&l.length)sheet('news','그동안 우리 집은',`<div class="lg">${l.slice(0,8).map(x=>`<p><time>${ago(x[0]*6e4)}</time><span>${esc(un(x[1]))}: ${esc(line(x))}</span></p>`).join('')}</div><button class="b p" data-a="x">구경하기</button>`)}

/* ---------- 시작 ---------- */
const In=h=>{$('in').innerHTML=`<div>${h}</div>`},hero='<img class="hero" src="home/icon.png" alt="">';
async function run(R,seat,s){
  ls.set('pet:room',R);history.replaceState(null,'',location.pathname+'?r='+R);await S.open(R,seat,s);
  V.me=seat;tickClock();prev=JSON.parse(JSON.stringify(S.view));ready=true;V.me=seat;W.start();W.sync(S.view);W.roof(true,1);$('in').innerHTML='';draw();openUp();
  ls.set('home:last',{R});
  S.pet().then(p=>{if(p?.pet?.st>0)W.setPet(ART.svg('10 0 220 220',ART.pet(p.pet,{face:'happy',hat:p.eq?.h})))}).catch(()=>{});
}
// 들어오면 집 겉모습을 잠깐 보여 준 다음 지붕이 열린다
let hubOn=[];
const openUp=()=>{const t=setInterval(()=>{if($('in').innerHTML)return;clearInterval(t);const c=1-S.seat;if(S.now()-(hubOn[c]||0)<45000&&hubOn[c]>(S.p[c]||0)+4000)return setTimeout(()=>{invited('')},600);setTimeout(()=>{W.free();if(!W.place()&&V.focus===-1&&!V.fol)W.resetCam();draw()},1500)},200)};
function bring(){const s=S.view;if(s.br[S.seat])return news(),arrive();
  In(`<h1>뭘 가져갈까?</h1><p>이사 갈 때 내가 들고 갈 물건 하나를 골라요. 공짜예요.</p><div class="gr">${C.BRING.map(i=>`<button data-i="${i}"><img src="${W.thumb(i,IT[i][6])}" alt=""><b>${IT[i][2]}</b></button>`).join('')}</div>`);
  $('in').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;S.act('bring',{i:b.dataset.i});$('in').innerHTML='';$('in').onclick=null;arrive();say(matchMedia('(pointer:coarse)').matches?'왼쪽 아래를 끌면 걸어요. 바닥이나 가구를 눌러도 돼요.':'W A S D로 걷고 E로 앉거나 차를 타요. 바닥이나 가구를 눌러도 돼요.',9000)}}
function intro(R,seat,had){
  let nm='';try{nm=JSON.parse(ls.get('duo:'+R).s.couple1).names[seat]}catch{}if(ANI.includes(nm))nm='';
  In(`${hero}<h1>우리 집 꾸미기</h1><p>마당 있는 집 한 채를 둘이 함께 꾸미고, 집에서 게임 ${GAMES.length}가지를 골라 놀아요.</p><input id="my" maxlength="8" placeholder="내 이름" aria-label="내 이름" value="${esc(nm)}"><button class="b r" id="st0">이사하기</button><p class="mu" style="color:inherit">로그인은 없어요. 이사한 다음 링크를 보내면 상대도 같이 꾸며요.</p><a class="mu" style="color:inherit;min-height:44px" href="index.html?play${R?'&r='+R:''}">집 없이 게임만 할래요</a>`);
  const g=$('st0'),my=$('in').querySelector('#my');my.onkeydown=e=>{if(e.key==='Enter')g.click()};
  g.onclick=async()=>{const n=my.value.trim();if(!n){my.focus();return toast('내 이름을 적어 주세요.')}g.disabled=true;
    try{const r=await S.create(R,seat,n,had);await run(r,seat);
      In(`${hero}<h1>열쇠를 받았어요</h1><p>같이 살 사람에게 링크를 보내 주세요. 누르면 바로 들어올 수 있어요.</p><button class="b r" data-k="1">링크 보내기</button><button class="b" data-n="1">먼저 짐 풀기</button>`);$('in').querySelector('[data-k]').onclick=share;$('in').querySelector('[data-n]').onclick=bring}
    catch(e){console.warn(e);g.disabled=false;toast('이사하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.')}};
}
function locked(R,s){
  In(`${hero}<h1>잠긴 집이에요</h1><p>이 집에는 벌써 둘이 살고 있어요. 휴대폰이나 브라우저를 바꿨다면 누구인지 골라 주세요.</p>${[0,1].map(c=>`<button class="b pick" data-c="${c}"><img src="${W.face(s.u[c].l)}" alt=""><span>${esc(s.u[c].n||ANI[c])}님이에요</span></button>`).join('')}<button class="b p" data-new="1">처음 왔어요, 우리 집 새로 만들기</button>`);
  $('in').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.new){ls.set('pet:room',null);location.href=location.pathname;return}
    const c=+b.dataset.c;$('in').onclick=null;In(`${hero}<h1>똑똑똑</h1><p>집 안에 있는 기기에 물어보고 있어요. 상대나 내 예전 기기에서 우리 집을 열고 '들여보내기'를 누르면 바로 들어가요.</p><p class="mu" style="color:inherit" id="kn" role="status">기다리는 중이에요.</p><button class="b" data-k="1">그만두기</button>`);
    let on=true,n=0;$('in').querySelector('[data-k]').onclick=()=>{on=false;locked(R,s)};
    (async()=>{while(on){if(n++%3===0)S.knock(R,c);await new Promise(r=>setTimeout(r,2000));if(!on)return;let d;try{d=await S.peek(R)}catch{continue}if(!on)return;
      if(typeof d?.a==='string'&&d.a.slice(1).startsWith('n'+S.me)){on=false;locked(R,s);return toast('들여보내지 않기로 했어요.')}
      let z;try{z=C.clean(JSON.parse(d.s.j))}catch{continue}if(z.u[c].d.includes(S.me)){on=false;S.p=[d.p?.[0]?.on||null,d.p?.[1]?.on||null];await run(R,c,d.s);tune([523,659,784]);return bring()}}})()}}
// 새 기기가 문을 두드리면 들여보낼지 묻는다
const noId=new Set;function knocked(c,id){if(noId.has(id)||id===S.me||S.view.u[c].d.includes(id)||$('in').innerHTML||W.busy())return;close();tune([784,659]);
  In(`<h1>똑똑똑</h1><p>새 기기에서 ${esc(un(c))}님이라며 들어오려고 해요. ${c===S.seat?'내가 쓰는 다른 기기가 맞나요?':'상대에게 정말 맞는지 물어본 다음 눌러 주세요.'}</p><button class="b r" data-y="1">맞아요, 들여보내기</button><button class="b" data-y="0">모르는 사람이에요</button>`);
  $('in').onclick=e=>{const b=e.target.closest('[data-y]');if(!b)return;$('in').onclick=null;$('in').innerHTML='';if(b.dataset.y==='1'){S.act('allow',{w:c,d:id});toast('문을 열어 줬어요.')}else{noId.add(id);S.poke('n'+id+'.');toast('들여보내지 않았어요.')}}}
function who(R,o){
  const s=C.clean(JSON.parse(o.s.j));if(s.u.every(u=>u.d.length))return locked(R,s);
  In(`${hero}<h1>누구세요?</h1><p>이 기기에서는 처음이라 한 번만 골라 주세요.</p>${[0,1].map(c=>`<button class="b pick" data-c="${c}"><img src="${W.face(s.u[c].l)}" alt=""><span>${s.u[c].n?esc(s.u[c].n)+'님이에요':'초대받고 왔어요'}</span></button>`).join('')}`);
  for(const b of $('in').querySelectorAll('.pick'))b.onclick=()=>{const c=+b.dataset.c;
    const ent=async n=>{for(const q of $('in').querySelectorAll('button'))q.disabled=true;try{await run(R,c,o.s);S.act('claim',{d:S.me,n});bring()}catch(e){console.warn(e);S.seat=-1;toast('들어가지 못했어요. 새로고침해 주세요.')}};
    if(s.u[c].n)return ent('');
    In(`${hero}<h1>어서 와요!</h1><p>${esc(s.u[1-c].n||'상대')}님과 같이 살 집이에요. 뭐라고 부를까요?</p><input id="my" maxlength="8" placeholder="내 이름" aria-label="내 이름"><button class="b r" id="st0">들어가기</button>`);
    const g=$('st0'),my=$('in').querySelector('#my');my.focus();my.onkeydown=e=>{if(e.key==='Enter')g.click()};g.onclick=()=>{const n=my.value.trim();n?ent(n):toast('내 이름을 적어 주세요.')}};
}
async function start(){
  const q=new URLSearchParams(location.search).get('r'),ok=r=>/^[a-z0-9]{15}$/.test(r||''),R=ok(q)?q:ok(ls.get('pet:room'))?ls.get('pet:room'):'';
  if(!S.enabled)return In('<h1>우리 집 꾸미기</h1><p>지금은 열 수 없어요.</p>');
  if(!W.ok)return In('<h1>우리 집 꾸미기</h1><p>이 브라우저는 입체 화면을 보여 주지 못해요. 크롬이나 사파리로 열어 주세요.</p>');
  if(!R)return intro('',0);
  In(`${hero}<p>집에 들어가는 중이에요.</p>`);
  let o;for(let i=0;;i++)try{o=await S.look(R);break}catch(e){if(i>2)return In('<h1>잠깐만요</h1><p>인터넷 연결을 확인하고 새로고침해 주세요.</p><button class="b" onclick="location.reload()">새로고침</button>');await new Promise(r=>setTimeout(r,1200))}
  S.p=[o.p[0]?.on||null,o.p[1]?.on||null];hubOn=o.hubs||[];
  if(!o.any){if(ok(q))toast('없는 링크예요. 주소를 다시 확인해 주세요.');ls.set('pet:room',null);history.replaceState(null,'',location.pathname);return intro('',0)}
  if(!o.s)return intro(R,o.hub>=0?o.hub:o.free>=0?o.free:0,0);
  const s=C.clean(JSON.parse(o.s.j)),c=s.u.findIndex(u=>u.d.includes(S.me));
  if(c<0)who(R,o);else try{await run(R,c,o.s);bring()}catch(e){console.warn(e);In('<h1>잠깐만요</h1><p>들어가지 못했어요. 새로고침해 주세요.</p><button class="b" onclick="location.reload()">새로고침</button>')}
}
const PY=play({S,W,C,$,toast,beep,tune,thud,J,un,nim,live,hearts,sheet,put,coin,esc,close,draw});
window.HOME={PY,...window.HOME,tickClock,tripOpen:()=>open('trip'),W,setMode,choose,tap,get sel(){return sel}};
start();
