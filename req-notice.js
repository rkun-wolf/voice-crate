/* 追加リクエストの仕様変更のお知らせ: 全員に1回だけ表示する(「確認しました」を押すと二度と出ない) */
(function(){
const KEY='vc-req-notice-2';
const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return '1'}},set=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}};
function show(){
  if(get())return;
  if(window.__mnPending||document.getElementById('intro')||document.querySelector('dialog[open]')){setTimeout(show,800);return}
  const d=document.createElement('dialog');d.className='icon-notice';d.setAttribute('aria-labelledby','rn-title');
  d.innerHTML=`<div class="in-card"><span class="in-glow" aria-hidden="true"></span>
    <p class="in-eyebrow">UPDATE</p>
    <h2 id="rn-title">追加リクエストの仕様変更</h2>
    <p class="in-lead">たくさんの方に遊んでいただき、収録する歌い手様も増えてきました。そこで、追加の条件を次のように変更します。</p>
    <ul class="in-text rn-list">
      <li><b>リクエストが10件以上</b>集まった歌い手様を追加します</li>
      <li>同じ歌い手様へのリクエストは<b>1日1回</b>送れます（お一人でも、最短10日で10件までリクエストできます）</li>
      <li>歌い手様ご本人からの自薦は、引き続き作者のX（@rkun_wolf）への<b>DM</b>で受け付けています</li>
      <li>リクエストがなくても、掲載条件を満たしている歌い手様は、順次追加する場合があります。あらかじめご了承ください</li>
      <li>ご本人からの自薦でも、追加の条件を満たしていない場合は、追加を見送ることがあります</li>
    </ul>
    <p class="in-note">今後ともよろしくお願いします。この内容はお知らせと、ホーム画面の「推しが、まだいない？」の下でも確認できます。</p>
    <button class="in-ok" type="button">確認しました</button></div>`;
  document.body.appendChild(d);
  const close=()=>{set();d.classList.add('out');setTimeout(()=>{try{d.close()}catch(e){}d.remove()},260);try{SFX.tap()}catch(e){}};
  d.querySelector('.in-ok').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault()});
  d.showModal();
}
// アイコンのお知らせが先に出るように少し遅らせる
if(document.readyState==='complete')setTimeout(show,1600);else window.addEventListener('load',()=>setTimeout(show,1600));
})();
