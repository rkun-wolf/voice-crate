/* ユニット演出: うたがく‼︎(umare・才斗・沖田。・桜兎やゑ・Magnolia)
   絵は使わず、文字・光・動きだけで見せる。
   ON AIRが灯る → 1人ずつ名前を叫ぶように登場 → ワイワイ → 3・2・1 → ロゴがドンと落ちてライブへ */
(function(){
const UNIT='うたがく‼︎';
const SEEN=UNIT+'#neon';// 演出を作り直したら印を変えると、5人そろっている人にもう一度流れる
const MEM={
  umare_0:      {c:'#ff2d75',m:72},
  teacher_sai:  {c:'#3dffa8',m:74},
  ima_okita_z:  {c:'#3dc8ff',m:76},
  yaesakurabbit:{c:'#ff6ad5',m:79},
  magnolia_alt: {c:'#b46bff',m:81},
};
const ORDER=Object.keys(MEM),COLS=ORDER.map(k=>MEM[k].c);

async function ugStage(root,g,mem,R){
  const sl=ms=>R.skip||R.dead?Promise.resolve():new Promise(r=>setTimeout(r,ms));
  const sfx=(n,a)=>{if(R.skip||R.dead)return;try{SFX[n]&&SFX[n](a)}catch(e){}};
  const W=innerWidth,H=innerHeight,lite=document.documentElement.classList.contains('lite');
  root.classList.add('ug');
  try{state.unitSeen=state.unitSeen||[];if(!state.unitSeen.includes(SEEN)){state.unitSeen.push(SEEN);save()}}catch(e){}
  const k=a=>String(key(a)).toLowerCase();
  mem=[...mem].sort((a,b)=>ORDER.indexOf(k(a))-ORDER.indexOf(k(b)));
  const cw=Math.min(112,W*.27);root.style.setProperty('--cw',cw+'px');
  const stripes=COLS.map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('');
  const pens=Array.from({length:lite?14:22},(_,i)=>`<i style="--c:${COLS[i%5]};--x:${(2+i*(96/((lite?14:22)-1))).toFixed(1)}%;--d:${(-(i%4)*.16).toFixed(2)}s;--h:${(48+(i*37%30))}px"></i>`).join('');
  const words=[['わいわい',20,30,-12],['ガヤガヤ',78,24,10],['せーの!',50,17,-4],['あはは',20,62,8],['ワイワイ',84,58,-10],['うぇーい',50,50,6],['ガヤ',30,44,-14],['わっ',72,42,12]];
  const wai=words.map(([t,x,y,r],i)=>`<b style="--x:${x}%;--y:${y}%;--r:${r}deg;--c:${COLS[i%5]};--d:${(i*.09).toFixed(2)}s">${t}</b>`).join('');
  const bands=mem.map((a,i)=>{const m=MEM[k(a)]||{c:'#fff'};return `<div class="u-band" data-i="${i}" style="--c:${m.c}"><span>${esc(a.name)}</span></div>`}).join('');
  const logo=[...'うたがく'].map((c,i)=>`<span style="--i:${i};--c:${COLS[i]}">${c}</span>`).join('');
  root.insertAdjacentHTML('beforeend',`
    <div class="u-bg"><div class="u-stripes">${stripes}</div><div class="u-grid"><i></i></div><i class="u-scan"></i><i class="u-glow"></i></div>
    <div class="u-live"><i class="u-beam b1"></i><i class="u-beam b2"></i><i class="u-beam b3"></i><i class="u-beam b4"></i><div class="u-pens">${pens}</div></div>
    <div class="u-onair"><b>ON AIR</b></div>
    <p class="u-cap">UNIT COMPLETE</p>
    <div class="u-bands">${bands}</div>
    <div class="u-cards"></div>
    <div class="u-wai">${wai}</div>
    <div class="u-count"><b class="u-num"></b><i class="u-ring"></i></div>
    <div class="u-flash"></div>
    <div class="u-logo"><i class="u-frame"></i><h2>${logo}<span class="u-bang">‼︎</span></h2></div>
    <p class="u-sub">5人全員と出会った ・ UNIT COMPLETE</p>
    <div class="gx-foot"><button class="gx-x" aria-label="Xでポスト">𝕏</button><button class="gx-close">閉じる</button></div>`);
  // カード配置(上3枚・下2枚)
  const box=root.querySelector('.u-cards');const slots=[];
  mem.forEach((a,i)=>{const m=MEM[k(a)]||{c:'#fff',m:72};const d=document.createElement('div');d.className='u-card';d.style.setProperty('--c',m.c);
    d.innerHTML=card(a,{mini:true,static:true,outsideX:true});box.appendChild(d);slots.push({d,m})});
  const ch=Math.max(...slots.map(s=>s.d.getBoundingClientRect().height))||cw*1.45;
  const top0=Math.max(H*.1,64);
  slots.forEach((s,i)=>{const t=i<3,col=t?i-1:(i-3)-.5,x=W/2+col*cw*1.07-cw/2,y=top0+(t?0:ch*.96);
    s.d.style.cssText+=`;--x:${x}px;--y:${y}px;--r:${(col*4).toFixed(1)}deg;--i:${i};--sx:${(i%2?1:-1)*W*1.1}px;z-index:${t?1:2}`});
  const below=top0+ch*1.96;root.style.setProperty('--below',below+'px');root.style.setProperty('--mid',(top0+ch*.98)+'px');
  try{hiUp(box)}catch(e){}
  const all=()=>{root.classList.add('s0','s1','s2','s3','s4','s5','end');slots.forEach(s=>s.d.classList.add('in'))};
  if(R.skip){all();return}
  // 1. ON AIR が灯る
  root.classList.add('s0');await sl(350);root.classList.add('lamp');sfx('gkLamp');await sl(750);
  // 2. 1人ずつ、名前の帯と一緒に飛び込んでくる
  root.classList.add('s1');
  for(let i=0;i<slots.length;i++){
    const b=root.querySelector(`.u-band[data-i="${i}"]`);b.classList.add('go');sfx('whoosh');await sl(170);
    slots[i].d.classList.add('in');root.classList.remove('shake');void root.offsetWidth;root.classList.add('shake');root.style.setProperty('--fc',slots[i].m.c);root.classList.remove('hit');void root.offsetWidth;root.classList.add('hit');
    sfx('gkHit',slots[i].m.m);await sl(380)}
  // 3. ワイワイ
  root.classList.add('s2');sfx('gxCheer');for(let i=0;i<6;i++){setTimeout(()=>sfx('gkBulb',i),i*120)}await sl(1250);
  // 4. 3・2・1
  root.classList.add('s3');const num=root.querySelector('.u-num'),cnt=root.querySelector('.u-count');
  for(let i=0;i<3;i++){num.textContent=3-i;cnt.style.setProperty('--c',COLS[[0,2,4][i]]);cnt.classList.remove('pop');void cnt.offsetWidth;cnt.classList.add('pop');sfx('gkCue',false);await sl(520)}
  // 5. ロゴがドン → ライブ
  root.classList.add('s4');sfx('gkCue',true);await sl(140);
  root.classList.add('s5');sfx('gkJingle');sfx('stamp');try{navigator.vibrate&&navigator.vibrate([40,40,40,40,90])}catch(e){}
  if(window.gxConfetti&&!lite)try{gxConfetti(root,70)}catch(e){}
  await sl(650);root.classList.add('bang');sfx('gkHit',84);await sl(500);sfx('gxCheer');
  await sl(900);root.classList.add('end');
  if(R.skip)all();
}
window.UNIT_STAGES=window.UNIT_STAGES||{};window.UNIT_STAGES[UNIT]=ugStage;
/* すでに5人そろっているのに、この演出をまだ見ていない人には、開いたときに自動で見せる */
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
