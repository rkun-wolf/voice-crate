/* 推しの指名パック: 出会った推しから1人を選び、1枚確定で迎える。1日何回でも。1回目10,000pt、2回目から倍々に値上がり(5回目以降は160,000pt)、日付が変わると戻る */
(function(){
const BASE_COST=10000,COST_CAP=160000;
const nToday=()=>state.nomDay===today()?(state.nomN||1):0;
const costNow=()=>Math.min(COST_CAP,BASE_COST*2**nToday());
const btn=document.getElementById('nom-open');
if(!btn)return;
const $$=s=>document.querySelector(s);
const snd=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
function paintBtn(){const s=btn.querySelector('.nom-t small');if(s){const n=nToday();s.textContent=n?`出会った推しを1枚確定 ・ 今日${n+1}回目 ${costNow().toLocaleString()}pt`:'出会った推しを1枚確定 ・ 10,000pt〜 ・ 何回でも'}}
paintBtn();
let sel=null,q='';

// ダイアログ
const dlg=document.createElement('dialog');dlg.id='nom';dlg.className='nom';dlg.setAttribute('aria-label','推しの指名パック');
dlg.innerHTML=`<div class="nom-in">
  <div class="nom-head"><div><small>NOMINATION PACK</small><h2>推しの指名パック</h2></div><button class="nom-x" id="nom-close" aria-label="閉じる">×</button></div>
  <p class="nom-lead">図鑑で出会った推しから1人を選ぶと、その人のカードが<b>1枚確定</b>で出ます。絆を深めたい推しに。</p>
  <div class="nom-stat" id="nom-stat"></div>
  <input id="nom-q" class="nom-q" type="search" placeholder="名前・X ID・グループで探す" autocomplete="off" aria-label="指名する推しを探す">
  <div class="nom-grid" id="nom-grid"></div>
  <div class="nom-bar"><div class="nom-pick" id="nom-pick">推しを選んでください</div><button class="btn btn-main nom-go-btn" id="nom-go" disabled>指名する</button></div>
</div>`;
document.body.appendChild(dlg);

function stat(){
  const COST=costNow(),pt=state.points||0,ok=pt>=COST,n=nToday();
  $$('#nom-stat').innerHTML=`<span>今のポイント <b class="${ok?'':'short'}">${pt.toLocaleString()}</b>pt</span><span>必要 <b>${COST.toLocaleString()}</b>pt</span><span class="ok">今日${n+1}回目${n?'（2回目から値上がり）':''}</span>`+(COST<COST_CAP?`<span class="nom-nx">次は ${Math.min(COST_CAP,COST*2).toLocaleString()}pt ・ 日付が変わると10,000ptに戻ります</span>`:`<span class="nom-nx">今日はこれ以上は上がりません ・ 日付が変わると10,000ptに戻ります</span>`);
  const go=$$('#nom-go');
  go.disabled=!sel||!ok;
  go.textContent=!ok?`あと${(COST-pt).toLocaleString()}pt`:'指名する';
}
function list(){
  const all=artists().filter(a=>owns(key(a)));
  const ql=q.toLowerCase();
  const f=ql?all.filter(a=>(a.name+' @'+a.handle+' '+(a.group||'')).toLowerCase().includes(ql)):all;
  return f.sort((a,b)=>(isFav(key(b))-isFav(key(a)))||(bond(owns(key(b)),key(b)).lv-bond(owns(key(a)),key(a)).lv)||(owns(key(b))-owns(key(a)))||b.followers-a.followers);
}
function render(){
  const L=list(),g=$$('#nom-grid');
  if(!L.length){g.innerHTML=`<p class="nom-empty">${q?'見つかりませんでした':'まだ出会った推しがいません。まずはガチャで出会いましょう'}</p>`;return}
  g.innerHTML=L.slice(0,60).map(a=>{const k=key(a),b=bond(owns(k),k),nx=bondNext(b.lv);
    return `<button class="nom-cell${sel===k?' on':''}" data-k="${esc(k)}" type="button">${card(a,{mini:true,static:true,outsideX:true})}<span class="nom-cap">${esc(b.label)} ×${owns(k)}${nx?`<small>次の「${esc(nx.jp)}」まで${nx.n-owns(k)}枚</small>`:''}</span></button>`}).join('')+(L.length>60?`<p class="nom-empty">ほか${L.length-60}人。名前で探してください</p>`:'');
  g.querySelectorAll('.nom-cell').forEach(c=>c.onclick=()=>{sel=c.dataset.k;snd('tap');g.querySelectorAll('.nom-cell').forEach(x=>x.classList.toggle('on',x===c));const a=artists().find(x=>key(x)===sel);$$('#nom-pick').innerHTML=`<small>指名する推し</small><b>${esc(a.name)}</b>`;stat()});
  try{hiUp(g)}catch(e){}
}
function open(){if(typeof charging!=='undefined'&&charging)return;sel=null;q='';$$('#nom-q').value='';$$('#nom-pick').textContent='推しを選んでください';stat();render();if(!dlg.open)dlg.showModal();snd('tap')}
btn.onclick=open;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paintBtn()});
$$('#nom-close').onclick=()=>{dlg.close();snd('close')};
dlg.addEventListener('click',e=>{if(e.target===dlg){dlg.close();snd('close')}});
$$('#nom-q').addEventListener('input',e=>{q=e.target.value.trim();render()});
$$('#nom-go').onclick=()=>{
  if(!sel)return;
  const COST=costNow();
  if((state.points||0)<COST){toast(`ポイントが足りません（${(state.points||0).toLocaleString()} / ${COST.toLocaleString()}pt）`);return}
  const a=artists().find(x=>key(x)===sel);if(!a)return;
  state.points-=COST;state.nomN=nToday()+1;state.nomDay=today();state.nomCount=(state.nomCount||0)+1;save();
  const pe=document.getElementById('points');if(pe)pe.textContent=state.points.toLocaleString();
  dlg.close();paintBtn();cinema(a);
};

