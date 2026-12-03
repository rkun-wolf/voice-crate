/* アイコンについてのお知らせ: 更新後に1回だけ表示する(読んで「確認しました」を押すと二度と出ない) */
(function(){
const KEY='vc-icon-notice-1';
const TEXT='本人がXで公開している画像そのままです。AIに読み込ませて学習させたり、加工・生成したりはしていません。表示を軽くするため、大きさだけそろえてこのサイトにまとめて置いています（一部の人はXのURL画像配信元から直接読み込んで表示しています）。';
const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return '1'}},set=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}};
function show(){
  if(get())return;
  if(window.__mnPending||document.getElementById('intro')||document.querySelector('dialog[open]')){setTimeout(show,800);return}
  const d=document.createElement('dialog');d.className='icon-notice';d.setAttribute('aria-labelledby','in-title');
  d.innerHTML=`<div class="in-card"><span class="in-glow" aria-hidden="true"></span>
    <p class="in-eyebrow">ABOUT ICONS</p>
    <h2 id="in-title">アイコンのイラストについて</h2>
    <p class="in-lead">「アイコンはどうなっているの？」というご質問を多くいただいたため、お知らせします。</p>
    <p class="in-text">${TEXT}</p>
    <p class="in-note">この内容は、最初の画面とホーム画面の下の「ご利用の前に」でもいつでも確認できます。</p>
    <button class="in-ok" type="button">確認しました</button></div>`;
  document.body.appendChild(d);
  const close=()=>{set();d.classList.add('out');setTimeout(()=>{try{d.close()}catch(e){}d.remove()},260);try{SFX.tap()}catch(e){}};
  d.querySelector('.in-ok').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault()});
  d.showModal();
}
if(document.readyState==='complete')setTimeout(show,700);else window.addEventListener('load',()=>setTimeout(show,700));
})();
