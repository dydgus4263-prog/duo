// 우리 집 꾸미기의 규칙과 가구 목록. 화면과 떼어 놓은 순수 계산이라 node에서도 시험할 수 있다.
// 행동 하나가 op 하나({id,t,c,at,sd,...})이고 apply(s,op)로만 상태가 바뀐다. 저장이 겹치면 최신 상태에 같은 op를 다시 적용한다.
(function(G){
  const N=12,ROWS=6,MAX=60,DAY=864e5;                       // 방 한 변의 칸 수, 벽의 줄 수, 방 하나에 놓을 수 있는 물건 수
  const dayOf=t=>Math.floor((t+9*36e5)/DAY);                // 한국 시간 자정에 하루가 바뀐다
  const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const COL=[['흰색','#f7f1e6'],['나무색','#c98f5c'],['분홍','#f59ab4'],['빨강','#d2455a'],['노랑','#f6c945'],['초록','#6fb57f'],['파랑','#5a86d6'],['하늘색','#9ed2ea'],['보라','#a98bd6'],['검정','#45404d']];
  // 한 땅에 놓인 방들. OFF는 땅에서의 자리, SZ는 크기. 방 안의 좌표는 방마다 0부터다. 땅은 가로 36칸, 세로 26칸.
  const ROOMS=['거실','침실','부엌','마당'],OFF=[[12,0],[24,0],[0,0],[0,12]],SZ=[[N,N],[N,N],[N,N],[36,14]],LAND=[36,26];
  const roomAt=(x,y)=>x<0||y<0||x>=36||y>=26?-1:y>=12?3:[2,0,1][x/12|0];
  // 문: [벽 쪽 방, 벽, 벽에서의 칸]. 문은 두 칸 너비. 같은 문을 양쪽 방에서 본 것
  const DOORS=[[0,1,2],[2,3,8],[0,3,8],[1,1,2],[0,2,5]];
  // 문 앞 칸(땅 좌표): 바닥 물건을 놓지 못한다
  const MAT=[[11,8,13,10],[23,8,25,10],[17,11,19,13]];
  // 차 타고 가는 근교. 방 번호 4부터이고 땅 크기는 집과 같다(36x26칸). at 차에서 내리는 칸, bl 막힌 네모, sp 앉는 곳 [x,z,높이,자세,방향](둘씩 짝), gp 기념품 자리
  const PI=Math.PI,PLACES=[
    {n:'바다',at:[22,19],gift:'zs',gn:'조개',gp:[-3.5,.5],bl:[[4,10,8,13],[25,20,33,25],[17,18,19,20],[31,11,34,14]],sp:[[-6.1,3.3,.1,'sit',PI],[-4.7,3.3,.1,'sit',PI],[7.9,-10.3,.1,'sit',PI],[9.2,-10.3,.1,'sit',PI]]},
    {n:'숲속 계곡',at:[22,19],gift:'zp',gn:'도토리',gp:[1.5,6],bl:[[0,5,21,8],[24,5,36,8],[20,14,23,16],[30,9,31,10],[13,14,15,16],[4,9,10,14],[25,20,33,25],[30,12,33,15]],sp:[[-6.1,2,.72,'sit',PI/2],[-1.9,2,.72,'sit',-PI/2],[8.3,-4.5,.35,'sit',PI],[9.7,-4.5,.35,'sit',PI]]},
    {n:'읍내 시장',at:[22,19],gift:'zl',gn:'등불',gp:[13.5,-3.4],bl:[[0,0,36,8],[12,13,14,15],[25,20,33,25],[17,11,20,14],[24,14,29,15]],sp:[[-6.6,1,1.1,'sit',PI/2],[-3.4,1,1.1,'sit',-PI/2],[7.6,1.5,1,'sit',0],[9.4,1.5,1,'sit',0]]}];
  const OUT=7,size=r=>r<4?SZ[r]:r===OUT?[2000,1400]:LAND,off=r=>r<4?OFF[r]:[0,0];
  const WALLS=['민무늬','줄무늬','물방울','나무 띠','벽돌','체크'],FLOORS=['밝은 마루','진한 마루','헤링본','타일','카펫','장판'],YARDS=['잔디','나무 데크','흙길','돌바닥','눈밭','모래'];
  // 종류: f 바닥에 놓는 것, r 깔개, s 어디든 올려놓는 작은 것, w 벽에 거는 것(가로 칸, 세로 줄)
  // [종류, 갈래, 이름, 값, 가로, 세로, 처음 색, {top 위에 물건을 올릴 높이, seat 앉는 곳 [x,z,높이,자세,방향], on 켜고 끄기, tag}]
  const S2=(x,z,y,p='sit',a=0)=>[[-x,z,y,p,a],[x,z,y,p,a]];
  const ITEMS={
    so:['f','sit','소파',60,4,2,2,{top:1,seat:S2(.85,.1,1)}],
    sl:['f','sit','카우치 소파',95,6,4,7,{top:1,seat:[[-1.9,-.9,1,'sit',0],[-.1,-.9,1,'sit',0]]}],
    ac:['f','sit','안락의자',30,2,2,5,{seat:[[0,.1,1,'sit',0]]}],
    rk:['f','sit','흔들의자',35,2,2,1,{seat:[[0,.05,1.05,'sit',0]]}],
    bb:['f','sit','빈백',25,2,2,4,{seat:[[0,.1,.75,'sit',0]]}],
    st:['f','sit','동그란 의자',10,1,1,3,{seat:[[0,0,1.1,'sit',0]],tag:'chair'}],
    ch:['f','sit','나무 의자',12,1,1,1,{seat:[[0,.05,1.1,'sit',0]],tag:'chair'}],
    bn:['f','sit','긴 의자',28,4,1,1,{top:1,seat:S2(.9,0,1)}],
    sw:['f','sit','흔들그네',90,4,2,0,{seat:S2(.8,0,1.1)}],
    mt:['f','bed','매트리스',40,4,5,0,{top:.75,seat:S2(.95,0,.75,'lie')}],
    bd:['f','bed','침대',90,4,6,2,{top:1.15,seat:S2(.95,.2,1.15,'lie')}],
    cb:['f','bed','지붕 침대',150,5,6,8,{top:1.15,seat:S2(1.05,.2,1.15,'lie')}],
    bk:['f','bed','이층 침대',110,3,6,6,{seat:[[0,.2,.95,'lie',0],[0,.2,3.55,'lie',0]]}],
    hm:['f','bed','해먹',75,6,2,4,{seat:[[-1.1,0,1,'sit',0],[1.1,0,1,'sit',0]]}],
    tn:['f','bed','꼬마 텐트',85,4,4,0,{seat:S2(.75,.6,.2)}],
    tl:['f','table','낮은 탁자',25,3,2,1,{top:.95}],
    tr:['f','table','둥근 식탁',40,3,3,0,{top:1.75,tag:'dine'}],
    td:['f','table','네모 식탁',45,4,2,1,{top:1.75,tag:'dine'}],
    ds:['f','table','책상',50,4,2,0,{top:1.75}],
    kt:['f','table','코타츠',80,4,4,3,{top:1.05,seat:[[-1.65,0,.15,'sit',1],[1.65,0,.15,'sit',3]]}],
    nt:['f','table','협탁',15,1,1,1,{top:1.2}],
    bx:['f','table','이삿짐 상자',5,2,2,1,{top:1.5}],
    vt:['f','table','화장대',60,3,1,2,{top:1.6}],
    bs:['f','store','책장',50,3,1,1,{tag:'book',top:4.9}],
    ws:['f','store','낮은 책장',32,3,1,0,{top:2,tag:'book'}],
    wd:['f','store','옷장',70,3,2,0,{top:5}],
    dr:['f','store','서랍장',40,3,1,5,{top:2.05}],
    hg:['f','store','옷걸이',30,3,1,9,{}],
    fl:['f','light','키다리 조명',28,1,1,4,{on:1,lit:[0,3.6,0]}],
    tb:['s','light','탁상 조명',18,1,1,2,{on:1,lit:[0,1,0]}],
    cd:['s','light','촛불',10,1,1,0,{on:1,lit:[0,.7,0]}],
    mo:['s','light','달 조명',45,1,1,4,{on:1,lit:[0,.7,0]}],
    fp:['f','light','벽난로',110,4,1,0,{top:3.3,on:1,lit:[0,.9,.9]}],
    cf:['f','light','모닥불',60,3,3,3,{on:1,lit:[0,1,0],seat:[[-1.25,0,0,'sit',1],[1.25,0,0,'sit',3]]}],
    gl:['w','light','꼬마전구 줄',30,5,1,4,{on:1,lit:[0,0,.5]}],
    nh:['w','light','네온 하트',40,2,2,2,{on:1,lit:[0,0,.6]}],
    pm:['f','plant','몬스테라',30,2,2,0,{tag:'plant'}],
    pt:['f','plant','키 큰 나무',40,2,2,3,{tag:'plant'}],
    ph:['f','plant','화분 선반',45,3,1,1,{tag:'plant'}],
    pc:['s','plant','선인장',10,1,1,4,{tag:'plant'}],
    pf:['s','plant','꽃병',14,1,1,7,{tag:'plant'}],
    hp:['w','plant','벽 화분',12,1,2,0,{tag:'plant'}],
    fb:['f','plant','꽃밭',18,3,1,3,{tag:'plant'}],
    ap:['f','plant','사과나무',60,3,3,3,{tag:'plant'}],
    fr:['f','cook','냉장고',80,2,2,7,{}],
    kc:['f','cook','싱크대',60,3,2,0,{top:2.2}],
    ko:['f','cook','레인지',60,2,2,0,{top:2.2,tag:'hob'}],
    mw:['s','cook','전자레인지',25,1,1,3,{}],
    ce:['s','cook','커피 기계',30,1,1,3,{}],
    cp:['s','cook','머그잔 둘',8,1,1,2,{}],
    ck:['s','cook','딸기 케이크',12,1,1,0,{tag:'food'}],
    bq:['f','cook','바비큐 그릴',55,2,1,3,{tag:'food'}],
    ps:['f','cook','파라솔 탁자',70,3,3,4,{top:1.75,tag:'dine'}],
    bt:['f','bath','욕조',100,4,2,0,{seat:[[-1,0,.55,'sit',1],[1,0,.55,'sit',3]]}],
    bw:['f','bath','세면대',45,2,1,0,{}],
    wm:['f','bath','세탁기',55,2,2,0,{top:2.2}],
    tv:['f','fun','텔레비전',80,4,1,1,{on:1,lit:[0,2.4,.8]}],
    pn:['f','fun','피아노',130,4,3,9,{seat:S2(.75,1,1.1,'sit',2)}],
    gt:['f','fun','기타',30,1,1,1,{}],
    lp:['s','fun','레코드',40,1,1,3,{on:1}],
    es:['f','fun','그림판',30,2,1,1,{}],
    ar:['f','fun','오락기',100,2,2,6,{on:1,lit:[0,2.6,1]}],
    te:['f','fun','망원경',90,2,2,6,{seat:[[-.8,.9,0,'stand',2],[.8,.9,0,'stand',2]]}],
    aq:['f','fun','어항',60,2,1,1,{on:1,lit:[0,2,.4]}],
    fn:['f','fun','선풍기',20,1,1,7,{on:1}],
    pd:['f','fun','연못',70,4,3,0,{}],
    sn:['f','fun','눈사람',25,2,2,3,{}],
    ca:['s','toy','고양이',90,1,1,4,{tag:'pet'}],
    dg:['s','toy','강아지',90,1,1,1,{tag:'pet'}],
    dl:['s','toy','토끼 인형',15,1,1,0,{}],
    db:['s','toy','곰 인형',15,1,1,1,{}],
    cu:['s','toy','쿠션',8,1,1,8,{}],
    bo:['s','toy','책 더미',6,1,1,6,{tag:'book'}],
    fa:['s','toy','우리 사진',15,1,1,1,{tag:'photo'}],
    gb:['s','toy','선물 상자',10,1,1,3,{}],
    zs:['s','toy','바다 조개 병',0,1,1,7,{}],
    zp:['s','toy','도토리 바구니',0,1,1,1,{}],
    zl:['s','toy','시장 등불',0,1,1,3,{on:1,lit:[0,.7,0]}],
    ro:['r','rug','둥근 러그',25,5,5,2,{}],
    rs:['r','rug','네모 러그',25,6,4,0,{}],
    rh:['r','rug','하트 러그',35,5,5,3,{}],
    rt:['r','rug','줄무늬 러그',28,6,4,7,{}],
    rm:['r','rug','발 매트',10,2,1,5,{}],
    wn:['w','wall','창문',20,3,3,0,{}],
    wb:['w','wall','큰 창',45,5,4,1,{}],
    pi:['w','wall','풍경 그림',15,2,2,1,{}],
    fo:['w','wall','사진 벽',22,3,2,0,{tag:'photo'}],
    cl:['w','wall','벽시계',18,2,2,3,{}],
    sv:['w','wall','벽 선반',20,3,1,1,{tag:'book'}],
    mr:['w','wall','거울',25,2,3,1,{}],
    ma:['w','wall','세계 지도',30,4,3,1,{}],
    ai:['w','wall','에어컨',40,3,1,0,{}],
    ga:['w','wall','깃발 장식',12,5,1,2,{}]};
  const CATS=[['sit','앉기'],['bed','눕기'],['table','탁자'],['store','수납'],['light','불빛'],['plant','식물'],['cook','부엌'],['bath','욕실'],['fun','취미'],['toy','소품'],['rug','깔개'],['wall','벽']];
  const IDS=Object.keys(ITEMS),K=i=>ITEMS[i][0],O=i=>ITEMS[i][7];
  const BRING=['gt','lp','pm','db'];

  /* ---------- 자리 ---------- */
  const dim=(i,d)=>{const [k,,,,w,h]=ITEMS[i];return k!=='w'&&d&1?[h,w]:[w,h]};
  const rect=o=>{const [w,h]=dim(o.i,o.d);return[o.x,o.y,o.x+w,o.y+h]};
  const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  const under=(s,o,skip)=>s.it.find(p=>p.r===o.r&&K(p.i)==='f'&&p.u!==skip&&hit(rect(p),[o.x,o.y,o.x+1,o.y+1]));
  const kids=(s,o)=>K(o.i)!=='f'?[]:s.it.filter(p=>p.r===o.r&&K(p.i)==='s'&&hit(rect(o),rect(p)));
  // 놓을 수 있으면 '', 아니면 까닭
  function can(s,o,skip=[]){
    const k=K(o.i),b=rect(o);if(!SZ[o.r])return'방 밖이에요.';const [W,H]=SZ[o.r];
    if(k==='w'){if(o.r===3)return'마당에는 벽이 없어요.';if(o.x<0||o.y<0||b[2]>N||b[3]>ROWS)return'벽 밖이에요.';if(DOORS.some(([q,d,x])=>q===o.r&&d===o.d&&b[0]<x+2&&b[2]>x&&b[1]<5))return'문이 있는 자리예요.'}
    else{if(o.x<0||o.y<0||b[2]>W||b[3]>H)return'방 밖이에요.';const [u,v]=OFF[o.r];if(k!=='r'&&MAT.some(m=>hit(m,[b[0]+u,b[1]+v,b[2]+u,b[3]+v])))return'문 앞은 비워 둬야 해요.'}
    for(const p of s.it){if(p.r!==o.r||p.u===o.u||skip.includes(p.u))continue;const q=K(p.i);
      if(k==='w'||k==='r'){if(q===k&&(k==='r'||p.d===o.d)&&hit(b,rect(p)))return k==='w'?'이미 걸린 것과 겹쳐요.':'깔개끼리 겹쳐요.'}
      else if(q==='w'||q==='r')continue;
      else if(k==='s'&&q==='f'){if(hit(b,rect(p))&&!O(p.i).top)return'그 위에는 못 올려요.'}
      else if(hit(b,rect(p)))return'다른 물건과 겹쳐요.'}
    return'';
  }
  // 가구를 옮기면 위에 올린 것도 따라간다
  function carry(s,o,to){const ks=kids(s,o),t=(to.d-o.d)&3;return ks.map(p=>{let i=p.x-o.x,j=p.y-o.y,[w,h]=dim(o.i,o.d);for(let n=0;n<t;n++){[i,j]=[j,w-1-i];[w,h]=[h,w]}return{...p,r:to.r,x:to.x+i,y:to.y+j}})}
  function spot(s,i,r,d=0,near=SZ[r].map(v=>v/2),walls=[0,1,2,3].map(k=>k+d&3)){const [W,H]=SZ[r];   // 가까운 빈자리
    let best=null,bd=1e9;const ds=K(i)==='w'?walls:[d];
    for(const e of ds){for(let x=0;x<W;x++)for(let y=0;y<H;y++){const [w,h]=dim(i,e),c=K(i)==='w'?Math.abs(x+w/2-6)+Math.abs(y+h/2-3.5):Math.hypot(x+w/2-near[0],y+h/2-near[1]);if(c<bd&&!can(s,{u:'',i,r,x,y,d:e})){bd=c;best={x,y,d:e}}}if(best)break}
    return best}
  // 땅 전체에서 막힌 칸
  const solid=s=>{const g=new Uint8Array(36*26);for(const p of s.it)if(K(p.i)==='f'||K(p.i)==='s'){const b=rect(p),[u,v]=OFF[p.r];for(let x=b[0];x<b[2];x++)for(let y=b[1];y<b[3];y++)g[(y+v)*36+x+u]=1}return g};
  // 이웃한 두 칸 사이를 지나갈 수 있는지: 방이 바뀔 때는 문으로만
  const pass=(x,y,X,Y,r=0)=>{if(r>3)return X>=0&&Y>=0&&X<36&&Y<26;const a=roomAt(x,y),b=roomAt(X,Y);if(b<0)return false;if(a===b)return true;if(x!==X&&y!==Y)return false;return MAT.some(m=>hit(m,[x,y,x+1,y+1])&&hit(m,[X,Y,X+1,Y+1]))};

  // 캐릭터가 걷는 땅: 집이면 물건, 근교면 그곳의 막힌 자리
  const PG=PLACES.map(p=>{const g=new Uint8Array(36*26);for(const [a,b,c,d] of p.bl)for(let x=a;x<c;x++)for(let y=b;y<d;y++)g[y*36+x]=1;return g}),grid=(s,r)=>r>3?PG[r-4]||PG[0]:solid(s);

  /* ---------- 게임 속 시간: 진짜 1초가 1분. 하루는 24분, 한 계절은 사흘 ---------- */
  const SEASON=['봄','여름','가을','겨울'],WX=['맑음','흐림','비','눈'],SLEN=3;
  const gm=(s,at)=>Math.floor(at/1000)-s.born*86400+32400+s.sk;            // 이사 온 날부터 흐른 게임 속 분
  const WT=[[0,0,1,2,0],[0,0,2,0,2],[0,0,1,2,0],[3,0,3,1,3]];
  function world(s,at){const t=Math.max(0,gm(s,at)),d=Math.floor(t/1440),m=t%1440,sn=Math.floor(d/SLEN)%4,k=Math.floor(t/360),q=Math.floor(rng(s.born*7919+k*31+5)()*5);return{m,h:m/60,d,sn,sd:d%SLEN+1,yr:Math.floor(d/SLEN/4)+1,wx:WT[sn][q]}}
  const morning=(s,at)=>{const t=Math.max(0,gm(s,at));return Math.floor((t-420)/1440)*1440+1440+420};
  const inBed=(s,c)=>{const a=s.av[c],p=a.u&&s.it.find(o=>o.u===a.u);return!!(p&&O(p.i).seat?.[a.s]?.[3]==='lie')};

  /* ---------- 손님: 지금 집을 보고 맞는지 센다 ---------- */
  const near=(a,b,n)=>{const p=rect(a),q=rect(b);return a.r===b.r&&Math.max(p[0]-q[2],q[0]-p[2])<n&&Math.max(p[1]-q[3],q[1]-p[3])<n};
  const fl=s=>s.it.filter(o=>K(o.i)!=='w'),tag=(s,t)=>s.it.filter(o=>O(o.i).tag===t),seats=s=>s.it.reduce((n,o)=>n+(ITEMS[o.i][1]==='sit'?O(o.i).seat.length:0),0);
  const pairs=(s,A,B,n)=>fl(s).filter(a=>A(a)&&fl(s).some(b=>b!==a&&B(b)&&near(a,b,n))).length;
  const light=o=>O(o.i).lit,bed=o=>ITEMS[o.i][1]==='bed',sofa=o=>o.i==='so'||o.i==='sl';
  const on=(s,o)=>s.it.find(p=>p.r===o.r&&K(p.i)==='f'&&hit(rect(p),rect(o)));
  // [누구, 부탁, 세기, 몇이면 되는지]
  const GUEST=[
    ...[2,3,4,5,6,7,8].map(c=>[['분홍 여우','소방관 너구리','병아리 반장','개구리 정원사','고래 선장','구름 배달부','보라 문어'][c-2],`${COL[c][0]} 물건을 네 개 보고 싶어요.`,s=>s.it.filter(o=>o.c===c).length,4]),
    ['다람쥐 할머니','식물이 네 개쯤 있으면 숨 쉬기 좋겠어요.',s=>tag(s,'plant').length,4],
    ['반딧불이','켜진 불빛 네 개를 따라왔어요.',s=>s.it.filter(o=>light(o)&&o.o).length,4],
    ['오리 가족','우리 식구가 다섯이라 앉을 자리 다섯이 필요해요.',seats,5],
    ['책벌레','책 구경을 하고 싶어요. 책이 있는 물건 세 개요!',s=>tag(s,'book').length,3],
    ['잠꾸러기 나무늘보','침대나 해먹 바로 옆에 불빛이 있으면 좋겠어요.',s=>pairs(s,bed,light,1),1],
    ['먹보 하마','식탁 하나에 의자 두 개를 붙여 주세요.',s=>Math.max(0,...tag(s,'dine').map(t=>tag(s,'chair').filter(c=>near(c,t,1)).length)),2],
    ['화가 고슴도치','벽에 걸린 것이 다섯 개면 전시회 같겠어요.',s=>s.it.filter(o=>K(o.i)==='w').length,5],
    ['수집가 까치','탁자나 선반 위에 작은 물건을 네 개 올려 주세요.',s=>s.it.filter(o=>K(o.i)==='s'&&on(s,o)).length,4],
    ['차가운 발 펭귄','소파나 안락의자 밑에 깔개가 있으면 발이 따뜻하겠어요.',s=>s.it.filter(o=>['so','sl','ac','rk','bb'].includes(o.i)&&s.it.some(p=>p.r===o.r&&K(p.i)==='r'&&hit(rect(p),rect(o)))).length,1],
    ['깔맞춤 공작','한 방에 같은 색 물건이 여섯 개 있는 걸 보고 싶어요.',s=>{const n={};for(const o of s.it){const k=o.r*10+o.c;n[k]=(n[k]||0)+1}return Math.max(0,...Object.values(n))},6],
    ['춤추는 두더지','춤출 거예요. 가구가 여섯 개 넘는 방에 다섯 칸 곱하기 다섯 칸만 비워 주세요.',s=>{let m=0;const G=solid(s);for(let r=0;r<3;r++)if(s.it.filter(o=>o.r===r&&K(o.i)!=='w').length>=6){const d=new Uint8Array(N*N);for(let i=0;i<N*N;i++)if(!G[i%N+OFF[r][0]+(i/N|0)*36]){const x=i%N;d[i]=x&&i>=N?Math.min(d[i-1],d[i-N],d[i-N-1])+1:1;m=Math.max(m,d[i])}}return m},5],
    ['감성 부엉이','소파 가까이에 식물을 두면 완벽해요.',s=>pairs(s,sofa,o=>O(o.i).tag==='plant',1),1],
    ['살림꾼 비버','수납 가구가 세 개는 있어야 마음이 놓여요.',s=>s.it.filter(o=>ITEMS[o.i][1]==='store').length,3],
    ['알록달록 카멜레온','서로 다른 색 여덟 가지를 찾을 거예요.',s=>new Set(s.it.map(o=>o.c)).size,8],
    ['꼬마 유령','인형이나 쿠션 같은 소품이 네 개면 안 무서워요.',s=>s.it.filter(o=>ITEMS[o.i][1]==='toy').length,4],
    ['감독 물개','소파에 앉으면 텔레비전이 보이게 마주 놓아 주세요.',s=>s.it.filter(a=>sofa(a)&&s.it.some(t=>t.i==='tv'&&t.r===a.r&&(t.d-a.d&3)===2&&(()=>{const p=rect(a),q=rect(t),v=a.d&1;return(v?p[1]<q[3]&&q[1]<p[3]:p[0]<q[2]&&q[0]<p[2])&&[q[1]>=p[3],q[0]>=p[2],q[3]<=p[1],q[2]<=p[0]][a.d]})())).length,1]];
  const guestN=(s,g=s.td.g)=>Math.min(GUEST[g][3],GUEST[g][2](s));

  /* ---------- 둘의 순간: 같은 가구에 나란히 있을 때 ---------- */
  const has=(s,r,i)=>s.it.some(o=>o.r===r&&o.i===i&&o.o);
  const MOM=[
    ['movie','영화 보는 밤','텔레비전을 켜고 소파에 나란히 앉기',(s,o)=>sofa(o)&&has(s,o.r,'tv')],
    ['sofa','소파 반쪽씩','소파에 나란히 앉기',(s,o)=>sofa(o)],
    ['sleep','잘 자, 내일 봐','한 침대에 같이 눕기',(s,o)=>['mt','bd','cb'].includes(o.i)],
    ['bunk','위층 아래층','이층 침대에 하나씩 눕기',(s,o)=>o.i==='bk'],
    ['tent','텐트 속 비밀 얘기','꼬마 텐트에 같이 들어가기',(s,o)=>o.i==='tn'],
    ['kotatsu','귤 까 주는 사이','코타츠에 마주 앉기',(s,o)=>o.i==='kt'],
    ['bath','거품 목욕','욕조에 같이 들어가기',(s,o)=>o.i==='bt'],
    ['piano','젓가락 행진곡','피아노 앞에 나란히 앉기',(s,o)=>o.i==='pn'],
    ['star','저 별은 우리 별','망원경 앞에 같이 서기',(s,o)=>o.i==='te'],
    ['swing','흔들흔들 그네','그네 의자에 같이 앉기',(s,o)=>o.i==='sw'||o.i==='hm'],
    ['fire','불멍','켜진 모닥불에 둘러앉기',(s,o)=>o.i==='cf'&&o.o],
    ['bench','말없이도 좋은','긴 의자에 나란히 앉기',(s,o)=>o.i==='bn'],
    ['meal','같이 먹는 밥','한 식탁 곁 의자에 하나씩 앉기',null],
    ['dance','거실에서 춤을','레코드를 켜고 가까이 서기',null],
    ['sea','파도 소리 들으며','바다에 가서 나란히 앉기',null],
    ['wood','계곡물에 발 담그고','숲속 계곡에 가서 나란히 앉기',null],
    ['town','시장 나들이','읍내 시장에 가서 나란히 앉기',null],
    ['cook','둘이 차린 밥상','집에서 한 요리를 나눠서 같이 만들기',null],
    ['eat','집밥이 최고','만든 요리를 둘 다 먹기',null],
    ['swim','첨벙첨벙','바다에 들어가 같이 수영하기',null],
    ['castle','우리 모래성','모래성을 둘이 같이 쌓아 완성하기',null],
    ['grill','고기 한 점씩','계곡에서 고기를 같이 굽기',null],
    ['wild','섬 박사 커플','도감을 둘이 함께 다 채우기',null]];
  function moment(s){
    const [a,b]=s.av;if(a.r!==b.r||a.r===OUT)return-1;if(a.r>3)return a.s&&b.s&&(a.s-1>>1)===(b.s-1>>1)?10+a.r:-1;const p=a.u&&s.it.find(o=>o.u===a.u);
    if(a.u&&a.u===b.u&&p)return MOM.findIndex(m=>m[3]&&m[3](s,p)&&(m[0]!=='sofa'||!has(s,p.r,'tv')));
    if(a.u&&b.u){const q=s.it.find(o=>o.u===b.u);if(p&&q&&O(p.i).tag==='chair'&&O(q.i).tag==='chair'&&tag(s,'dine').some(t=>near(p,t,1)&&near(q,t,1)))return 12}
    if(!a.u&&!b.u&&has(s,a.r,'lp')&&Math.hypot(a.x-b.x,a.y-b.y)<=3)return 13;
    return-1}

  /* ---------- 장보기와 요리, 근교 놀이 ---------- */
  // 재료 [이름, 값, 가게]. 저장할 때 순서가 번호이므로 새 재료는 맨 뒤에만 붙인다
  const FOOD=[['토마토',4,0],['감자',3,0],['양파',3,0],['대파',2,0],['당근',3,0],['딸기',6,0],['식빵',4,1],['달걀',3,1],['우유',4,1],['치즈',5,1],['돼지고기',9,2],['생선',8,2],['소시지',6,2],['쌀',3,3],['국수',4,3],['김치',5,3],['떡',4,3],['두부',3,2]];
  const SHOP=['채소와 과일','빵과 우유','고기와 생선','쌀과 국수'];
  // 요리 [이름, 재료들, 할 일 넷]. 할 일: c 썰기, h 불 조절, p 붓기, f 뒤집기. 앞의 둘은 동시에 할 수 있고 셋째, 넷째는 차례대로
  const DISH=[
    ['달걀볶음밥',[13,7,3],[['c','대파 송송 썰기'],['p','달걀물 붓기'],['h','밥 볶기'],['f','팬 돌려 볶기']]],
    ['김치찌개',[15,10,17],[['c','두부 썰기'],['c','고기 썰기'],['p','물 붓기'],['h','보글보글 끓이기']]],
    ['토마토 파스타',[14,0,2],[['c','양파 썰기'],['h','면 삶기'],['p','토마토 소스 붓기'],['f','면 섞기']]],
    ['카레라이스',[13,1,4,10],[['c','감자 썰기'],['c','당근 썰기'],['p','카레 물 붓기'],['h','뭉근하게 끓이기']]],
    ['떡볶이',[16,3,12],[['c','대파 썰기'],['c','소시지 썰기'],['p','양념 붓기'],['h','졸이기']]],
    ['딸기 케이크',[5,7,8],[['c','딸기 썰기'],['p','반죽 붓기'],['h','빵 굽기'],['p','생크림 바르기']]],
    ['치즈 토스트',[6,9,7],[['c','치즈 썰기'],['p','달걀물 입히기'],['h','약한 불에 굽기'],['f','노릇하게 뒤집기']]],
    ['생선구이',[11,13,3],[['c','대파 썰기'],['p','밥물 맞추기'],['h','센 불에 굽기'],['f','살살 뒤집기']]],
    ['잔치국수',[14,7,3],[['c','지단 썰기'],['p','육수 붓기'],['h','국수 삶기'],['p','고명 올리기']]],
    ['크림 스튜',[8,1,4,2],[['c','감자 썰기'],['c','양파 썰기'],['p','우유 붓기'],['h','저어 가며 끓이기']]],
    ['피자 토스트',[6,0,9,12],[['c','소시지 썰기'],['c','토마토 썰기'],['p','소스 바르기'],['h','치즈 녹이기']]],
    ['부대찌개',[12,15,14,17],[['c','소시지 썰기'],['c','두부 썰기'],['p','육수 붓기'],['h','팔팔 끓이기']]]];
  const deal=(day,k)=>{const l=FOOD.map((f,i)=>f[2]===k?i:-1).filter(i=>i>=0);return l[(day*7+k*3)%l.length]},price=(s,i)=>deal(s.day,FOOD[i][2])===i?Math.ceil(FOOD[i][1]/2):FOOD[i][1];
  const lack=(s,k)=>DISH[k][1].filter(i=>!s.fr[i]);
  // 그 일을 지금 할 수 있는지: 앞의 둘은 바로, 셋째는 둘이 끝난 뒤, 넷째는 셋째 뒤
  const ready=(ck,j)=>/[abAB.]/.test(ck[1][j])&&(j<2||/^[123]{2}$/.test(ck[1].slice(0,2))&&(j<3||/[123]/.test(ck[1][2])));
  // 불판: 한 면을 몇 초 구웠는지로 정해진다. 0 덜 익음, 1 잘 익음, 2 조금 탐, 3 까맣게 탐
  const MEAT=[['삼겹살',8],['소시지',7],['버섯',6],['옥수수',10],['마시멜로',4]],side=(i,t)=>{const k=t/MEAT[i][1];return k<1?0:k<2.3?1:k<3.6?2:3};
  const FISH=[['피라미',12],['송사리',5],['버들치',14],['쏘가리',32],['메기',48],['잉어',60],['가재',9],['황금 잉어',77]];
  const SAND=7,PIECE=['','성벽','작은 탑','큰 탑','성문','물길','조개','깃발','나무'];
  // 바다 보물: 진짜 1분마다 다섯 개가 새로 생긴다
  // 자연에서 만나는 것: [이름, 종류(b 곤충, g 줍는 것, d 땅속, t 나무), 값, 계절(봄1 여름2 가을4 겨울8), 몇 시부터, 몇 시까지, 지역, 흔한 정도, 날아다니나]
  const WILD=[['배추흰나비','b',5,7,6,19,'cvyot',9,1],['호랑나비','b',10,3,8,18,'ycv',5,1],['제비나비','b',24,2,9,18,'h',3,1],['노랑나비','b',6,1,7,18,'ycvo',8,1],['무당벌레','b',6,7,7,19,'tcy',7,0],['꿀벌','b',7,3,8,17,'yt',7,1],['고추잠자리','b',8,6,8,18,'ovc',7,1],['장수잠자리','b',18,2,9,18,'ot',3,1],['매미','b',9,2,6,20,'hvc',7,0],['사슴벌레','b',28,2,19,6,'h',4,0],['장수풍뎅이','b',36,2,20,5,'h',2,0],['반딧불이','b',16,2,19,5,'thoc',8,1],['메뚜기','b',6,4,7,18,'oc',8,0],['귀뚜라미','b',7,4,17,6,'vcohyt',8,0],['사마귀','b',14,6,8,18,'ot',4,0],['겨울나방','b',12,8,0,24,'hvcoyt',8,1],
    ['귤','t',3,12,0,24,'c',0,0],['산딸기','g',5,3,0,24,'h',8,0],['도토리','g',3,4,0,24,'h',9,0],['밤','g',5,4,0,24,'h',6,0],['표고버섯','g',6,5,0,24,'ht',6,0],['동백꽃','g',7,9,0,24,'vch',5,0],['솔방울','g',3,15,0,24,'h',6,0],['고사리','g',6,1,0,24,'o',8,0],['억새 한 줌','g',4,4,0,24,'o',9,0],['유채꽃 한 줌','g',4,1,0,24,'y',9,0],['소라껍데기','g',5,15,0,24,'w',7,0],['조약돌','g',2,15,0,24,'wotcvy',5,0],['바다 유리','g',8,15,0,24,'w',4,0],['불가사리','g',9,15,0,24,'w',3,0],
    ['조개 화석','d',16,15,0,24,'',7,0],['암모나이트','d',32,15,0,24,'',3,0],['공룡 발자국','d',48,15,0,24,'',1,0],['하트 돌','d',20,15,0,24,'',4,0],['옛 동전','d',14,15,0,24,'',6,0],['구멍 난 현무암','d',5,15,0,24,'',9,0],['고구마','d',4,15,0,24,'',9,0],['작은 보물 상자','d',60,15,0,24,'',1,0]];
  const WN=WILD.length,FOLKN=16;
  // 오늘 부탁이 있는 주민 셋: [주민, 물건, 코인]. 세 계절 넘게 구할 수 있는 흔한 것만 고른다
  const asks=d=>{const r=rng(d*7919+5),F=[],L=WILD.map((w,i)=>i).filter(i=>[7,15].includes(WILD[i][3])&&WILD[i][7]>2&&WILD[i][2]<20);while(F.length<3){const f=Math.floor(r()*FOLKN);const k=L[Math.floor(r()*L.length)];if(!F.some(q=>q[0]===f||q[1]===k))F.push([f,k,20+WILD[k][2]*2])}return F};
  const pearls=m=>{const r=rng(m*131+7);return[0,1,2,3,4].map(i=>{let x=-16.5+i*6.8+r()*4;if(x>6&&x<11)x=r()<.5?4.8:12;return[x,-6.2-r()*6]})};
  const inSea=a=>a.r===4&&!a.s&&a.y<9&&(a.x<25||a.x>27);

  /* ---------- 상태 ---------- */
  function day(s,at,r){
    const D=dayOf(at);if(D<=s.day&&s.td)return;s.day=Math.max(D,s.day||0);
    const pool=IDS.filter(i=>ITEMS[i][3]>=20&&ITEMS[i][3]<=95),op=[];while(op.length<3){const i=pool[r()*pool.length|0];if(!op.includes(i))op.push(i)}
    let g=0;for(let k=0;k<8;k++){g=r()*GUEST.length|0;if(s.td?.g!==g&&GUEST[g][2](s)<GUEST[g][3])break}
    s.td={v:[0,0],pk:[-1,-1],op,pr:null,g,gd:0};
  }
  // 겉모습: 항목마다 한 글자씩 이은 문자열. 새 항목과 새 모양은 맨 뒤에만 붙인다
  const HC=['#2f2630','#5a3a2c','#9a6540','#e8c06a','#f29bb8','#c9ccd6','#b5443a','#4a6fb5'],SK=['#ffe3d0','#f7cfb2','#dba57e','#9a6a4c'];
  const LOOK=[['캐릭터',['토끼','곰','고양이','강아지','판다','여우','병아리','개구리','사람']],['머리 모양',['짧은 머리','가르마','단발','긴 생머리','긴 웨이브','양갈래','묶은 머리','똥머리','곱슬머리']],['머리 색',HC],['눈',['동그란 눈','웃는 눈','속눈썹','반짝이는 눈','졸린 눈','윙크']],['피부',SK],['윗옷',['티셔츠','후드티','줄무늬','셔츠','멜빵','원피스']],['윗옷 색',COL.map(c=>c[1])],['아래옷',['긴바지','반바지','치마']],['아래옷 색',COL.map(c=>c[1])],['머리 장식',['없음','리본','베레모','야구모자','밀짚모자','꽃','털모자','왕관']],['소품',['없음','안경','선글라스','목도리','가방']]];
  const LK=['00000030000','10000060600'],lookOk=l=>typeof l==='string'&&l.length===LOOK.length&&LOOK.every((x,i)=>+l[i]>=0&&+l[i]<x[1].length);
  const C36='0123456789abcdefghijklmnopqrstuvwxyz';
  const mk=(u,i,r,x,y,d,c=ITEMS[i][6],o=1)=>({u,i,r,x,y,d,c,o});
  // 처음부터 놓여 있는 것
  const START=r=>[[['wn',1,2,0],['wn',8,2,0],['so',4,1,0],['bx',8,1,0],['bx',9,4,0],['fl',2,1,0]],[['wn',4,2,0],['mt',4,1,0],['nt',3,1,0]],[['wn',5,2,0],['kc',1,0,0],['ko',4,0,0],['fr',7,0,0],['tr',4,6,0],['ch',5,5,0],['ch',5,9,2]],[['ap',3,4,0],['fb',20,1,0],['fb',23,1,0],['fb',8,1,0],['pt',28,3,0],['bn',29,9,0]]][r].map(([i,x,y,d],k)=>mk('a'+r+C36[k],i,r,x,y,d));
  function create(at,seed){
    const s={v:2,u:[{l:LK[0],n:'',d:[]},{l:LK[1],n:'',d:[]}],nm:'',born:dayOf(at),day:0,td:null,coin:500,
      rm:[[0,0,0],[0,7,0],[3,4,3],[0,0,0]].map(([w,c,f])=>({w,c,f,l:1})),it:[0,1,2,3].flatMap(START),
      inv:[],av:[{r:0,x:5,y:8,u:'',s:0},{r:0,x:7,y:8,u:'',s:0}],dv:0,sk:Math.round(480-(at/1000-dayOf(at)*86400+32400)),tr:[0,0,0],say:[['',0,0],['',0,0]],fr:FOOD.map((_,i)=>[13,7,3].includes(i)?2:0),wl:-1,ck:null,ds:[],rc:DISH.map(()=>0),gr:[0,0,0,0,0,0],fi:0,ct:'0'.repeat(WN),bk:'0'.repeat(WN),rq:[0,0],sc:'0'.repeat(SAND*SAND),sw:0,sd:0,pe:[0,0],dd:[0,0,0,0,0],ac:[0,0],br:[0,0],mo:{},gs:0,lg:[],ops:[]};
    day(s,at,rng(seed));return s}
  const OK=(x={})=>({ok:true,...x}),NO=why=>({ok:false,why});
  function apply(s,o){
    if(s.ops.includes(o.id))return NO('');const r=rng(o.sd),c=o.c,find=u=>s.it.find(p=>p.u===u);day(s,o.at,r);
    const log=(t,a='')=>{const m=Math.floor(o.at/6e4),l=s.lg[0];if(l&&l[1]===c&&l[2]===t&&l[3]===a&&m-l[0]<30)l[0]=m;else s.lg.unshift([m,c,t,a]);s.lg=s.lg.slice(0,24)};
    const seen=x=>{const k=moment(s);if(k>=0){x.mo=k;if(!s.mo[MOM[k][0]]){s.mo[MOM[k][0]]=s.day;s.coin+=25;x.coin=25;x.first=1;log('mo',k)}}return x};
    const first=(k,x)=>{if(s.mo[k])return;s.mo[k]=s.day;s.coin+=25;const i=MOM.findIndex(m=>m[0]===k);x.coin=(x.coin||0)+25;x.mo=i;x.first=1;log('mo',i)};
    // 하루에 정해진 만큼만 코인을 준다. dd: [날, 진주, 고기, 낚시, 집밥]
    const daily=(i,n,max)=>{if(s.dd[0]!==s.day)s.dd=[s.day,0,0,0,0];const k=Math.min(n,max-s.dd[i]);if(k<=0)return 0;s.dd[i]+=k;s.coin+=k;return k};
    const done=x=>{s.ops=[...s.ops,o.id].slice(-40);return OK(x)};
    switch(o.t){
      case'claim':if(s.u[0].d.length&&s.u[1].d.length&&!s.u[c].d.includes(o.d))return NO('잠긴 집이에요.');if(!s.u[c].d.includes(o.d))s.u[c].d=[...s.u[c].d,o.d].slice(-6);if(o.n)s.u[c].n=o.n.slice(0,8);return done();
      // 둘이 다 들어온 집은 잠긴다. 새 기기는 안에 있는 사람이 들여보내야 한다
      case'allow':{const u=s.u[o.w];if(!u||!/^[a-z0-5]{12}$/.test(o.d))return NO('');u.d=[...u.d.filter(x=>x!==o.d),o.d].slice(-6);return done()}
      case'only':s.u[c].d=s.u[c].d.filter(x=>x===o.d);return done();
      case'home':s.nm=String(o.x||'').slice(0,12);log('home');return done();
      case'hi':{if(s.td.v[c])return NO('');s.td.v[c]=1;const both=s.td.v[1-c],n=both?50:30;s.coin+=n;return done({coin:n,both})}
      case'bring':if(s.br[c]||!BRING.includes(o.i))return NO('이미 가져왔어요.');s.br[c]=o.i;s.inv.push([o.i,ITEMS[o.i][6]]);log('bring',o.i);return done();
      case'put':{
        if(!ITEMS[o.i]||!SZ[o.r]||find(o.u))return NO('');if(s.it.filter(p=>p.r===o.r).length>=MAX)return NO('이 방은 꽉 찼어요. 몇 개를 창고에 넣어 주세요.');
        const p=mk(o.u,o.i,o.r,o.x,o.y,o.d,o.k),w=can(s,p);if(w)return NO(w);
        let n=s.inv.findIndex(v=>v[0]===o.i&&v[1]===o.k);if(n<0)n=s.inv.findIndex(v=>v[0]===o.i);
        if(n>=0)s.inv.splice(n,1);else{const q=ITEMS[o.i][3];if(!q)return NO('');if(s.coin<q)return NO(`코인이 ${q-s.coin}개 모자라요.`);s.coin-=q}
        s.it.push(p);log('put',o.i);return done({bought:n<0})}
      case'move':{const p=find(o.u);if(!SZ[o.r])return NO('');if(!p)return NO('상대가 방금 치웠어요.');const to={...p,r:o.r,x:o.x,y:o.y,d:o.d},ks=carry(s,p,to),ids=ks.map(k=>k.u);
        if(o.r!==p.r&&s.it.filter(q=>q.r===o.r).length+1+ks.length>MAX)return NO('그 방은 꽉 찼어요.');
        const w=can(s,to,ids);if(w)return NO(w);Object.assign(p,to);for(const k of ks)Object.assign(find(k.u),k);if(o.r!==s.av[0].r&&s.av[0].u===p.u)s.av[0].r=o.r;if(o.r!==s.av[1].r&&s.av[1].u===p.u)s.av[1].r=o.r;log('move',p.i);return done()}
      case'store':{const p=find(o.u);if(!p)return NO('');const all=[p,...kids(s,p)];if(s.inv.length+all.length>120)return NO('창고가 꽉 찼어요.');
        for(const q of all)s.inv.push([q.i,q.c]);s.it=s.it.filter(q=>!all.includes(q));for(const a of s.av)if(a.u===p.u){a.u='';a.x=p.x;a.y=p.y}log('store',p.i);return done()}
      case'paint':{const p=find(o.u);if(!p||!COL[o.k])return NO('');p.c=o.k;log('paint',p.i);return done()}
      case'tog':{const p=find(o.u);if(!p||!O(p.i).on)return NO('');p.o=p.o?0:1;return done(seen({}))}
      case'wall':if(!s.rm[o.r]||!WALLS[o.w]||!COL[o.k])return NO('');s.rm[o.r].w=o.w;s.rm[o.r].c=o.k;log('wall');return done();
      case'floor':if(!s.rm[o.r]||!FLOORS[o.f])return NO('');s.rm[o.r].f=o.f;log('floor');return done();
      case'lamp':for(const q of [0,1,2])if(o.r<0||o.r===q)s.rm[q].l=o.v?1:0;return done();
      case'look':if(!lookOk(o.l))return NO('');s.u[c].l=o.l;log('look');return done();
      // 집 밖의 섬: r은 7, 자리는 세계 좌표에 1000을 더한 값, s는 탈것(0 걷기, 1 자전거, 2 오토바이, 3 차, 4 상대가 모는 것에 같이 타기)
      case'out':{const a=s.av[c],b=s.av[1-c],m=num(o.s,0,4),Z=size(OUT);if(m===4){if(b.r!==OUT||!(b.s>0&&b.s<4))return NO('같이 탈 것이 가까이에 없어요.');Object.assign(a,{r:OUT,x:b.x,y:b.y,u:'',s:4})}else{Object.assign(a,{r:OUT,x:num(o.x,0,Z[0]-1),y:num(o.y,0,Z[1]-1),u:'',s:m});if(b.r===OUT&&b.s===4){b.x=a.x;b.y=a.y;if(!m)b.s=0}}s.ac[c]=0;return done()}
      case'in':{if(!(o.r>=0&&o.r<4)&&!PLACES[o.r-4])return NO('');const Z=size(o.r),a=s.av[c],b=s.av[1-c];if(b.r===OUT&&b.s===4)b.s=0;Object.assign(a,{r:o.r,x:num(o.x,0,Z[0]-1),y:num(o.y,0,Z[1]-1),u:'',s:0});s.ac[c]=0;return done()}
      case'trip':{if(s.av[1-c].r===OUT&&s.av[1-c].s===4)s.av[1-c].s=0;if(o.r!==0&&!PLACES[o.r-4])return NO('');for(const q of o.w?[c,1-c]:[c]){const a=s.av[q];if(!s.u[q].d.length)continue;if(o.r?a.r===o.r:a.r<4)continue;const [x,y]=o.r?PLACES[o.r-4].at:[17,11];Object.assign(a,{r:o.r||3,x:x+(q?1:0),y,u:'',s:0});s.ac[q]=0}s.dv=c;log('trip',o.r);return done()}
      case'gift':{const i=s.av[c].r-4,P=PLACES[i];if(!P||s.tr[i]>=s.day)return NO('오늘은 이미 챙겼어요. 내일 또 와요.');if(s.inv.length>=120)return NO('창고가 꽉 찼어요.');s.tr[i]=s.day;s.inv.push([P.gift,ITEMS[P.gift][6]]);s.coin+=20;log('gift',P.gift);return done({coin:20})}
      case'night':{const t=morning(s,o.at);if(!inBed(s,c))return NO('');if(o.both&&!inBed(s,1-c))return NO('상대도 누우면 같이 잘 수 있어요.');if(o.m<=gm(s,o.at))return done();s.sk+=Math.min(1440,Math.min(o.m,t)-gm(s,o.at));return done({night:1})}
      case'go':{const Z=o.r>=0&&o.r<4||PLACES[o.r-4]?size(o.r):0;if(!Z)return NO('');const a=s.av[c],b=s.av[1-c];let u='',k=0;
        if(a.r>3!==o.r>3||a.r>3&&a.r!==o.r)return NO('거기는 밖으로 나가서 가야 해요.');
        if(o.r>3&&o.s){k=o.s|0;if(!PLACES[o.r-4].sp[k-1])return NO('');if(b.r===o.r&&b.s===k)k=((k-1)^1)+1}
        if(o.u){const p=find(o.u),z=p&&O(p.i).seat;if(!z)return NO('');u=o.u;k=o.s|0;if(b.u===u&&b.s===k){k=z.findIndex((_,i)=>i!==b.s);if(k<0)return NO('자리가 하나뿐이에요.')}if(!z[k])return NO('')}
        Object.assign(a,{r:o.r,x:Math.max(0,Math.min(Z[0]-1,o.x|0)),y:Math.max(0,Math.min(Z[1]-1,o.y|0)),u,s:k});s.ac[c]=0;const x={};if(inSea(a)&&inSea(b))first('swim',x);return done(x.first?x:seen(x))}
      case'say':s.say[c]=[String(o.x||'').slice(0,40),Math.floor(o.at/6e4),Math.floor(o.at/1000)%60];return done();
      case'pick':{const t=s.td;if(t.pr||t.pk[c]>=0||!(o.k>=0&&o.k<3))return NO('');if(o.day!==s.day)return NO('날이 바뀌었어요. 새로 골라 주세요.');t.pk[c]=o.k;if(t.pk[1-c]<0)return done();
        const m=t.pk[0]===t.pk[1]?1:0,w=m?0:r()<.5?0:1,i=t.op[t.pk[w]];t.pr=[i,m,w];s.inv.push([i,ITEMS[i][6]]);if(m)s.coin+=40;log(m?'same':'diff',i);return done({pr:1,coin:m?40:0})}
      case'guest':{const t=s.td;if(t.gd)return NO('');if(o.day!==s.day)return NO('손님이 바뀌었어요.');if(guestN(s)<GUEST[t.g][3])return NO('아직 부탁을 다 못 들어줬어요.');t.gd=1;s.gs++;s.coin+=50;log('guest',t.g);return done({coin:50,guest:1})}
      // 놀이: ac는 지금 같이 하고 있는 놀이 번호(1 장보기, 2 요리, 3 모래성, 4 고기, 5 낚시)
      case'ac':s.ac[c]=num(o.k,0,9);return done();
      case'want':s.wl=DISH[o.k]?o.k:-1;return done();
      case'buy':{const f=FOOD[o.i];if(!f||s.av[c].r!==6)return NO('읍내 시장에서 살 수 있어요.');if(s.fr[o.i]>=9)return NO('냉장고에 아홉 개까지만 넣을 수 있어요.');const q=price(s,o.i);if(s.coin<q)return NO(`코인이 ${q-s.coin}개 모자라요.`);s.coin-=q;const ex=s.fr[o.i]<8&&r()<.13?1:0;s.fr[o.i]+=1+ex;log('buy',o.i);return done({ex})}
      case'cook':{if(s.ck)return NO('만들던 요리부터 끝내요.');if(!DISH[o.k])return NO('');if(s.av[c].r>3)return NO('요리는 집에서 해요.');const l=lack(s,o.k);if(l.length)return NO(`${l.map(i=>FOOD[i][0]).join(', ')} 재료가 모자라요.`);for(const i of DISH[o.k][1])s.fr[i]--;s.ck=[o.k,'....',0];if(s.wl===o.k)s.wl=-1;return done()}
      case'task':{const k=s.ck;if(!k||o.k!==k[0]||!(o.j>=0&&o.j<4)||!ready(k,o.j))return NO('');const me='ab'[c],now=k[1][o.j],set=v=>k[1]=k[1].slice(0,o.j)+v+k[1].slice(o.j+1);
        if(!o.q){if(now==='ab'[1-c]&&!o.f)return NO('상대가 하고 있어요.');for(let j=0;j<4;j++)if(k[1][j]===me)k[1]=k[1].slice(0,j)+'.'+k[1].slice(j+1);if(!o.x)set(me);return done()}
        if(now!==me)return NO('');set(String(num(o.q,1,3)));k[2]|=1<<c;if(!/^[123]{4}$/.test(k[1]))return done();
        const q=Math.round([...k[1]].reduce((a,b)=>a+ +b,0)/4),x={dish:k[0],q,nw:s.rc[k[0]]?0:1};if(x.nw){s.coin+=30;x.coin=30}s.rc[k[0]]=Math.max(s.rc[k[0]],q);s.ds=[...s.ds,[k[0],q,0]].slice(-3);log('cook',k[0]);if(k[2]===3)first('cook',x);s.ck=null;return done(x)}
      case'eat':{const d=s.ds.find(d=>!(d[2]>>c&1));if(!d||s.av[c].r>3)return NO('');d[2]|=1<<c;const x={dish:d[0],q:d[1]};x.coin=daily(4,10,20);if(d[2]===3||!s.u[1-c].d.length)s.ds=s.ds.filter(e=>e!==d);log('eat',d[0]);if(d[2]===3)first('eat',x);return done(x)}
      case'grill':{const t=Math.floor(o.at/1000),g=s.gr[o.k];if(s.av[c].r!==5||!(o.k>=0&&o.k<6))return NO('');
        if(o.a==='put'){if(g||!MEAT[o.i])return NO('');s.gr[o.k]=[o.i,t,0,c];return done()}if(!g)return NO('');
        if(o.a==='flip'){if(g[2])return NO('');g[2]=Math.max(t,g[1]);return done()}
        const a=side(g[0],(g[2]||t)-g[1]),b=g[2]?side(g[0],t-g[2]):0,x={i:g[0],a,b,ok:a===1&&b===1};s.gr[o.k]=0;if(x.ok)x.coin=daily(2,3,30);if(a&&b)log('grill',g[0]);if(g[3]!==c&&a&&b)first('grill',x);return done(x)}
      case'fish':{if(s.av[c].r!==5||!FISH[o.i])return NO('');const x={nw:s.fi>>o.i&1?0:1};s.fi|=1<<o.i;if(x.nw){s.coin+=10;x.coin=10}x.coin=(x.coin||0)+daily(3,4,40);if(s.fr[11]<9&&o.i!==6)s.fr[11]++;log('fish',o.i);return done(x)}
      case'sand':{if(s.av[c].r!==4||!(o.k>=0&&o.k<SAND*SAND)||!(o.v>=0&&o.v<PIECE.length))return NO('');s.sc=s.sc.slice(0,o.k)+o.v+s.sc.slice(o.k+1);s.sw|=1<<c;return done()}
      case'castle':{const n=s.sc.replace(/0/g,'').length;if(s.av[c].r!==4)return NO('');if(o.w){s.sc='0'.repeat(SAND*SAND);s.sw=0;return done()}if(n<12)return NO(`${12-n}개만 더 쌓으면 완성할 수 있어요.`);const x={};if(s.sw===3)first('castle',x);if(s.sd!==s.day){s.sd=s.day;s.coin+=20;x.coin=(x.coin||0)+20}log('sand');return done(x)}
      // 자연: 잡거나 줍기, 시장에서 팔기, 주민에게 건네기
      case'take':{const w=WILD[o.k],a=s.av[c];if(!w||a.r!==OUT)return NO('');const n=+s.ct[o.k],neu=s.bk[o.k]==='0';if(n>=9)return NO(`${w[0]}은(는) 가방에 아홉 개까지 들어가요. 시장에서 팔 수 있어요.`);s.ct=sub(s.ct,o.k,n+1);if(neu){s.bk=sub(s.bk,o.k,1);s.coin+=10;log('find',o.k);if(!s.bk.includes('0'))first('wild',{})}return done({neu,n:n+1,coin:neu?10:0})}
      case'sell':{if(s.av[c].r!==6)return NO('시장에 가면 팔 수 있어요.');let t=0;for(let i=0;i<WN;i++)if((o.k<0||o.k===i)&&+s.ct[i]){const n=o.k<0?+s.ct[i]:Math.min(+s.ct[i],o.n|0||1);t+=n*WILD[i][2];s.ct=sub(s.ct,i,+s.ct[i]-n)}if(!t)return NO('팔 것이 없어요.');s.coin+=t;return done({coin:t})}
      case'give':{const q=asks(s.day)[o.i];if(!q||s.rq[0]===s.day&&s.rq[1]>>o.i&1)return NO('');if(!+s.ct[q[1]])return NO(`${WILD[q[1]][0]}이(가) 아직 없어요.`);if(s.rq[0]!==s.day)s.rq=[s.day,0];s.rq[1]|=1<<o.i;s.ct=sub(s.ct,q[1],+s.ct[q[1]]-1);const all=s.rq[1]===7,n=q[2]+(all?30:0);s.coin+=n;log('give',q[0]);return done({coin:n,all})}
      case'pearl':{const m=Math.floor(o.at/6e4);if(s.av[c].r!==4||Math.abs(o.m-m)>1||!(o.k>=0&&o.k<5))return NO('');if(s.pe[0]!==o.m){if(s.pe[0]>o.m)return NO('');s.pe=[o.m,0]}if(s.pe[1]>>o.k&1)return NO('');s.pe[1]|=1<<o.k;return done({coin:daily(1,2,40)})}
    }
    return NO('');
  }
  /* ---------- 저장 모양: 물건은 11글자로 줄인다 ---------- */
  function pack(s){
    const z={...s,it:s.it.map(o=>o.u+o.i+o.r+C36[o.x]+C36[o.y]+o.d+o.c+o.o).join(''),inv:s.inv.map(v=>v[0]+v[1]).join(''),fr:s.fr.join(''),rc:s.rc.join(''),ops:s.ops.join('')};
    let j=JSON.stringify(z);while(j.length>5900&&z.lg.length>2){z.lg=z.lg.slice(0,-1);j=JSON.stringify(z)}return j}
  const num=(v,a,b,d=a)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.floor(v))):d,arr=v=>Array.isArray(v)?v:[],str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
  const sub=(t,i,v)=>t.slice(0,i)+v+t.slice(i+1),dig=t=>(str(t,99).replace(/\D/g,'0')+'0'.repeat(WN)).slice(0,WN);
  // 믿을 수 없는 저장값도 안전한 모양으로 바꾼다
  function clean(o){
    const s=create(0,1),T=o.td||{},cut=(t,n)=>str(t,6000).match(new RegExp(`.{${n}}`,'gs'))||[];
    s.nm=str(o.nm,12);s.born=num(o.born,0,1e6);s.day=num(o.day,0,1e6);s.coin=num(o.coin,0,1e7);s.gs=num(o.gs,0,1e6);
    for(const c of [0,1]){s.u[c]={l:lookOk(o.u?.[c]?.l)?o.u[c].l:LK[c],n:str(o.u?.[c]?.n,8),d:arr(o.u?.[c]?.d).map(x=>str(x,20)).slice(-6)};const a=o.av?.[c]||{};const ar=num(a.r,0,OUT),az=size(ar);s.av[c]={r:ar,x:num(a.x,0,az[0]-1),y:num(a.y,0,az[1]-1),u:ar<4&&/^[a-z0-9]{3}$/.test(a.u)?a.u:'',s:num(a.s,0,4)};s.say[c]=[str(o.say?.[c]?.[0],40),num(o.say?.[c]?.[1],0,1e9),num(o.say?.[c]?.[2],0,59)];s.br[c]=BRING.includes(o.br?.[c])?o.br[c]:0}
    s.dv=num(o.dv,0,1);
    if(typeof o.fr==='string')s.fr=FOOD.map((_,i)=>num(+o.fr[i],0,9));s.wl=num(o.wl,-1,DISH.length-1);s.ck=Array.isArray(o.ck)&&DISH[o.ck[0]]&&/^[.ab123]{4}$/.test(o.ck[1])?[num(o.ck[0],0,99),o.ck[1],num(o.ck[2],0,3)]:null;
    s.ds=arr(o.ds).filter(d=>Array.isArray(d)&&DISH[d[0]]).map(d=>[num(d[0],0,99),num(d[1],1,3),num(d[2],0,2)]).slice(-3);s.rc=DISH.map((_,i)=>num(+str(o.rc,99)[i],0,3));
    s.gr=[0,1,2,3,4,5].map(i=>{const g=o.gr?.[i];return Array.isArray(g)&&MEAT[g[0]]?[num(g[0],0,9),num(g[1],0,1e11),num(g[2],0,1e11),num(g[3],0,1)]:0});s.fi=num(o.fi,0,255);s.sc=/^[0-8]{49}$/.test(o.sc)?o.sc:s.sc;s.ct=dig(o.ct);s.bk=dig(o.bk).replace(/[2-9]/g,'1');s.rq=[num(o.rq?.[0],0,1e6),num(o.rq?.[1],0,7)];s.sw=num(o.sw,0,3);s.sd=num(o.sd,0,1e6);
    s.pe=[num(o.pe?.[0],0,1e9),num(o.pe?.[1],0,31)];s.dd=[0,1,2,3,4].map(i=>num(o.dd?.[i],0,1e6));s.ac=[0,1].map(i=>num(o.ac?.[i],0,9));s.sk=num(o.sk,-1e6,1e8,0);s.tr=[0,1,2].map(i=>num(o.tr?.[i],0,1e6));
    s.rm=ROOMS.map((_,i)=>{const m=o.rm?.[i]||{};return{w:num(m.w,0,5),c:num(m.c,0,9),f:num(m.f,0,5),l:num(m.l,0,1)}});
    const ids=new Set;s.it=cut(o.it,11).map(t=>({u:t.slice(0,3),i:t.slice(3,5),r:+t[5],x:C36.indexOf(t[6]),y:C36.indexOf(t[7]),d:+t[8],c:+t[9],o:+t[10]?1:0})).filter(p=>/^[a-z0-9]{3}$/.test(p.u)&&Object.hasOwn(ITEMS,p.i)&&p.r>=0&&p.r<4&&p.x>=0&&p.x<SZ[p.r][0]&&p.y>=0&&p.y<SZ[p.r][1]&&p.d>=0&&p.d<4&&p.c>=0&&p.c<10&&!ids.has(p.u)&&ids.add(p.u)).slice(0,MAX*4);
    for(const a of s.av)if(a.u){const p=s.it.find(q=>q.u===a.u);if(!p||!O(p.i).seat?.[a.s])a.u='';else a.r=p.r}
    s.inv=cut(o.inv,3).map(t=>[t.slice(0,2),+t[2]]).filter(v=>Object.hasOwn(ITEMS,v[0])&&v[1]>=0&&v[1]<10).slice(0,140);
    s.mo={};for(const m of MOM)if(o.mo?.[m[0]])s.mo[m[0]]=num(o.mo[m[0]],0,1e6);
    const op=arr(T.op).filter(i=>Object.hasOwn(ITEMS,i)).slice(0,3);if(op.length===3)s.td={v:[num(T.v?.[0],0,1),num(T.v?.[1],0,1)],pk:[num(T.pk?.[0],-1,2),num(T.pk?.[1],-1,2)],op,pr:Array.isArray(T.pr)&&Object.hasOwn(ITEMS,T.pr[0])?[T.pr[0],num(T.pr[1],0,1),num(T.pr[2],0,1)]:null,g:num(T.g,0,GUEST.length-1),gd:num(T.gd,0,1)};
    s.lg=arr(o.lg).slice(0,24).map(l=>[num(l?.[0],0,1e9),num(l?.[1],0,1),str(l?.[2],6),typeof l?.[3]==='number'?num(l[3],0,99):str(l?.[3],3)]);
    s.ops=cut(o.ops,5).slice(-40);return s}
  // 방을 하나씩 늘리던 첫 모양(v1)을 전원주택 한 채로 옮긴다. 자리가 안 맞는 물건은 창고로, 방을 늘리며 쓴 코인은 돌려준다
  function migrate(o){
    const own=num(o.own,1,15)|1,fix=t=>{const r=+t[5];return r===3?t.slice(0,6)+C36[C36.indexOf(t[6])+12]+C36[C36.indexOf(t[7])+2]+t.slice(8):t};
    const s=clean({...o,it:(str(o.it,6000).match(/.{11}/gs)||[]).map(fix).join(''),av:arr(o.av).map(a=>a?.r===3?{...a,x:a.x+12,y:a.y+2}:a)});
    const l=s.it,ks=l.filter(p=>K(p.i)==='s');s.it=[];for(const p of [...l.filter(p=>K(p.i)!=='s'),...ks]){if(own>>p.r&1){if(can(s,p)==='')s.it.push(p);else s.inv.push([p.i,p.c])}}
    for(let r=1;r<4;r++)if(own>>r&1)s.coin+=[0,180,320,480][r];else for(const p of START(r))if(!can(s,p))s.it.push(p);
    for(const a of s.av)if(a.u&&!s.it.some(p=>p.u===a.u))a.u='';return s}
  const API={OUT,WILD,asks,FOOD,SHOP,DISH,deal,price,lack,ready,MEAT,side,FISH,SAND,PIECE,pearls,inSea,LOOK,PLACES,SEASON,WX,size,off,grid,world,morning,inBed,gm,OFF,SZ,LAND,DOORS,MAT,roomAt,pass,migrate,N,ROWS,MAX,COL,ROOMS,WALLS,FLOORS,YARDS,ITEMS,CATS,IDS,BRING,GUEST,MOM,K,O,dim,rect,hit,under,kids,can,carry,spot,solid,guestN,moment,dayOf,create,apply,pack,clean,rng};
  if(typeof module!=='undefined')module.exports=API;else G.CORE=API;
})(typeof window==='undefined'?globalThis:window);
