// 새 게임의 공통 틀. 게임 상태를 바꾸는 일은 모두 KIT.acts에 두고 KIT.act(이름, 값)으로 부른다.
// 온라인에서는 그 행동이 두 화면에서 같은 순서로 실행된다. 그러니 acts와 타이머 안에서만 상태를 바꾸고 Math.random을 쓴다.
window.KIT=(()=>{
  const $=i=>document.getElementById(i),on=NET.on;let snd=true;
  const K={$,on,seat:on?NET.seat:0,acts:{},S:null,names:()=>APP.load().names,
    // who: 한 기기에서 할 때 누가 한 일인지 (온라인에서는 보낸 사람으로 정해진다)
    act(n,d=null,who=0){if(on)NET.send(n,d);else K.acts[n](d,who)},
    beep:(...a)=>SND.beep(...a),fx:(n,v)=>SND.fx(n,v),
    box(t,d,b){$('box').hidden=false;$('tt').textContent=t;$('ds').textContent=d;$('go').textContent=b},
    shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},
    start(S,ui){K.S=S;if(on){NET.acts=K.acts;NET.sum=()=>K.S}const h=window.claude?.hot;h?.snapshot?.(()=>K.S);if(h?.data?.ph)Object.assign(K.S,h.data);
      $('snd').onclick=()=>{snd=!snd;$('snd').textContent=snd?'소리 켬':'소리 끔'};
      $('go').onclick=()=>K.act('go');
      addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!$('box').hidden&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='INPUT'){e.preventDefault();K.act('go')}});
      ui()}};
  return K;
})();
