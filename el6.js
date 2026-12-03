/* グループ演出: EL6(Element Sicks / 春希・ていく・ねいろ・ツバサ・832・JIL)
   「歌い手グループに付き纏うレッテルを根底から覆す」
   画面じゅうに「LABEL」のテープが貼られる → 6色のエレメントが1人ずつ六角形に灯る
   → 光が中心に集まって「EL6」 → テープが一斉にひっくり返り、裏の6色が現れて剥がれ落ちる → 共鳴 */
(function(){
const UNIT='EL6';
const SEEN=UNIT+'#v1';// 演出を作り直したら印を変えると、6人そろっている人にもう一度流れる
const MEM={
  el6_hrk:    {c:'#8a4dff',m:50,en:'DARK VIOLET'},
  el6_take:   {c:'#ff3fb0',m:52,en:'STORM MAGENTA'},
  el6_neiro_: {c:'#5fd8ff',m:55,en:'AQUA LIGHT BLUE'},
  el6_tsubasa:{c:'#ff4a2e',m:57,en:'BLAZE RED'},
  el6_832:    {c:'#ffd23f',m:59,en:'YELLOW'},
  el6_jil_:   {c:'#f4f6ff',m:62,en:'WHITE'},
};
const ORDER=Object.keys(MEM),COLS=ORDER.map(k=>MEM[k].c);
const GRAD=`linear-gradient(90deg,${COLS.join(',')})`;

async function elStage(root,g,mem,R){
  const sl=ms=>R.skip||R.dead?Promise.resolve():new Promise(r=>setTimeout(r,ms));
  const sfx=(n,a)=>{if(R.skip||R.dead)return;try{SFX[n]&&SFX[n](a)}catch(e){}};
  const W=innerWidth,H=innerHeight,lite=document.documentElement.classList.contains('lite');
  root.classList.add('el');root.style.setProperty('--grad',GRAD);
  try{state.unitSeen=state.unitSeen||[];if(!state.unitSeen.includes(SEEN)){state.unitSeen.push(SEEN);save()}}catch(e){}
  const k=a=>String(key(a)).toLowerCase();
  mem=[...mem].sort((a,b)=>ORDER.indexOf(k(a))-ORDER.indexOf(k(b)));
  // 六角形の配置: 画面の幅と高さの両方に収まる大きさ
  const cw=Math.round(Math.max(58,Math.min(100,(Math.min(W,560)-20)/3.75,(H*.6)/4.55))),rad=Math.round(cw*1.55),cx=W/2,cy=Math.round(Math.max(rad+cw*.73+50,H*.39));root.classList.toggle('short',H<760);
  root.style.setProperty('--cw',cw+'px');root.style.setProperty('--cy',cy+'px');root.style.setProperty('--rad',rad+'px');
  const below=Math.round(cy+rad+cw*.73+30);root.style.setProperty('--below',below+'px');
  // テープ(表=LABEL / 裏=6色)
  const tapes=[[-14,.16],[9,.33],[-6,.52],[12,.7],[-11,.86]].map(([r,y],i)=>`<div class="e-tape" style="--r:${r}deg;--y:${(y*100).toFixed(0)}%;--i:${i}"><div class="e-face e-front">${Array(14).fill('<span>LABEL</span>').join('')}</div><div class="e-face e-back">${Array(14).fill('<span>EL6</span>').join('')}</div></div>`).join('');
  const motes=Array.from({length:lite?16:36},(_,i)=>`<i style="--c:${COLS[i%6]};--x:${(Math.random()*100).toFixed(1)}%;--d:${(Math.random()*-6).toFixed(2)}s;--t:${(4+Math.random()*4).toFixed(2)}s;--s:${(2+Math.random()*3).toFixed(1)}px"></i>`).join('');
  const hexPts=Array.from({length:6},(_,i)=>{const a=(-90+i*60)*Math.PI/180;return [cx+rad*.62*Math.cos(a),cy+rad*.62*Math.sin(a)]});
  const segs=hexPts.map((p,i)=>{const q=hexPts[(i+1)%6];return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${COLS[i]}" style="--i:${i}"/>`}).join('');
  root.insertAdjacentHTML('beforeend',`
    <div class="e-bg"><i class="e-grid"></i><i class="e-glow"></i><i class="e-vig"></i></div>
    <div class="e-tapes">${tapes}</div>
    <svg class="e-hex" viewBox="0 0 ${W} ${H}" aria-hidden="true">${segs}</svg>
    <div class="e-beams">${COLS.map((c,i)=>`<i style="--c:${c};--a:${i*60}deg"></i>`).join('')}</div>
    <p class="e-cap">GROUP COMPLETE</p>
    <div class="e-ring"></div>
    <div class="e-core"><b class="e-logo"><span>E</span><span>L</span><span class="e-six">6</span></b></div>
    <div class="e-flash"></div>
    <div class="e-title"><p class="e-name">ELEMENT SICKS</p><p class="e-copy">貼られたレッテルを、6人で覆す</p><i class="e-line"></i></div>
    <div class="e-motes">${motes}</div>
    <p class="e-sub">6人全員と出会った ・ GROUP COMPLETE</p>
    <div class="gx-foot"><button class="gx-x" aria-label="Xでポスト">𝕏</button><button class="gx-close">閉じる</button></div>`);
  const ring=root.querySelector('.e-ring'),slots=[];
  mem.forEach((a,i)=>{const m=MEM[k(a)]||{c:'#fff',m:55,en:''};const ang=(-90+i*60)*Math.PI/180;
    const d=document.createElement('div');d.className='e-slot';d.style.setProperty('--c',m.c);d.style.setProperty('--i',i);
    d.style.setProperty('--x',(cx+rad*Math.cos(ang)-cw/2).toFixed(1)+'px');d.style.setProperty('--y',(cy+rad*Math.sin(ang)).toFixed(1)+'px');
    d.innerHTML=`<i class="e-burst"></i><div class="e-card">${card(a,{mini:true,static:true,outsideX:true})}</div><em class="e-tag">${m.en}</em>`;
    ring.appendChild(d);slots.push({d,m})});
  try{hiUp(ring)}catch(e){}
  const shake=()=>{root.classList.remove('shake');void root.offsetWidth;root.classList.add('shake')};
  const all=()=>{root.classList.add('s0','s1','s2','s3','s4','end');slots.forEach(s=>s.d.classList.add('in'))};
  if(R.skip){all();return}
  // 1. 暗転 → レッテルが次々に貼られる
  root.classList.add('s0');
  for(let i=0;i<5;i++){await sl(150);root.querySelectorAll('.e-tape')[i]?.classList.add('on');sfx('elTape',i)}
  await sl(520);
  // 2. 6色のエレメントが1人ずつ灯る
  root.classList.add('s1');
  for(let i=0;i<slots.length;i++){slots[i].d.classList.add('in');root.querySelector(`.e-hex line[style*="--i:${i}"]`)?.classList.add('on');sfx('elHit',slots[i].m.m);try{navigator.vibrate&&navigator.vibrate(14)}catch(e){}await sl(i<slots.length-1?400:560)}
  // 3. 光が中心へ集まり「EL6」
  root.classList.add('s2');sfx('elRise');await sl(1150);
  // 4. 根底から覆す: テープが一斉に裏返って剥がれ落ちる
  root.classList.add('s3');shake();sfx('elFlip');try{navigator.vibrate&&navigator.vibrate([40,40,90])}catch(e){}
  if(window.gxConfetti&&!lite)setTimeout(()=>{try{gxConfetti(root,50)}catch(e){}},700);
  await sl(1100);
  // 5. 共鳴
  root.classList.add('s4');sfx('gxCheer');await sl(380);sfx('fanfare');
  await sl(900);root.classList.add('end');
  if(R.skip)all();
}
window.UNIT_STAGES=window.UNIT_STAGES||{};window.UNIT_STAGES[UNIT]=elStage;
/* すでに6人そろっているのに、この演出をまだ見ていない人には、開いたときに自動で見せる */
function catchUp(){
  try{
    if((state.unitSeen||[]).includes(SEEN))return;
    if(!completeGroups(state.owned||{}).includes(UNIT))return;
    const go=()=>{
      if(window.__mnPending||document.getElementById('intro')||document.querySelector('dialog[open]')){setTimeout(go,900);return}
      if((state.unitSeen||[]).includes(SEEN))return;
      if(!state.groupsDone.includes(UNIT))state.groupsDone.push(UNIT);
      save();gcQueue.push(UNIT);playGroup();
    };
    setTimeout(go,900);
  }catch(e){}
}
if(document.readyState==='complete')catchUp();else window.addEventListener('load',catchUp);
})();
