/* ユニット演出: 成人男性三人組(ウォルピスカーター・りする・えるの・ニャンヤオチュー)
   暗いステージ → 1人ずつスポットライトが落ちて登場、数字が 1・2・3… → 4!? で画面がずれる
   → 「成人男性」「三人組」の文字が重く叩きつけられる → 赤いハンコ「※4人です」がドン → ライブの光 */
(function(){
const UNIT='成人男性三人組';
const SEEN=UNIT+'#v1';// 演出を作り直したら印を変えると、4人そろっている人にもう一度流れる
const MEM={
  wolpis_kater:   {c:'#ff4a3d',m:52},
  risru17:        {c:'#ffc531',m:55},
  nooooel_333:    {c:'#3fa9ff',m:57},
  nekochanmachine:{c:'#8be04e',m:59},
};
const ORDER=Object.keys(MEM),COLS=ORDER.map(k=>MEM[k].c);

async function sjStage(root,g,mem,R){
  const sl=ms=>R.skip||R.dead?Promise.resolve():new Promise(r=>setTimeout(r,ms));
  const sfx=(n,a)=>{if(R.skip||R.dead)return;try{SFX[n]&&SFX[n](a)}catch(e){}};
  const W=innerWidth,H=innerHeight,lite=document.documentElement.classList.contains('lite');
  root.classList.add('sj');
  try{state.unitSeen=state.unitSeen||[];if(!state.unitSeen.includes(SEEN)){state.unitSeen.push(SEEN);save()}}catch(e){}
  const k=a=>String(key(a)).toLowerCase();
  mem=[...mem].sort((a,b)=>ORDER.indexOf(k(a))-ORDER.indexOf(k(b)));
  const n=mem.length,gap=8,cw=Math.min(112,(Math.min(W,520)-24-gap*(n-1))/n);
  root.style.setProperty('--cw',cw+'px');
  const sparks=Array.from({length:lite?14:28},(_,i)=>`<i style="--c:${COLS[i%4]};--x:${(Math.random()*100).toFixed(1)}%;--d:${(Math.random()*1.8).toFixed(2)}s;--t:${(1.1+Math.random()*1.2).toFixed(2)}s;--s:${(2+Math.random()*3).toFixed(1)}px"></i>`).join('');
  const smoke=Array.from({length:lite?3:6},(_,i)=>`<i style="--x:${(i*19-6)}%;--d:${(-i*1.7).toFixed(1)}s"></i>`).join('');
  const top=[...'成人男性'].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('');
  root.insertAdjacentHTML('beforeend',`
    <div class="s-bg"><i class="s-slash"></i><i class="s-slash b"></i><div class="s-smoke">${smoke}</div><i class="s-grain"></i><i class="s-vig"></i></div>
    <div class="s-beams">${COLS.map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('')}</div>
    <p class="s-cap">UNIT COMPLETE</p>
    <div class="s-count"><b class="s-num"></b><em class="s-huh">!?</em></div>
    <div class="s-row"></div>
    <div class="s-flash"></div>
    <div class="s-logo">
      <h2 class="s-top">${top}</h2>
      <div class="s-bot"><b>三人組</b></div>
      <div class="s-hanko"><small>※</small>4人<br>です</div>
    </div>
    <div class="s-sparks">${sparks}</div>
    <p class="s-sub">4人全員と出会った ・ UNIT COMPLETE</p>
    <div class="gx-foot"><button class="gx-x" aria-label="Xでポスト">𝕏</button><button class="gx-close">閉じる</button></div>`);
  // カードを横一列に(スポットライト付き)
  const row=root.querySelector('.s-row');const slots=[];
  mem.forEach((a,i)=>{const m=MEM[k(a)]||{c:'#fff',m:52};const d=document.createElement('div');d.className='s-slot';d.style.setProperty('--c',m.c);d.style.setProperty('--i',i);
    d.innerHTML=`<i class="s-spot"></i><div class="s-card">${card(a,{mini:true,static:true,outsideX:true})}</div><i class="s-bar"></i>`;
    row.appendChild(d);slots.push({d,m})});
  const ch=Math.max(...slots.map(s=>s.d.querySelector('.s-card').getBoundingClientRect().height))||cw*1.45;
  const logoH=Math.min(96,Math.max(56,W*.19))+Math.min(56,Math.max(34,W*.11))+70;
  const top0=Math.max(64,(H-(ch+30+logoH))/2-H*.01);root.style.setProperty('--top',top0+'px');
  const below=top0+ch+30;root.style.setProperty('--below',below+'px');
  try{hiUp(row)}catch(e){}
  const all=()=>{root.classList.add('s0','s1','four','s2','s3','s4','end');slots.forEach(s=>s.d.classList.add('in'));root.querySelector('.s-num').textContent='4'};
  if(R.skip){all();return}
  const num=root.querySelector('.s-num'),cnt=root.querySelector('.s-count');
  const bump=c=>{cnt.style.setProperty('--c',c);cnt.classList.remove('pop');void cnt.offsetWidth;cnt.classList.add('pop')};
  const shake=()=>{root.classList.remove('shake');void root.offsetWidth;root.classList.add('shake')};
  // 1. 暗転
  root.classList.add('s0');sfx('sjHum');await sl(700);
  // 2. 1人ずつスポットライト → カード → 数字
  root.classList.add('s1');
  for(let i=0;i<slots.length;i++){
    const last=i===slots.length-1&&slots.length>3;
    if(last){await sl(260)}
    sfx('sjSpot');slots[i].d.classList.add('lit');await sl(170);
    slots[i].d.classList.add('in');num.textContent=String(i+1);bump(slots[i].m.c);sfx('sjHit',slots[i].m.m);
    if(last){await sl(120);root.classList.add('four');shake();sfx('sjHuh');try{navigator.vibrate&&navigator.vibrate([30,60,30])}catch(e){}await sl(900)}
    else await sl(480)}
  // 3. 文字が叩きつけられる
  root.classList.add('s2');sfx('sjRise');await sl(650);
  root.classList.add('s3');
  for(let i=0;i<4;i++){await sl(150);sfx('sjSlam',i);if(i===3)shake()}
  await sl(260);root.classList.add('bot');sfx('sjSlam',4);shake();await sl(520);
  // 4. ハンコ ドン → ライブ
  root.classList.add('s4');sfx('sjStamp');shake();try{navigator.vibrate&&navigator.vibrate([60])}catch(e){}
  if(window.gxConfetti&&!lite)try{gxConfetti(root,60)}catch(e){}
  await sl(260);sfx('sjRiff');await sl(500);sfx('gxCheer');
  await sl(900);root.classList.add('end');
  if(R.skip)all();
}
window.UNIT_STAGES=window.UNIT_STAGES||{};window.UNIT_STAGES[UNIT]=sjStage;
/* すでに4人そろっているのに、この演出をまだ見ていない人には、開いたときに自動で見せる */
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
