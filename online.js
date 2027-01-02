// 온라인 방: 로그인 없이 링크(무작위 15자)를 아는 두 사람을 잇는다.
// 데이터베이스는 알까기 사이트와 같은 규칙을 그대로 쓴다. 방 하나가 칸 두 개(끝자리 0, 1)이고, 각자 자기 칸에만 쓴다.
//   rooms/<방>0/p/0, rooms/<방>1/p/0 : 그 자리에 앉은 사람과 마지막 접속 시각
//   rooms/<방>0/s,   rooms/<방>1/s   : 그 사람이 보내는 우편함 (n이 1씩 늘 때만 저장됨)
// 두 사람이 만나면 WebRTC로 직접 잇고, 직접 이어지지 않으면 우편함으로 입력을 주고받는다.
window.ONLINE=(()=>{
  const V=13,DB=(window.DUO_DB||'').replace(/\/+$/,''),BEAT=15000,STALE=45000;
  const now=()=>performance.now(),wait=ms=>new Promise(r=>setTimeout(r,ms));
  const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
  const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
  let me=ls.get('duo-id');if(!me){me=rnd(12);ls.set('duo-id',me)}
  const on={};                 // 화면 쪽에서 채운다: change, open(game), close(name), toast(text)
  const say=(f,...a)=>on[f]&&on[f](...a);
  let N=null;
  const A={on,enabled:!!DB,session:null,get room(){return N&&!N.dead?N:null},get why(){return N&&N.dead}};

  /* ---------- 데이터베이스 ---------- */
  const url=(r,p='',x='')=>{const [b,q]=DB.split('?');return`${b.replace(/\/+$/,'')}/rooms/${r}${p}.json?${[q,x].filter(Boolean).join('&')}`};
  async function req(r,p,data,keep){
    // POST로 보내면 브라우저의 사전 확인 요청이 없어 더 빨리 도착한다
    const o=data===undefined?{cache:'no-store'}:{method:'POST',body:JSON.stringify(data),keepalive:!!keep};
    const x=await fetch(url(r,p,data===undefined?'':'x-http-method-override=PUT'),{...o,signal:AbortSignal.timeout?.(10000)});
    if(x.status===401||x.status===403)throw Object.assign(Error('denied'),{denied:true});
    if(!x.ok)throw Error('http '+x.status);
    return x.status===204?null:x.json();
  }
  const sit=(m,seat)=>req(m.R+seat,'/p/0',{id:m.id,name:(nameOf(seat,m)||'').slice(0,8),form:'duo',on:{'.sv':'timestamp'}});

  /* ---------- 방의 기록 (이름, 승수, 소원함, 게임별 기록) ---------- */
  const recKey=R=>'duo:'+R,couple=m=>{try{return JSON.parse(m.rec.s.couple1)||{}}catch{return{}}};
  const nameOf=(c,m=N)=>couple(m).names?.[c]||['토끼','곰'][c];
  const store=m=>({get:k=>m.rec.s[k]??null,set(k,v){if(v===null)delete m.rec.s[k];else if(m.rec.s[k]===v)return;else m.rec.s[k]=v;m.rec.rev++;ls.set(recKey(m.R),m.rec)}});
  let recT=0;
  // 첫 화면에서 바꾼 기록은 상대에게도 보낸다. 게임 중에는 두 화면이 각자 같은 내용을 쓴다.
  A.storage={getItem:k=>store(N).get(k),setItem(k,v){store(N).set(k,String(v));clearTimeout(recT);recT=setTimeout(pushRec,400)},removeItem(k){store(N).set(k,null);clearTimeout(recT);recT=setTimeout(pushRec,400)}};
  const pushRec=()=>{if(N&&N.met)post({t:'rec',rec:N.rec})};
  const validRec=r=>r&&typeof r.rev==='number'&&r.s&&typeof r.s==='object'&&Object.entries(r.s).every(([k,v])=>/^[a-z]+1$/.test(k)&&typeof v==='string'&&v.length<60000);
  function takeRec(r,force){if(!validRec(r))return;if(force||r.rev>N.rec.rev||(r.rev===N.rec.rev&&N.seat===1)){N.rec=r;ls.set(recKey(N.R),r);say('change')}}

  /* ---------- 우편함: 빠짐없이 차례대로 ---------- */
  function post(o){
    const m=N,s=JSON.stringify(o);
    for(let i=0;i<s.length;i+=1500)m.out.push([m.seq++,i+1500>=s.length?1:0,s.slice(i,i+1500)]);
    flush();
  }
  function letter(m){
    const o={k:m.k,t:m.peerK,a:m.exp-1,m:[]};
    if(m.g&&!dcLive(m))o.g=m.g;
    let size=JSON.stringify(o).length;
    for(const x of m.out){const l=JSON.stringify(x).length+1;if(size+l>5900)break;o.m.push(x);size+=l}
    return JSON.stringify(o);
  }
  async function flush(keep){
    const m=N;if(!m||m.dead)return;m.dirty=true;if(m.busy&&!keep)return;
    m.busy=true;let back=400;
    while(m.dirty&&N===m&&!m.dead){
      m.dirty=false;const j=letter(m);if(j===m.sentJ)break;
      try{
        await req(m.R+m.seat,'/s',{n:m.n+1,j},keep);m.n++;m.sentJ=j;m.wrote=true;back=400;
        if(m.cut){m.cut=false;say('change')}
        if(!m.out.length)await wait(25);
      }catch(e){
        m.dirty=true;
        try{
          // 번호가 어긋나면 내 칸을 다시 읽는다. 다른 창이 내 자리에 앉았으면 물러난다.
          const s=await req(m.R+m.seat,'/s');let k='';try{k=JSON.parse(s.j).k}catch{}
          if(s&&m.wrote&&k!==m.k){stop(m,'다른 창이나 다른 기기에서 이 자리에 들어왔어요.');break}
          if(s)m.n=s.n;
        }catch{if(!m.cut){m.cut=true;say('change')}}
        await wait(back);back=Math.min(6000,back*2);
      }
    }
    m.busy=false;
  }
  function meet(m,k){ // 상대가 새로 열었다: 처음부터 다시 주고받는다
    m.peerK=k;m.out=[];m.seq=0;m.exp=0;m.part='';m.met=false;m.pg=null;closeRtc(m);
    post({t:'hi',v:V,rec:m.rec,e:A.session?A.session.e:0,top:m.e,name:nameOf(m.seat)});
  }
  function read(m,s){
    let o;try{o=JSON.parse(s.j)}catch{return}
    if(!o||typeof o.k!=='string')return;
    if(o.k!==m.peerK)meet(m,o.k);
    if(o.t!==m.k)return;
    m.seen=now();
    const was=m.out.length;m.out=m.out.filter(x=>x[0]>o.a);
    let got=false;
    for(const [i,end,c] of Array.isArray(o.m)?o.m:[]){
      if(i!==m.exp)continue;m.exp++;got=true;m.part+=c;
      if(end){const p=m.part;m.part='';try{handle(m,JSON.parse(p))}catch(e){console.error(e)}if(N!==m||m.dead)return}
    }
    if(o.g)packet(m,o.g,true);
    if(got||(was!==m.out.length&&m.out.length))flush();
  }

  /* ---------- 주고받는 말 ---------- */
  function handle(m,o){
    if(o.t==='hi'){
      m.met=true;if(o.top>m.e)m.e=o.top;m.peerOn=Date.now()+m.skew;
      if(o.v!==V)say('toast',o.v>V?'새 버전이 나왔어요. 새로고침해 주세요.':'상대 화면이 예전 버전이에요. 상대에게 새로고침을 부탁해 주세요.');
      takeRec(o.rec);
      // 상대 이름은 상대가 정한 것을 쓴다
      const c=couple(m);if(o.name&&c.names&&c.names[1-m.seat]!==o.name&&o.rec.rev>=m.rec.rev){c.names[1-m.seat]=String(o.name).slice(0,8);store(m).set('couple1',JSON.stringify(c))}
      if(m.seat===0)rtc(m);
      if(A.session&&o.e!==A.session.e)relaunch();
      say('change');
    }else if(o.t==='rec'){if(!A.session)takeRec(o.rec)}
    else if(o.t==='go'){
      if(!/^[a-z]{1,10}$/.test(o.game)||!(o.e>m.e))return;
      m.e=o.e;takeRec(o.rec,true);start(o);
    }else if(o.t==='home'){if(A.session&&o.e===A.session.e){A.session=null;say('close',nameOf(1-m.seat)+'님이 홈으로 나왔어요.')}}
    else if(o.t==='rtc')signal(m,o);
    else if(o.t==='again'){if(m.seat===0&&!dcLive(m)){m.tries=0;rtc(m)}}
  }
  // 게임을 연다. 번호(e)가 큰 쪽이 이기므로 동시에 골라도 한 게임으로 모인다.
  function launch(game,snap){
    const m=N;m.e=(Math.floor(m.e/2)+1)*2+(m.seat?0:1);
    const o={t:'go',e:m.e,game,seed:crypto.getRandomValues(new Uint32Array(1))[0],snap:snap||null,rec:JSON.parse(JSON.stringify(m.rec))};
    post(o);start(o);
  }
  const relaunch=()=>{const s=A.session;launch(s.game,s.net?s.net.snapshot():s.snap)};
  function start(o){
    const m=N;m.g=null;m.D=0;
    A.session={e:o.e,game:o.game,seed:o.seed,snap:o.snap,seat:m.seat,store:store(m),
      peerName:()=>nameOf(1-m.seat),
      oneWay:()=>m.rtt/2,
      delay(){const want=Math.max(3,Math.min(26,Math.ceil((m.rtt/2+m.jit*1.5)/16.7)+2));if(!m.D||want>m.D)m.D=want;else if(want<m.D-2&&now()-(m.Dat||0)>2000){m.D--;m.Dat=now()}return m.D},
      send:(p,force)=>N===m&&sendPacket(m,p,force),
      ready(net){if(A.session&&A.session.e===o.e){A.session.net=net;if(m.pg&&m.pg[0]===o.e)net.recv(m.pg)}},
      desync(){if(m.seat===0&&A.session&&A.session.e===o.e){say('toast','두 화면이 어긋나서 다시 맞췄어요.');relaunch()}},
      home:()=>A.home()};
    say('open',o.game,o.e);
  }
  A.play=game=>{if(N&&N.met)launch(game)};
  A.home=()=>{const s=A.session;if(!s)return;A.session=null;if(N){N.g=null;post({t:'home',e:s.e})}say('close','')};

  /* ---------- 입력 꾸러미 ---------- */
  // p: [e, 칸, 여기까지 확정, 입력 시작 번호, 입력들, 받은 수, 검산]. 못 받은 입력은 계속 다시 실리므로 하나쯤 잃어도 된다.
  function sendPacket(m,p,force){
    const t=Math.round(now()),q=[...p,t,m.echo?m.echo[0]:0,m.echo?Math.round(now()-m.echo[1]):0];
    if(m.dc&&m.dc.readyState==='open'&&m.dc.bufferedAmount<20000)try{m.dc.send(JSON.stringify(q))}catch{}
    if(!dcLive(m)||force){const key=JSON.stringify(p.slice(0,6));if(key!==m.gKey){m.gKey=key;m.g=q;flush()}}
  }
  const dcLive=m=>!!m.dc&&m.dc.readyState==='open'&&now()-(m.dcAt||-1e9)<800;
  function packet(m,p,relay){
    if(!Array.isArray(p)||p.length<10)return;
    m.seen=now();
    if(p[7]>(m.echo?m.echo[0]:0)||!m.echo||p[0]!==m.echoE){m.echo=[p[7],now()];m.echoE=p[0]}
    if(p[8]&&p[8]!==m.lastEcho){m.lastEcho=p[8];const r=now()-p[8]-p[9];if(r>=0&&r<5000){if(m.relay!==relay){m.relay=relay;m.rtt=r;m.jit=r/8}m.jit+=(Math.abs(r-m.rtt)-m.jit)*.08;m.rtt+=(r-m.rtt)*.1}}
    const s=A.session;if(!s||p[0]!==s.e){if(p[0]>(s?s.e:0))m.pg=p;return}
    m.pg=p;if(s.net)s.net.recv(p);
  }

  /* ---------- WebRTC ---------- */
  function closeRtc(m){clearTimeout(m.rtcT);const p=m.pc;m.pc=m.dc=null;try{p&&p.close()}catch{}}
  const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState==='complete'&&r());setTimeout(r,1500)});
  function peerConn(m){
    closeRtc(m);if(!window.RTCPeerConnection)return null;
    const pc=m.pc=new RTCPeerConnection({iceServers:window.DUO_ICE||[]});
    pc.onconnectionstatechange=()=>{if(m.pc!==pc)return;say('change');if(['failed','closed'].includes(pc.connectionState)&&m.seat===0&&m.tries<4)m.rtcT=setTimeout(()=>N===m&&m.met&&rtc(m),3000)};
    return pc;
  }
  function channel(m,dc){m.dc=dc;dc.onopen=()=>{m.dcAt=now();m.tries=0;say('change')};dc.onclose=()=>say('change');dc.onmessage=e=>{m.dcAt=now();try{packet(m,JSON.parse(e.data),false)}catch(x){console.error(x)}}}
  async function rtc(m){
    m.tries=(m.tries||0)+1;const pc=peerConn(m);if(!pc)return;
    try{
      channel(m,pc.createDataChannel('g',{ordered:false,maxRetransmits:0}));
      await pc.setLocalDescription(await pc.createOffer());await gathered(pc);
      if(m.pc===pc)post({t:'rtc',sdp:pc.localDescription.sdp,c:m.tries});
    }catch(e){console.warn(e)}
  }
  async function signal(m,o){
    try{
      if(m.seat===1){
        const pc=peerConn(m);if(!pc)return;pc.ondatachannel=e=>channel(m,e.channel);
        await pc.setRemoteDescription({type:'offer',sdp:o.sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);
        if(m.pc===pc)post({t:'rtc',sdp:pc.localDescription.sdp,c:o.c});
      }else if(m.pc&&o.c===m.tries)await m.pc.setRemoteDescription({type:'answer',sdp:o.sdp});
    }catch(e){console.warn(e)}
  }

  /* ---------- 방에 드나들기 ---------- */
  function listen(m){
    m.es?.close();
    const es=m.es=new EventSource(url(m.R+(1-m.seat)));
    const take=(d,p)=>{if(!d)return;if(p==='s'){if(d.n!==m.pn){m.pn=d.n;read(m,d)}}else if(p==='p'){const q=d['0'];if(q){m.peerOn=q.on;say('change')}}};
    const ev=e=>{
      if(N!==m||m.es!==es||m.dead)return;
      const {path,data}=JSON.parse(e.data);
      if(path==='/'){if(data){take(data.p,'p');take(data.s,'s')}}
      else if(path==='/s')take(data,'s');
      else if(path==='/p/0')take({0:data},'p');
    };
    es.addEventListener('put',ev);es.addEventListener('patch',ev);
    es.onopen=()=>{if(m.cut){m.cut=false;say('change')}};
    es.onerror=()=>{if(N!==m||m.es!==es)return;m.cut=true;say('change');if(es.readyState===2)setTimeout(()=>{if(N===m&&m.es===es)listen(m)},2000)};
  }
  async function beat(m=N){
    if(!m||m.dead)return;
    try{const r=await sit(m,m.seat);m.skew=r.on-Date.now()}catch(e){if(e.denied&&N===m)stop(m,'다른 기기에서 이 자리에 들어왔어요.')}
  }
  function stop(m,why){m.dead=why;m.es?.close();closeRtc(m);if(A.session){A.session=null;say('close','')}say('change')}
  const blankRec=()=>({rev:0,s:{couple1:JSON.stringify({names:['토끼','곰']})}});
  // 같은 브라우저의 다른 창이 이미 앉아 있는지 묻는다 (혼자 창 두 개로 시험할 때)
  const bc=window.BroadcastChannel?new BroadcastChannel('duo'):null;
  if(bc)bc.onmessage=e=>{const o=e.data;if(o.ask&&N&&!N.dead&&N.R===o.ask)bc.postMessage({here:N.R,seat:N.seat,id:N.id});else if(o.here&&bc.heard)bc.heard.push(o)};
  async function tabs(R){if(!bc)return[];bc.heard=[];bc.postMessage({ask:R});await wait(180);const h=bc.heard.filter(o=>o.here===R);bc.heard=null;return h}
  const fresh=(R,seat,id)=>({R,seat,id,k:rnd(8),peerK:'',out:[],seq:0,exp:0,part:'',n:0,e:0,rtt:160,jit:20,skew:0,peerOn:0,tries:0,rec:validRec(ls.get(recKey(R)))?ls.get(recKey(R)):blankRec()});
  function enter(m){N=m;ls.set('duo-room',m.R);history.replaceState(null,'','?r='+m.R);listen(m);flush();say('change')}
  A.create=async name=>{
    const m=fresh(rnd(15),0,me);
    if(name){const c=couple(m);c.names[0]=name.slice(0,8);m.rec.s.couple1=JSON.stringify(c)}
    const r=await sit(m,0);m.skew=r.on-Date.now();enter(m);
  };
  A.join=async R=>{
    const [d0,d1]=await Promise.all([req(R+'0'),req(R+'1')]);
    if(!d0?.p&&!d1?.p)throw Error('none');
    const d=[d0||{},d1||{}],other=await tabs(R),id=other.some(o=>o.id===me)?me+'b':me;
    const own=[0,1].find(c=>d[c].p?.['0']?.id===id);
    for(const c of own===undefined?[1,0]:[own,1-own]){
      const m=fresh(R,c,id);m.n=d[c].s?.n||0;
      try{const r=await sit(m,c);m.skew=r.on-Date.now();enter(m);return}catch(e){if(!e.denied)throw e}
    }
    throw Error('full');
  };
  A.leave=()=>{const m=N;if(!m)return;if(A.session)A.home();N=null;m.es?.close();closeRtc(m);history.replaceState(null,'',location.pathname);ls.set('duo-room',null);say('change')};
  A.link=()=>location.origin+location.pathname+'?r='+N.R;
  A.nameOf=nameOf;
  A.state=()=>!N?'off':N.dead?'dead':N.cut?'cut':!N.met?'alone':Date.now()+N.skew-Math.max(N.peerOn,0)>STALE&&now()-(N.seen||0)>STALE?'away':'on';
  A.direct=()=>!!N&&!!N.dc&&N.dc.readyState==='open';
  A.rename=()=>beat();
  setInterval(()=>{if(N&&!N.dead&&document.visibilityState!=='hidden'){beat();say('change')}},BEAT);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden'&&N&&!N.dead){beat();listen(N);flush();
    // 화면을 껐다 켜면 직접 연결이 끊겨 있을 수 있어 다시 잇는다
    const m=N;setTimeout(()=>{if(N!==m||!m.met||dcLive(m)||(m.dc&&m.dc.readyState==='open'))return;if(m.seat===0){m.tries=0;rtc(m)}else post({t:'again'})},1200)}});
  A.debug=()=>N;
  return A;
})();
