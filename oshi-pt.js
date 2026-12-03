/* ポイントの使い道: カード加工・推し応援(図鑑のカード詳細)と、追加要素のお知らせ */
(function(){
const $1=s=>document.querySelector(s),$a=(r,s)=>[...r.querySelectorAll(s)];
const snd=(n,...v)=>{try{SFX[n]&&SFX[n](...v)}catch(e){}};
const ptPaint=()=>{const pe=document.getElementById('points');if(pe)pe.textContent=(state.points||0).toLocaleString()};
let kkPrev=null;// お試し表示中の段階

/* 推し応援の称号(自分とその推しの記録。ほかの歌い手様とは比べない) */
const CH=[[1000,'応援はじめ'],[5000,'いつも応援'],[20000,'熱烈応援'],[50000,'全力応援'],[100000,'応援団長'],[250000,'推しの灯'],[500000,'永遠の応援']];
function chRank(c){let cur=null,next=null;
  for(const [at,t] of CH){if(c>=at)cur={at,t};else{next={at,t};break}}
  if(!next){const n=Math.floor((c-500000)/500000);cur=n>0?{at:500000*(n+1),t:`永遠の応援 ★${n}`}:cur;next={at:500000*(n+2),t:`永遠の応援 ★${n+1}`}}
  return {cur,next}}

function kakouBox(k){const lv=kkLv(k),nx=KAKOU[lv+1],pt=state.points||0,prev=kkPrev!=null;
  const dots=Array.from({length:KK_MAX},(_,i)=>`<i class="${i<lv?'on':''}${prev&&i===lv?' try':''}" title="${KAKOU[i+1].n}"></i>`).join('');
  return `<div class="kk-box"><div class="ob-head"><b>カード加工</b><span>このカードだけに、加工を1段ずつ重ねていけます</span></div>
  <div class="kk-steps" aria-label="加工 ${lv} / ${KK_MAX}段階">${dots}</div>
  <p class="kk-now">今の加工 <b>${lv?KAKOU[lv].n:'なし'}</b><small>${lv} / ${KK_MAX}段階</small></p>
  ${nx?`<div class="kk-next"><small>次の加工</small><b>${nx.n}</b><span>${nx.d}</span></div>
  <div class="kk-btns"><button class="btn btn-ghost kk-try" id="kk-try" type="button">${prev?'お試しをやめる':'お試しで見る'}</button><button class="btn btn-main" id="kk-buy" type="button" ${pt<nx.c?'disabled':''}>加工する <small>${nx.c.toLocaleString()}pt</small></button></div>
  <p class="act-note">${pt<nx.c?`ポイントが足りません（${pt.toLocaleString()} / ${nx.c.toLocaleString()}pt）`:`今のポイント ${pt.toLocaleString()}pt`}</p>`
  :'<p class="kk-done">最高の加工「マスターピース」が完成しています</p>'}</div>`}

function cheerBox(k){const c=(state.cheer&&state.cheer[k])||0,r=chRank(c),pt=state.points||0;
  const from=r.cur?r.cur.at:0,pct=r.next?Math.min(100,(c-from)/(r.next.at-from)*100):100;
  const b=v=>`<button class="ch-b" data-cheer="${v}" type="button" ${pt<v?'disabled':''}><b>+${v.toLocaleString()}</b><small>pt</small></button>`;
  return `<div class="ch-box"><div class="ob-head"><b>推し応援</b><span>ポイントを贈って、あなたとこの推しの応援の記録を育てます</span></div>
  <div class="ch-meter"><span class="ch-heart" aria-hidden="true">♥</span><div class="ch-num"><small>あなたの応援</small><b>${c.toLocaleString()}<i>pt</i></b></div><em class="ch-title${r.cur?'':' none'}">${r.cur?esc(r.cur.t):'まだ応援していません'}</em></div>
  <i class="zk-bar ch-bar"><span style="width:${pct.toFixed(1)}%"></span></i>
  <p class="ch-next">次の称号「${esc(r.next.t)}」まで あと${(r.next.at-c).toLocaleString()}pt</p>
  <div class="ch-btns">${b(100)}${b(1000)}${b(10000)}</div>
  <p class="act-note">応援はこの端末の中だけの記録です。歌い手様への送金や投票ではなく、ほかの歌い手様と順位を比べることもありません。今のポイント ${pt.toLocaleString()}pt ／ これまでの応援の合計 ${(state.cheerTotal||0).toLocaleString()}pt</p></div>`}

window.ptBoxes=k=>{kkPrev=null;return kakouBox(k)+cheerBox(k)};

function repaintCard(a,flash){const k=key(a),v=$1('#detail-body .detail-card-view>.card');if(!v)return;
  const tmp=document.createElement('div');tmp.innerHTML=card(a,{static:true,kk:kkPrev!=null?kkPrev:kkLv(k)});const nc=tmp.firstElementChild;
  nc.dataset.k=k;nc.tabIndex=0;nc.onkeydown=v.onkeydown;nc.setAttribute('aria-label',v.getAttribute('aria-label')||'');v.replaceWith(nc);try{hiUp($1('#detail-body'))}catch(e){}
  if(flash){const f=flash.split(' ');nc.classList.add(...f);setTimeout(()=>nc.classList.remove(...f),1800)}return nc}
function repaintBoxes(a){const k=key(a),kb=$1('#detail-body .kk-box'),cb=$1('#detail-body .ch-box');if(kb)kb.outerHTML=kakouBox(k);if(cb)cb.outerHTML=cheerBox(k);bindPt(a)}

window.bindPt=function(a){const k=key(a),root=$1('#detail-body');if(!root)return;
  const tr=$1('#kk-try');if(tr)tr.onclick=()=>{snd('tap');kkPrev=kkPrev!=null?null:kkLv(k)+1;repaintCard(a,kkPrev!=null?'kk-up':'');repaintBoxes(a)};
  const by=$1('#kk-buy');if(by)by.onclick=()=>{const lv=kkLv(k),nx=KAKOU[lv+1];if(!nx)return;
    if((state.points||0)<nx.c){toast(`ポイントが足りません（${(state.points||0).toLocaleString()} / ${nx.c.toLocaleString()}pt）`);return}
    state.points-=nx.c;state.kakou[k]=lv+1;save();ptPaint();kkPrev=null;
    const nc=repaintCard(a,lv+1>=KK_MAX?'kk-up kk-max':'kk-up');repaintBoxes(a);
    snd('kakou',lv+1);try{buzz(lv+1>=KK_MAX?[20,40,20,40,80]:[15,30,25])}catch(e){}
    try{const r=nc.getBoundingClientRect();FX.burst(r.left+r.width/2,r.top+r.height/2,{n:lv+1>=KK_MAX?90:30+lv*4,colors:lv+1>=KK_MAX?['#f2c86f','#fff3c4','#ff9fd8','#7fd3ea']:['#ffffff','#f2c86f','#bfe9ff'],speed:7,kind:'star',size:2.5,life:60})}catch(e){}
    if(lv+1>=KK_MAX)try{FX.rain(['#f2c86f','#fff3c4','#b897ff','#ff9fd8'],70)}catch(e){}
    toast(lv+1>=KK_MAX?`${a.name}のカードがマスターピースになりました`:`「${nx.n}」を施しました（-${nx.c.toLocaleString()}pt）`);
    try{collection()}catch(e){}};
  $a(root,'[data-cheer]').forEach(b=>b.onclick=()=>{const v=+b.dataset.cheer;
    if((state.points||0)<v){toast(`ポイントが足りません（${(state.points||0).toLocaleString()} / ${v.toLocaleString()}pt）`);return}
    const before=(state.cheer[k]||0),r0=chRank(before);
    state.points-=v;state.cheer[k]=before+v;state.cheerTotal=(state.cheerTotal||0)+v;save();ptPaint();
    hearts(b,v);snd('cheer',v);try{buzz(v>=10000?[15,25,15,25,40]:[12])}catch(e){}
    const r1=chRank(state.cheer[k]);repaintBoxes(a);
    if((r1.cur&&r1.cur.t)!==(r0.cur&&r0.cur.t)){setTimeout(()=>{snd('fanfare');try{FX.rain(['#ff9fd8','#ffc9df','#f2c86f','#b897ff'],60)}catch(e){}
      const t=$1('#detail-body .ch-title');if(t){t.classList.remove('up');void t.offsetWidth;t.classList.add('up')}
      toast(`${a.name}への応援が「${r1.cur.t}」になりました`)},260)}
    else{const t=$1('#detail-body .ch-num b');if(t){t.classList.remove('bump');void t.offsetWidth;t.classList.add('bump')}}})};

/* 応援のハート: ボタンから数個だけふわっと上がる(軽い) */
function hearts(btn,v){if(window.__lite&&v<10000)return;const r=btn.getBoundingClientRect(),n=v>=10000?9:v>=1000?5:3;
  for(let i=0;i<n;i++){const h=document.createElement('i');h.className='ch-fly';h.textContent='♥';
    h.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+4}px;--dx:${(Math.random()-.5)*90}px;--s:${.7+Math.random()*.7};animation-delay:${i*45}ms`;
    document.body.appendChild(h);setTimeout(()=>h.remove(),1500+i*45)}}

/* 交換所の上に「ポイントの使い道」を出す */
function useRow(){const b=$1('#ptinfo-body');if(!b||b.querySelector('.pu-row'))return;
  const row=document.createElement('div');row.className='pu-row';
  row.innerHTML=`<h4 class="sx-h">ポイントの使い道</h4><div class="pu-grid">
    <button class="pu" data-pu="nom" type="button"><i class="pu-ic pu-nom" aria-hidden="true">指名</i><b>推しの指名パック</b><small>1日何回でも。2回目から値上がり</small></button>
    <button class="pu" data-pu="kk" type="button"><i class="pu-ic pu-kk" aria-hidden="true">✦</i><b>カード加工</b><small>1枚ずつ全10段階</small></button>
    <button class="pu" data-pu="ch" type="button"><i class="pu-ic pu-ch" aria-hidden="true">♥</i><b>推し応援</b><small>応援の記録と称号</small></button></div><p class="pu-note">※推し応援は、このサイトの中だけで楽しむ応援です。歌い手様ご本人とは一切関係なく、ポイントや応援の記録がご本人に届くことはありません。</p>`;
  const pn=b.querySelector('.pt-now');if(pn)pn.after(row);else b.prepend(row);
  row.querySelectorAll('[data-pu]').forEach(x=>x.onclick=()=>{snd('tap');$1('#ptinfo').close();
    if(x.dataset.pu==='nom'){show('gacha');setTimeout(()=>document.getElementById('nom-open')?.click(),120);return}
    show('collection');toast('図鑑でカードを開くと「カード加工」と「推し応援」があります')})}
{const body=document.getElementById('ptinfo-body');if(body)new MutationObserver(()=>{if(!body.querySelector('.pu-row'))useRow()}).observe(body,{childList:true})}

/* 追加要素のお知らせ: 前から遊んでいる人に1回だけ強制表示。初めて開いた人には出さない */
const NKEY='vc-feat-notice-pt1';
const nget=()=>{try{return localStorage.getItem(NKEY)}catch(e){return '1'}},nset=()=>{try{localStorage.setItem(NKEY,'1')}catch(e){}};
if(!((state.total||0)>0))nset();// 初めての人は「見た」ことにする
function notice(){
  if(nget())return;
  if(window.__mnPending||document.getElementById('intro')||document.querySelector('dialog[open]')||document.querySelector('.nomfx')){setTimeout(notice,800);return}
  const d=document.createElement('dialog');d.className='icon-notice pt-notice';d.setAttribute('aria-labelledby','ptn-title');
  d.innerHTML=`<div class="in-card"><span class="in-glow" aria-hidden="true"></span>
    <p class="in-eyebrow">NEW FEATURES</p>
    <h2 id="ptn-title">追加要素のお知らせ</h2>
    <p class="in-lead">たまったポイントの使い道が増えました。</p>
    <ul class="ptn-list">
      <li><i class="pu-ic pu-nom" aria-hidden="true">指名</i><div><b>指名パックが1日何回でも</b><span>1回目は10,000pt。2回目から値上がりし、日付が変わると戻ります</span></div></li>
      <li><i class="pu-ic pu-kk" aria-hidden="true">✦</i><div><b>カード加工</b><span>カード1枚ごとに、ツヤ・ラメ・オーロラなど全10段階の加工を重ねられます</span></div></li>
      <li><i class="pu-ic pu-ch" aria-hidden="true">♥</i><div><b>推し応援</b><span>推しにポイントを贈って、あなたとの応援の記録と称号を育てます</span></div></li>
    </ul>
    <p class="in-note">カード加工と推し応援は、図鑑でカードを開くと使えます。</p><p class="in-note pu-note">※推し応援は、このサイトの中だけで楽しむ応援です。歌い手様ご本人とは一切関係なく、ポイントや応援の記録がご本人に届くことはありません。</p>
    <button class="in-ok" type="button">確認しました</button></div>`;
  document.body.appendChild(d);
  const close=()=>{nset();d.classList.add('out');setTimeout(()=>{try{d.close()}catch(e){}d.remove()},260);snd('tap')};
  d.querySelector('.in-ok').onclick=close;d.addEventListener('cancel',e=>e.preventDefault());
  d.showModal();snd('favOn');
}
if(document.readyState==='complete')setTimeout(notice,2200);else window.addEventListener('load',()=>setTimeout(notice,2200));
})();