// 指名状の演出 → 1枚確定で引く
function cinema(a){
  const t=tier(a.followers),fx=document.createElement('div');fx.className='nomfx';fx.style.setProperty('--t',t.color);
  const name=[...a.name].map((c,i)=>`<span style="--i:${i}">${esc(c)}</span>`).join('');
  fx.innerHTML=`<div class="nf-bg"></div><div class="nf-rays"></div>
    <p class="nf-cap">NOMINATION</p>
    <div class="nf-env"><div class="nf-back"></div><div class="nf-letter"><small>指名状</small><b class="nf-name">${name}</b><em>@${esc(a.handle)}</em></div><div class="nf-front"></div><div class="nf-flap"></div><div class="nf-seal">♪</div></div>
    <p class="nf-sub">あなたの指名に応えて――</p><span class="nf-skip">TAP TO SKIP</span><div class="nf-flash"></div>`;
  document.body.appendChild(fx);
  let done=false,ts=[];const at=(ms,f)=>ts.push(setTimeout(f,ms));
  const finish=()=>{if(done)return;done=true;ts.forEach(clearTimeout);fx.classList.add('s4');setTimeout(()=>{fx.remove();window.__nom=key(a);draw(1)},380)};
  fx.addEventListener('click',finish);
  const q=typeof quick==='function'&&quick();
  requestAnimationFrame(()=>fx.classList.add('s0'));snd('whoosh');
  at(q?200:700,()=>{fx.classList.add('s1');snd('stamp');try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}});
  at(q?400:1300,()=>{fx.classList.add('s2');snd('whoosh')});
  [...a.name].forEach((c,i)=>at((q?500:1800)+i*(q?40:110),()=>snd('atrDrop')));
  at((q?700:2000)+[...a.name].length*(q?40:110),()=>{fx.classList.add('s3');snd('fanfare')});
  at((q?1100:3100)+[...a.name].length*(q?40:110),finish);
}
})();
