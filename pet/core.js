// 둘이 키우기의 규칙. 화면과 떼어 놓은 순수 계산이라 node에서도 시험할 수 있다.
// 모든 행동은 op 하나({id,t,c,at,sd,...})이고, apply(s,op)가 상태를 바꾼다. 저장이 겹치면 새 상태에 같은 op를 다시 적용한다.
(function(G){
  const H=36e5,DAY=864e5;
  const dayOf=t=>Math.floor((t+9*H)/DAY);                // 한국 시간 자정에 하루가 바뀐다
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const RATE={f:4.5,c:2.2,m:3.2};                        // 한 시간에 줄어드는 양
  const UP=[100,240,800,1800];                           // 알, 아기, 어린이, 어른(여행 준비)
  const FOOD=['사과','주먹밥','우유','당근','푸딩','군고구마'];
  const SP=['잎새','구름','별','방울'],FORM=['포동','팔짝','조잘','반들'];
  const ITEMS={
    h1:['h','밀짚모자',30],h2:['h','리본',25],h3:['h','털모자',40],h4:['h','꽃 한 송이',20],h5:['h','고깔모자',35],h6:['h','요리사 모자',50],h7:['h','헤드폰',70],h8:['h','왕관',120],
    f1:['f','화분',25],f2:['f','둥근 러그',30],f3:['f','공',15],f4:['f','스탠드',45],f5:['f','책장',60],f6:['f','토끼 곰 액자',50],f7:['f','어항',80],f8:['f','꼬마 텐트',110],
    w0:['w','살구색 벽',0],w1:['w','민트색 벽',30],w2:['w','하늘색 벽',30],w3:['w','딸기 줄무늬',45],w4:['w','밤하늘 벽',70]};
  const TASKS=['feed','wash','play','pet','ans'],NEED=8;
  const today=(r,np)=>({vs:[0,0],wm:[0,0],fd:[0,0],ws:[0,0],pl:[0,0],bs:[0,0],pt:[0,0],cr:r()*6|0,ev:r()*np|0,ec:null,box:0,gm:0,sum:0});
  const egg=()=>({nm:'',sp:0,sh:0,st:0,f:0,xp:0,tr:[0,0,0,0],lv:0,ht:1,kn:[],b:0});
  const EVN=16;
  function create(at,seed){
    const r=rng(seed),D=dayOf(at);
    return{v:1,u:[{n:'',d:[]},{n:'',d:[]}],day:D,born:D,pet:egg(),stat:{f:60,c:80,m:70,t:at},td:today(r,EVN),q:{i:0,a:['',''],ar:0},coin:20,inv:['w0'],eq:{h:'',w:'w0',f:[]},dex:{},al:[],nt:[[],[]],lg:[],ops:[],bye:[0,0],stk:{n:0,best:0,last:0},sick:null};
  }
  const cur=(s,k,at)=>s.pet.st?clamp(s.stat[k]-RATE[k]*Math.max(0,at-s.stat.t)/H,0,100):s.stat[k];
  function settle(s,at){for(const k of ['f','c','m'])s.stat[k]=Math.round(cur(s,k,at)*10)/10;s.stat.t=Math.max(s.stat.t,at)}
  const did=(s,c)=>({feed:s.td.fd[c]>0,wash:s.td.ws[c]>0,play:s.td.pl[c]>0,pet:s.td.pt[c]>=5,ans:s.q.a[c]!==''});
  const dots=s=>[0,1].reduce((n,c)=>n+TASKS.filter(t=>did(s,c)[t]).length,0);
  const ready=s=>s.pet.st===3&&s.pet.xp>=UP[3];
  const streak=(s,D)=>s.stk.last>=D-1?s.stk.n:0;
  function log(s,op,k,x=0){s.lg.unshift([Math.round(op.at/6e4),op.c,k,x]);s.lg=s.lg.slice(0,14)}
  function grow(s,n,op,res){
    const p=s.pet;if(!p.st)return;p.xp+=s.sick?Math.ceil(n/2):n;
    while(p.st<3&&p.xp>=UP[p.st]){p.st++;res.up=p.st;if(p.st===3)p.f=p.tr.indexOf(Math.max(...p.tr));log(s,op,'up',p.st)}
  }
  function roll(s,at,r){
    const D=dayOf(at);if(D<=s.day)return;
    s.day=D;s.td=today(r,EVN);
    if(s.q.a[0]&&s.q.a[1]&&s.q.ar)s.q={i:s.q.i+1,a:['',''],ar:0};
    s.sick=s.pet.st&&(s.stat.f<=0||s.stat.c<=0)&&r()<.5?[0,0]:null;
  }
  // 돌려주는 값: {ok:true,...화면에 보여줄 것} 또는 {ok:false,why}
  function apply(s,op){
    if(s.ops.includes(op.id))return{ok:true,dup:true};
    const at=op.at=Math.max(op.at,0),r=rng(op.sd|0),c=op.c===1?1:0,res={ok:true},no=why=>({ok:false,why}),p=s.pet;
    settle(s,at);roll(s,at,r);
    const t=s.td,mood=n=>{s.stat.m=clamp(s.stat.m+n,0,100)},coin=n=>{s.coin=clamp(s.coin+n,0,99999);res.coin=(res.coin||0)+n};
    const end=()=>{s.ops.push(op.id);s.ops=s.ops.slice(-16);return res};
    switch(op.t){
      case'claim':{const u=s.u[c];for(const v of s.u)v.d=v.d.filter(x=>x!==op.d);u.d=[...u.d,op.d].slice(-4);if(op.n)u.n=String(op.n).slice(0,8);return end()}
      case'uname':s.u[c].n=String(op.n).slice(0,8)||s.u[c].n;return end();
      case'hi':if(t.vs[c])return no('');t.vs[c]=1;grow(s,4,op,res);
        if(t.vs[1-c]&&s.stk.last!==s.day){s.stk.n=s.stk.last===s.day-1?s.stk.n+1:1;s.stk.last=s.day;s.stk.best=Math.max(s.stk.best,s.stk.n);coin(Math.min(10,2+s.stk.n));res.streak=s.stk.n}
        return end();
      case'warm':if(p.st)return no('벌써 깨어났어요.');if(t.wm[c])return no('오늘은 충분히 품었어요.');t.wm[c]=1;p.xp+=50;log(s,op,'warm');
        if(p.xp>=UP[0]){Object.assign(p,{st:1,xp:0,sp:r()*4|0,sh:r()<.08?1:0,lv:r()*6|0,b:s.day});p.ht=(p.lv+1+(r()*5|0))%6;s.stat={f:45,c:70,m:80,t:at};t.cr=r()*6|0;res.hatch=1;log(s,op,'hatch')}
        return end();
      case'name':p.nm=String(op.n).trim().slice(0,8)||p.nm;log(s,op,'name');return end();
      case'feed':{if(!p.st)return no('');if(t.fd[c]>=3)return no('오늘 줄 수 있는 밥은 다 줬어요.');if(s.stat.f>=92)return no('배가 꽉 찼어요. 조금 있다가 주세요.');
        const k=clamp(op.k|0,0,5);t.fd[c]++;res.love=k===p.lv;res.hate=k===p.ht;res.crave=k===t.cr;
        if((res.love||res.hate)&&!p.kn.includes(k))p.kn.push(k);
        s.stat.f=clamp(s.stat.f+(res.hate?12:28),0,100);mood(res.hate?-6:res.love?14:4);p.tr[0]+=res.hate?1:3;
        if(res.crave){mood(10);coin(5);t.cr=r()*6|0}
        grow(s,6+(res.love?4:0)+(res.crave?5:0),op,res);log(s,op,'feed',k);return end()}
      case'wash':if(!p.st)return no('');if(t.ws[c])return no('오늘은 씻겨 줬어요.');t.ws[c]=1;s.stat.c=clamp(s.stat.c+55,0,100);mood(4);p.tr[3]+=6;coin(3);grow(s,10,op,res);log(s,op,'wash');return end();
      case'pet':{if(!p.st)return no('');const n=clamp(op.n|0,0,40),g=Math.max(0,Math.min(10-t.pt[c],n));const was=t.pt[c];t.pt[c]=Math.min(10,was+n);mood(g*2);if(was<5&&t.pt[c]>=5)log(s,op,'pet');grow(s,g,op,res);return end()}
      case'play':{if(!p.st)return no('');const sc=clamp(op.k|0,0,300);t.bs[c]=Math.max(t.bs[c],sc);
        if(t.pl[c]<3){t.pl[c]++;coin(clamp(Math.round(sc/5),1,12));mood(12);p.tr[1]+=t.pl[c]===1?6:2;grow(s,t.pl[c]===1?12:3,op,res);s.stat.c=clamp(s.stat.c-4,0,100)}
        if(t.pl[c]===1)log(s,op,'play',sc);
        if(!t.sum&&t.bs[0]&&t.bs[1]&&t.bs[0]+t.bs[1]>=60){t.sum=1;coin(15);res.sum=1}
        return end()}
      case'ans':{if(op.i!==s.q.i)return no('질문이 바뀌었어요. 새 질문에 답해 주세요.');if(s.q.a[0]&&s.q.a[1])return no('벌써 열렸어요.');const x=String(op.x).trim().slice(0,80);if(!x)return no('한 글자라도 적어 주세요.');
        const first=!s.q.a[c];s.q.a[c]=x;if(first){p.tr[2]+=7;coin(3);grow(s,14,op,res);log(s,op,'ans')}if(s.q.a[1-c]){coin(7);res.open=1}return end()}
      case'arch':if(op.i===s.q.i)s.q.ar=1;return end();
      case'ev':{if(!p.st||t.ec)return no('이미 지나간 일이에요.');const e=EV[t.ev%EV.length],k=op.k?1:0,o=e[k+1],hit=r()<o[1],z=hit?o[2]:o[3];t.ec=[c,k,hit?1:0];
        mood(z[1]);if(z[2])coin(Math.max(z[2],-s.coin));if(z[3]!==undefined&&z[3]>=0)p.tr[z[3]]+=4;grow(s,6,op,res);res.txt=z[0];log(s,op,'ev');return end()}
      case'note':{const x=String(op.x).trim().slice(0,60);if(!x)return no('한 글자라도 적어 주세요.');s.nt[1-c]=[[x,Math.round(at/6e4),0],...s.nt[1-c]].slice(0,3);p.tr[2]+=1;log(s,op,'note');return end()}
      case'read':for(const n of s.nt[c])n[2]=1;return end();
      case'buy':{const it=ITEMS[op.k];if(!it||s.inv.includes(op.k))return no('이미 있어요.');if(s.coin<it[2])return no('콩이 모자라요.');coin(-it[2]);s.inv.push(op.k);put(s,op.k,true);log(s,op,'buy',op.k);return end()}
      case'wear':if(!s.inv.includes(op.k))return no('');put(s,op.k,op.v);if(ITEMS[op.k][0]==='h'&&op.v)p.tr[3]+=p.tr[3]<400&&!t.hat?1:0,t.hat=1;return end();
      case'box':{if(t.box)return no('오늘 상자는 벌써 열었어요.');if(dots(s)<NEED)return no('아직 열 수 없어요.');t.box=1;grow(s,25,op,res);
        const left=Object.keys(ITEMS).filter(k=>!s.inv.includes(k)&&ITEMS[k][2]<=80);
        if(left.length&&r()<.25){res.item=left[r()*left.length|0];s.inv.push(res.item)}else coin(r()<.12?50:10+(r()*16|0));
        log(s,op,'box',res.item||0);return end()}
      case'med':if(!s.sick)return no('이제 안 아파요.');if(s.sick[c])return no('약은 한 사람이 한 번씩이에요.');s.sick[c]=1;mood(5);log(s,op,'med');if(s.sick[0]&&s.sick[1]){s.sick=null;s.stat.f=Math.max(s.stat.f,30);s.stat.c=Math.max(s.stat.c,40);res.cure=1}return end();
      case'game':{const n=clamp(op.k|0,0,3)-t.gm;if(n<=0||!p.st)return no('');t.gm+=n;coin(n*5);mood(n*8);p.tr[1]+=n*2;log(s,op,'game',n);return end()}
      case'bye':if(!ready(s))return no('');s.bye[c]=op.v?1:0;
        if(s.bye[0]&&s.bye[1]){const k=p.sp+''+p.f;s.dex[k]=(s.dex[k]||0)+1;if(p.sh)s.dex['s'+p.sp]=1;s.al.unshift([p.nm,p.sp,p.f,p.sh,s.day-p.b+1,s.day]);s.al=s.al.slice(0,16);s.pet=egg();s.bye=[0,0];s.sick=null;coin(50);res.bye=1;log(s,op,'bye')}
        return end();
    }
    return no('');
  }
  function put(s,k,v){const g=ITEMS[k][0];if(g==='w')s.eq.w=v?k:'w0';else if(g==='h')s.eq.h=v?k:'';else s.eq.f=v?[...new Set([...s.eq.f,k])]:s.eq.f.filter(x=>x!==k)}
  // 데이터베이스에서 온 것은 믿지 않고 모양을 맞춘다
  function clean(o){
    if(!o||o.v!==1||!o.pet||!Array.isArray(o.u))return null;
    const d=create(0,1),num=(v,a,b,z=0)=>Number.isFinite(v)?clamp(v,a,b):z,str=(v,n)=>typeof v==='string'?v.slice(0,n):'',two=(v,a,b)=>[0,1].map(i=>num(v?.[i],a,b)),arr=v=>Array.isArray(v)?v:[];
    const p=o.pet,t=o.td||{},it=k=>Object.hasOwn(ITEMS,k);
    return{v:1,u:[0,1].map(i=>({n:str(o.u[i]?.n,8),d:arr(o.u[i]?.d).filter(x=>typeof x==='string').slice(-4)})),day:num(o.day,0,1e6),born:num(o.born,0,1e6),
      pet:{nm:str(p.nm,8),sp:num(p.sp|0,0,3),sh:p.sh?1:0,st:num(p.st|0,0,3),f:num(p.f|0,0,3),xp:num(p.xp,0,1e6),tr:[0,1,2,3].map(i=>num(p.tr?.[i],0,1e6)),lv:num(p.lv|0,0,5),ht:num(p.ht|0,0,5),kn:arr(p.kn).filter(x=>x>=0&&x<6).slice(0,6),b:num(p.b,0,1e6)},
      stat:{f:num(o.stat?.f,0,100),c:num(o.stat?.c,0,100),m:num(o.stat?.m,0,100),t:num(o.stat?.t,0,1e14)},
      td:{...d.td,vs:two(t.vs,0,1),wm:two(t.wm,0,1),fd:two(t.fd,0,3),ws:two(t.ws,0,1),pl:two(t.pl,0,3),bs:two(t.bs,0,300),pt:two(t.pt,0,10),cr:num(t.cr|0,0,5),ev:num(t.ev|0,0,EVN-1),ec:Array.isArray(t.ec)?[0,1,2].map(i=>t.ec[i]?1:0):null,box:t.box?1:0,gm:num(t.gm,0,3),sum:t.sum?1:0,hat:t.hat?1:0},
      q:{i:num(o.q?.i|0,0,1e5),a:[0,1].map(i=>str(o.q?.a?.[i],80)),ar:o.q?.ar?1:0},coin:num(o.coin|0,0,99999),inv:[...new Set(['w0',...arr(o.inv).filter(it)])],
      eq:{h:it(o.eq?.h)?o.eq.h:'',w:it(o.eq?.w)?o.eq.w:'w0',f:arr(o.eq?.f).filter(it)},dex:Object.fromEntries(Object.entries(o.dex||{}).filter(([k])=>/^[0-3s][0-3]$/.test(k)).map(([k,v])=>[k,num(v,0,999)])),
      al:arr(o.al).slice(0,16).map(a=>[str(a?.[0],8),num(a?.[1]|0,0,3),num(a?.[2]|0,0,3),a?.[3]?1:0,num(a?.[4]|0,0,1e5),num(a?.[5]|0,0,1e6)]),
      nt:[0,1].map(i=>arr(o.nt?.[i]).slice(0,3).map(n=>[str(n?.[0],60),num(n?.[1],0,1e9),n?.[2]?1:0])),lg:arr(o.lg).slice(0,14).map(l=>[num(l?.[0],0,1e9),l?.[1]?1:0,str(l?.[2],6),typeof l?.[3]==='string'?l[3].slice(0,3):num(l?.[3],0,1e4)]),
      ops:arr(o.ops).filter(x=>typeof x==='string').slice(-16),bye:two(o.bye,0,1),stk:{n:num(o.stk?.n,0,1e5),best:num(o.stk?.best,0,1e5),last:num(o.stk?.last,0,1e6)},sick:Array.isArray(o.sick)?two(o.sick,0,1):null};
  }
  // 한 칸에 6000자까지만 저장된다. 넘치면 오래된 기록부터 줄인다.
  function pack(s){let j=JSON.stringify(s);while(j.length>5800&&(s.lg.length>4||s.al.length>4)){if(s.lg.length>4)s.lg.pop();else s.al.pop();j=JSON.stringify(s)}return j}

  // 오늘의 사건: [이야기, [고르기1, 잘될 확률, 잘됨, 안됨], [고르기2, ...]]. 결과는 [글, 기분, 콩, 성격]
  const EV=[
    ['이불 속에서 꼼지락거리는 소리가 나요.',['이불 걷기',.5,['숨겨 둔 콩을 들켰어요!',6,10,1],['낮잠 자던 중이었어요. 뾰로통.',-6,0]],['같이 들어가기',.8,['이불 속에서 한참 깔깔 웃었어요.',14,0,1],['방귀를 뀌었어요. 도망쳐요!',4,0]]],
    ['창밖에 커다란 무지개가 떴어요.',['소원 빌기',.6,['소원이 이뤄졌나 봐요. 콩이 또르르.',8,12,2],['재채기하다 소원을 까먹었어요.',2,0]],['사진 찍기',.7,['눈 감은 사진이 제일 귀엽게 나왔어요.',12,0,3],['손가락만 찍혔어요.',-2,0]]],
    ['바닥에 수상한 상자가 놓여 있어요.',['열어 보기',.5,['콩이 가득해요!',6,18],['용수철 인형이 튀어나와 깜짝!',-8,0]],['흔들어 보기',.7,['달그락, 콩 몇 알이 떨어졌어요.',4,8],['아무 소리도 안 나요.',0,0]]],
    ['거울 앞에서 떠나지를 않아요.',['예쁘다고 해 주기',.85,['볼이 빨개졌어요.',14,0,3],['이미 알고 있대요.',6,0,3]],['같이 포즈 잡기',.7,['오늘의 포즈왕이 됐어요.',12,0,3],['넘어져서 거울에 쿵.',-4,0]]],
    ['부엌에서 고소한 냄새가 나요.',['몰래 맛보기',.5,['간이 딱 맞아요. 요리 천재!',12,0,0],['앗 뜨거워! 혀를 데었어요.',-6,0]],['같이 만들기',.7,['엉망이지만 세상에서 제일 맛있어요.',14,0,0],['밀가루를 뒤집어썼어요.',4,0,3]]],
    ['갑자기 노래를 부르기 시작했어요.',['박수 치기',.8,['앙코르를 세 번이나 했어요.',14,0,2],['쑥스러워서 숨었어요.',2,0]],['같이 부르기',.6,['화음이 맞았어요. 지나가던 새가 콩을 주고 가요.',10,9,2],['둘 다 음치였어요. 그래도 신나요.',8,0]]],
    ['벽에 낙서를 해 놨어요.',['혼내기',.4,['씻겨 달라고 먼저 손을 내밀어요.',2,0,3],['시무룩해졌어요.',-10,0]],['자세히 보기',.9,['두 사람을 그린 그림이었어요.',18,0,2],['뭔지는 모르겠지만 걸작이래요.',6,0]]],
    ['구석에서 반짝이는 걸 주웠어요.',['나 달라고 하기',.45,['선뜻 콩으로 바꿔 줬어요.',2,14],['절대 안 준대요.',-4,0]],['가지라고 하기',.8,['보답으로 뽀뽀를 받았어요.',16,0],['금세 잃어버리고 울상이에요.',-3,0]]],
    ['천둥이 쳐서 덜덜 떨고 있어요.',['꼭 안아 주기',.9,['금세 잠들었어요.',16,0],['너무 꽉 안아서 캑캑.',4,0]],['무서운 얘기 해 주기',.35,['이상하게 웃음이 터졌어요.',18,6,2],['더 무서워졌어요.',-12,0]]],
    ['달리기 시합을 하자고 졸라요.',['진심으로 뛰기',.5,['간발의 차로 이겼어요. 상으로 콩!',6,12,1],['졌어요. 몽실몽실 놀림당했어요.',10,0,1]],['져 주기',.6,['세상을 다 가진 표정이에요.',16,0,1],['일부러 진 걸 들켰어요.',-5,0]]],
    ['배낭을 메고 현관에 서 있어요.',['따라 나가기',.7,['동네 한 바퀴 돌고 콩을 주웠어요.',10,9,1],['비가 와서 그냥 들어왔어요.',-2,0]],['도시락 싸 주기',.8,['방 안에서 소풍을 즐겼어요.',14,0,0],['출발 전에 다 먹었어요.',8,0,0]]],
    ['머리에 나뭇잎을 잔뜩 붙이고 왔어요.',['털어 주기',.7,['나뭇잎 사이에서 콩이 나왔어요.',4,8,3],['간지럽다고 도망 다녀요.',5,0,1]],['모자라고 해 주기',.75,['하루 종일 쓰고 다녀요.',14,0,3],['벌레가 있었어요. 으악!',-6,0]]],
    ['전화기를 들고 누군가와 수다 중이에요.',['엿듣기',.5,['두 사람 자랑을 하고 있었어요.',16,0,2],['들켰어요. 비밀이래요.',-4,0]],['간식 갖다주기',.8,['우물우물 계속 통화해요.',10,0,0],['전화기에 푸딩을 묻혔어요.',2,-3]]],
    ['저금통을 들고 고민하고 있어요.',['불려 주겠다고 하기',.4,['두 배로 불렸어요!',8,22],['몇 알을 잃어버렸어요.',-6,-8]],['같이 세어 보기',.85,['세다 보니 몇 알 더 있었어요.',6,7,2],['세다가 잠들었어요.',5,0]]],
    ['친구가 놀러 왔다가 집에 안 가요.',['같이 재우기',.65,['밤새 베개 싸움을 했어요.',14,0,1],['코 고는 소리에 잠을 설쳤어요.',-6,0]],['배웅해 주기',.8,['고맙다며 콩을 두고 갔어요.',5,9],['조금 아쉬워해요.',-2,0]]],
    ['꿈 이야기를 들려주고 싶대요.',['끝까지 듣기',.8,['꿈에 두 사람이 나왔대요.',14,0,2],['너무 길어서 깜빡 졸았어요.',-3,0]],['결말 맞히기',.45,['정답! 콩을 상으로 받았어요.',10,13,2],['틀렸대요. 처음부터 다시 들려줘요.',5,0,2]]]];
  const API={apply,create,clean,pack,cur,did,dots,ready,streak,dayOf,UP,FOOD,SP,FORM,ITEMS,TASKS,NEED,EV,EVN};
  if(typeof module!=='undefined')module.exports=API;else G.CORE=API;
})(typeof window==='undefined'?globalThis:window);
