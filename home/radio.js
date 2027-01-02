// 차 안 라디오: 직접 지은 노래 네 곡을 그 자리에서 연주한다. 건반, 기타, 베이스, 북, 가락을 마디마다 미리 예약한다
const hz=m=>440*2**((m-69)/12);
// 화음은 마디마다 하나, 가락은 한 마디를 여덟로 나눈 칸(0은 쉼). a는 1절, b는 후렴
const C={F:[53,[57,60,64,67]],G:[43,[59,62,65,69]],Em:[52,[55,59,62,67]],Am:[45,[55,60,64,67]],Cj:[48,[55,59,64,67]],Dm:[50,[57,60,65,69]],E7:[40,[56,59,62,68]],A7:[45,[55,61,64,67]],Gs:[43,[60,62,65,69]],Bb:[46,[57,62,65,69]],Fm:[53,[56,60,63,67]],
  D:[50,[57,62,66,69]],Gj:[43,[59,62,66,71]],Bm:[47,[57,62,66,69]],A:[45,[57,61,64,69]],E_:[52,[55,59,64,66]]};
const SONG=[
  {n:'바다로 가는 길',bpm:106,kit:'city',lead:'soft',
   a:['F','G','Em','Am','F','G','Cj','Cj'],am:[[81,0,79,81,0,84,0,79],[0,0,74,76,79,0,76,0],[79,0,76,79,0,83,0,79],[0,0,72,74,76,0,72,0],[69,0,72,76,0,74,0,72],[71,0,74,79,0,77,0,74],[76,0,0,72,0,74,76,0],[72,0,0,0,0,0,67,69]],
   b:['Am','Em','F','Cj','Dm','Em','F','Gs'],bm:[[84,0,0,83,0,79,0,76],[79,0,0,0,0,74,76,79],[81,0,0,79,0,76,0,72],[76,0,0,0,0,0,72,74],[77,0,76,77,0,81,0,77],[79,0,76,79,0,83,0,79],[81,0,84,0,86,0,84,0],[83,0,79,0,0,0,79,81]]},
  {n:'노을빛 국도',bpm:96,kit:'city',lead:'bright',
   a:['Dm','G','Cj','Am','Dm','G','Cj','A7'],am:[[0,77,76,77,81,0,79,77],[74,0,0,0,0,71,74,77],[0,76,74,76,79,0,76,74],[72,0,0,0,0,0,69,72],[0,74,72,74,77,0,81,0],[83,0,81,79,0,77,0,74],[76,0,0,79,0,0,76,0],[73,0,0,0,76,0,79,0]],
   b:['F','Fm','Em','A7','Dm','Gs','Cj','Cj'],bm:[[84,0,81,0,79,81,0,84],[0,80,0,84,0,87,0,84],[83,0,79,0,76,79,0,83],[85,0,0,0,81,0,79,0],[81,0,77,0,74,77,0,81],[79,0,0,77,0,76,0,74],[72,0,0,0,76,0,79,0],[84,0,0,0,0,0,0,0]]},
  {n:'별 보러 가는 밤',bpm:76,kit:'lofi',lead:'bell',
   a:['F','Em','Dm','Cj','Bb','Am','Gs','Cj'],am:[[72,0,0,76,0,0,79,0],[76,0,0,0,74,0,71,0],[69,0,0,72,0,0,77,0],[76,0,0,0,0,0,0,0],[74,0,0,77,0,0,81,0],[79,0,0,0,76,0,72,0],[74,0,76,0,77,0,74,0],[72,0,0,0,0,0,0,0]],
   b:['Dm','Em','F','G','Em','Am','Dm','Gs'],bm:[[77,0,0,0,81,0,0,0],[79,0,0,76,0,0,74,0],[76,0,0,0,72,0,0,0],[74,0,0,79,0,0,0,0],[83,0,0,0,79,0,0,0],[76,0,0,84,0,0,0,0],[81,0,79,0,77,0,74,0],[79,0,0,0,0,0,0,0]]},
  {n:'김밥 싸서 소풍',bpm:122,kit:'folk',lead:'whistle',
   a:['D','A','Bm','Gj','D','A','Gj','A'],am:[[74,0,78,0,81,0,78,81],[83,0,81,0,76,0,0,0],[78,0,81,0,86,0,81,78],[79,0,78,0,74,0,0,0],[74,76,78,0,81,0,78,0],[76,0,81,0,73,0,76,0],[79,0,78,0,76,0,74,0],[76,0,0,0,0,0,69,73]],
   b:['Gj','A','D','Bm','Gj','A','D','D'],bm:[[83,0,83,86,0,83,0,79],[81,0,81,85,0,81,0,76],[78,0,78,81,0,86,0,81],[78,0,0,0,74,0,76,78],[79,0,83,0,86,0,83,0],[85,0,81,0,76,0,81,0],[86,0,0,81,0,78,0,81],[74,0,0,0,0,0,0,0]]}];
