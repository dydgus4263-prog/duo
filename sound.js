// 모든 게임이 함께 쓰는 소리: 직접 만든 배경 음악과 효과음. 녹음 파일 없이 그 자리에서 소리를 만든다.
// net.js보다 먼저 불러온다. 진짜 시계와 진짜 난수만 써서 두 화면의 진행(락스텝)에는 영향을 주지 않는다.
window.SND=(()=>{
  const AC=window.AudioContext||window.webkitAudioContext,every=window.setInterval.bind(window),now=performance.now.bind(performance),rnd=(a=0,b=1)=>a+R()*(b-a);
  let seed=Date.now()>>>0;const R=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const game=document.documentElement.dataset.game;
  let ac=null,out,mus,sfx,dly,nz,muted=false,tense=0,force=null;
  const hz=m=>440*2**((m-69)/12);
  function build(c){
    ac=c;const cp=ac.createDynamicsCompressor();cp.threshold.value=-16;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.18;cp.connect(ac.destination);
    out=ac.createGain();out.connect(cp);mus=ac.createGain();mus.gain.value=.42;mus.connect(out);sfx=ac.createGain();sfx.gain.value=2;sfx.connect(out);
    dly=ac.createGain();const d=ac.createDelay(1),f=ac.createGain(),l=ac.createBiquadFilter();d.delayTime.value=.23;f.gain.value=.3;l.type='lowpass';l.frequency.value=2400;dly.gain.value=.28;dly.connect(d);d.connect(l);l.connect(f);f.connect(d);l.connect(out);
    nz=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const a=nz.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1}
  function wake(){if(!AC)return;try{if(!ac)build(new AC());if(ac.state!=='running')ac.resume()}catch{}}
  for(const t of ['pointerdown','touchend','keydown','click'])window.addEventListener(t,e=>{if(e.isTrusted)wake()},{capture:true,passive:true});

  /* ---------- 소리 재료 ---------- */
  const env=(t,v,a,d,to)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d);g.connect(to);return g};
  // 음: f0에서 f1로 미끄러진다
  function tone(t,f0,f1,d,type='triangle',v=.2,o={}){const s=ac.createOscillator(),to=o.to||sfx;s.type=type;s.frequency.setValueAtTime(Math.max(20,f0),t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+(o.sl||d));if(o.det)s.detune.value=o.det;
    const g=env(t,v,o.a||.004,d,to);if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.Q.value=o.q||1;l.frequency.setValueAtTime(o.lp,t);if(o.lp2)l.frequency.exponentialRampToValueAtTime(o.lp2,t+d);s.connect(l);l.connect(g)}else s.connect(g);
    if(o.vib){const q=ac.createOscillator(),h=ac.createGain();q.frequency.value=o.vib;h.gain.value=o.vd||8;q.connect(h);h.connect(s.frequency);q.start(t);q.stop(t+d+.1)}
    if(o.echo)g.connect(dly);s.start(t);s.stop(t+(o.a||.004)+d+.02)}
  // 잡음: 바람, 폭발, 북
  function noise(t,d,type,f0,f1,v=.2,o={}){const s=ac.createBufferSource(),l=ac.createBiquadFilter();s.buffer=nz;s.loop=true;l.type=type;l.Q.value=o.q||.8;l.frequency.setValueAtTime(f0,t);if(f1!==f0)l.frequency.exponentialRampToValueAtTime(f1,t+d);const g=env(t,v,o.a||.002,d,o.to||sfx);s.connect(l);l.connect(g);if(o.echo)g.connect(dly);s.start(t,R()*1.5);s.stop(t+(o.a||.002)+d+.02)}
  const arp=(t,ns,gap,d,type,v,o)=>ns.forEach((n,i)=>tone(t+i*gap,hz(n),hz(n),d,type,v,o));

  /* ---------- 효과음 ---------- */
  const FX={
    click:t=>{tone(t,900,620,.06,'triangle',.16);noise(t,.02,'highpass',3000,3000,.05)},
    tick:t=>{tone(t,1500,1300,.035,'square',.05)},
    count:t=>{tone(t,523,523,.13,'square',.1,{echo:1});tone(t,262,262,.13,'triangle',.18)},
    go:t=>{arp(t,[72,76,79,84],.045,.22,'square',.09,{echo:1});noise(t,.35,'highpass',2500,7000,.07)},
    shot:t=>{tone(t,1500,260,.08,'square',.045,{lp:3800});noise(t,.03,'highpass',4000,4000,.03)},
    gun:t=>{noise(t,.06,'bandpass',2600,700,.14);tone(t,420,90,.07,'square',.06)},
    cannon:t=>{tone(t,210,42,.3,'sine',.5);noise(t,.22,'lowpass',2600,240,.34);tone(t,700,90,.06,'square',.1)},
    rocket:t=>{noise(t,.45,'bandpass',500,2600,.2);tone(t,160,420,.35,'sawtooth',.07,{lp:1400})},
    laser:t=>{tone(t,2100,140,.55,'sawtooth',.13,{lp:5200,lp2:700,echo:1});tone(t,2120,150,.55,'square',.05);noise(t,.5,'bandpass',3600,600,.09)},
    warn:t=>{for(let i=0;i<3;i++){tone(t+i*.19,740,740,.11,'square',.08);tone(t+i*.19,494,494,.11,'sawtooth',.05)}},
    siren:t=>{for(let i=0;i<3;i++){tone(t+i*.42,330,660,.4,'sawtooth',.1,{lp:1800});tone(t+i*.42,82,82,.38,'square',.1,{lp:400})}noise(t,1.2,'lowpass',160,90,.25)},
    pop:t=>{tone(t,500,1500,.07,'sine',.24);noise(t,.03,'highpass',2500,2500,.08)},
    hit:t=>{noise(t,.06,'bandpass',1700,900,.16);tone(t,300,130,.07,'square',.07)},
    boom:t=>{noise(t,.45,'lowpass',2600,110,.5);tone(t,150,36,.38,'sine',.42);noise(t,.07,'highpass',1800,1800,.16)},
    bigboom:t=>{noise(t,1.3,'lowpass',3400,70,.75,{echo:1});tone(t,130,26,1,'sine',.6);noise(t+.12,.9,'bandpass',900,160,.3);noise(t,.09,'highpass',1500,1500,.3)},
    hurt:t=>{tone(t,620,70,.36,'sawtooth',.17,{lp:2600,lp2:300});noise(t,.2,'lowpass',1800,300,.28);tone(t+.05,310,55,.34,'square',.09)},
    brick:t=>{noise(t,.13,'bandpass',900,340,.34);noise(t+.03,.1,'highpass',2400,1600,.1);tone(t,170,80,.1,'square',.09)},
    metal:t=>{tone(t,2350,2300,.3,'triangle',.1,{echo:1});tone(t,3570,3500,.18,'sine',.07);noise(t,.03,'highpass',5000,5000,.1)},
    pick:t=>{arp(t,[76,83,88],.05,.16,'square',.07,{echo:1})},
    power:t=>{arp(t,[67,71,74,79,83,86],.045,.18,'square',.07,{echo:1});tone(t,200,800,.3,'sawtooth',.05,{lp:1800})},
    life:t=>{arp(t,[72,76,79,84,88],.07,.28,'triangle',.17,{echo:1})},
    jump:t=>{tone(t,260,720,.16,'square',.06,{lp:2600});tone(t,260,720,.16,'sine',.13)},
    step:t=>{noise(t,.045,'lowpass',900,300,.2);tone(t,120,60,.05,'sine',.16)},
    dash:t=>{noise(t,.28,'bandpass',500,3400,.26,{a:.05});tone(t,180,520,.18,'sawtooth',.05,{lp:1300})},
    whoosh:t=>{noise(t,.4,'bandpass',380,1900,.28,{a:.12,q:1.4})},
    bump:t=>{tone(t,210,70,.14,'sine',.4);noise(t,.06,'lowpass',1400,500,.24)},
    ice:t=>{tone(t,1900,1100,.07,'triangle',.18);noise(t,.05,'highpass',3200,2400,.17);tone(t,420,210,.07,'sine',.2)},
    wburst:t=>{tone(t,190,38,.3,'sine',.55);noise(t,.07,'highpass',1600,1600,.2);noise(t,.42,'bandpass',2600,380,.42,{a:.005});noise(t+.06,.55,'highpass',3200,1500,.1);for(let i=0;i<8;i++)tone(t+.1+i*.05,rnd(600,1300),rnd(1100,2300),.055,'sine',.055)},
    loot:t=>{arp(t,[79,84,88,91,96],.05,.3,'triangle',.13,{echo:1});arp(t+.02,[91,96,100,103,108],.05,.22,'sine',.05,{echo:1});noise(t,.35,'highpass',5000,9000,.045);tone(t,300,900,.14,'sine',.12)},
    splash:t=>{noise(t,.5,'bandpass',1500,420,.36,{a:.01});for(let i=0;i<5;i++)tone(t+.05+i*.055,rnd(500,1100),rnd(900,1900),.06,'sine',.07)},
    bubble:t=>{tone(t,280,760,.13,'sine',.24);tone(t+.09,420,980,.1,'sine',.15)},
    ball:t=>{tone(t,230,52,.17,'sine',.75);noise(t,.055,'bandpass',1500,700,.45);tone(t,880,200,.03,'square',.1)},
    glove:t=>{noise(t,.09,'lowpass',2100,500,.5);tone(t,170,75,.12,'sine',.42)},
    post:t=>{tone(t,1180,1160,.8,'triangle',.24,{echo:1});tone(t,2790,2750,.5,'sine',.13);tone(t,300,140,.06,'square',.18)},
    net:t=>{noise(t,.34,'bandpass',3100,1100,.3,{a:.01});noise(t+.08,.2,'highpass',4200,3000,.09)},
    whistle:t=>{for(const [o,d] of [[0,.13],[.2,.5]]){tone(t+o,2350,2350,d,'square',.07,{vib:34,vd:150,lp:5200,a:.012});tone(t+o,2410,2410,d,'sine',.08,{vib:34,vd:150,a:.012});noise(t+o,d,'bandpass',2600,2600,.04)}},
    // 관중: 함성은 밝아지고 탄식은 내려간다
    cheer:t=>{noise(t,2.6,'bandpass',700,1250,.5,{a:.16,q:.7});noise(t+.05,2.3,'bandpass',1700,2300,.24,{a:.3,q:.9});for(let i=0;i<16;i++){const f=rnd(330,760);tone(t+rnd(0,.7),f,f*rnd(1.1,1.5),rnd(.4,1),'sawtooth',.014,{a:.1,lp:1700,vib:rnd(5,8),vd:9})}for(let i=0;i<34;i++)noise(t+.3+rnd(0,1.9),.03,'bandpass',rnd(1100,2000),1200,.08)},
    ooh:t=>{noise(t,1.3,'bandpass',900,380,.44,{a:.09,q:1.1});for(let i=0;i<14;i++){const f=rnd(210,430);tone(t+rnd(0,.14),f*1.15,f*.72,rnd(.7,1.1),'sawtooth',.018,{a:.08,lp:900})}},
    hush:t=>{noise(t,2.2,'bandpass',480,620,.1,{a:.7,q:.6})},
    heart:t=>{for(const [o,v] of [[0,.55],[.17,.38]])tone(t+o,74,44,.14,'sine',v)},
    tooth:t=>{tone(t,340,190,.06,'square',.1,{lp:1600});noise(t,.035,'bandpass',1900,1300,.28);tone(t+.05,150,110,.05,'sine',.3)},
    creak:t=>{for(let i=0;i<7;i++)tone(t+i*.05+rnd(0,.02),rnd(150,210),rnd(120,170),.04,'sawtooth',.06,{lp:900,q:6})},
    growl:t=>{tone(t,74,58,.7,'sawtooth',.26,{lp:420,lp2:200,vib:23,vd:16,a:.08});noise(t,.6,'lowpass',330,150,.24,{a:.08})},
    chomp:t=>{tone(t,190,38,.24,'sine',.8);noise(t,.09,'lowpass',4200,700,.75);tone(t,900,150,.06,'square',.2);noise(t+.1,.35,'bandpass',700,180,.3);tone(t+.02,95,48,.5,'sawtooth',.2,{lp:600})},
    point:t=>{arp(t,[67,72,76,79],.07,.2,'square',.08,{echo:1});noise(t,.5,'bandpass',900,1500,.12,{a:.08})},
    right:t=>{arp(t,[79,84,88],.07,.22,'triangle',.2,{echo:1})},
    wrong:t=>{tone(t,196,185,.16,'square',.09,{lp:1500});tone(t+.17,147,131,.3,'square',.1,{lp:1300})},
    card:t=>{noise(t,.07,'bandpass',2600,1300,.22,{a:.008});tone(t+.04,520,620,.05,'triangle',.1)},
    chip:t=>{tone(t,760,240,.15,'triangle',.24);tone(t+.13,180,120,.09,'sine',.42);noise(t+.13,.035,'bandpass',1800,1200,.22)},
    wood:t=>{tone(t,1150,820,.045,'triangle',.3);tone(t,420,300,.07,'sine',.35);noise(t,.016,'bandpass',2400,2000,.28)},
    line:t=>{noise(t,.13,'bandpass',1800,3200,.15,{a:.02});tone(t,500,640,.09,'triangle',.12)},
    quack:t=>{for(const o of [0,.15])tone(t+o,330,240,.1,'sawtooth',.13,{lp:1500,q:5})},
    chirp:t=>{for(const o of [0,.09,.18])tone(t+o,1500,2500,.06,'sine',.1,{echo:1})},
    spring:t=>{tone(t,180,900,.3,'sine',.25,{vib:22,vd:60});tone(t,360,1500,.2,'triangle',.07)},
    oar:t=>{noise(t,.26,'bandpass',700,1500,.26,{a:.05});tone(t,240,130,.1,'sine',.16)},
    fall:t=>{tone(t,900,110,.6,'sine',.22,{vib:9,vd:30});noise(t+.5,.4,'bandpass',1500,420,.26)},
    crack:t=>{noise(t,.5,'bandpass',2400,500,.3);for(let i=0;i<6;i++)noise(t+rnd(0,.35),.03,'highpass',3000,2200,.24);tone(t,110,40,.5,'sawtooth',.18,{lp:500})},
    cue:t=>{tone(t,620,240,.06,'triangle',.34);noise(t,.03,'bandpass',1900,1500,.34)},
    balls:t=>{tone(t,2250,2000,.035,'sine',.3);tone(t,1350,1200,.05,'triangle',.26);noise(t,.012,'highpass',4000,4000,.24)},
    pocket:t=>{tone(t,260,90,.16,'sine',.4);for(let i=0;i<4;i++)tone(t+.12+i*.07,rnd(150,210),120,.06,'sine',.2);arp(t+.1,[79,84],.08,.2,'triangle',.12,{echo:1})},
    sizzle:t=>{noise(t,.6,'highpass',3800,5200,.13,{a:.05});tone(t,240,420,.12,'sine',.16)},
    bell:t=>{tone(t,1976,1976,.7,'sine',.17,{echo:1});tone(t,2637,2637,.45,'sine',.08)},
    swing:t=>{noise(t,.16,'bandpass',700,2500,.2,{a:.03})},
    rumble:t=>{noise(t,.9,'lowpass',240,70,.6,{a:.05});tone(t,60,38,.8,'sine',.3)},
    win:t=>{const b=[[0,67],[.13,67],[.26,67],[.39,72],[.72,70],[.9,72],[1.08,76]];for(const [o,n] of b){tone(t+o,hz(n),hz(n),.3,'square',.085,{echo:1,lp:3600});tone(t+o,hz(n-5),hz(n-5),.3,'sawtooth',.05,{lp:2200});tone(t+o,hz(n-24),hz(n-24),.26,'triangle',.2)}for(const o of [0,.39,1.08])noise(t+o,.5,'highpass',5200,7500,.09)},
    lose:t=>{[[0,67],[.2,66],[.4,65],[.6,64]].forEach(([o,n],i)=>{tone(t+o,hz(n-12),hz(n-12-(i===3?3:0)),i===3?.8:.19,'sawtooth',.11,{lp:1500,vib:i===3?6:0,vd:7})});tone(t+.6,hz(40),hz(36),.8,'triangle',.25)},
    draw:t=>arp(t,[72,71,72],.16,.24,'triangle',.18,{echo:1}),
    stage:t=>{arp(t,[60,64,67,72,76,79,84],.07,.26,'square',.07,{echo:1});noise(t+.45,.6,'highpass',4200,7200,.1);tone(t+.49,hz(48),hz(48),.5,'triangle',.28)}
  };
  const lastAt={};let busy=0,busyAt=0;
  function fx(n,v){if(!ac||muted||ac.state!=='running'||!FX[n])return;const t=now();if(t-(lastAt[n]||-99)<38)return;if(t-busyAt>120){busy=0;busyAt=t}if(++busy>7)return;lastAt[n]=t;
    if(v===undefined)FX[n](ac.currentTime+.002);else{const k=sfx;sfx=ac.createGain();sfx.gain.value=v;sfx.connect(k);try{FX[n](ac.currentTime+.002)}finally{sfx=k}}
    if(['bigboom','chomp','win','lose','stage','cheer','siren'].includes(n)){const g=mus.gain,c=ac.currentTime,d=n==='win'||n==='lose'?1.5:.5;g.cancelScheduledValues(c);g.setTargetAtTime(.16,c,.02);g.setTargetAtTime(.42,c+d,.3)}}
  // 예전 짧은 소리를 두툼하게: 게임마다 있던 beep이 이리로 온다
  function beep(a,b,d=.12,type='triangle',v=.18){if(!ac||muted||ac.state!=='running')return;const q=now();if(q-busyAt>120){busy=0;busyAt=q}if(++busy>7)return;const t=ac.currentTime+.002;
    if(type==='square'||type==='sawtooth'){tone(t,a,b,d,type,v*.62,{lp:4200,lp2:Math.max(500,b*3),echo:d>.25});tone(t,a/2,b/2,d,'triangle',v*.8);if(a>b)noise(t,Math.min(.4,d),'lowpass',Math.max(700,a*3),Math.max(120,b*1.5),v*1.1)}
    else{tone(t,a,b,d,type,v*.85,{echo:d>.12});tone(t,a*2,b*2,d*.55,'sine',v*.3);noise(t,.016,'highpass',3200,3200,v*.35)}}

  /* ---------- 배경 음악: 모두 새로 지은 곡 ---------- */
  // 한 마디 16칸. 1~9, a~f는 음계의 몇째 음(8은 한 옥타브 위 1), .은 쉼, -는 이어서
  const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],HAR=[0,2,3,5,7,8,11];
  const SONG={
    // 우주 비행: 빠르고 시원하게
    hero:{bpm:152,root:57,sc:MIN,pr:[1,6,3,7,1,6,3,7],ld:['5--5--3-5--8--7-','6-----5-3---1---','3--3--5-7--5--3-','4-----3-2-------','5--5--8-a--9--8-','6---8---a---8---','7--7--5-7--9--a-','9-------7-------'],w:'sawtooth',bs:'1.11.1.11.11.1.8',k:'x..x..x.x..x..x.',s:'....x.......x..x',h:'x.xxx.xxx.xxx.xx'},
    // 특공대: 행진하는 작은북
    march:{bpm:140,root:55,sc:MIN,pr:[1,1,6,7,1,1,4,5],ld:['1--11-3-5--55-3-','1--11-3-5---3---','6--66-5-3--33-1-','2---4---7-------','8--88-7-5--55-3-','8--88-a-c---a---','b--bb-a-8--88-6-','7---9---c-------'],w:'square',bs:'1...5...1...5.5.',k:'x...x...x...x.x.',s:'..xx..x...xxx.xx',h:'x...x...x...x...'},
    // 탱크, 공룡, 땅따먹기: 쫓고 쫓기는 느낌
    chase:{bpm:164,root:52,sc:MIN,pr:[1,7,6,5,1,7,6,5],ld:['8-8-5-8---7-8---','9-9-7-9---8-7---','8-8-6-8---a-8---','7---5---9---7---','c---a---8-a-c---','b---9---7-9-b---','a---8---6-8-a---','9-7-5-7-9-------'],w:'square',bs:'1.1.8.1.1.1.8.1.',k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...xx'},
    // 통통 튀는 협동 게임
    bounce:{bpm:126,root:60,sc:MAJ,pr:[1,5,6,4,1,5,6,4],ld:['5-3-5-8---5-3---','2-5-7---9-7-5---','8-6-8-a---8-6---','6-4-6-8-6-4-----','5-5-8-a---8-5---','9---7---5-7-9---','a---8---6-8-a---','b-a-9-8-6-4-----'],w:'square',bs:'1...5...1...5...',k:'x.......x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',stab:1,sw:.14},
    // 물풍선: 장난감 상자
    toy:{bpm:146,root:62,sc:MAJ,pr:[1,4,5,1,1,4,5,1],ld:['1.3.5.3.8.5.3.5.','6.8.6.4.6.8.b.8.','7.5.7.9.7.5.2.5.','8---5---3---1---','c.a.8.a.c---a---','b.8.6.8.b---8---','9.7.5.7.9.b.9.7.','8---8-8-8-------'],w:'bell',bs:'1...1.5.1...5...',k:'x...x...x...x...',s:'....x..x....x...',h:'..x...x...x...x.',stab:1},
    // 악어 이빨, 숨바꼭질: 살금살금
    sneak:{bpm:108,root:57,sc:HAR,pr:[1,1,4,5,1,1,4,5],ld:['1..3..5...6.5...','1..3..5.........','4..6..8...9.8...','5..7..9...7.5...','8...7...6...5...','5.6.5.3.1.......','4.6.8.6.4...6...','7...9...5.......'],w:'pizz',bs:'1.......5.......',k:'x.......x.......',s:'............x...',h:'....x.......x.x.',sw:.16},
    // 승부차기, 에어하키, 펭귄: 응원석
    arena:{bpm:132,root:58,sc:MAJ,pr:[1,4,1,5,1,4,1,5],ld:['1-1-3-5-5---3---','6-6-8-6-4---6---','5-5-3-5-8---5---','7---5---2-------','8-8-a-c-c---a---','b-b-a-8-6---8---','a---8---5---3---','5-5-6-7-9-------'],w:'brass',bs:'1..1..1.1...5.5.',k:'x...x...x...x...',s:'x.x.x...xxx.x...',h:'..x...x...x...x.',clap:1},
    // 생각하는 게임: 잔잔한 종소리
    cozy:{bpm:92,root:60,sc:MAJ,pr:[1,6,2,5,1,6,2,5],ld:['5---3---8---5---','6---8---a---8---','9---6---4---6---','7---5---9-------','c---a---8---5---','a---8---6-------','b---9---6---4---','5---7---9-------'],w:'bell',bs:'1.......5.......',k:'x.........x.....',s:'........x.......',h:'..x...x...x...x.',pad:1,sw:.12},
    // 포켓볼: 밤의 당구장
    lounge:{bpm:104,root:58,sc:MIN,pr:[1,4,7,3,6,4,5,1],ld:['5..3..5.7--.5...','4..6..8.6-------','7..9..b.9--.7...','5..7..a.7-------','6..8..a.8--.6...','4..6..b---8-----','7..9..7.5---....','8-------5.3.1...'],w:'epiano',bs:'1...3...5...6...',k:'x.........x.....',s:'....x.......x...',h:'x..xx..xx..xx..x',pad:1,sw:.3},
    // 노젓기, 산책: 물 위를 가듯
    river:{bpm:112,root:62,sc:MAJ,pr:[1,5,4,1,6,3,4,5],ld:['3---5-6-5---3---','2---5---7---5---','4---6-8-6---4---','3---1---5-------','8---6-5-6---8---','7---5---3---5---','6-5-4-6-8---6---','7---9---5-------'],w:'flute',bs:'1...5...8...5...',k:'x.......x.......',s:'....x.......x..x',h:'x.x.x.x.x.x.x.x.',arp:1}
  };
  const OF={shoot:'hero',run:'march',tank:'chase',dino:'chase',land:'chase',duo:'bounce',cook:'bounce',chick:'bounce',mini:'bounce',boat:'river',walk:'river',croc:'sneak',hide:'sneak',kick:'arena',hockey:'arena',peng:'arena',alkkagi:'arena',pool:'lounge',water:'toy',color:'toy',suika:'bounce'};
  const song=game?SONG[OF[game]||'cozy']:null;
  const N='123456789abcdef';
  const note=(s,d)=>s.root+s.sc[((d-1)%7+7)%7]+12*Math.floor((d-1)/7);
  function lead(t,m,d,w,v){const f=hz(m),o={to:mus};
    if(w==='bell'){tone(t,f,f,Math.max(.5,d),'sine',v*1.1,{...o,echo:1});tone(t,f*3,f*3,.18,'sine',v*.3,o);tone(t,f*2,f*2,.35,'triangle',v*.3,o)}
    else if(w==='pizz'){tone(t,f,f,.16,'triangle',v*1.7,o);tone(t,f*2,f*2,.06,'square',v*.25,{...o,lp:2400});noise(t,.012,'bandpass',1800,1800,v*.5,o)}
    else if(w==='flute'){tone(t,f,f,d,'sine',v*1.2,{...o,a:.03,vib:5,vd:f*.008,echo:1});tone(t,f*2,f*2,d*.8,'triangle',v*.2,{...o,a:.03})}
    else if(w==='epiano'){tone(t,f,f,d+.25,'sine',v*1.2,{...o,echo:1});tone(t,f*2,f*2,.12,'triangle',v*.45,o)}
    else if(w==='brass'){for(const q of [-7,7])tone(t,f,f,d,'sawtooth',v*.5,{...o,a:.018,det:q,lp:900,lp2:2600});tone(t,f/2,f/2,d,'square',v*.2,{...o,lp:1200})}
    else{for(const q of [-8,8])tone(t,f,f,d,w,v*.42,{...o,det:q,lp:3600,lp2:1500,echo:q>0});}}
  const DR={k:(t,v)=>{tone(t,150,42,.17,'sine',.62*v,{to:mus});noise(t,.012,'lowpass',3000,3000,.12*v,{to:mus})},s:(t,v)=>{noise(t,.13,'bandpass',2100,1500,.3*v,{to:mus,q:.5});tone(t,220,140,.08,'triangle',.18*v,{to:mus})},h:(t,v)=>noise(t,.035,'highpass',7500,7500,.1*v,{to:mus}),c:(t,v)=>{for(const o of [0,.012,.026])noise(t+o,.07,'bandpass',1400,1100,.24*v,{to:mus,q:1.1})}};
  let step=0,next=0,low=true,lvl=0;
  // low: 시작 화면이나 멈춤 화면에서는 잔잔하게, 판이 시작되면 북과 가락이 다 나온다
  function seq(s,i,t,sp,low){
    const bar=(i>>4)%8,st=i%16,pass=(i>>7)%4,ch=s.pr[bar],root=note(s,ch),sixteenth=sp;
    const calm=low||(pass===3&&bar<4&&!tense);
    if(st===0&&(s.pad||low||pass===3))for(const q of [0,2,4])tone(t,hz(note(s,ch+q)),hz(note(s,ch+q)),sixteenth*15,'triangle',.045,{to:mus,a:.12,lp:1500});
    const b=s.bs[st];if(b!=='.'&&!(low&&st%8)){const d=+b,m=root-24+(d===8?12:d===1?0:note(s,ch+d-1)-root),f=hz(m<33?m+12:m);tone(t,f,f,sixteenth*1.8,'triangle',.3,{to:mus});tone(t,f,f,sixteenth*1.5,'sawtooth',.075,{to:mus,lp:520})}
    if(!low){if(s.stab&&st%8===4)for(const q of [0,2,4])tone(t,hz(note(s,ch+q)),hz(note(s,ch+q)),.09,'square',.03,{to:mus,lp:2400});
      if((s.arp||pass===1||pass===3)&&st%2===0){const q=[0,2,4,7,4,2,7,4][st/2],m=note(s,ch+q)+(s.arp?0:12);tone(t,hz(m),hz(m),.1,'triangle',s.arp?.07:.045,{to:mus,echo:1})}
      if(!calm||st%8===0){if(s.k[st]==='x')DR.k(t,calm?.6:1);if(!calm&&s.s[st]==='x')DR[s.clap&&st%4===0&&st%8?'c':'s'](t,st%4?.5:.95);if(s.h[st]==='x')DR.h(t,st%4===2?1:.6)}
      if(bar===7&&st>=12&&pass%2)DR.s(t,.5+(st-12)*.14);if(st===0&&bar===0&&pass!==3)noise(t,.9,'highpass',5200,7200,.09,{to:mus})}
    const L=s.ld[bar],c=L[st];if(c!=='.'&&c!=='-'&&!(low&&bar%2)){let n=1;while(st+n<16&&L[st+n]==='-')n++;const m=note(s,N.indexOf(c)+1)+(!low&&pass===2&&s.root<58?12:0);lead(t,m,Math.min(1.2,n*sixteenth*.95),low?'bell':s.w,low?.07:.15)}}
  function pump(){
    const e=document.getElementById('snd');muted=!!e&&(e.type==='checkbox'?!e.checked:e.textContent.includes('끔'));
    if(!ac||!song)return;const off=muted||document.visibilityState==='hidden';
    if(ac.state!=='running')return;
    out.gain.setTargetAtTime(off?0:1,ac.currentTime,.05);if(off){next=0;return}
    const bx=document.getElementById('box'),l=force!==null?force:!!bx&&!bx.hidden;if(l!==low){low=l;step=Math.ceil(step/128)*128}
    const sp=60/(song.bpm*(1+tense*.14)*(low?.8:1))/4,c=ac.currentTime;if(next<c-.05)next=c+.06;
    while(next<c+.26){const sw=step%2?(song.sw||0)*sp:0;seq(song,step,next+sw,sp,low);next+=sp;step++}}
  every(()=>{try{pump()}catch{}},70);
  return{fx,beep,wake,tense:x=>{tense=Math.max(0,Math.min(1,x))},calm:x=>{force=x},names:Object.keys(FX),
    // 소리를 들어 보지 않고도 크기를 잴 수 있게: 시험에서만 쓴다
    async test(n,sec,lo=false){const k=[ac,out,mus,sfx,dly,nz],C=new OfflineAudioContext(1,44100*sec,44100);build(C);if(SONG[n]){const s=SONG[n],sp=60/s.bpm/4;for(let i=0;i*sp<sec-.2;i++)seq(s,i,i*sp+.02,sp,lo)}else FX[n](.02);const b=await C.startRendering();[ac,out,mus,sfx,dly,nz]=k;const a=b.getChannelData(0);let p=0,q=0;for(const x of a){p=Math.max(p,Math.abs(x));q+=x*x}return{peak:+p.toFixed(3),rms:+Math.sqrt(q/a.length).toFixed(3),a:[...a]}},songs:Object.keys(SONG)};
})();
