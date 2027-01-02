// 둘이 키우기의 화면
{
const C=CORE,S=SYNC,$=i=>document.getElementById(i),ls=S.ls;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const bat=w=>{const c=String(w).charCodeAt(String(w).length-1);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:/[013678lmnr]$/i.test(w)?1:0};
const nim=c=>S.view.u[c].n?un(c)+'님':un(c);
const J=(w,a,b)=>w+(bat(w)?a:b);                         // 받침에 맞는 조사
const ANI=['토끼','곰'],un=c=>S.view.u[c].n||(c===S.seat?ANI[c]:'상대'),pn=()=>S.view.pet.nm||(S.view.pet.st?'우리 친구':'알');
const kind=p=>!p.st?'알':p.st===1?'아기 '+C.SP[p.sp]:p.st===2?'어린이 '+C.SP[p.sp]:C.FORM[p.f]+' '+C.SP[p.sp];
const ago=t=>{const m=Math.round((S.now()-t)/6e4);return m<2?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
const hour=()=>new Date(S.now()+9*36e5).getUTCHours();
const live=c=>c===S.seat||(S.p[c]&&S.now()-S.p[c]<55000);
const day=d=>{const x=new Date(d*864e5);return x.getUTCMonth()+1+'월 '+x.getUTCDate()+'일'};
let tt;const toast=t=>{if(!t)return;$('ts').textContent=t;$('ts').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('ts').hidden=true,3200)};
// 소리
let ac,mute=!!ls.get('pet:mute');
const beep=(f,d=.08,w='triangle')=>{if(mute)return;try{ac=ac||new AudioContext;if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.value=f;g.gain.setValueAtTime(.12,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch{}};
const tune=a=>a.forEach((f,i)=>setTimeout(()=>beep(f,.16),i*110));
const fx=(h,x,y,c='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;e.style.left=x+'px';e.style.top=y+'px';$('fx').append(e);if(c!=='fm')setTimeout(()=>e.remove(),1050);return e};
const HEART=ART.svg('0 0 64 64',ART.heart(32,32,2.2,'#ff5f8d'));

/* ---------- 방과 친구 ---------- */
let VH=520,moodF='',moodT=0,say='',sayT=0,lastPet='';
const feel=(f,ms=1400)=>{moodF=f;clearTimeout(moodT);moodT=setTimeout(()=>{moodF='';drawPet()},ms);drawPet()};
const talk=(t,ms=4200)=>{say=t;clearTimeout(sayT);sayT=setTimeout(()=>{say='';bubble()},ms);bubble()};
const stat=k=>C.cur(S.view,k,S.now());
function face(){const s=S.view;if(moodF)return moodF;if(s.sick)return'sick';if(stat('f')<18||stat('c')<12||stat('m')<15)return'sad';const h=hour();if(h>=23||h<7)return'sleep';return stat('m')>70?'happy':'ok'}
function drawPet(){
  const p=S.view.pet,h=ART.pet(p,{face:face(),hat:S.view.eq.h,dirty:p.st&&stat('c')<35}),g=$('pt');
  if(!g||h===lastPet)return;lastPet=h;g.firstElementChild.innerHTML=h;g.setAttribute('transform',`translate(200 452) scale(${[1.15,1.4,1.25,1.06][p.st]}) translate(-120 -214)`);g.classList.toggle('egg',!p.st);
}
let roomK='';
function drawRoom(){
  const b=$('sc').getBoundingClientRect();if(!b.height)return;const k=JSON.stringify([S.view.eq,hour(),b.width|0,b.height|0]);if(k===roomK)return drawPet();roomK=k;lastPet='';
  // 넓은 화면에서는 세로를 기준으로, 좁은 화면에서는 가로를 기준으로 맞춘다
  const w=Math.max(400,b.width/b.height*330),h=w*b.height/b.width,[x,y]=ART.room(S.view.eq,hour());VH=h;
  $('room').setAttribute('viewBox',`${200-w/2} ${528-h} ${w} ${h}`);
  $('room').innerHTML=x+'<ellipse cx="200" cy="452" rx="66" ry="9" fill="#0002"/><g id="pt"><g></g></g>'+y;drawPet();
}
const petXY=()=>{const r=$('pt').getBoundingClientRect(),b=$('sc').getBoundingClientRect();return[r.left-b.left+r.width/2,r.top-b.top+r.height*.5,r.width]};
const hop=()=>{const g=$('pt');g.classList.remove('hop');g.getBoundingClientRect();g.classList.add('hop')};
const LINES=['오늘은 무슨 일 있었어?','쓰다듬어 주면 좋겠다.','심심해. 놀자!','둘이 같이 오면 제일 좋아.','나 좀 자란 것 같지 않아?','창밖 구경하는 중이야.'];
function bubble(){
  const s=S.view,p=s.pet,c=S.seat,t=s.td,b=$('bub');let h='';
  if(!$('wm').hidden)h='';
  else if(say)h=esc(say);
  else if(!p.st)h=t.wm[c]?(t.wm[1-c]?'내일 또 품어 주면 깨어날 것 같아요.':`따뜻해졌어요! ${esc(nim(1-c))}도 품어 주면 깨어나요.`):'아래 단추로 알을 품어 주세요.';
  else if(!p.nm)h='<span data-o="name">내 이름을 지어 줘! (눌러서 짓기)</span>';
  else if(s.nt[c].some(n=>!n[2]))h=`<span data-o="note">${esc(nim(1-c))} 쪽지를 맡아 뒀어! (눌러서 읽기)</span>`;
  else if(s.sick)h=s.sick[c]?`약 먹었어. ${esc(nim(1-c))} 약도 먹으면 나을 것 같아.`:'콜록콜록, 감기인가 봐.<div class="ch"><button class="b p" data-a="med">약 먹이기</button><button class="b" data-a="later">조금 있다가</button></div>';
  else if(C.ready(s))h='<span data-o="bye">다 컸어! 넓은 세상이 궁금해. (눌러서 보기)</span>';
  else if(!t.ec){const e=C.EV[t.ev];h=`${esc(e[0])}<div class="ch"><button class="b p" data-e="0">${esc(e[1][0])}</button><button class="b" data-e="1">${esc(e[2][0])}</button></div>`}
  else if(stat('f')<30)h=`배고파. ${J(C.FOOD[t.cr],'이','가')} 먹고 싶어.`;
  else if(stat('c')<30)h='으, 찝찝해. 씻고 싶어.';
  else if(t.fd[c]<3&&stat('f')<80)h=`오늘은 ${J(C.FOOD[t.cr],'이','가')} 먹고 싶어.`;
  else if(!s.q.a[c])h='<span data-o="ans">오늘의 질문이 있어! (눌러서 보기)</span>';
  else if(stat('m')<35)h='심심해. 놀자!';
  else h=esc(LINES[(s.day+hour())%LINES.length]);
  if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}
}

/* ---------- 둘레 ---------- */
const BT={feed:'밥 주기',wash:'씻기기',play:'놀아 주기',ans:'질문',deco:'꾸미기',warm:'품어 주기'};
let SIG='';
function draw(){
  const s=S.view;if(!s||S.seat<0)return;const p=s.pet,c=S.seat;
  $('top').hidden=$('nav').hidden=false;
  $('pn').textContent=pn();const a=p.st?C.UP[p.st]:C.UP[0],z=p.st>1?C.UP[p.st-1]:0,d=C.streak(s,C.dayOf(S.now()));
  $('ps').textContent=kind(p)+(p.st?', '+(s.day-p.b+1)+'일째':'')+(d>1?', 둘 다 '+d+'일 연속':'');
  document.querySelector('#top .xp i').style.width=Math.min(100,(p.xp-z)/(a-z)*100)+'%';
  $('st').innerHTML=[['배','f','#ff9f43'],['청결','c','#4db7e3'],['기분','m','#ff6d92']].map(([n,k,f])=>`<div><span>${n}</span><u role="img" aria-label="${n} ${Math.round(stat(k))}"><i style="width:${stat(k)}%;background:${f}"></i></u></div>`).join('')+`<span class="bn">${ART.icon('bean')}${s.coin}</span>`;
  const [d0,d1]=[C.did(s,0),C.did(s,1)],n=C.dots(s),dd=k=>`<span class="dd"><i class="${d0[k]?'a':''}"></i><i class="${d1[k]?'v':''}"></i></span>`;
  const acts=p.st?['feed','wash','play','ans','deco']:['warm','ans','deco'];
  const sig=acts.join()+JSON.stringify([d0,d1,s.td.wm]);
  if(sig!==SIG){SIG=sig;$('acts').className=p.st?'':'two';$('acts').innerHTML=acts.map(k=>`<button data-o="${k}">${ART.icon(k)}${BT[k]}${k==='deco'?'<span class="dd"></span>':k==='warm'?`<span class="dd"><i class="${s.td.wm[0]?'a':''}"></i><i class="${s.td.wm[1]?'v':''}"></i></span>`:dd(k)}</button>`).join('')}
  $('box').hidden=!p.st;$('box').classList.toggle('go',n>=C.NEED&&!s.td.box);
  $('bt').textContent=s.td.box?'오늘 선물 상자를 열었어요. 내일 또 와요.':n>=C.NEED?'선물 상자가 왔어요! 눌러서 열기':`둘이 할 일 ${C.NEED-n}개만 더 하면 선물 상자`;
  $('pips').innerHTML=Array.from({length:C.NEED},(_,i)=>`<i class="${i<n?'y':''}"></i>`).join('');
  document.querySelector('[data-o=note]').classList.toggle('dot',s.nt[c].some(x=>!x[2]));
  $('who').innerHTML=[0,1].map(i=>{const on=live(i);return`<div class="c${i} ${on?'on':''}">${ART.head(i)}<span>${esc(un(i))}${i===c?'(나)':''}${i===c?'':'<br>'+(on?'지금 같이 있어요':S.p[i]?ago(S.p[i])+' 다녀감':'아직 안 왔어요')}</span></div>`}).join('');
  drawRoom();bubble();
  ls.set('pet:last',{R:S.R,nm:pn(),k:kind(p),d:s.day,me:C.TASKS.filter(t=>C.did(s,c)[t]).length,st:p.st,pet:{st:p.st,sp:p.sp,f:p.f,sh:p.sh},hat:s.eq.h});
  if(s.q.a[0]&&s.q.a[1]&&!s.q.ar)S.archive();
}

/* ---------- 행동 ---------- */
let busy=0;
function act(t,x){const r=S.act(t,x);if(!r.ok){toast(r.why);return null}after(r);return r}
function after(r){
  if(r.coin>0){const [x,y]=petXY();fx(`<b>콩 +${r.coin}</b>`,x,y-70)}
  if(r.streak>1)toast(`둘 다 ${r.streak}일 연속으로 왔어요! 콩 ${r.coin}개를 받았어요.`);
  if(r.up)setTimeout(()=>grew(r.up),900);if(r.cure){talk('다 나았다! 둘 다 고마워.');feel('happy',3000)}
  if(r.sum)setTimeout(()=>toast('둘의 점수를 합쳐 60점! 콩 15개를 더 받았어요.'),1500);
}
function hearts(n){const [x,y,w]=petXY();for(let i=0;i<n;i++)setTimeout(()=>fx(HEART,x+(Math.random()-.5)*w*.7,y-20+(Math.random()-.5)*50),i*90)}
function feed(k){
  const s=S.view;if(s.td.fd[S.seat]>=3)return toast('오늘 줄 수 있는 밥은 다 줬어요.');if(stat('f')>=92)return toast('배가 꽉 찼어요. 조금 있다가 주세요.');
  const r=S.act('feed',{k});if(!r.ok)return toast(r.why);close();const [x,y]=petXY();fx(ART.food(k),x,y+6,'fo');S.poke('f');
  setTimeout(()=>{beep(300,.07);setTimeout(()=>beep(360,.07),130);feel(r.hate?'yuck':'happy',2200);hop();talk(r.hate?`퉤! ${J(C.FOOD[k],'은','는')} 싫어.`:r.love?`${J(C.FOOD[k],'이','가')} 세상에서 제일 좋아!`:r.crave?'딱 먹고 싶던 거야!':'냠냠, 맛있다.');if(!r.hate)hearts(r.love||r.crave?6:3);after(r)},650);
}
// 씻기기: 문질러서 거품을 채운다
let foam=0;
function wash(){
  if(S.view.td.ws[S.seat])return toast('오늘은 씻겨 줬어요.');
  foam=0;$('wm').hidden=false;$('who').hidden=true;$('wm').querySelector('p').textContent='손가락으로 쓱쓱 문질러 주세요';$('wm').querySelector('i').style.width='0';bubble();
}
function washEnd(ok){
  $('wm').hidden=true;$('who').hidden=false;const f=[...document.querySelectorAll('.fm')];f.forEach((e,i)=>setTimeout(()=>e.remove(),ok?i*12:0));
  if(ok){tune([520,660,780,1040]);const r=act('wash');if(r){feel('happy',2600);hop();hearts(4);talk('뽀송뽀송해!');S.poke('w')}}bubble();
}
// 쓰다듬기: 모았다가 한 번에 저장한다
let pets=0,petT,lastH=0,rub=0,down=false,lx=0,ly=0;
function pat(x,y){const n=performance.now();if(n-lastH<170)return;lastH=n;pets++;fx(HEART,x,y);beep(700+Math.random()*260,.06,'sine');if(pets%4===1){feel('happy',1200);S.poke('h')}
  clearTimeout(petT);petT=setTimeout(petSave,900)}
function petSave(){clearTimeout(petT);if(!pets)return;const n=pets;pets=0;const r=S.act('pet',{n});if(r.ok)after(r)}
const sc=$('sc');
const onPet=e=>{const g=$('pt');if(!g)return false;const r=g.getBoundingClientRect();return e.clientX>r.left-10&&e.clientX<r.right+10&&e.clientY>r.top-10&&e.clientY<r.bottom+10};
sc.addEventListener('pointerdown',e=>{if(e.target.closest('button,#bub,#wm')||!S.view)return;down=true;lx=e.clientX;ly=e.clientY;rub=0;if($('wm').hidden&&onPet(e)){if(!S.view.pet.st){hop();beep(440,.06);return}hop();const b=sc.getBoundingClientRect();pat(e.clientX-b.left,e.clientY-b.top)}});
addEventListener('pointerup',()=>down=false);addEventListener('pointercancel',()=>down=false);
sc.addEventListener('pointermove',e=>{
  if(!down||!S.view?.pet.st)return;rub+=Math.hypot(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY;if(rub<22)return;rub=0;if(!onPet(e))return;
  const b=sc.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  if($('wm').hidden)return pat(x,y);
  const f=fx('',x+(Math.random()-.5)*34,y+(Math.random()-.5)*34,'fm');f.style.setProperty('--w',18+Math.random()*26+'px');beep(900+Math.random()*500,.03,'sine');
  foam++;$('wm').querySelector('i').style.width=Math.min(100,foam/42*100)+'%';if(foam>=42)washEnd(true);
});
$('wm').querySelector('button').onclick=()=>washEnd(false);

/* ---------- 아래에서 올라오는 판 ---------- */
let cur='',mini=null,back=null;
function sheet(id,title,html){if(cur!==id)back=document.activeElement;cur=id;$('sheet').querySelector('h2').textContent=title;$('bd').innerHTML=html;$('sh').hidden=false;$('sheet').style.animation='none'}
function close(){mini?.quit();mini=null;cur='';$('sh').hidden=true;back?.focus?.({preventScroll:true})}
$('x').onclick=close;$('sh').onclick=e=>{if(e.target===$('sh')&&!mini)close()};addEventListener('keydown',e=>{if(e.key==='Escape')close()});
let tab='h',pg=-1;
const V={
  feed(){const s=S.view,left=3-s.td.fd[S.seat];sheet('feed','밥 주기',`<p class="mu">${left?`내가 오늘 줄 수 있는 밥 ${left}번. 오늘 먹고 싶은 것은 ${C.FOOD[s.td.cr]}.`:'오늘 줄 수 있는 밥은 다 줬어요. 내일 또 줄 수 있어요.'}</p><div class="gr">${C.FOOD.map((n,k)=>`<button data-f="${k}" ${left?'':'disabled'}>${ART.food(k)}${n}${s.pet.kn.includes(k)?k===s.pet.lv?'<em>최고</em>':'<em class="n">싫어함</em>':''}</button>`).join('')}</div><p class="mu">친구마다 가장 좋아하는 음식과 싫어하는 음식이 하나씩 숨어 있어요.</p>`)},
  wash(){wash()},
  warm(){const r=S.act('warm');if(!r.ok)return toast(r.why);beep(390,.2);hearts(6);hop();S.poke('h');if(r.hatch)setTimeout(born,900)},
  play(){const s=S.view,k=s.day%2,c=S.seat,b=s.td.bs,left=3-s.td.pl[c];
    sheet('play','놀아 주기',`<h3>오늘의 놀이: ${MINI.NAME[k]}</h3><p>${MINI.HOW[k]}</p><div class="two">${[0,1].map(i=>`<div class="an c${i}"><small>${esc(nim(i))} 오늘 최고</small>${b[i]?b[i]+'점':'아직'}</div>`).join('')}</div><p class="mu">${s.td.sum?'둘의 점수를 합쳐 60점을 넘겼어요!':'둘의 점수를 합쳐 60점을 넘기면 콩 15개를 더 받아요.'} ${left?`콩을 받는 판은 ${left}번 남았어요.`:'콩은 다 받았고, 기록은 계속 깰 수 있어요.'}</p><button class="b p" data-a="go">시작하기</button><h3>둘이 한판 게임도 간식이 돼요</h3><p class="mu">같은 링크의 방에서 게임을 하고 오면 하나에 콩 5개, 하루 세 개까지 받아요.${s.td.gm?` 오늘 ${s.td.gm}개 받았어요.`:''}</p><a class="b" style="display:grid;place-items:center;text-decoration:none;color:inherit" href="index.html?r=${S.R}">게임하러 가기</a>`)},
  ans(){const s=S.view,q=s.q,c=S.seat,o=1-c,done=q.a[0]&&q.a[1];
    sheet('ans','오늘의 질문',`<div class="q">${esc(QS[q.i%QS.length])}</div>${done?[0,1].map(i=>`<div class="an c${i}"><small>${esc(un(i))}</small>${esc(q.a[i])}</div>`).join('')+'<p class="mu">앨범의 일기장에 모여요. 다음 질문은 내일 나와요.</p>':q.a[c]?`<div class="an c${c}"><small>내 답</small>${esc(q.a[c])}</div><div class="an c${o} h"><small>${esc(un(o))}</small>답을 적으면 둘의 답이 같이 열려요.</div>`:`<textarea id="ta" rows="3" maxlength="80" aria-label="내 답" placeholder="80자까지 적을 수 있어요"></textarea><div class="an c${o} h"><small>${esc(un(o))}</small>${q.a[o]?'벌써 답했어요! 내가 답하면 열려요.':'아직 답하지 않았어요.'}</div><button class="b p" data-a="ans">답하기</button>`}`)},
  deco(){const s=S.view,L=Object.entries(C.ITEMS).filter(([,i])=>i[0]===tab);
    sheet('deco','꾸미기',`<div class="tb">${[['h','모자'],['f','가구'],['w','벽지']].map(([k,n])=>`<button data-t="${k}" aria-pressed="${k===tab}">${n}</button>`).join('')}<span class="bn" style="margin-left:auto">${ART.icon('bean')}${s.coin}</span></div><div class="gr">${L.map(([k,i])=>{const h=s.inv.includes(k),w=tab==='f'?s.eq.f.includes(k):s.eq[tab]===k;return`<button data-i="${k}" class="${w?'w':''}">${ART.item(k)}${i[1]}<span class="mu">${h?w?'쓰는 중':'가지고 있어요':'콩 '+i[2]}</span></button>`}).join('')}</div>${tab==='h'&&!s.pet.st?'<p class="mu">모자는 알에서 깨어나면 쓸 수 있어요.</p>':''}`)},
  note(){const s=S.view,c=S.seat,o=1-c,f=l=>l.map(n=>`<div class="an c${l===s.nt[c]?o:c}"><small>${esc(un(l===s.nt[c]?o:c))}, ${ago(n[1]*6e4)}${l===s.nt[o]?n[2]?', 읽음':', 아직 안 읽음':''}</small>${esc(n[0])}</div>`).join('');
    sheet('note','쪽지',`<p class="mu">${esc(J(pn(),'이','가'))} 맡아 뒀다가 ${esc(J(nim(o),'이','가'))} 오면 전해 줘요.</p><textarea id="ta" rows="2" maxlength="60" aria-label="쪽지" placeholder="60자까지 적을 수 있어요"></textarea><button class="b p" data-a="note">맡기기</button>${s.nt[c].length?'<h3>받은 쪽지</h3>'+f(s.nt[c]):''}${s.nt[o].length?'<h3>보낸 쪽지</h3>'+f(s.nt[o]):''}`);if(s.nt[c].some(n=>!n[2]))S.act('read')},
  book(t='log'){const s=S.view,T=['log','ans','dex'];
    const TX={warm:'알을 품어 줬어요',hatch:'덕분에 알에서 깨어났어요!',name:'이름을 지어 줬어요',wash:'깨끗이 씻겨 줬어요',pet:'많이 쓰다듬어 줬어요',ans:'오늘의 질문에 답했어요',ev:'오늘의 사건을 함께했어요',note:'쪽지를 맡겼어요',box:'선물 상자를 열었어요',med:'약을 먹였어요',game:'게임하고 간식을 가져왔어요',bye:'여행을 배웅했어요'};
    const line=([m,c,k,x])=>{const n=esc(nim(c));return k==='up'?`${esc(pn())}, ${x===3?'어른이':'어린이가'} 됐어요!`:`${J(n,'이','가')} `+(k==='feed'?`${J(C.FOOD[x|0]||'밥','을','를')} 줬어요`:k==='play'?`같이 놀아 줬어요 (${x}점)`:k==='buy'?`${J(C.ITEMS[x]?.[1]||'선물','을','를')} 샀어요`:TX[k]||'다녀갔어요')};
    let h='';if(t==='log')h=`<p>${s.day-s.born+1}일째 함께 키우고 있어요. 둘 다 온 날 최고 연속 ${s.stk.best}일.</p><div class="lg">${s.lg.map(l=>`<p><time>${ago(l[0]*6e4)}</time><span>${line(l)}</span></p>`).join('')||'<p>아직 기록이 없어요.</p>'}</div>`;
    if(t==='dex'){const n=Object.keys(s.dex).filter(k=>/^\d/.test(k)).length;h=`<p class="mu">다 키워서 여행을 떠나보내면 도감에 남아요. ${n}/16. 어떻게 돌보느냐에 따라 어른 모습이 달라져요.</p><div class="dx">${C.SP.map((a,sp)=>C.FORM.map((b,f)=>{const g=s.dex[sp+''+f];return`<div class="${g?'':'no'}">${ART.svg('0 0 240 240',ART.pet({st:3,sp,f},{face:'happy'}))}${g?b+' '+a:'아직 몰라요'}</div>`}).join('')).join('')}</div>${s.al.length?'<h3>여행을 떠난 친구들</h3><div class="lg">'+s.al.map(a=>`<p><time>${day(a[5])}</time><span>${esc(a[0]||'친구')}, ${a[3]?'반짝이는 ':''}${C.FORM[a[2]]} ${C.SP[a[1]]}, ${a[4]}일 동안 함께</span></p>`).join('')+'</div>':''}`}
    if(t==='ans'){h='<div id="di"><p class="mu">일기장을 펼치는 중이에요.</p></div>'}
    sheet('book','앨범',`<div class="tb">${[['log','요즘 일'],['ans','질문 일기장'],['dex','도감']].map(([k,n])=>`<button data-b="${k}" aria-pressed="${k===t}">${n}</button>`).join('')}</div>${h}`);if(t==='ans')diary(pg<0?Math.floor(s.q.i/S.PAGE):pg)},
  name(){sheet('name','이름 지어 주기',`<input id="ta" maxlength="8" aria-label="친구 이름" value="${esc(S.view.pet.nm)}" placeholder="여덟 글자까지"><button class="b p" data-a="name">이 이름으로 부르기</button><p class="mu">둘 중 누구나, 언제든 다시 지을 수 있어요.</p>`)},
  bye(){const s=S.view,c=S.seat,o=1-c;sheet('bye','여행 보내기',`<div class="big">${ART.svg('0 0 240 240',ART.pet(s.pet,{face:'happy',hat:s.eq.h}))}<p>${esc(J(pn(),'은','는'))} 다 자라서 여행을 떠날 수 있어요. 떠나면 도감에 남고, 콩 50개와 새로운 알을 두고 가요. 모자와 가구는 그대로예요.</p></div>${s.bye[c]?`<p>나는 보내기로 했어요. ${esc(nim(o))}도 누르면 떠나요.</p><button class="b" data-a="stay">조금 더 같이 있기</button>`:`${s.bye[o]?`<p>${esc(J(nim(o),'은','는'))} 보내기로 했어요.</p>`:''}<button class="b p" data-a="bye">여행 보내기</button><p class="mu">둘 다 눌러야 떠나요. 더 데리고 있어도 괜찮아요.</p>`}`)},
  set(){const s=S.view,c=S.seat;sheet('set','설정',`<h3>둘이 키우는 링크</h3><p class="mu">${esc(nim(1-c))}에게 보내 주세요. 나도 이 링크로 다시 들어올 수 있으니 채팅방에 남겨 두면 좋아요.</p><input readonly value="${esc(link())}" aria-label="링크" id="lk"><button class="b p" data-a="share">링크 보내기</button><h3>매일 쉽게 들어오기</h3><p class="mu">휴대폰 브라우저 메뉴에서 "홈 화면에 추가"를 누르면 앱처럼 열 수 있어요.</p><h3>내 이름</h3><input id="ta" maxlength="8" value="${esc(s.u[c].n)}" aria-label="내 이름"><div class="two"><button class="b" data-a="uname">이름 바꾸기</button><button class="b" data-a="mute">소리 ${mute?'켜기':'끄기'}</button></div><button class="b" data-o="name">${esc(pn())} 이름 바꾸기</button><p class="mu">상태, 이름, 질문의 답, 쪽지는 Firebase(구글)에 저장되고 링크를 아는 사람은 볼 수 있어요. 둘만 아는 곳에 보내세요.</p>`)}
};
async function diary(n){
  pg=n;const d=await S.diary(n),q=S.view.q,e={...d.j.e};if(!$('di'))return;if(q.a[0]&&q.a[1]&&Math.floor(q.i/S.PAGE)===n)e[q.i]=[S.view.day,...q.a];
  const k=Object.keys(e).map(Number).sort((a,b)=>b-a),max=Math.floor(q.i/S.PAGE);
  $('di').style.cssText='display:grid;gap:12px';
  $('di').innerHTML=(k.map(i=>`<div><p class="mu">${day(e[i][0])}</p><h3 style="margin:0 0 6px">${esc(QS[i%QS.length])}</h3><div style="display:grid;gap:6px">${[0,1].map(c=>`<div class="an c${c}"><small>${esc(un(c))}</small>${esc(e[i][c+1])}</div>`).join('')}</div></div>`).join('')||'<p>둘 다 답한 질문이 여기에 모여요.</p>')+(max?`<div class="two"><button class="b" data-p="${n-1}" ${n?'':'disabled'}>이전 권</button><button class="b" data-p="${n+1}" ${n<max?'':'disabled'}>다음 권</button></div>`:'');
}
const open=(id,x)=>{if(!S.view)return;petSave();if(!S.view.pet.st&&['feed','wash','play'].includes(id))return;V[id]?.(x)};
const link=()=>location.origin+location.pathname+'?r='+S.R;
async function share(){const u=link();if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'우리 같이 키우자!',url:u});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(u);toast('링크를 복사했어요. 채팅방에 붙여 넣어 주세요.')}catch{$('lk')?.select();toast('링크를 길게 눌러 복사해 주세요.')}}
function startGame(){
  const s=S.view,k=s.day%2;sheet('mini',MINI.NAME[k],'<div id="gm"></div>');
  mini=MINI.play(k,$('gm'),s.pet,s.eq.h,beep,sc=>{if(cur!=='mini')return;mini=null;const r=S.act('play',{k:sc});S.poke('p');tune([520,660,880]);
    sheet('play2','잘 놀았다!',`<div class="big">${ART.svg('0 0 240 240',ART.pet(S.view.pet,{face:'happy',hat:S.view.eq.h}))}<b>${sc}점</b><p>${r.coin?`콩 ${r.coin}개를 받았어요.`:''} 오늘 둘의 최고 점수 합계 ${S.view.td.bs[0]+S.view.td.bs[1]}점.</p></div><div class="two"><button class="b p" data-a="go">한 판 더</button><button class="b" data-a="x">그만하기</button></div>`);after(r)});
  window.__mini=mini;
}
const AC={go:startGame,x:close,share,later(){talk('응, 기다릴게.')},
  ans(){const v=$('ta').value.trim();if(!v)return toast('한 글자라도 적어 주세요.');const r=act('ans',{x:v,i:S.view.q.i});if(r){V.ans();tune(r.open?[520,660,780,1040]:[520,660]);hearts(4)}},
  note(){const r=act('note',{x:$('ta').value});if(r){tune([600,760]);V.note();toast('쪽지를 맡겼어요.')}},
  name(){const v=$('ta').value.trim();if(!v)return toast('이름을 적어 주세요.');if(act('name',{n:v})){close();feel('happy',2500);hop();hearts(5);talk(`${v}! 마음에 들어.`)}},
  uname(){const v=$('ta').value.trim();if(v&&act('uname',{n:v}))toast('이름을 바꿨어요.')},
  mute(){mute=!mute;ls.set('pet:mute',mute);V.set()},
  med(){const r=act('med');if(r){beep(260,.2);if(!r.cure)feel('yuck',1500)}},
  bye(){const r=act('bye',{v:1});if(!r)return;if(r.bye){close();gone()}else V.bye()},stay(){act('bye',{v:0});V.bye()}};
document.addEventListener('click',e=>{
  const q=k=>e.target.closest(`[data-${k}]`)?.dataset[k];let v;
  if(e.target.closest('#in'))return;
  if(v=q('o'))return open(v);if(v=q('a'))return AC[v]?.();if(v=q('f'))return feed(+v);
  if(v=q('t')){tab=v;return V.deco()}if(v=q('b')){pg=-1;return V.book(v)}if(v=q('p'))return diary(+v);
  if(v=q('e')){const r=act('ev',{k:+v});if(r){const good=S.view.td.ec[2];feel(good?'happy':'yuck',2600);hop();talk(r.txt,5200);good?tune([520,700,900]):beep(180,.25);S.poke('e')}return}
  if(v=q('i')){const s=S.view,it=C.ITEMS[v];if(!s.inv.includes(v)){if(s.coin<it[2])return toast(`콩이 ${it[2]-s.coin}개 모자라요.`);if(!act('buy',{k:v}))return;tune([520,780]);toast(`${J(it[1],'을','를')} 샀어요.`)}else{const on=it[0]==='f'?s.eq.f.includes(v):s.eq[it[0]]===v;if(v==='w0'&&on)return;S.act('wear',{k:v,v:!on});beep(520)}V.deco()}
});
$('nm').onclick=()=>open(S.view.pet.st?'name':'set');
$('box').onclick=()=>{const s=S.view;if(s.td.box)return toast('내일 또 새로운 상자가 와요.');if(C.dots(s)<C.NEED)return toast('밥, 씻기기, 놀아 주기, 쓰다듬기, 질문을 둘이 나눠서 하면 돼요.');const r=S.act('box');if(!r.ok)return toast(r.why);tune([520,660,780,1040,1300]);S.poke('b');
  sheet('got','선물 상자',`<div class="big">${r.item?ART.item(r.item).replace('class="sw"','class="sw" '):ART.icon('bean')}<b>${r.item?J(C.ITEMS[r.item][1],'을','를')+' 받았어요!':`콩 ${r.coin}개를 받았어요!`}</b><p>${r.item?'꾸미기에서 쓸 수 있어요.':r.coin>=50?'오늘은 대박이에요!':'내일은 뭐가 나올까요?'}</p></div><button class="b p" data-a="x">좋아요</button>`);if(r.up)setTimeout(()=>grew(r.up),300)};
$('home').innerHTML=ART.icon('home');for(const k of ['note','book','set'])document.querySelector(`#top [data-o=${k}]`).innerHTML=ART.icon(k);$('bi').innerHTML=ART.icon('box');

/* ---------- 큰 순간 ---------- */
const big=(h,f)=>{$('in').innerHTML=`<div>${h}</div>`;$('in').onclick=e=>{const b=e.target.closest('button');if(b&&!b.dataset.k){$('in').innerHTML='';f?.()}}};
const P=(p,f='happy')=>ART.svg('0 0 240 240',ART.pet(p,{face:f,hat:S.view?.eq.h}));
function born(){close();const p=S.view.pet;tune([390,520,660,780,1040]);big(`${P(p)}<h1>깨어났어요!</h1><p>${p.sh?'아주 드물게 나오는 반짝이는 ':''}아기 ${C.SP[p.sp]}예요. 둘이 매일 돌봐 주면 자라요.</p><button class="b r">이름 지어 주기</button>`,()=>open('name'))}
function grew(n){close();const p=S.view.pet;tune([520,660,780,1040]);big(`${P(p)}<h1>${n===3?'어른이 됐어요!':'쑥 자랐어요!'}</h1><p>${n===3?`${esc(J(pn(),'은','는'))} ${['밥을 잘 챙겨 줘서 포동포동한','신나게 놀아 줘서 팔짝팔짝 뛰는','이야기를 많이 나눠서 말이 많은','깨끗이 가꿔 줘서 반들반들한'][p.f]} ${kind(p)}이(가) 됐어요.`.replace(/이\(가\)/,bat(kind(p))?'이':'가'):`${esc(J(pn(),'이','가'))} 어린이 ${C.SP[p.sp]}${bat(C.SP[p.sp])?'이':'가'} 됐어요.`}</p><button class="b r">꼭 안아 주기</button>`,()=>{hop();hearts(8)})}
function gone(){close();const a=S.view.al[0];if(!a)return;tune([780,660,520,660,780]);big(`${ART.svg('0 0 240 240',ART.pet({st:3,sp:a[1],f:a[2],sh:a[3]},{face:'happy'}))}<h1>잘 다녀와!</h1><p>${esc(J(a[0]||'친구','은','는'))} ${a[4]}일 동안 둘과 함께 지냈어요. 새로운 알을 두고 갔네요.</p><button class="b r">새 알 보러 가기</button>`)}

/* ---------- 상대의 변화 ---------- */
let prev=null;
S.on.change=remote=>{
  const s=S.view,o=prev;prev=JSON.parse(JSON.stringify(s));draw();
  if(remote&&o&&S.seat>=0){
    if(!o.pet.st&&s.pet.st)return born();if(o.pet.st&&!s.pet.st)return gone();if(s.pet.st>o.pet.st)return grew(s.pet.st);
    const l=s.lg[0];if(l&&l[1]!==S.seat&&(!o.lg[0]||l[0]!==o.lg[0][0]||l[2]!==o.lg[0][2])){const T={feed:'밥을 줬어요',wash:'씻겨 줬어요',play:'놀아 줬어요',ans:'질문에 답했어요',note:'쪽지를 맡겼어요',buy:'새 물건을 샀어요',box:'선물 상자를 열었어요',name:'이름을 지어 줬어요',pet:'쓰다듬어 줬어요',med:'약을 먹였어요',warm:'알을 품어 줬어요'}[l[2]];if(T){toast(`${J(nim(l[1]),'이','가')} 방금 ${T}.`);if(['feed','wash','play','pet'].includes(l[2]))feel('happy',2000)}}
    // 열어 둔 판은 쓰던 글을 지우지 않는 것만 새로 그린다
    if(['feed','play','deco','bye'].includes(cur)||(cur==='ans'&&!$('ta')))V[cur]();
  }
};
let seenCut=false,pk=null;
S.on.seen=()=>{if(S.seat<0||!S.view)return;draw();if(S.cut&&!seenCut)toast('인터넷 연결을 확인하고 있어요. 한 일은 이어지면 저장돼요.');seenCut=S.cut};
S.on.poke=d=>{const first=pk===null;pk=d;if(first||typeof d!=='string'||+d[0]===S.seat||!S.view||document.visibilityState==='hidden')return;if(d[1]==='h'){hearts(4);hop();feel('happy',1500)}};
S.on.wake=()=>arrive();
addEventListener('resize',()=>S.view&&S.seat>=0&&drawRoom());
addEventListener('pagehide',petSave);document.addEventListener('visibilitychange',()=>document.visibilityState==='hidden'&&petSave());
setInterval(()=>{if(document.visibilityState!=='hidden'&&S.view&&S.seat>=0){if(C.dayOf(S.now())>S.view.day)arrive();else draw()}},20000);
// 들어올 때마다: 오늘 첫 방문 기록, 둘이 한판에서 한 게임 세기
function arrive(){
  if(S.seat<0||!S.view)return;const s=S.view,gap=s.lg[0]?(S.now()-s.lg[0][0]*6e4)/864e5:0;
  const r=S.act('hi');if(r.ok){after(r);if(gap>2&&s.pet.st)talk('보고 싶었어! 와 줘서 고마워.',6000)}
  try{const c=JSON.parse(ls.get('duo:'+S.R).s.couple1),d=new Date(),k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),n=Math.min(3,Object.keys(c.days?.[k]||{}).length);
    if(n>S.view.td.gm){const g=S.act('game',{k:n});if(g.ok){after(g);toast(`둘이 한판에서 놀고 왔네요! 콩 ${g.coin}개를 받았어요.`)}}}catch{}
}

