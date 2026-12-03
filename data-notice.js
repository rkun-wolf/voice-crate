/* サイトのデータについてのお知らせ: 全員に1回だけ表示する(「確認しました」を押すと二度と出ない) */
(function(){
const KEY='vc-data-notice-1';
const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return '1'}},set=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}};
function show(){
  if(get())return;
  if(window.__mnPending||document.getElementById('intro')||document.querySelector('dialog[open]')||document.querySelector('#gcx')){setTimeout(show,800);return}
  const d=document.createElement('dialog');d.className='icon-notice';d.setAttribute('aria-labelledby','dn-title');
  d.innerHTML=`<div class="in-card"><span class="in-glow" aria-hidden="true"></span>
    <p class="in-eyebrow">ABOUT YOUR DATA</p>
    <h2 id="dn-title">サイトのデータについて</h2>
    <p class="in-lead">図鑑・ポイント・称号などの遊んだ記録は、<b>いま開いているブラウザの中だけ</b>に保存されています。</p>
    <ul class="in-text rn-list">
      <li>Xアプリの中・Safari・Google Chromeなど、<b>開く場所ごとに記録は別々</b>です</li>
      <li>いつもと違うアプリやブラウザで開くと、記録が引き継がれず、<b>最初からの状態</b>になることがあります</li>
      <li>ブラウザの履歴やWebサイトのデータを消すと、記録も消えてしまいます</li>
    </ul>
    <p class="in-note">続きから遊ぶときは、いつも同じ場所から開いてください。ご注意のほど、よろしくお願いいたします。</p>
    <button class="in-ok" type="button">確認しました</button></div>`;
  document.body.appendChild(d);
  const close=()=>{set();d.classList.add('out');setTimeout(()=>{try{d.close()}catch(e){}d.remove()},260);try{SFX.tap()}catch(e){}};
  d.querySelector('.in-ok').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault()});
  d.showModal();
}
if(document.readyState==='complete')setTimeout(show,1200);else window.addEventListener('load',()=>setTimeout(show,1200));
})();
