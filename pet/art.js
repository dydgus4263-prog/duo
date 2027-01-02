// 둘이 키우기의 그림. 전부 직접 그린 SVG이고, 같은 몸에 종류(4)와 어른 성격(4), 표정, 모자를 겹쳐 그린다.
window.ART=(()=>{
  const INK='#24161a';
  // 몸, 어두운 곳, 배, 볼
  const PAL=[['#86d39a','#55ad73','#e4f7dc','#ff9aa5'],['#c9c6f5','#9f99e0','#f6f3ff','#ff9ec0'],['#ffb454','#ee8b2c','#ffebc2','#ff7f6b'],['#72c6ee','#3f9fd2','#dff4ff','#ff9ab4']];
  const SHINY=['#ff9fc0','#e46a96','#ffe6ef','#ff6d92'];
  const pal=(sp,sh)=>sh?SHINY:PAL[sp];
  const star=(x,y,r,f)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return`<path d="${d}Z" fill="${f}" stroke="${f}" stroke-width="${r*.35}" stroke-linejoin="round"/>`};
  const heart=(x,y,k,f)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-16-2-10-13-4-11-1-10 0-6 0-6S1-10 4-11C10-13 16-2 0 9Z" fill="${f}"/>`;

  function egg(sp,warm){const c=['#fff3d6','#ffd98a','#ff9aa5'];
    return`<g class="bob"><ellipse cx="120" cy="150" rx="58" ry="72" fill="${c[0]}"/><path d="M64 168q14-16 28 0t28 0 28 0 28 0q-8 54-56 54t-56-54Z" fill="${c[1]}"/>${heart(120,122,1.7,c[2])}<circle cx="88" cy="112" r="7" fill="${c[1]}"/><circle cx="152" cy="106" r="5" fill="${c[1]}"/><circle cx="146" cy="142" r="6" fill="${c[1]}"/>${warm?`<path d="M92 92l12 10 10-12 12 13 11-11 10 9" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`:''}</g>`}

  // face: happy, ok, sad, sleep, sick, eat, yuck
  function face(x,y,w,f,big,cheek){
    const e=big?8.5:7.5,l=x-w,r=x+w;let s=`<g fill="${cheek}"><ellipse cx="${l-11}" cy="${y+15}" rx="10" ry="7"/><ellipse cx="${r+11}" cy="${y+15}" rx="10" ry="7"/></g>`;
    const line=d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const arc=(k,h)=>line(`M${k-8} ${y+(h>0?3:-2)}q8 ${-h} 16 0`);
    if(f==='happy')s+=arc(l,13)+arc(r,13);
    else if(f==='sleep')s+=arc(l,-9)+arc(r,-9);
    else if(f==='yuck')s+=line(`M${l-7} ${y-6}l11 6-11 6M${r+7} ${y-6}l-11 6 11 6`);
    else s+=`<g class="blink">`+[l,r].map(k=>`<ellipse cx="${k}" cy="${y}" rx="${e}" ry="${e*1.15}" fill="${INK}"/><circle cx="${k+3}" cy="${y-3.5}" r="${e*.36}" fill="#fff"/>`).join('')+'</g>';
    if(f==='sad'||f==='sick')s+=line(`M${l-9} ${y-15}l13-4M${r+9} ${y-15}l-13-4`);
    const m=y+15;
    s+=f==='happy'||f==='eat'?`<path d="M${x-10} ${m-3}h20q-1 14-10 14t-10-14Z" fill="#a3213f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`:f==='sad'||f==='sick'?line(`M${x-8} ${m+5}q8-9 16 0`):f==='yuck'?line(`M${x-11} ${m+3}q5-6 10 0t10 0`)+`<path d="M${x-2} ${m+4}v6q5 6 9 0v-7Z" fill="#ff6d92"/>`:f==='sleep'?`<ellipse cx="${x}" cy="${m+2}" rx="5" ry="6" fill="#a3213f"/>`:line(`M${x-8} ${m}q4 6 8 0q4 6 8 0`);
    return s;
  }
  const HATS={
    h1:'<ellipse cx="0" cy="4" rx="50" ry="12" fill="#e9b949"/><path d="M-28 2q0-34 28-34T28 2Z" fill="#f6d06f"/><path d="M-28 2q28 10 56 0v-9q-28 9-56 0Z" fill="#d2355a"/>',
    h2:'<path d="M0-6q-34-24-36 0t36 8q34 16 36-8T0-6Z" fill="#ff5f8d"/><circle cy="-3" r="9" fill="#d2355a"/>',
    h3:'<path d="M-38 4q0-44 38-44T38 4Z" fill="#2f63d6"/><rect x="-43" y="-6" width="86" height="17" rx="8" fill="#dfe8ff"/><circle cy="-42" r="11" fill="#dfe8ff"/>',
    h4:'<g transform="translate(26 -2)"><g fill="#fff"><circle cy="-13" r="9"/><circle cx="12" cy="-4" r="9"/><circle cx="8" cy="10" r="9"/><circle cx="-8" cy="10" r="9"/><circle cx="-12" cy="-4" r="9"/></g><circle r="8" fill="#ffc229"/></g>',
    h5:'<path d="M-25 6 0-54 25 6Q0 14-25 6Z" fill="#8a4fc0"/><path d="M-17-13q17 9 30-7l4 12Q2 4-22 0Z" fill="#ffd931"/><circle cy="-54" r="9" fill="#ff6d92"/>',
    h6:'<path d="M-28 5v-22q-20-4-15-20 7-14 22-8 7-13 21-13t21 13q15-6 22 8 5 16-15 20V5Z" fill="#fff"/><path d="M-28 5v-11h56V5Z" fill="#dcd5ea"/>',
    h7:'<path d="M-56 44Q-64-22 0-22T56 44" fill="none" stroke="#24161a" stroke-width="9"/><rect x="-69" y="28" width="22" height="38" rx="10" fill="#d2355a"/><rect x="47" y="28" width="22" height="38" rx="10" fill="#2f63d6"/>',
    h8:'<path d="M-32 6-38-32-17-16 0-42 17-16 38-32 32 6Z" fill="#ffc229" stroke="#ffc229" stroke-width="5" stroke-linejoin="round"/><circle cy="-8" r="7" fill="#d2355a"/><circle cx="-20" cy="-4" r="4.5" fill="#2f63d6"/><circle cx="20" cy="-4" r="4.5" fill="#2f63d6"/>'};
  // p: {st,sp,f,sh}
  function pet(p,o={}){
    if(!p.st)return egg(0,p.xp>=50);
    const [b,d,l,ck]=pal(p.sp,p.sh),F=o.face||'ok',A=p.st===3,form=A?p.f:-1;
    const rx=[0,50,55,form===0?80:form===3?57:65][p.st],ry=[0,46,60,form===0?70:form===3?76:70][p.st],cx=120,base=214,cy=base-ry,top=cy-ry;
    let back='',mid='',front='';
    // 발과 팔
    if(p.st>1){back+=`<ellipse cx="${cx-rx*.45}" cy="${base-1}" rx="17" ry="11" fill="${d}"/><ellipse cx="${cx+rx*.45}" cy="${base-1}" rx="17" ry="11" fill="${d}"/>`;
      const ay=cy+12;back+=`<g class="arm" style="transform-origin:${cx-rx+6}px ${ay}px"><ellipse cx="${cx-rx-5}" cy="${ay}" rx="12" ry="20" fill="${d}" transform="rotate(32 ${cx-rx-5} ${ay})"/></g><g class="arm r" style="transform-origin:${cx+rx-6}px ${ay}px"><ellipse cx="${cx+rx+5}" cy="${ay}" rx="12" ry="20" fill="${d}" transform="rotate(-32 ${cx+rx+5} ${ay})"/></g>`}
    const k=.72+p.st*.13;
    // 종류별 몸과 머리 장식
    if(p.sp===0){back+=`<g class="sway" style="transform-origin:${cx}px ${top+6}px"><g transform="translate(${cx} ${top+6}) scale(${k})"><path d="M0 4v-26" stroke="${d}" stroke-width="8" stroke-linecap="round"/><path d="M0-20Q-44-20-44-54-4-56 0-20Z" fill="#4fae62"/><path d="M0-20Q40-16 46-50 6-58 0-20Z" fill="#79cf7f"/></g></g>`;mid+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${b}"/>`}
    if(p.sp===1){let q='';for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.3;q+=`<circle cx="${(cx+Math.cos(a)*rx*.8).toFixed(1)}" cy="${(cy+Math.sin(a)*ry*.8).toFixed(1)}" r="${(rx*.34).toFixed(1)}"/>`}mid+=`<g fill="${b}">${q}<ellipse cx="${cx}" cy="${cy}" rx="${rx*.9}" ry="${ry*.9}"/></g>`;back+=`<g fill="${d}"><circle cx="${cx-rx*.62}" cy="${top+10}" r="${16*k}"/><circle cx="${cx+rx*.62}" cy="${top+10}" r="${16*k}"/></g>`}
    if(p.sp===2){back+=`<g class="sway" style="transform-origin:${cx}px ${top+6}px"><path d="M${cx} ${top+8}q-3-18 10-${26*k|0}" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/>${star(cx+12,top-24*k,13*k,'#ffd931')}</g><path d="M${cx-rx*.86} ${top+34}l-8-${34*k|0} ${34*k|0} 12ZM${cx+rx*.86} ${top+34}l8-${34*k|0}-${34*k|0} 12Z" fill="${d}" stroke="${d}" stroke-width="10" stroke-linejoin="round"/>`;mid+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${b}"/>`}
    if(p.sp===3){back+=`<path d="M${cx-rx+6} ${cy-16}q-30-16-32 8 14 16 34 10ZM${cx+rx-6} ${cy-16}q30-16 32 8-14 16-34 10Z" fill="${d}"/>`;mid+=`<path d="M${cx+4} ${top-26*k}C${cx+4} ${top+4} ${cx+rx} ${cy-ry*.7} ${cx+rx} ${cy}A${rx} ${ry} 0 0 1 ${cx-rx} ${cy}C${cx-rx} ${cy-ry*.7} ${cx-12} ${top+8} ${cx+4} ${top-26*k}Z" fill="${b}"/><path d="M${cx-rx*.55} ${cy-ry*.45}q7-16 19-22" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>`}
    mid+=`<ellipse cx="${cx}" cy="${base-ry*.42}" rx="${rx*.58}" ry="${ry*.4}" fill="${l}"/>`;
    // 어른 성격
    const fy=cy-ry*(p.st===1?.02:.16),ew=p.st===1?20:form===0?27:23;
    if(form===0)front+=`<path d="M${cx-26} ${fy+36}q26 15 52 0l-5 33q-21 14-42 0Z" fill="#fff"/>${heart(cx,fy+57,.8,'#d2355a')}`;
    if(form===1){back=`<path class="tail" d="M${cx+rx-10} ${base-16}q46 2 36-34-4-14-15-5" fill="none" stroke="${d}" stroke-width="14" stroke-linecap="round"/>`+back;front+=`<path d="M${cx-rx*.86} ${fy-20}q${rx*.86} -22 ${rx*1.72} 0l3 12q-${rx*.86}-22-${rx*1.78} 0Z" fill="#d2355a"/>${star(cx,fy-25,6.5,'#ffd931')}`}
    if(form===2)front+=`<path d="M${cx} ${fy+44}l-25-13v27ZM${cx} ${fy+44}l25-13v27Z" fill="#8a4fc0" stroke="#8a4fc0" stroke-width="5" stroke-linejoin="round"/><circle cx="${cx}" cy="${fy+44}" r="7" fill="#ffd931"/>`;
    let post='';
    if(form===2)post=`<g fill="#ffffff40" stroke="#8a4fc0" stroke-width="4.5"><circle cx="${cx-ew}" cy="${fy}" r="16"/><circle cx="${cx+ew}" cy="${fy}" r="16"/><path d="M${cx-ew+16} ${fy-2}q${ew-16}-5 ${2*ew-32} 0" fill="none"/></g>`;
    if(form===3){front+=`<path d="M${cx-rx*.72} ${fy+34}q${rx*.72} 22 ${rx*1.44} 0l2 11q-${rx*.74} 24-${rx*1.48} 0Z" fill="#ff5f8d"/><path d="M${cx+14} ${fy+48}l20 30-15 3-13-28Z" fill="#d2355a"/>`;post=`<path d="M${cx-ew-7} ${fy-7}l-8-6M${cx-ew-9} ${fy-1}l-9-2M${cx+ew+7} ${fy-7}l8-6M${cx+ew+9} ${fy-1}l9-2" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`}
    const hk=[0,.8,.92,form===0?1.1:1][p.st],hat=HATS[o.hat]?`<g transform="translate(${cx} ${top+(o.hat==='h7'?16:p.sp===3?4:9)}) scale(${hk})"${o.hat==='h7'?'':` class="hat"`}>${HATS[o.hat]}</g>`:'';
    const dirt=o.dirty?`<g fill="#7a5a3a" opacity=".55"><ellipse cx="${cx-rx*.5}" cy="${cy+ry*.3}" rx="11" ry="7"/><ellipse cx="${cx+rx*.55}" cy="${cy+ry*.1}" rx="8" ry="6"/><ellipse cx="${cx+rx*.2}" cy="${base-14}" rx="10" ry="6"/><circle cx="${cx-rx*.35}" cy="${top+22}" r="5"/></g>`:'';
    const ill=o.face==='sick'?`<path d="M${cx+8} ${fy+19}l30 10" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M${cx+22} ${fy+24}l16 5" stroke="#d2355a" stroke-width="5" stroke-linecap="round"/>`:'';
    const sp=p.sh?`<g class="tw">${star(cx-rx-16,top+10,6,'#ffd931')}${star(cx+rx+18,top+34,5,'#ffd931')}${star(cx+rx-2,top-12,4,'#fff')}</g>`:'';
    return`<g class="bob">${back}${mid}${dirt}${front}${face(cx,fy,ew,F,p.st===1,ck)}${post}${ill}${hat}${sp}</g>`;
  }
  const svg=(v,c,x='')=>`<svg viewBox="${v}" ${x} aria-hidden="true">${c}</svg>`;

  /* ---------- 밥 ---------- */
  const FOOD=[
    '<path d="M32 18c-10-7-24-1-23 15 1 13 10 23 17 22 3 0 4-2 6-2s3 2 6 2c7 1 16-9 17-22 1-16-13-22-23-15Z" fill="#e5383b"/><path d="M32 18q0-9 5-13" stroke="#6b3f1d" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M36 12q9-9 17-3-8 9-17 3Z" fill="#55ad73"/><path d="M17 28q2-6 7-7" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>',
    '<path d="M32 7q6 0 10 7l14 26q5 14-9 15H17Q3 54 8 40l14-26q4-7 10-7Z" fill="#fff" stroke="#d8d2e6" stroke-width="3"/><rect x="21" y="35" width="22" height="20" rx="2" fill="#24362c"/><circle cx="27" cy="26" r="2.4" fill="#24161a"/><circle cx="37" cy="26" r="2.4" fill="#24161a"/>',
    '<path d="M20 20h24l3 9v26q0 4-4 4H21q-4 0-4-4V29Z" fill="#eaf4ff"/><path d="M17 36h30v13H17Z" fill="#2f63d6"/><rect x="22" y="7" width="20" height="13" rx="3" fill="#4f86e8"/><path d="M28 42q4 5 8 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
    '<path d="M14 54Q16 26 34 20q12 0 12 12Q38 48 14 54Z" fill="#ff8a33" stroke="#ff8a33" stroke-width="5" stroke-linejoin="round"/><path d="M40 20q-2-12 4-15 3 6 1 11 7-7 14-4-2 8-12 9 7 1 8 6-8 3-13-3Z" fill="#55ad73"/><path d="M27 32l7 5M21 43l7 4" stroke="#d9641a" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M16 20q16-9 32 0l7 29q-23 12-46 0Z" fill="#ffd66b"/><path d="M16 20q16-9 32 0l2 9q-5 6-9 0-5 7-10 0-5 5-9 0-4 4-8-1Z" fill="#8a4a1f"/><ellipse cx="32" cy="53" rx="28" ry="5" fill="#dfe8ff"/><circle cx="32" cy="12" r="6" fill="#e5383b"/>',
    '<path d="M8 42Q10 22 34 14q20-5 22 8 1 18-22 28-22 8-26-8Z" fill="#8d3b62"/><path d="M29 17q20-7 24 5 2 12-14 22-12-10-10-27Z" fill="#ffc94d"/><path d="M36 10q-4-5 0-8M46 9q-4-5 0-8" stroke="#c9b9c0" stroke-width="3" fill="none" stroke-linecap="round"/>'];
  const food=i=>svg('0 0 64 64',FOOD[i]);

  /* ---------- 방 (가로 400, 바닥선이 y=400, 아래 끝이 y=520) ---------- */
  const WALL={w0:['#ffe1c7','#ffd2ae','#d99a68','#c98754'],w1:['#cdefdd','#b9e5cd','#e0b184','#cf9d6d'],w2:['#cfe9fb','#bcdff7','#d7b48e','#c5a078'],w3:['#ffd9e4','#ffc8d8','#e7c39c','#d8b088'],w4:['#3a3470','#332d64','#7a5aa8','#6a4b98']};
  const FUR={
    f5:'<g transform="translate(22 232)"><rect width="92" height="176" rx="8" fill="#9a5b32"/><path d="M9 10h74v44H9ZM9 64h74v44H9ZM9 118h74v46H9Z" fill="#6e3d1f"/><path d="M14 22h10v32H14Z" fill="#d2355a"/><path d="M26 16h9v38h-9Z" fill="#2f63d6"/><path d="M37 24h11v30H37Z" fill="#ffd931"/><path d="m54 54 8-34 9 2-8 32Z" fill="#55ad73"/><path d="M16 74h9v34h-9Z" fill="#8a4fc0"/><path d="M27 80h12v28H27Z" fill="#ff8fae"/><circle cx="62" cy="94" r="14" fill="#7cd6f0"/><path d="M56 108h12" stroke="#fff" stroke-width="5"/><path d="M14 130h28v34H14Z" fill="#ffb454"/><path d="M46 138h30v26H46Z" fill="#cfe9fb"/></g>',
    f6:'<g transform="translate(238 150)"><rect width="74" height="62" rx="6" fill="#ffc229"/><rect x="7" y="7" width="60" height="48" fill="#cfe9fb"/><ellipse cx="22" cy="21" rx="4" ry="11" fill="#fff"/><ellipse cx="31" cy="21" rx="4" ry="11" fill="#fff"/><circle cx="26" cy="41" r="14" fill="#fff"/><circle cx="41" cy="31" r="5" fill="#8a5429"/><circle cx="57" cy="31" r="5" fill="#8a5429"/><circle cx="49" cy="42" r="14" fill="#a86b3c"/><g fill="#24161a"><circle cx="22" cy="40" r="2"/><circle cx="30" cy="40" r="2"/><circle cx="45" cy="41" r="2"/><circle cx="53" cy="41" r="2"/></g><path d="M7 55h60" stroke="#ffc229" stroke-width="4"/></g>',
    f8:'<g transform="translate(262 272)"><path d="M60 0 128 140H-8Z" fill="#ff8fae"/><path d="M60 0 28 140H-8ZM60 0l36 140h32Z" fill="#fff"/><path d="M60 36 88 140H32Z" fill="#8a2f4c"/><path d="M60-16v20" stroke="#9a5b32" stroke-width="5"/><path d="M60-18l24 8-24 8Z" fill="#ffd931"/></g>',
    f4:'<g transform="translate(346 246)"><path d="M0 52v112" stroke="#6e3d1f" stroke-width="7"/><ellipse cy="166" rx="26" ry="7" fill="#6e3d1f"/><circle cy="40" r="62" fill="#ffe98a" opacity=".35"/><path d="M-18 6h36l16 48h-68Z" fill="#ffd931"/></g>',
    f2:'<ellipse cx="200" cy="462" rx="156" ry="36" fill="#d2355a"/><ellipse cx="200" cy="462" rx="132" ry="28" fill="#ffc4d3"/><ellipse cx="200" cy="462" rx="100" ry="20" fill="#ff8fae"/>',
    f1:'<g transform="translate(52 404)"><path d="M0 6Q-40-10-36-54-2-44 0 6Q2-58 30-64 40-18 0 6Q24-34 50-28 44 4 0 6Z" fill="#55ad73"/><path d="M0 6Q-16-30-6-74 18-40 0 6Z" fill="#79cf7f"/><path d="M-26 4h52l-7 46h-38Z" fill="#e0693d"/><rect x="-30" y="0" width="60" height="12" rx="4" fill="#f5824f"/></g>',
    f7:'<g transform="translate(284 386)"><path d="M6 46h78v36H6Z" fill="#8a4fc0"/><rect y="0" width="90" height="50" rx="12" fill="#eaf8ff"/><path d="M5 16q20-7 40 0t40 0v22q0 7-7 7H12q-7 0-7-7Z" fill="#7cd6f0"/><path class="fish" d="M34 28q12-11 22 0-10 11-22 0l-9-7v14Z" fill="#ff8a33"/><path d="M68 45q-5-10 0-17M76 45q4-8 0-13" stroke="#55ad73" stroke-width="4" fill="none" stroke-linecap="round"/></g>',
    f3:'<g transform="translate(108 488)"><circle r="22" fill="#2f63d6"/><path d="M-21-6Q0-20 21-6M-21 6Q0 20 21 6" stroke="#fff" stroke-width="6" fill="none"/></g>'};
  const BACK=['f5','f6','f4','f8','f2'],FRONT=['f1','f7','f3'];
  function sky(h){const n=h<6||h>=20,e=h>=17&&h<20,m=h>=6&&h<8;return n?['#25285e','<circle cx="172" cy="172" r="14" fill="#ffe98a"/><g fill="#fff"><circle cx="118" cy="168" r="2.5"/><circle cx="138" cy="200" r="2"/><circle cx="176" cy="216" r="2.5"/><circle cx="114" cy="226" r="2"/></g>']:e?['#ff9f6b','<circle cx="160" cy="222" r="20" fill="#ffe08a"/>']:m?['#ffd3c2','<circle cx="130" cy="220" r="18" fill="#fff0b8"/>']:['#8fdcf5','<g fill="#fff"><circle cx="126" cy="196" r="11"/><circle cx="140" cy="190" r="14"/><circle cx="154" cy="197" r="10"/></g><circle cx="178" cy="164" r="11" fill="#ffd931"/>']}
  function room(eq,hour){
    const w=WALL[eq.w]||WALL.w0,[c,x]=sky(hour);let deco='';
    if(eq.w==='w4')for(let i=0;i<26;i++)deco+=i%5?`<circle cx="${i*97%400}" cy="${i*53%380}" r="${1.5+i%3}" fill="#ffe98a"/>`:star(i*97%400,i*53%380,6,'#ffe98a');
    else for(let i=0;i<10;i++)deco+=`<rect x="${i*40}" y="-700" width="20" height="1100" fill="${w[1]}"/>`;
    const f=l=>l.filter(k=>eq.f.includes(k)).map(k=>FUR[k]).join('');
    return[`<rect x="-900" y="-700" width="2200" height="1100" fill="${w[0]}"/>${deco}
<rect x="-900" y="392" width="2200" height="300" fill="${w[2]}"/><path d="M-900 430h2200M-900 474h2200" stroke="${w[3]}" stroke-width="4"/><rect x="-900" y="386" width="2200" height="12" fill="#fff"/>
<g><rect x="96" y="142" width="106" height="100" rx="12" fill="#fff"/><rect x="104" y="150" width="90" height="84" rx="6" fill="${c}"/>${x}<path d="M149 150v84M104 192h90" stroke="#fff" stroke-width="6"/><rect x="88" y="236" width="122" height="12" rx="6" fill="#fff"/></g>${f(BACK)}`,f(FRONT)];
  }
  const head=c=>c?'<circle cx="17" cy="17" r="10" fill="#8a5429"/><circle cx="47" cy="17" r="10" fill="#8a5429"/><circle cx="17" cy="17" r="5" fill="#e9c79c"/><circle cx="47" cy="17" r="5" fill="#e9c79c"/><ellipse cx="32" cy="37" rx="26" ry="23" fill="#a86b3c"/><ellipse cx="32" cy="45" rx="12" ry="9" fill="#e9c79c"/><circle cx="22" cy="35" r="3.6" fill="#24161a"/><circle cx="42" cy="35" r="3.6" fill="#24161a"/><ellipse cx="32" cy="41" rx="4" ry="3" fill="#4a2a16"/><circle cx="14" cy="43" r="4" fill="#ff9aa5"/><circle cx="50" cy="43" r="4" fill="#ff9aa5"/>'
    :'<ellipse cx="22" cy="15" rx="7" ry="15" fill="#fff" transform="rotate(-8 22 15)"/><ellipse cx="42" cy="15" rx="7" ry="15" fill="#fff" transform="rotate(8 42 15)"/><ellipse cx="22" cy="16" rx="3.5" ry="10" fill="#ffb3c7" transform="rotate(-8 22 16)"/><ellipse cx="42" cy="16" rx="3.5" ry="10" fill="#ffb3c7" transform="rotate(8 42 16)"/><ellipse cx="32" cy="39" rx="25" ry="21" fill="#fff"/><circle cx="22" cy="38" r="3.6" fill="#24161a"/><circle cx="42" cy="38" r="3.6" fill="#24161a"/><ellipse cx="32" cy="43" rx="3.5" ry="2.6" fill="#d2355a"/><circle cx="14" cy="46" r="4" fill="#ff9aa5"/><circle cx="50" cy="46" r="4" fill="#ff9aa5"/>';
  const item=k=>k[0]==='h'?svg('-72 -66 144 136',HATS[k]):k[0]==='w'?`<i class="sw" style="background:repeating-linear-gradient(90deg,${WALL[k][0]} 0 12px,${WALL[k][1]} 12px 24px)"></i>`:svg({f1:'0 320 104 140',f2:'30 410 340 104',f3:'78 458 60 60',f4:'280 220 132 200',f5:'10 222 116 196',f6:'230 140 90 80',f7:'276 376 106 100',f8:'244 246 154 172'}[k],FUR[k]);
  // 단추 그림
  const I={feed:'<path d="M8 30h48q0 24-24 24T8 30Z" fill="#d2355a"/><path d="M12 30q4-16 20-16t20 16Z" fill="#fff" stroke="#d8d2e6" stroke-width="2"/>',wash:'<rect x="8" y="30" width="38" height="24" rx="8" fill="#ff8fae"/><circle cx="44" cy="22" r="11" fill="#7cd6f0"/><circle cx="26" cy="18" r="7" fill="#7cd6f0"/><circle cx="54" cy="38" r="6" fill="#7cd6f0"/><circle cx="41" cy="18" r="3" fill="#fff"/>',play:'<circle cx="32" cy="33" r="23" fill="#2f63d6"/><path d="M10 28Q32 12 54 28M10 40Q32 56 54 40" stroke="#fff" stroke-width="6" fill="none"/>',ans:'<path d="M8 12h48q4 0 4 4v26q0 4-4 4H32L18 58V46H8q-4 0-4-4V16q0-4 4-4Z" fill="#8a4fc0"/><path d="M26 25q0-6 6-6t6 6-6 6v3" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="32" cy="41" r="2.8" fill="#fff"/>',deco:'<path d="M32 18q-3-10 4-10t3 7q-1 4-7 5L8 42q-5 6 4 6h40q9 0 4-6Z" fill="#ffc229" stroke="#ffc229" stroke-width="3" stroke-linejoin="round"/>',warm:'<path d="M32 56C2 36 8 10 22 12c8 1 10 10 10 10s2-9 10-10c14-2 20 24-10 44Z" fill="#d2355a"/>',bean:'<path d="M14 34q0-24 20-24 16 0 16 15 0 9-9 11-7 2-8 9-2 10-10 8-9-3-9-19Z" fill="#55ad73"/><path d="M24 30q1-10 10-11" stroke="#b7e8bd" stroke-width="5" fill="none" stroke-linecap="round"/>',note:'<rect x="5" y="14" width="54" height="38" rx="6" fill="#fff" stroke="#24161a" stroke-width="5"/><path d="m7 18 25 20 25-20" fill="none" stroke="#24161a" stroke-width="5"/>',book:'<path d="M10 10h38q6 0 6 6v38H16q-6 0-6-6Z" fill="#ff8fae" stroke="#24161a" stroke-width="5" stroke-linejoin="round"/><path d="M12 46h42" stroke="#24161a" stroke-width="5"/><path d="M32 36C20 28 23 18 28 19c3 0 4 4 4 4s1-4 4-4c5-1 8 9-4 17Z" fill="#fff"/>',set:'<path d="M12 18h40M12 32h40M12 46h40" stroke="#24161a" stroke-width="6" stroke-linecap="round"/>',box:'<rect x="8" y="26" width="48" height="32" rx="5" fill="#d2355a"/><rect x="4" y="18" width="56" height="13" rx="4" fill="#ff5f8d"/><path d="M27 18h10v40H27Z" fill="#ffd931"/><path d="M32 18Q12 16 18 7q7-6 14 11Q39 1 46 7q6 9-14 11Z" fill="#ffd931"/>',home:'<path d="M8 30 32 10l24 20M14 26v28h36V26" fill="none" stroke="#24161a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>'};
  const icon=k=>svg('0 0 64 64',I[k]);
  return{pet,food,room,head:c=>svg('0 0 64 64',head(c)),item,icon,svg,star,heart,FOOD};
})();
