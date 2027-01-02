// 우리 집 꾸미기의 저장. 방식은 pet/sync.js와 같다. 둘이 한판 방(무작위 15자)과 같은 링크를 쓰되,
// 그 번호를 SHA-256으로 바꾼 다른 칸(rooms/<바꾼 번호>1)에 두어 다른 게임의 기록과 겹치지 않는다. 데이터베이스 규칙은 그대로다.
window.SYNC=(()=>{
  const DB=(window.DUO_DB||'').replace(/\/+$/,'');
  const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
  const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
  let me=ls.get('duo-id');if(!me){me=rnd(12);ls.set('duo-id',me)}
  const S={me,ls,rnd,R:'',H:'',seat:-1,base:null,n:0,pend:[],skew:0,p:[null,null],cut:false,view:null,on:{}};
  const say=(k,...a)=>S.on[k]&&S.on[k](...a),wait=ms=>new Promise(r=>setTimeout(r,ms));
  S.enabled=!!DB;S.now=()=>Date.now()+S.skew;
  const url=(r,p='',x='')=>{const [b,q]=DB.split('?');return`${b.replace(/\/+$/,'')}/rooms/${r}${p}.json?${[q,x].filter(Boolean).join('&')}`};
  async function req(r,p,data,keep){
    const o=data===undefined?{cache:'no-store'}:{method:'POST',body:JSON.stringify(data),keepalive:!!keep};
    const x=await fetch(url(r,p,data===undefined?'':'x-http-method-override=PUT'),{...o,signal:AbortSignal.timeout?.(10000)});
    if(x.status===401||x.status===403)throw Object.assign(Error('denied'),{denied:true});
    if(!x.ok)throw Error('http '+x.status);return x.status===204?null:x.json();
  }
  const parse=s=>{try{return CORE.clean(JSON.parse(s.j))}catch{return null}};
  const recount=()=>{const v=JSON.parse(JSON.stringify(S.base));for(const o of S.pend)CORE.apply(v,{...o});S.view=v};
  function take(s,remote){if(!s||!(s.n>S.n))return;const b=parse(s);if(!b)return;S.base=b;S.n=s.n;const had=S.pend.length;S.pend=S.pend.filter(o=>!b.ops.includes(o.id));if(had!==S.pend.length)keep();recount();say('change',remote)}
  const keep=()=>ls.set('home:q:'+S.R,S.pend);
  // 링크가 가리키는 방에 무엇이 있는지 본다
  // 방 번호에서 정해지는 다른 번호. 링크를 모르면 알 수 없다.
  const base=async R=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('duo-home:'+R))).slice(0,15),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
  S.look=async R=>{const H=await base(R);
    let [s,old,a,b]=await Promise.all([req(H+'1'),req(H+'0','/s'),req(R+'0','/p/0'),req(R+'1','/p/0')]);
    // 0번 칸에 방을 하나씩 늘리던 첫 모양이 있으면 1번 칸으로 옮긴다. 둘이 동시에 옮기면 먼저 된 것을 쓴다
    if(!s?.s&&old){const j=CORE.pack(CORE.migrate(JSON.parse(old.j)));await req(H+'1','/s',{n:1,j}).catch(e=>{if(!e.denied)throw e});s=await req(H+'1')}
    return{s:s?.s&&parse(s.s)?s.s:null,p:s?.p||{},any:!!(s?.s||a||b),hubs:[a?.on,b?.on],hub:[a,b].findIndex(x=>x&&x.id===me),free:!a?0:!b?1:-1};
  };
  const beat=async()=>{if(!S.H||S.seat<0)return;try{const r=await req(S.H+'1','/p/'+S.seat,{id:me,name:(S.view?.u[S.seat].n||'').slice(0,8),form:'home',on:{'.sv':'timestamp'}});S.skew=r.on-Date.now()}catch{}};
  // 새로 시작: 둘이 한판 방의 자리도 같이 잡아 두어 같은 링크로 게임도 할 수 있게 한다
  S.create=async(R,seat,name,had)=>{
    const fresh=!R;R=R||rnd(15);
    const x=await req(R+(seat||0),'/p/0',{id:me,name:name.slice(0,8),form:'duo',on:{'.sv':'timestamp'}}).catch(e=>{if(fresh)throw e;return null});
    if(x)S.skew=x.on-Date.now();
    const s=CORE.create(S.now(),crypto.getRandomValues(new Uint32Array(1))[0]|0);s.u[seat]={n:name.slice(0,8),d:[me]};
    const H=await base(R);await req(H+'1','/s',{n:(had||0)+1,j:CORE.pack(s)});
    if(fresh&&!ls.get('duo:'+R)){const nm=['토끼','곰'];nm[seat]=name.slice(0,8);ls.set('duo:'+R,{rev:0,s:{couple1:JSON.stringify({names:nm})}})}
    return R;
  };
  S.open=async(R,seat,s)=>{S.R=R;S.H=await base(R);S.seat=seat;S.n=0;S.pend=(ls.get('home:q:'+R)||[]).filter(o=>o&&o.id);take(s||await req(S.H+'1','/s'));await beat();listen();flush();setInterval(()=>{if(document.visibilityState!=='hidden')beat()},25000)};
  let es;
  function listen(){
    es?.close();const e=es=new EventSource(url(S.H+'1'));
    const P=d=>{if(d)for(const c of [0,1])if(d[c])S.p[c]=d[c].on};
    const ev=m=>{if(es!==e)return;const {path,data}=JSON.parse(m.data);
      if(path==='/'){if(data){P(data.p);take(data.s,true)}}else if(path==='/s')take(data,true);else if(path==='/p')P(data);else if(/^\/p\/[01]$/.test(path)&&data){S.p[+path[3]]=data.on}else if(path==='/a')say('poke',data);
      say('seen')};
    e.addEventListener('put',ev);e.addEventListener('patch',ev);
    e.onopen=()=>{S.cut=false;say('seen')};e.onerror=()=>{if(es!==e)return;S.cut=true;say('seen');if(e.readyState===2)setTimeout(()=>es===e&&listen(),3000)};
  }
  let busy=false;
  async function flush(){
    if(busy||!S.base)return;busy=true;let back=300;
    while(S.pend.length){
      const batch=S.pend.slice(0,10),s=JSON.parse(JSON.stringify(S.base)),n=S.n+1;
      for(const o of batch)CORE.apply(s,{...o});
      const j=CORE.pack(s);
      try{await req(S.H+'1','/s',{n,j},true);S.pend=S.pend.filter(o=>!batch.includes(o));keep();if(S.n<n){S.base=s;S.n=n}S.cut=false;recount();say('saved');back=300}
      catch{try{take(await req(S.H+'1','/s'),true)}catch{S.cut=true;say('seen')}await wait(back*(.5+Math.random()));back=Math.min(8000,back*2)}
    }
    busy=false;
  }
  // 누르면 바로 화면에 반영하고 저장은 뒤따라간다
  S.act=(t,x={})=>{
    const o={...x,id:rnd(5),t,c:S.seat,at:S.now(),sd:crypto.getRandomValues(new Uint32Array(1))[0]|0};
    const v=JSON.parse(JSON.stringify(S.view)),r=CORE.apply(v,{...o});if(!r.ok)return r;
    S.pend.push(o);keep();S.view=v;say('change');flush();return r;
  };
  // 잠긴 집 문 두드리기: 안에 있는 사람이 허락하면 그 자리의 기기 목록에 내가 들어간다
  S.knock=async(R,c)=>{const H=await base(R);await req(H+'1','/a',c+'k'+me+'.'+Date.now()%1e6).catch(()=>{})};
  S.peek=async R=>req((await base(R))+'1');
  S.poke=k=>req(S.H+'1','/a',S.seat+k+Date.now()%1e6).catch(()=>{});
  // 둘이 키우는 친구가 있으면 마당과 방에 놀러 온다 (읽기만 한다)
  S.pet=async()=>{try{return JSON.parse((await req(S.R+'2','/s')).j)}catch{return null}};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden'&&S.R){beat();listen();flush();say('wake')}});
  addEventListener('online',()=>{if(S.R){listen();flush()}});
  return S;
})();
