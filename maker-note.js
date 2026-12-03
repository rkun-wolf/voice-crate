/* 製作者からのお知らせ: 全員に1回だけ強制表示(初めて開く人も)。10秒たつまで閉じられない。X共有つき
   同じ文章をホーム画面下の「ご利用の前に」のいちばん上にも、タップで開ける形で載せる */
(function(){
const KEY='vc-maker-note-2';// 文章を直したら番号を上げると、全員にもう一度出る
const XURL='https://x.com/rkun_wolf';
const em=s=>`<b class="mn-em">${s}</b>`;
const BODY=`
<p>はじめまして。歌い手ガチャ『VOICE CRATE』を制作した<a class="mn-me" href="${XURL}" target="_blank" rel="noopener noreferrer">あーるくん。</a>と申します。</p>
<p>このたびは、たくさんの方に本サイトをご覧いただき、遊んでいただき、本当にありがとうございます。とても嬉しく思っています。</p>
<p>本サイトは、<br>${em('「たくさんいる歌い手様が、歌の好きな多くの方の目に留まるきっかけになれば」')}<br>${em('「リスナーの皆さまが、今の推し様を布教するツールのひとつとして使ってくだされば」')}<br>という想いから制作しました。その形として、『ガチャ』で出会えるサイトにさせていただきました。</p>
<p>なお、サイトの機能の追加は、今回をもって終了とさせていただきます。<br>歌い手様の収録は、ご本人からの自薦や皆さまからのリクエストをもとに、今後も順次追加してまいります。<br>また、掲載の削除のご依頼も承っております。ご希望の歌い手様は、制作者のX（@rkun_wolf）までご連絡ください。何卒よろしくお願いいたします。</p>
<p>歌い手としての活動も、推し活も、その人にとって人生の大きな一部だと思っています。これからも本サイトを活用していただけましたら幸いです。</p>
<p>このサイトが少しでも、</p>
<ul class="mn-wish"><li>歌い手様の活動が、より輝かしく、より良いものになりますように。</li><li>歌が好きな方が、さまざまな歌い手様と出会えますように。</li><li>そして、一期一会の素敵な出会いがありますように。</li></ul>
<p>心からそう願っております。</p>
<p>長くなりましたが、これからも皆さまと一緒に、歌い手活動や推し活を楽しんでいけましたら幸いです。<br>今後とも『VOICE CRATE』をよろしくお願いいたします。</p>
<p class="mn-sign">あーるくん。</p>`;
window.MAKER_NOTE=BODY;

/* ホーム画面下の注意書きのいちばん上に追加 */
(function(){const dl=document.querySelector('.notice .nt');if(!dl||dl.querySelector('.mn-home'))return;
  const dt=document.createElement('dt');dt.className='mn-home-dt';dt.textContent='製作者からのお知らせ';
  const dd=document.createElement('dd');dd.className='mn-home';
  dd.innerHTML=`このサイトを作った想いと、今後についてのお知らせです。<details class="nt-more mn-more"><summary>タップして読む</summary><div class="mn-body">${BODY}</div><button class="mn-share-mini" type="button">𝕏 この想いを共有する</button></details>`;
  dl.prepend(dt,dd);dd.querySelector('.mn-share-mini').onclick=share;dd.querySelector('.mn-more').addEventListener('toggle',e=>{if(e.target.open)setTimeout(()=>{try{prep()}catch(e){}},50)})})();

/* 共有用の画像 */
async function makeImage(){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  try{await Promise.all(['900 40px Unbounded','700 40px "Zen Kaku Gothic New"','500 40px "Zen Kaku Gothic New"'].map(f=>document.fonts.load(f)))}catch(e){}
  const JP='"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",sans-serif',EN='Unbounded,'+JP;
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1d1530');g.addColorStop(1,'#0a0810');c.fillStyle=g;c.fillRect(0,0,W,H);
  g=c.createRadialGradient(W/2,120,10,W/2,120,700);g.addColorStop(0,'#f2c86f33');g.addColorStop(1,'#f2c86f00');c.fillStyle=g;c.fillRect(0,0,W,H);
  // 枠
  c.strokeStyle='#f2c86f66';c.lineWidth=2;c.strokeRect(50,50,W-100,H-100);c.strokeStyle='#f2c86f22';c.strokeRect(64,64,W-128,H-128);
  c.textAlign='center';c.fillStyle='#f2c86f';c.font='700 26px '+EN;c.letterSpacing='12px';c.fillText('MESSAGE FROM THE MAKER',W/2,160);c.letterSpacing='0px';
  c.fillStyle='#fff6e4';c.font='900 64px '+JP;c.fillText('製作者からのお知らせ',W/2,250);
  c.fillStyle='#c9c0d8';c.font='500 30px '+JP;c.fillText('このサイトは、こんな想いから生まれました。',W/2,330);
  // 強調の2行(かぎかっこ)
  const box=(y,lines)=>{const h=lines.length*58+52;c.fillStyle='#ffffff0d';c.strokeStyle='#f2c86f55';c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(110,y,W-220,h,26):c.rect(110,y,W-220,h);c.fill();c.stroke();
    c.fillStyle='#fff3c4';c.font='700 38px '+JP;lines.forEach((l,i)=>c.fillText(l,W/2,y+70+i*58));return y+h};
  let y=box(380,['「たくさんいる歌い手様が、','歌の好きな多くの方の','目に留まるきっかけになれば」']);
  y=box(y+28,['「リスナーの皆さまが、今の推し様を','布教するツールのひとつとして','使ってくだされば」']);
  // 願い
  c.fillStyle='#e9e3f2';c.font='500 32px '+JP;
  ['歌い手様の活動が、より輝かしいものになりますように。','歌が好きな方が、さまざまな歌い手様と出会えますように。','一期一会の素敵な出会いがありますように。'].forEach((l,i)=>c.fillText(l,W/2,y+80+i*56));
  // 線と署名
  g=c.createLinearGradient(W/2-200,0,W/2+200,0);g.addColorStop(0,'#f2c86f00');g.addColorStop(.5,'#f2c86f');g.addColorStop(1,'#f2c86f00');c.fillStyle=g;c.fillRect(W/2-200,y+235,400,2);
  c.fillStyle='#fff6e4';c.font='700 36px '+JP;c.fillText('あーるくん。',W/2,y+298);
  c.fillStyle='#9c93ad';c.font='500 26px '+EN;c.fillText('@rkun_wolf',W/2,y+338);
  c.fillStyle='#f2c86f';c.font='900 34px '+EN;c.letterSpacing='8px';c.fillText('VOICE CRATE',W/2,H-112);c.letterSpacing='0px';
  c.fillStyle='#9c93ad';c.font='500 24px '+JP;c.fillText('歌い手ガチャ',W/2,H-74);
  return cv}
const SITE='https://rkun-wolf.github.io/voice-crate/';
const TEXT=`歌い手ガチャ『VOICE CRATE』製作者からのお知らせ\n歌い手様と、歌が好きな方の一期一会の出会いがありますように。\n#歌い手ガチャ #VOICECRATE\n${SITE}`;
let file=null;
function prep(){if(file)return Promise.resolve(file);return makeImage().then(cv=>new Promise(ok=>cv.toBlob(b=>{if(b)file=new File([b],'voice-crate-message.jpg',{type:'image/jpeg'});ok(file)},'image/jpeg',.9)))}
/* 画像ごとXに投稿: 画像を先に作っておき、押した瞬間に共有シートを開く(Xを選ぶと画像つきの投稿画面になる)
   画像つき共有ができないブラウザ(Xアプリ内など)では、画像の保存とポストの画面を出す */
function share(){try{SFX.tap()}catch(e){}
  let ok=false;try{ok=!!(file&&navigator.canShare&&navigator.share&&navigator.canShare({files:[file]}))}catch(e){}
  if(ok){navigator.share({files:[file],text:TEXT}).catch(e=>{if(!e||e.name!=='AbortError')fallback()});return}
  fallback()}
async function fallback(){const u='https://x.com/intent/post?text='+encodeURIComponent(TEXT);
  const box=document.getElementById('sharebox');
  if(!box){const w=window.open(u,'_blank');if(w){try{w.opener=null}catch(e){}}else location.href=u;return}
  const img=document.getElementById('share-img'),st=document.getElementById('share-status');
  document.getElementById('share-text').textContent=TEXT;document.getElementById('share-x').href=u;
  const sb=document.getElementById('share-native');if(sb)sb.hidden=true;
  img.removeAttribute('src');st.textContent='画像を作っています…';if(!box.open)box.showModal();
  try{const cv=await makeImage();img.src=cv.toDataURL('image/jpeg',.9);st.innerHTML='このブラウザでは画像を自動で添付できません。<br><b>1.</b> 画像を長押しして保存　<b>2.</b>「ポストする」を押し、保存した画像を添付してください'}catch(e){st.textContent='画像を作れませんでした。文章だけでポストできます。'}}
window.makerShare=share;

/* 強制表示 */
const get=()=>{try{return localStorage.getItem(KEY)}catch(e){return '1'}},set=()=>{window.__mnPending=false;try{localStorage.setItem(KEY,'1')}catch(e){}};
if(!get())window.__mnPending=true;
function show(){
  if(get())return;
  if(document.getElementById('intro')||document.querySelector('dialog[open]')||document.querySelector('#gcx')){setTimeout(show,250);return}
  const d=document.createElement('dialog');d.className='maker-note';d.setAttribute('aria-labelledby','mn-title');
  d.innerHTML=`<div class="mn-card" tabindex="-1"><span class="mn-glow" aria-hidden="true"></span>
    <p class="mn-eyebrow">MESSAGE FROM THE MAKER</p>
    <h2 id="mn-title">製作者からのお知らせ</h2>
    <div class="mn-body">${BODY}</div>
    <div class="mn-foot"><div class="mn-bar" aria-hidden="true"><i></i></div><p class="mn-wait">10秒たつと閉じられます</p>
      <button class="mn-x" type="button">𝕏 この想いを共有する</button>
      <button class="mn-ok" type="button" disabled>閉じる</button></div></div>`;
  document.body.appendChild(d);
  const ok=d.querySelector('.mn-ok');
  setTimeout(()=>{ok.disabled=false;d.classList.add('ready');d.querySelector('.mn-wait').textContent='お読みいただき、ありがとうございました'},10000);
  ok.onclick=()=>{if(ok.disabled)return;set();d.classList.add('out');setTimeout(()=>{try{d.close()}catch(e){}d.remove()},300);try{SFX.tap()}catch(e){}};
  d.querySelector('.mn-x').onclick=share;setTimeout(()=>{try{prep()}catch(e){}},600);
  d.addEventListener('cancel',e=>e.preventDefault());
  d.showModal();const cd=d.querySelector('.mn-card');try{cd.focus({preventScroll:true})}catch(e){cd.focus()}cd.scrollTop=0;requestAnimationFrame(()=>cd.scrollTop=0);
}
// ほかのお知らせより先に出す(「ご利用の前に」を閉じたらすぐ)
if(document.readyState==='complete')setTimeout(show,300);else window.addEventListener('load',()=>setTimeout(show,300));
})();