let ac,out,send,nz,on=false,k=-1,bar=0,at=0,timer=0;
function build(c){ac=c;out=ac.createGain();out.gain.value=0;const cp=ac.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=3;out.connect(cp);cp.connect(ac.destination);
  nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=ac.createBuffer(2,ac.sampleRate*1.7,ac.sampleRate);for(let q=0;q<2;q++){const a=ir.getChannelData(q);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3.2}const cv=ac.createConvolver();cv.buffer=ir;send=ac.createGain();send.gain.value=.32;send.connect(cv);cv.connect(out)}
const env=(t,v,a,d,wet=.3)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);g.connect(out);if(wet){const s=ac.createGain();s.gain.value=wet;g.connect(s);s.connect(send)}return g};
function osc(t,f,type,d,to,det=0){const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d+.05);return o}
const lp=(f,to,q=.7)=>{const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=f;l.Q.value=q;l.connect(to);return l};
// 전기 건반: 사인 둘과 짧게 울리는 높은 배음
function ep(t,m,v,d){const g=env(t,v,.006,d,.5),f=hz(m);osc(t,f,'sine',d,g);const h=ac.createGain();h.gain.setValueAtTime(.5,t);h.gain.exponentialRampToValueAtTime(.02,t+.5);h.connect(g);osc(t,f*2,'sine',d,h,4);const b=ac.createGain();b.gain.setValueAtTime(.18,t);b.gain.exponentialRampToValueAtTime(.001,t+.16);b.connect(g);osc(t,f*7,'sine',.2,b)}
function pluck(t,m,v,d=.5){const g=env(t,v,.003,d,.35),l=lp(2600,g,1);l.frequency.setValueAtTime(3400,t);l.frequency.exponentialRampToValueAtTime(500,t+d*.8);osc(t,hz(m),'triangle',d,l);osc(t,hz(m),'sawtooth',d,l,6)}
function bass(t,m,v,d){const g=env(t,v,.008,d,0),l=lp(620,g);osc(t,hz(m),'triangle',d,l);osc(t,hz(m),'sawtooth',d,lp(320,g))}
function pad(t,m,d){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.014,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d*1.15);g.connect(out);g.connect(send);const l=lp(1100,g);for(const q of [-9,8])osc(t,hz(m),'sawtooth',d*1.15,l,q)}
function lead(t,m,v,d,k){const f=hz(m);if(k==='bell'){const g=env(t,v*.9,.004,Math.max(d,1.1),.8);osc(t,f,'sine',1.4,g);const h=env(t,v*.25,.002,.4,.5);osc(t,f*3.01,'sine',.5,h);return}
  const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+d*.6);g.gain.linearRampToValueAtTime(.0001,t+d+.08);g.connect(out);const s=ac.createGain();s.gain.value=.6;g.connect(s);s.connect(send);
  const l=lp(k==='bright'?2600:1900,g),o=osc(t,f,k==='whistle'?'sine':'triangle',d+.1,l),p=k==='whistle'?null:osc(t,f,'sawtooth',d+.1,(()=>{const q=ac.createGain();q.gain.value=k==='bright'?.3:.14;q.connect(l);return q})(),7);const w=ac.createOscillator(),x=ac.createGain();w.frequency.value=5.3;x.gain.setValueAtTime(0,t);x.gain.linearRampToValueAtTime(f*.006,t+Math.min(d,.35));w.connect(x);x.connect(o.frequency);if(p)x.connect(p.frequency);w.start(t);w.stop(t+d+.12)}
