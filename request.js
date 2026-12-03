/* 推しの追加リクエスト
   送り先は Googleフォーム。下の3つを埋めると、ページ内から直接送れるようになります。
   空のあいだは、Xのポスト画面に切り替えて送ってもらいます。 */
const REQUEST_FORM={
  action:'https://docs.google.com/forms/d/e/1FAIpQLScobJz6GvuT2qK0oQGkSeMrhNIV8uYrAnVRBtIFn0R28ys1UQ/formResponse',
  idEntry:'entry.1147328725',   // 推しのX ID
  nameEntry:'entry.1383901381'  // 名前(フォーム側で必須なので、空なら「未記入」を送る)
};

(function(){
  const KEY='voice-crate-req';
  const DAY_MAX=10;
  const box=document.getElementById('req');
  if(!box)return;
  const $=s=>box.querySelector(s);
  const idIn=$('#req-id'),nameIn=$('#req-name'),btn=$('#req-send'),msg=$('#req-msg'),list=$('#req-list');
  // 一度収録から外した歌い手様(removed.js)。リクエストできない
  const blocked=new Set((typeof REMOVED!=='undefined'?REMOVED:[]).map(h=>String(h).toLowerCase()));
  const known=new Map((typeof ROSTER!=='undefined'?ROSTER:[]).filter(r=>!blocked.has(String(r.h).toLowerCase())).map(r=>[String(r.h).toLowerCase(),r.n]));
  const isReady=()=>!!(REQUEST_FORM.action&&REQUEST_FORM.idEntry);
  let st;try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){st={}}
  st.sent=st.sent||[];
  const today=()=>new Date().toLocaleDateString('sv-SE');
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
    const snd=n=>{try{SFX[n]()}catch(e){}};
  const say=(t,k)=>{msg.textContent=t;msg.className='req-msg'+(k?' '+k:'');msg.hidden=!t};

  // 入力から X ID を取り出す(@付き・URL貼り付けにも対応)
  function parse(v){
    v=String(v||'').trim();
    const m=v.match(/(?:x|twitter)\.com\/(?:#!\/)?@?([A-Za-z0-9_]{1,15})/i);
    if(m)v=m[1];
    v=v.replace(/^[@＠]+/,'').replace(/[\s\/?].*$/,'');
    return /^[A-Za-z0-9_]{1,15}$/.test(v)?v:null;
  }
  function check(){
    const raw=idIn.value.trim();
    btn.disabled=false;box.classList.remove('is-blocked');
    if(!raw){say('');box.classList.remove('is-known');return null}
    const id=parse(raw);
    if(!id){say('X IDは英数字と「_」の15文字までです','warn');return null}
    if(blocked.has(id.toLowerCase())){
      box.classList.remove('is-known');box.classList.add('is-blocked');btn.disabled=true;
      say(`@${id} さんは、ご本人様のご意向等により掲載できないため、リクエストできません`,'warn');return null}
    const name=known.get(id.toLowerCase());
    if(name){
      box.classList.add('is-known');
      msg.innerHTML='';msg.hidden=false;msg.className='req-msg ok';
      msg.append(`「${name}」さんはもう収録されています `);
      const a=document.createElement('button');a.type='button';a.className='req-link';a.textContent='図鑑で見る';
      a.onclick=()=>{const t=document.querySelector('.tabs [data-page="collection"]');if(t)t.click();const s=document.getElementById('search');if(s){s.value=id;s.dispatchEvent(new Event('input',{bubbles:true}))}window.scrollTo({top:0,behavior:'smooth'})};
      msg.append(a);
      return null;
    }
    box.classList.remove('is-known');
    if(st.sent.some(x=>x.id.toLowerCase()===id.toLowerCase()&&x.at&&new Date(x.at).toLocaleDateString('sv-SE')===today())){say(`@${id} さんには今日リクエスト済みです。明日また送れます`,'ok');return null}
    say('');
    return id;
  }
  function render(){
    list.innerHTML='';
    const items=st.sent.slice(-12).reverse();
    list.hidden=!items.length;
    if(!items.length)return;
    const h=document.createElement('div');h.className='req-list-h';h.textContent=`あなたが送ったリクエスト ${st.sent.length}件`;list.append(h);
    const w=document.createElement('div');w.className='req-chips';
    items.forEach(x=>{const c=document.createElement('a');c.className='req-chip';c.href='https://x.com/'+x.id;c.target='_blank';c.rel='noopener';c.textContent='@'+x.id+(x.name?' · '+x.name:'');w.append(c)});
    list.append(w);
  }
  function burst(){
    box.classList.remove('sent');void box.offsetWidth;box.classList.add('sent');
    const fx=document.createElement('div');fx.className='req-burst';fx.setAttribute('aria-hidden','true');
    for(let i=0;i<14;i++){const n=document.createElement('i');const a=Math.PI*2*i/14+Math.random()*.4,d=50+Math.random()*60;n.style.setProperty('--x',Math.cos(a)*d+'px');n.style.setProperty('--y',Math.sin(a)*d-20+'px');n.style.setProperty('--r',(Math.random()*360|0)+'deg');n.textContent=['♪','♫','✦'][i%3];fx.append(n)}
    btn.append(fx);setTimeout(()=>fx.remove(),1200);
  }
  async function send(){
    const id=check();
    if(!id){snd('tap');idIn.focus();if(!idIn.value.trim())say('推しのX IDを入れてください','warn');return}
    const name=nameIn.value.trim().slice(0,40);
    if(!isReady()){
      // フォーム未設定のあいだは X のポストで受け付ける
      const t=`#歌い手ガチャ に追加してほしい推し：@${id}${name?`（${name}）`:''}\n@rkun_wolf`;
      window.open('https://x.com/intent/post?text='+encodeURIComponent(t),'_blank','noopener');
      return;
    }
    const nToday=st.sent.filter(x=>x.at&&new Date(x.at).toLocaleDateString('sv-SE')===today()).length;
    if(nToday>=DAY_MAX){say(`リクエストは1日${DAY_MAX}件までです。また明日どうぞ`,'warn');snd('tap');return}
    btn.disabled=true;btn.classList.add('busy');say('送信中…');
    const body=new URLSearchParams();
    body.append(REQUEST_FORM.idEntry,'@'+id.toLowerCase());
    if(REQUEST_FORM.nameEntry)body.append(REQUEST_FORM.nameEntry,name||'未記入');
    try{
      await fetch(REQUEST_FORM.action,{method:'POST',mode:'no-cors',body});
      st.sent.push({id,name,at:Date.now()});save();
      idIn.value='';nameIn.value='';
      snd('stamp');burst();
      say(`@${id} さんをリクエストしました。集計して追加の参考にします`,'ok');
      render();
    }catch(e){
      snd('tap');say('送れませんでした。電波の良い所でもう一度お試しください','warn');
    }finally{btn.disabled=false;btn.classList.remove('busy')}
  }
  idIn.addEventListener('input',check);
  idIn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nameIn.focus()}});
  nameIn.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send()}});
  btn.addEventListener('click',send);
  if(!isReady())$('#req-send .req-send-t').textContent='𝕏でリクエストする';
  render();
})();
