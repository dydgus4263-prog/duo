// 둘이 키우기의 저장. 둘이 한판 방(무작위 15자)과 같은 링크를 쓰고, 끝자리만 다른 칸에 둔다. 데이터베이스 규칙은 바꾸지 않는다.
//   rooms/<방>2/s : 키우는 상태 전체 (n이 1씩 늘 때만 저장되므로 동시에 눌러도 덮어쓰지 않는다)
//   rooms/<방>2/p : 누가 언제 다녀갔는지,  rooms/<방>2/a : 지금 쓰다듬는 중 같은 순간 신호
//   rooms/<방>3~z : 다 같이 답한 질문 일기장, 한 권에 30개
window.SYNC=(()=>{
  const DB=(window.DUO_DB||'').replace(/\/+$/,''),PAGE=30,ABC='3456789abcdefghijklmnopqrstuvwxyz';
  const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijklmnopqrstuvwxyz012345'[b&31]).join('');
  const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
  let me=ls.get('duo-id');if(!me){me=rnd(12);ls.set('duo-id',me)}
  const S={me,ls,rnd,R:'',seat:-1,base:null,n:0,pend:[],skew:0,p:[null,null],cut:false,view:null,on:{}};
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
  const keep=()=>ls.set('pet:q:'+S.R,S.pend);
  // 링크가 가리키는 방에 무엇이 있는지 본다
  S.look=async R=>{
    const [s,a,b]=await Promise.all([req(R+'2'),req(R+'0','/p/0'),req(R+'1','/p/0')]);
    return{s:s?.s&&parse(s.s)?s.s:null,p:s?.p||{},any:!!(s?.s||a||b),hub:[a,b].findIndex(x=>x&&x.id===me),free:!a?0:!b?1:-1};
  };
  const beat=async()=>{if(!S.R||S.seat<0)return;try{const r=await req(S.R+'2','/p/'+S.seat,{id:me,name:(S.view?.u[S.seat].n||'').slice(0,8),form:'pet',on:{'.sv':'timestamp'}});S.skew=r.on-Date.now()}catch{}};
  // 새로 시작: 둘이 한판 방의 자리도 같이 잡아 두어 같은 링크로 게임도 할 수 있게 한다
  S.create=async(R,seat,name,had)=>{
    const fresh=!R;R=R||rnd(15);
    const x=await req(R+(seat||0),'/p/0',{id:me,name:name.slice(0,8),form:'duo',on:{'.sv':'timestamp'}}).catch(e=>{if(fresh)throw e;return null});
    if(x)S.skew=x.on-Date.now();
    const s=CORE.create(S.now(),crypto.getRandomValues(new Uint32Array(1))[0]|0);s.u[seat]={n:name.slice(0,8),d:[me]};
    await req(R+'2','/s',{n:(had||0)+1,j:CORE.pack(s)});
    if(fresh&&!ls.get('duo:'+R)){const nm=['토끼','곰'];nm[seat]=name.slice(0,8);ls.set('duo:'+R,{rev:0,s:{couple1:JSON.stringify({names:nm})}})}
    return R;
  };
  S.open=async(R,seat,s)=>{S.R=R;S.seat=seat;S.n=0;S.pend=(ls.get('pet:q:'+R)||[]).filter(o=>o&&o.id);take(s||await req(R+'2','/s'));await beat();listen();flush();setInterval(()=>{if(document.visibilityState!=='hidden')beat()},25000)};
  let es;
  function listen(){
    es?.close();const e=es=new EventSource(url(S.R+'2'));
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
      try{await req(S.R+'2','/s',{n,j},true);S.pend=S.pend.filter(o=>!batch.includes(o));keep();if(S.n<n){S.base=s;S.n=n}S.cut=false;recount();say('saved');back=300}
      catch{try{take(await req(S.R+'2','/s'),true)}catch{S.cut=true;say('seen')}await wait(back*(.5+Math.random()));back=Math.min(8000,back*2)}
    }
    busy=false;
  }
  // 누르면 바로 화면에 반영하고 저장은 뒤따라간다
  S.act=(t,x={})=>{
    const o={...x,id:rnd(5),t,c:S.seat,at:S.now(),sd:crypto.getRandomValues(new Uint32Array(1))[0]|0};
    const v=JSON.parse(JSON.stringify(S.view)),r=CORE.apply(v,{...o});if(!r.ok)return r;
    S.pend.push(o);keep();S.view=v;say('change');flush();return r;
  };
  S.poke=k=>req(S.R+'2','/a',S.seat+k+Date.now()%1e6).catch(()=>{});
  /* ---------- 질문 일기장 ---------- */
  const room=i=>S.R+ABC[Math.floor(i/PAGE)%ABC.length];
  S.diary=async pg=>{const d=await req(room(pg*PAGE),'/s').catch(()=>null);let j={};try{j=JSON.parse(d.j)}catch{}return{n:d?.n||0,j:j.pg===pg?j:{pg,e:{}}}};
  S.archive=async()=>{
    const q=S.view.q;if(!q.a[0]||!q.a[1]||q.ar||S.arch===q.i)return;S.arch=q.i;
    try{for(let k=0;k<3;k++){const pg=Math.floor(q.i/PAGE),d=await S.diary(pg);
      if(!d.j.e[q.i]){d.j.e[q.i]=[S.view.day,q.a[0],q.a[1]];try{await req(room(q.i),'/s',{n:d.n+1,j:JSON.stringify(d.j)})}catch(e){if(k===2)throw e;continue}}
      S.act('arch',{i:q.i});break}}catch{S.arch=-1}
  };
  S.PAGE=PAGE;
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden'&&S.R){beat();listen();flush();say('wake')}});
  addEventListener('online',()=>{if(S.R){listen();flush()}});
  return S;
})();