function hit(t,d,type,f,v){const s=ac.createBufferSource(),l=ac.createBiquadFilter();s.buffer=nz;l.type=type;l.frequency.value=f;s.connect(l);l.connect(env(t,v,.001,d,.12));s.start(t,Math.random()*.5,d+.1)}
function kick(t,v){const g=env(t,v,.002,.2,0),o=osc(t,120,'sine',.25,g);o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(44,t+.1)}
const snare=(t,v)=>{hit(t,.15,'bandpass',1900,v);osc(t,190,'triangle',.08,env(t,v*.5,.001,.08,0))},hat=(t,v,d=.035)=>hit(t,d,'highpass',7800,v);
// 한 마디를 예약한다. 네 대목(전주, 1절, 후렴, 1절)을 돌고 다음 곡으로 넘어간다
function play(S,n,t0){const e=30/S.bpm,sec=Math.floor(n/8),i=n%8,hook=sec===2,[root,ch]=C[(hook?S.b:S.a)[i]],mel=(hook?S.bm:S.am)[i],sw=S.kit==='lofi'?.16:S.kit==='city'?.05:0,T=j=>t0+(j+(j%2?sw:0))*e,full=sec>0;
  if(S.kit==='folk'){for(const j of [0,1,3,4,5,7])pluck(T(j),ch[[0,2,3,1,2,3][[0,1,3,4,5,7].indexOf(j)]]+12,.05);ch.forEach((m,q)=>pluck(T(0)+q*.012,m,.035,1))}
  else if(S.kit==='lofi'){ch.forEach((m,q)=>ep(T(0)+q*.02,m,.045,2.2));ch.slice(1).forEach(m=>ep(T(5),m,.022,1))}
  else{for(const [j,v] of [[0,.04],[3,.032],[6,.026]])ch.forEach((m,q)=>ep(T(j)+q*.006,m,v,.7));if(full)for(const j of [2,5,7])pluck(T(j),ch[j%4]+12,.02,.18)}
  if(hook||sec===3)ch.slice(0,3).forEach(m=>pad(t0,m+(hook?12:0),8*e));
  const r=root<41?root+12:root-(root>49?12:0);if(S.kit==='lofi'){bass(T(0),r,.15,e*3);bass(T(5),r+7,.1,e*1.5)}else for(const [j,q,d] of [[0,0,1.3],[3,0,.8],[4,7,1],[6,12,.8],[7,7,.6]])bass(T(j),r+q,j?.1:.14,e*d);
  if(full||i>3){const k=S.kit==='lofi'?[0,5]:S.kit==='folk'?[0,4]:[0,3,4];for(const j of k)kick(T(j),j?.2:.26);if(S.kit==='folk')for(const j of [2,6])hit(T(j),.06,'bandpass',2600,.07);else for(const j of [2,6])snare(T(j),S.kit==='lofi'?.07:.1);for(let j=0;j<8;j++)hat(T(j),j%2?.035:.018,S.kit==='city'&&j===7?.12:.035);if(i===7&&full)for(const j of [5,6.5,7])snare(T(Math.floor(j))+(j%1)*e,.05)}
  if(full)mel.forEach((m,j)=>{if(!m)return;let d=1;while(j+d<8&&!mel[j+d])d++;const len=Math.min(d,3.2)*e*.92;lead(T(j),m,sec===3?.062:.055,len,S.lead);if(sec===3&&j%2===0){const c=ch.map(x=>x+12).filter(x=>x<m-2).pop();if(c)lead(T(j),c,.02,len,S.lead)}});
  else if(i>5)[0,2,4,6].forEach((j,q)=>ep(T(j),ch[q]+12,.03,.8));
  return 8*e}
function tick(){if(!on||!ac)return;if(at<ac.currentTime-.3){at=ac.currentTime+.1}while(at<ac.currentTime+.7){const S=SONG[k];at+=play(S,bar,at);if(++bar>=32){bar=0;k=(k+1)%SONG.length;at+=.6;api.onsong?.(SONG[k].n)}}}
const api={get on(){return on},title:()=>SONG[Math.max(0,k)].n,
  start(c){if(!c)return;if(!ac)build(c);if(on)return;on=true;if(k<0)k=Math.floor(Math.random()*SONG.length);at=ac.currentTime+.15;out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(1.5,ac.currentTime,.25);timer=setInterval(tick,150);tick()},
  stop(){if(!on)return;on=false;clearInterval(timer);out.gain.setTargetAtTime(0,ac.currentTime,.12)},
  next(){if(!on)return;out.gain.cancelScheduledValues(ac.currentTime);const old=out;old.gain.setTargetAtTime(0,ac.currentTime,.06);build(ac);out.gain.setTargetAtTime(1.5,ac.currentTime+.1,.1);k=(k+1)%SONG.length;bar=0;at=ac.currentTime+.25;tick()}};
export default api;