/* ---------- 시작 ---------- */
const I=h=>{$('in').innerHTML=`<div>${h}</div>`};
async function run(R,seat,s){ls.set('pet:room',R);history.replaceState(null,'',location.pathname+'?r='+R);$('home').href='index.html?r='+R;await S.open(R,seat,s);prev=JSON.parse(JSON.stringify(S.view));$('in').innerHTML='';draw();arrive()}
function intro(R,seat,had){
  let nm='';try{nm=JSON.parse(ls.get('duo:'+R).s.couple1).names[seat]}catch{}if(ANI.includes(nm))nm='';
  I(`${ART.svg('40 60 160 170','<g id="pt" class="egg">'+ART.pet({st:0,xp:0})+'</g>')}<h1>둘이 키우기</h1><p>알 하나를 둘이 같이 품고, 각자 시간 날 때 들러서 키워요. 밥 주고, 씻기고, 놀아 주고, 하루에 하나씩 질문에 답해요.</p><input id="my" maxlength="8" placeholder="내 이름" aria-label="내 이름" value="${esc(nm)}"><button class="b r" id="st0">알 데려오기</button><p class="mu" style="color:inherit">로그인은 없어요. 데려온 다음 링크를 보내면 상대도 같이 키워요.</p>`);
  const go=$('in').querySelector('#st0');$('my').onkeydown=e=>{if(e.key==='Enter')go.click()};
  go.onclick=async()=>{const n=$('my').value.trim();if(!n){$('my').focus();return toast('내 이름을 적어 주세요.')}go.disabled=true;
    try{const r=await S.create(R,seat,n,had);await run(r,seat);
      big(`${P({st:0,xp:0})}<h1>알을 데려왔어요</h1><p>혼자 품으면 이틀, 둘이 품으면 바로 깨어나요. 상대에게 링크를 보내 주세요.</p><button class="b r" data-k="1">링크 보내기</button><button class="b">먼저 둘러보기</button>`);$('in').querySelector('[data-k]').onclick=share}
    catch(e){console.warn(e);go.disabled=false;toast('알을 데려오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.')}};
}
function who(R,o){
  const s=CORE.clean(JSON.parse(o.s.j)),p=s.pet;
  I(`${P(p,'happy')}<h1>누구세요?</h1><p>${p.st?esc(J(s.pet.nm||'우리 친구','이','가'))+' 기다리고 있어요.':'알이 기다리고 있어요.'} 이 기기에서는 처음이라 한 번만 골라 주세요.</p>${[0,1].map(c=>`<button class="b pick" data-c="${c}">${ART.head(c)}<span>${s.u[c].n?esc(s.u[c].n)+'님이에요':'초대받고 왔어요'}</span></button>`).join('')}`);
  for(const b of $('in').querySelectorAll('.pick'))b.onclick=()=>{const c=+b.dataset.c;
    const enter=async n=>{for(const q of $('in').querySelectorAll('button'))q.disabled=true;try{await run(R,c,o.s);S.act('claim',{d:S.me,n})}catch(e){console.warn(e);S.seat=-1;toast('들어가지 못했어요. 새로고침해 주세요.')}};
    if(s.u[c].n)return enter('');
    I(`${P(p,'happy')}<h1>반가워요!</h1><p>${esc(s.u[1-c].n||'상대')}님과 같이 키워요. 뭐라고 부를까요?</p><input id="my" maxlength="8" placeholder="내 이름" aria-label="내 이름"><button class="b r" id="st0">같이 키우기</button>`);
    const go=$('st0');$('my').focus();$('my').onkeydown=e=>{if(e.key==='Enter')go.click()};go.onclick=()=>{const n=$('my').value.trim();n?enter(n):toast('내 이름을 적어 주세요.')}};
}
async function start(){
  const q=new URLSearchParams(location.search).get('r'),ok=r=>/^[a-z0-9]{15}$/.test(r||''),R=ok(q)?q:ok(ls.get('pet:room'))?ls.get('pet:room'):'';
  if(!S.enabled)return I('<h1>둘이 키우기</h1><p>지금은 열 수 없어요.</p>');
  if(!R)return intro('',0);
  I(`${ART.svg('0 0 240 240',ART.pet((ls.get('pet:last')?.R===R&&ls.get('pet:last').pet)||{st:0,xp:0}))}<p>들어가는 중이에요.</p>`);
  let o;for(let i=0;;i++)try{o=await S.look(R);break}catch(e){if(i>2)return I('<h1>잠깐만요</h1><p>인터넷 연결을 확인하고 새로고침해 주세요.</p><button class="b" onclick="location.reload()">새로고침</button>');await new Promise(r=>setTimeout(r,1200))}
  S.p=[o.p[0]?.on||null,o.p[1]?.on||null];
  if(!o.any){if(ok(q))toast('없는 링크예요. 주소를 다시 확인해 주세요.');ls.set('pet:room',null);history.replaceState(null,'',location.pathname);return intro('',0)}
  if(!o.s)return intro(R,o.hub>=0?o.hub:o.free>=0?o.free:0,0);
  const s=CORE.clean(JSON.parse(o.s.j)),c=s.u.findIndex(u=>u.d.includes(S.me));
  c<0?who(R,o):run(R,c,o.s);
}
start();
}
