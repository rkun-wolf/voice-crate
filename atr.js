/* ユニット演出: After the Rain(まふまふ × そらる)
   雨の夜 → 二人が左右から出会う → 名前が雫のように灯る → 雨が止み、雲が割れて虹がかかる */
(function(){
const UNIT='After the Rain';
const ORDER=['uni_mafumafu','soraruru'];

async function atrStage(root,g,mem,R){
  const sl=ms=>R.skip||R.dead?Promise.resolve():new Promise(r=>setTimeout(r,ms));
  const sfx=(n,a)=>{if(R.skip||R.dead)return;try{SFX[n]&&SFX[n](a)}catch(e){}};
  const W=innerWidth,H=innerHeight,lite=document.documentElement.classList.contains('lite');
  root.classList.add('atr');
  mem=[...mem].sort((a,b)=>ORDER.indexOf(key(a).toLowerCase())-ORDER.indexOf(key(b).toLowerCase()));
  const cw=Math.min(172,W*.42);root.style.setProperty('--cw',cw+'px');
  const nDrops=lite?36:64;
  const rain=Array.from({length:nDrops},()=>`<i style="--x:${(Math.random()*110-5).toFixed(1)}%;--d:${(Math.random()*-1.2).toFixed(2)}s;--t:${(.45+Math.random()*.35).toFixed(2)}s;--l:${(40+Math.random()*60)|0}px;--o:${(.25+Math.random()*.5).toFixed(2)}"></i>`).join('');
  const ripples=Array.from({length:lite?6:10},()=>`<i style="--x:${(5+Math.random()*90).toFixed(1)}%;--y:${(Math.random()*100).toFixed(0)}%;--d:${(Math.random()*-1.6).toFixed(2)}s"></i>`).join('');
  const glints=Array.from({length:14},()=>`<i style="--x:${(Math.random()*100).toFixed(1)}%;--y:${(Math.random()*100).toFixed(1)}%;--d:${(Math.random()*1.4).toFixed(2)}s"></i>`).join('');
  const title=[...UNIT].map((c,i)=>`<span style="--i:${i}">${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  root.insertAdjacentHTML('beforeend',`
    <div class="r-sky"></div><div class="r-dawn"></div><div class="r-bow"></div>
    <div class="r-cloud c1"></div><div class="r-cloud c2"></div><div class="r-cloud c3"></div>
    <div class="r-bolt"></div>
    <div class="r-rain">${rain}</div>
    <p class="r-cap">UNIT COMPLETE</p>
    <div class="r-pair">
      <div class="r-card l">${card(mem[0],{mini:true,static:true,outsideX:true})}<i class="r-wet"></i></div>
      <div class="r-card r">${mem[1]?card(mem[1],{mini:true,static:true,outsideX:true}):''}<i class="r-wet"></i></div>
      <div class="r-glints">${glints}</div>
    </div>
    <div class="r-pool">${ripples}<i class="r-refl"></i></div>
    <h2 class="r-title">${title}</h2>
    <p class="r-names">${mem.map(a=>esc(a.name)).join('<b>×</b>')}</p>
    <p class="r-sub">ユニット「${UNIT}」の二人と出会った</p>
    <div class="gx-foot"><button class="gx-x" aria-label="Xでポスト">𝕏</button><button class="gx-close">閉じる</button></div>`);
  if(window.gxConfetti&&!lite)try{gxConfetti(root,48)}catch(e){}
  // 1. 雨の夜
  root.classList.add('s0');sfx('atrRain',4.6);await sl(700);
  root.classList.add('bolt');sfx('atrThunder');await sl(500);root.classList.remove('bolt');
  // 2. 二人が左右から歩み寄る
  root.classList.add('s1');sfx('whoosh');await sl(380);sfx('gxLand');await sl(420);sfx('gxLand');await sl(380);
  // 3. 名前が雫のように灯る
  root.classList.add('s2');
  for(let i=0;i<UNIT.length;i++){if(UNIT[i]!==' ')sfx('atrDrop');await sl(95)}
  await sl(300);
  // 4. 雨が止む → 雲が割れて虹
  root.classList.add('s3');await sl(650);
  root.classList.add('s4');sfx('atrClear');try{navigator.vibrate&&navigator.vibrate([20,60,40])}catch(e){}
  await sl(900);root.classList.add('s5','burst');sfx('gxCheer');
  await sl(800);root.classList.add('end');
  if(R.skip)root.classList.add('s0','s1','s2','s3','s4','s5','end');
}
window.atrStage=atrStage;window.ATR_UNIT=UNIT;
})();
