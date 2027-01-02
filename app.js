// 허브와 게임이 함께 쓰는 저장소, 터치 조작, 소원 카드
window.APP=(()=>{
  const KEY='couple1',html=document.documentElement,game=html.dataset.game,$=q=>document.querySelector(q);
  const DECK=['커피 한 잔 사주기','어깨 안마 3분','오늘 설거지 대신 하기','칭찬 세 가지 말해주기','다음 데이트 장소 정하기','야식 메뉴 결정권','지금 같이 사진 한 장','10분 동안 존댓말 쓰기','좋아하는 점 다섯 가지 말하기','노래 한 소절 불러주기','다음에 볼 영화 고르기','손편지 한 장 써주기','아이스크림 사 오기','꼭 안아주기 10초','다음 게임 고르기','30분 동안 휴대폰 안 보기'];
  const blank=()=>({names:['토끼','곰'],wins:[0,0],g:{},days:{},cards:[],deck:[...DECK]});
  // 첫 화면이 온라인 방에 있으면 그 방의 기록을 쓴다 (게임 안에서는 net.js가 저장소를 바꿔 둔다)
  const box=()=>!game&&window.ONLINE?.room?ONLINE.storage:localStorage;
  const load=()=>{let s=blank();try{s=Object.assign(s,JSON.parse(box().getItem(KEY))||{})}catch{}return s};
  const save=s=>{try{box().setItem(KEY,JSON.stringify(s))}catch{}};
  const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const A={box,load,save,day,DECK,blank,result(){},coop(){}};
  if(!game)return A;

  // 둘의 이름을 모든 게임에 똑같이
  const own={alkkagi:'alkkagi1',omok:'omok1',mini:'mini1',dino:'dino1',peng:'peng1',hockey:'hockey1',land:'land1',tank:'tank1',water:'water1'}[game];
  const names=load().names;
  if(own)try{const v=JSON.parse(localStorage.getItem(own))||{};v.names=game==='omok'&&v.names&&[...v.names].sort().join()===[...names].sort().join()?v.names:[...names];localStorage.setItem(own,JSON.stringify(v))}catch{}
  const mark=f=>{const s=load(),r=s.g[game]||(s.g[game]={p:0,w:[0,0],best:0});r.p++;(s.days[day()]||(s.days[day()]={}))[game]=1;f(s,r);save(s)};
  let wb=null;
  const clear=()=>{wb?.remove();wb=null};
  // who: 0 왼쪽, 1 오른쪽, 2 무승부. 오목은 흑백을 바꾸므로 이름으로 찾는다
  A.result=(w,name)=>{
    window.SND?.fx(w===2?'draw':'win');clear();const i=w===2?2:name!==undefined&&load().names.indexOf(name)>=0?load().names.indexOf(name):w;
    mark((s,r)=>{if(i<2){s.wins[i]++;r.w[i]++}});if(i===2)return;
    setTimeout(()=>{clear();wb=document.createElement('button');wb.className='wb';wb.id='wb';wb.textContent='소원 카드 뽑기';wb.onclick=()=>{if(window.NET?.on&&NET.from!==i)return;clear();wish(i)};const b=$('#end')||$('#box');if(b)b.append(wb);else{wb.classList.add('fl');document.body.append(wb)}},game==='mini'?300:60);
  };
  A.clear=clear;const kit='kit' in html.dataset;
  A.coop=n=>mark((s,r)=>{r.best=Math.max(r.best,n)});
  addEventListener('pointerdown',e=>{if(!kit&&wb&&e.target.closest?.('#go,#next,#new,[data-g],#mv,#mc'))clear()},true);
  addEventListener('keydown',e=>{if($('#wish')){e.stopImmediatePropagation();if(e.target.tagName!=='BUTTON')e.preventDefault()}else if(!kit&&e.code==='Space')clear()},true);
  function wish(i){
    const s=load(),deck=s.deck.length?s.deck:DECK,o=document.createElement('div');let t,left=1;o.id='wish';
    o.innerHTML='<div role="dialog" aria-label="소원 카드"><h2></h2><div class="cd"></div><p>소원함에 넣어두고 쓰고 싶을 때 쓰세요.</p><div class="rw"><button class="wb w">한 번 더 뽑기</button><button class="wb">소원함에 넣기</button></div></div>';
    const [re,ok]=o.querySelectorAll('button'),cd=o.querySelector('.cd');
    const pick=()=>{let n;do n=deck[Math.random()*deck.length|0];while(n===t&&deck.length>1);t=n;cd.textContent=t;cd.style.animation='none';cd.offsetWidth;cd.style.animation=''};
    o.querySelector('h2').textContent=s.names[i]+'의 소원 카드';pick();
    const not=()=>window.NET?.on&&NET.from!==i;if(window.NET?.on&&NET.seat!==i)o.classList.add('see');
    re.onclick=()=>{if(not())return;if(left-->0)pick();re.disabled=true;re.style.opacity=.4};
    ok.onclick=()=>{if(not())return;const z=load();z.cards.unshift({t,who:i,d:day(),used:false});z.cards=z.cards.slice(0,60);save(z);o.remove()};
    document.body.append(o);ok.focus();
  }
  // ---------- 화면 단추와 터치 ----------
  const I={home:'<path d="M3 11 12 4l9 7M6 10v9h12v-9"/>',pause:'<path d="M8 5v14M16 5v14"/>',redo:'<path d="M19 12a7 7 0 1 1-2-5M18 3v5h-5"/>'};
  const ib=(k,l,f)=>{const b=document.createElement('button');b.className='ib';b.type='button';b.setAttribute('aria-label',l);b.innerHTML='<svg viewBox="0 0 24 24">'+I[k]+'</svg>';b.onclick=()=>{b.blur();f()};return b};
  const key=(c,d)=>document.body.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c,key:c,bubbles:true,cancelable:true}));
  const home=()=>{if(parent!==window)parent.postMessage({app:'home'},'*');else location.href='../index.html'};
  const PAD={dino:['lr','점프'],duo:['lr','점프'],chick:['lr'],boat:['row'],peng:['st','돌진'],cook:['st','집기'],hockey:['st','치기'],land:['st','돌진'],shoot:['st','폭탄'],run:['st','점프'],tank:['st','발사'],water:['st','풍선',3]}[game];
  const HOW={dino:['화살표로 이동','점프로 바위 넘기'],duo:['화살표로 이동','점프 단추로 뛰기'],chick:['화살표로 이동','담요를 맞잡아요'],boat:['젓기 단추를 톡톡','뒤로도 저을 수 있어요'],peng:['동그란 스틱으로 이동','돌진 단추로 밀기'],cook:['동그란 스틱으로 이동','집기 단추로 집고 놓기'],hockey:['동그란 스틱으로 이동','치기 단추로 세게 치기'],land:['동그란 스틱으로 이동','돌진 단추로 부딪치기'],shoot:['동그란 스틱으로 이동','폭탄 단추로 모두 펑'],run:['스틱으로 달리고 위로 쏘기','점프 단추로 뛰기'],tank:['동그란 스틱으로 이동','발사 단추로 쏘기'],water:['동그란 스틱으로 이동','풍선 단추로 놓고, 주운 아이템은 그림을 눌러 쓰기']}[game];
  function pads(){
    if(!PAD||$('#pads'))return;
    const box=document.createElement('div');box.id='pads';
    const arrow=d=>`<svg viewBox="0 0 24 24"><path d="${d?'M8 4l10 8-10 8Z':'M16 4 6 12l10 8Z'}"/></svg>`;
    for(const c of [0,1]){
      const K=c?{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',a:'Enter',s:['Digit8','Digit9','Digit0']}:{l:'KeyA',r:'KeyD',u:'KeyW',d:'KeyS',a:'KeyF',s:['Digit1','Digit2','Digit3']};
      const p=document.createElement('div');p.className='pad '+(c?'r':'l');p.style.setProperty('--c',c?'#2f63d6':'#d2355a');
      const on=new Set(),want=w=>{for(const k of [...on])if(!w.includes(k)){on.delete(k);key(k,false)}for(const k of w)if(!on.has(k)){on.add(k);key(k,true)}};
      const hold=(e,move,end)=>{let id=null;e.onpointerdown=v=>{v.preventDefault();if(id!==null)return;id=v.pointerId;try{e.setPointerCapture(id)}catch{}move(v)};e.onpointermove=v=>{if(v.pointerId===id)move(v)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{if(v.pointerId===id){id=null;end()}}};
      const btn=(t,k,sm)=>{const b=document.createElement('div');b.className='bt'+(sm?' sm':'');b.textContent=t;let d=false;hold(b,()=>{if(!d){d=true;b.style.transform='scale(.9)';key(k,true)}},()=>{d=false;b.style.transform='';key(k,false)});return b};
      if(PAD[0]==='lr'){const b=document.createElement('div');b.className='lr';b.innerHTML=`<span>${arrow(0)}</span><span>${arrow(1)}</span>`;const s=b.children;hold(b,v=>{const r=b.getBoundingClientRect(),i=v.clientX>r.left+r.width/2?1:0;s[0].classList.toggle('on',!i);s[1].classList.toggle('on',!!i);want([i?K.r:K.l])},()=>{s[0].classList.remove('on');s[1].classList.remove('on');want([])});p.append(b)}
      if(PAD[0]==='st'){const b=document.createElement('div');b.className='st';b.innerHTML='<i></i>';const n=b.firstChild;hold(b,v=>{const r=b.getBoundingClientRect(),x=v.clientX-r.left-r.width/2,y=v.clientY-r.top-r.height/2,l=Math.hypot(x,y),m=Math.min(l,36)/(l||1);n.style.transform=`translate(${x*m}px,${y*m}px)`;const w=[];if(l>13){if(x/l>.38)w.push(K.r);if(x/l<-.38)w.push(K.l);if(y/l>.38)w.push(K.d);if(y/l<-.38)w.push(K.u)}want(w)},()=>{n.style.transform='';want([])});p.append(b)}
      if(PAD[0]==='row')p.append(btn('젓기',K.u),btn('뒤로',K.d,1));
      if(PAD[1])p.append(btn(PAD[1],PAD[0]==='lr'?K.u:K.a));
      if(PAD[2]){const w=document.createElement('div');w.className='its';for(const k of K.s){const b=btn('',k),c=document.createElement('canvas');c.width=c.height=120;b.classList.add('it');b.append(c);w.append(b)}p.append(w)}
      box.append(p);
    }
    document.body.append(box);
  }
  function touch(){
    if(html.classList.contains('touch'))return;html.classList.add('touch');pads();
    for(const i of ['#n0','#n1'])if($(i))$(i).readOnly=true;
    const go=$('#go');if(go){const f=()=>{const t=go.textContent.replace(/ ?\(스페이스바\)/,'');if(t!==go.textContent)go.textContent=t};new MutationObserver(f).observe(go,{childList:true,characterData:true,subtree:true});f()}
    if(HOW)document.querySelectorAll('#keys div').forEach(d=>{const b=d.querySelector('b');b.textContent=HOW[0];[...d.childNodes].filter(n=>n!==b).forEach(n=>n.remove());d.append(HOW[1])});
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const snd=$('#stage > #snd');
    if(snd){html.dataset.shell='';const b=document.createElement('div');b.id='bar';snd.before(b);b.append(ib('home','홈으로',home),snd,ib('pause','잠깐 멈춤',()=>key('Escape',true)));if(game==='duo')b.append(ib('redo','이 단계 다시 하기',()=>key('KeyR',true)))}
    else($('header')||$('footer')).prepend(ib('home','홈으로',home));
    if(matchMedia('(pointer:coarse)').matches)touch();
    addEventListener('touchstart',touch,{once:true,passive:true});
    addEventListener('contextmenu',e=>{if(html.classList.contains('touch'))e.preventDefault()});
  });
  return A;
})();
