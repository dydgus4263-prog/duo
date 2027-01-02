// 하루에 하나씩 번갈아 나오는 미니게임. play(무대, 친구 그림, 끝났을 때)
window.MINI=(()=>{
  const NAME=['열매 받기','줄넘기'],HOW=['손가락으로 움직여 열매를 받아요. 별은 3점, 돌은 2점을 잃어요.','줄이 발밑에 올 때 화면을 눌러요. 빠르기가 자꾸 바뀌어요.'];
  const img=(s,w)=>{const i=new Image;i.src='data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+w+'" '));return i};
  function play(kind,box,pet,hat,beep,done){
    box.innerHTML='<canvas></canvas><p class="gs"></p>';const c=box.firstChild,x=c.getContext('2d'),lab=box.lastChild;
    const W=360,k=Math.min(3,devicePixelRatio||1),r=box.getBoundingClientRect(),H=Math.round(W*r.height/r.width);c.width=r.width*k;c.height=r.height*k;
    const Z=c.width/W,me={};for(const f of ['ok','happy','yuck'])me[f]=img(ART.svg('0 0 240 240',ART.pet(pet,{face:f,hat})),300);
    const fr=[0,3,4].map(i=>img(ART.food(i),120)),star=img(ART.svg('0 0 64 64',ART.star(32,34,22,'#ffc229')),120),rock=img(ART.svg('0 0 64 64','<path d="M10 50Q4 30 22 18q20-10 32 10 8 22-4 26Z" fill="#8b8597"/><path d="M20 28q8-8 16-5" stroke="#b9b3c6" stroke-width="5" fill="none" stroke-linecap="round"/>'),120);
    let t=0,last=0,sc=0,on=true,face='ok',ft=0,px=W/2,tx=px,things=[],nx=.3,pops=[],ground=H-50;
    const pop=(a,b,s,col)=>pops.push({x:a,y:b,s,t:0,col}),setF=(f,d)=>{face=f;ft=d};
    // 줄넘기
    let ph=0,sp=3.1,y=0,vy=0,lives=3,miss=0,want=3.1;
    const at=e=>{const b=c.getBoundingClientRect();return(e.clientX-b.left)/b.width*W};
    c.onpointerdown=e=>{e.preventDefault();if(kind){if(y===0){vy=430;beep(520,.05)}}else tx=at(e)};c.onpointermove=e=>{if(!kind)tx=at(e)};
    const key=e=>{if(kind){if(['Space','ArrowUp','Enter'].includes(e.code)){e.preventDefault();if(y===0)vy=430}}else if(e.code==='ArrowLeft')tx=Math.max(20,tx-34);else if(e.code==='ArrowRight')tx=Math.min(W-20,tx+34)};
    addEventListener('keydown',key);
    const LEN=20;
    function step(d){
      t+=d;if(ft>0&&(ft-=d)<=0)face='ok';
      if(!kind){
        px+=(tx-px)*Math.min(1,d*14);
        if((nx-=d)<0&&t<LEN-1){const q=Math.random(),hard=t/LEN;nx=.62-hard*.34+Math.random()*.2;things.push({k:q<.24+hard*.14?2:q<.36+hard*.14?1:0,x:26+Math.random()*(W-52),y:-30,v:150+hard*190+Math.random()*80,w:Math.random()<.3?60:0,i:Math.random()*3|0,a:Math.random()*6})}
        for(const o of things){o.y+=o.v*d;o.a+=d*3;o.q=o.x+Math.sin(o.a)*o.w*.5;if(!o.z&&o.y>ground-62&&o.y<ground+6&&Math.abs(o.q-px)<44){o.z=1;if(o.k===2){sc=Math.max(0,sc-2);setF('yuck',.6);pop(o.q,o.y,'-2','#8b8597');beep(140,.15)}else{const g=o.k?3:1;sc+=g;setF('happy',.4);pop(o.q,o.y,'+'+g,'#d2355a');beep(g>1?880:620,.07)}}}
        things=things.filter(o=>!o.z&&o.y<H+40);if(t>=LEN)end();
      }else{
        // ph가 한 바퀴 돌 때마다 줄이 발밑을 지난다. 바퀴마다 빠르기가 달라진다
        const was=ph;sp+=(want-sp)*Math.min(1,d*3);ph+=sp*d;if(y>0||vy>0){y+=vy*d;vy-=1500*d;if(y<=0){y=0;vy=0}}
        if(Math.floor(was/6.283)<Math.floor(ph/6.283)){
          if(y>9){sc+=2;setF('happy',.3);pop(px,ground-130,'+2','#d2355a');beep(660+sc*6,.06)}else{lives--;setF('yuck',.7);pop(px,ground-130,'앗!','#8b8597');beep(130,.2);if(!lives)return end()}
          want=Math.min(8.2,3.4+t*.13)*(.72+Math.random()*.62);
        }
        if(t>40)end();
      }
    }
    function draw(){
      x.setTransform(Z,0,0,Z,0,0);x.fillStyle=kind?'#bff0d4':'#bfe9fb';x.fillRect(0,0,W,H);x.fillStyle=kind?'#8fd9a8':'#8ed27b';x.fillRect(0,ground,W,H-ground);
      const s=122,rope=f=>{const a=ph,up=-Math.cos(a),front=Math.sin(a)<0;if(front!==f)return;x.strokeStyle='#d2355a';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(24,ground-62);x.quadraticCurveTo(W/2,ground-62-up*(up>0?230:136),W-24,ground-62);x.stroke()};
      if(kind){x.fillStyle='#6e3d1f';x.fillRect(18,ground-70,12,74);x.fillRect(W-30,ground-70,12,74);rope(false)}
      x.fillStyle='#0002';x.beginPath();x.ellipse(px,ground+4,36-y*.1,7,0,0,7);x.fill();
      x.drawImage(me[face],px-s/2,ground-s*.9-y+4,s,s);
      if(kind)rope(true);
      for(const o of things)x.drawImage(o.k===2?rock:o.k?star:fr[o.i],o.q-19,o.y-19,38,38);
      x.textAlign='center';x.font='26px Jua';for(const p of pops){x.globalAlpha=Math.max(0,1-p.t/.7);x.fillStyle=p.col;x.fillText(p.s,p.x,p.y-p.t*46)}x.globalAlpha=1;pops=pops.filter(p=>(p.t+=1/60)<.7);
      if(t<0){x.fillStyle='#24161a';x.font='72px Jua';x.fillText(Math.ceil(-t),W/2,H*.4)}
      lab.textContent=sc+'점'+(kind?', 기회 '+lives+'번':', '+Math.max(0,Math.ceil(LEN-Math.max(0,t)))+'초');
    }
    function end(){if(!on)return;on=false;removeEventListener('keydown',key);draw();setTimeout(()=>done(sc),700)}
    t=-3;const go=n=>{if(!on||!c.isConnected){on=false;removeEventListener('keydown',key);return}const d=Math.min(.04,(n-(last||n))/1000);last=n;if(t<0)t+=d;else step(d);draw();requestAnimationFrame(go)};requestAnimationFrame(go);
    return{peek:()=>({t,sc,ph,y}),quit(){on=false;removeEventListener('keydown',key)}};
  }
  return{NAME,HOW,play};
})();
