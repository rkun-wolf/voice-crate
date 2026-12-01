/* グループごとの専用コンプリート演出
   決まり: 動かすのは transform / opacity だけ。ぼかしや画面全体の合成は使わない。粒は少なめ、軽量モードでさらに半分。 */
(function(){
const GFX_VER=1;

/* ---- 紋章・粒の絵(SVG) ---- */
const S=(b,vb='0 0 100 100')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${b}</svg>`;
const ICON={
  berry:(a,b)=>S(`<path d="M50 30c22 0 34 12 30 30-4 20-20 34-30 36C40 94 24 80 20 60c-4-18 8-30 30-30z" fill="${a}"/><path d="M50 32l-14-14 10 2 4-10 4 10 10-2z" fill="#3fbf6a"/>${[[38,50],[56,48],[46,64],[62,64],[36,70],[52,80]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="${b}"/>`).join('')}`),
  crown:(a,b)=>S(`<path d="M14 72L20 30l18 20 12-28 12 28 18-20 6 42z" fill="${a}"/><rect x="14" y="72" width="72" height="10" rx="3" fill="${a}"/>${[[20,30],[50,22],[80,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${b}"/>`).join('')}<circle cx="50" cy="60" r="6" fill="${b}"/>`),
  boat:(a,b)=>S(`<path d="M50 14v50" stroke="${b}" stroke-width="3"/><path d="M52 18c16 8 22 22 22 38H52z" fill="${b}"/><path d="M48 24c-12 8-16 20-16 32h16z" fill="${b}" opacity=".8"/><path d="M14 64h72l-10 16H24z" fill="${a}"/><path d="M6 88q11-8 22 0t22 0 22 0 22 0" stroke="${b}" stroke-width="3" fill="none"/>`),
  bubble:(a,b)=>S(`<circle cx="50" cy="50" r="36" fill="none" stroke="${a}" stroke-width="5"/><circle cx="38" cy="36" r="8" fill="${b}"/>`),
  swords:(a,b)=>S(`<g stroke-linecap="round"><path d="M18 18l56 56" stroke="${a}" stroke-width="8"/><path d="M82 18L26 74" stroke="${a}" stroke-width="8"/><path d="M64 80l16-16M20 64l16 16" stroke="${b}" stroke-width="7"/><path d="M78 84l6 6M16 90l6-6" stroke="${b}" stroke-width="9"/></g>`),
  sword:(a,b)=>S(`<g stroke-linecap="round"><path d="M50 8v66" stroke="${a}" stroke-width="9"/><path d="M32 74h36" stroke="${b}" stroke-width="8"/><path d="M50 78v14" stroke="${b}" stroke-width="8"/></g><path d="M50 4l6 10H44z" fill="${a}"/>`),
  spark:(a,b)=>S(`<path d="M50 4l8 38 38 8-38 8-8 38-8-38-38-8 38-8z" fill="${a}"/><circle cx="50" cy="50" r="7" fill="${b}"/>`),
  splat:(a,b)=>S(`<path d="M50 12c8 0 10 14 18 12s12-6 14 4-8 12-4 20 12 12 6 20-14 0-18 8-6 14-16 12-6-12-14-14-16 6-18-4 8-12 4-20-14-12-8-20 14 0 18-8 2-14 14-14z" fill="${a}"/>`),
  dice:(a,b)=>S(`<rect x="12" y="12" width="76" height="76" rx="16" fill="${a}"/>${[[30,30],[70,30],[30,50],[70,50],[30,70],[70,70]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="${b}"/>`).join('')}`),
  note:(a,b)=>S(`<path d="M36 74V24l40-10v48" stroke="${a}" stroke-width="7" fill="none" stroke-linejoin="round"/><ellipse cx="28" cy="76" rx="13" ry="10" fill="${a}"/><ellipse cx="68" cy="64" rx="13" ry="10" fill="${a}"/><path d="M36 34l40-10" stroke="${b}" stroke-width="5"/>`),
  shoe:(a,b)=>S(`<path d="M10 64c0-14 6-30 14-30 6 0 8 10 18 12s26 4 36 10 14 10 12 16H10z" fill="${a}"/><path d="M10 72h80v8H10z" fill="${b}"/>${[0,1,2].map(i=>`<path d="M${36+i*9} ${46+i*2}l6 6" stroke="${b}" stroke-width="3"/>`).join('')}`),
  foot:(a,b)=>S(`<ellipse cx="50" cy="58" rx="16" ry="26" fill="${a}"/><ellipse cx="50" cy="24" rx="11" ry="10" fill="${a}"/>`),
  meteor:(a,b)=>S(`<path d="M8 8L62 52" stroke="${b}" stroke-width="10" stroke-linecap="round" opacity=".5"/><path d="M26 18L66 54" stroke="${b}" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="62" r="18" fill="${a}"/>`),
  lips:(a,b)=>S(`<path d="M8 50c10-14 22-20 30-16 6 3 9 4 12 4s6-1 12-4c8-4 20 2 30 16-12 18-26 26-42 26S20 68 8 50z" fill="${a}"/><path d="M14 50c14 4 26 6 36 6s22-2 36-6" stroke="${b}" stroke-width="3" fill="none"/>`),
  petal:(a,b)=>S(`<path d="M50 8c20 18 26 40 0 84C24 48 30 26 50 8z" fill="${a}"/><path d="M50 20v60" stroke="${b}" stroke-width="2" opacity=".6"/>`),
  hex:(a,b)=>S(`<path d="M50 6l38 22v44L50 94 12 72V28z" fill="none" stroke="${a}" stroke-width="5"/>${['#ff5a5a','#5ab0ff','#6fe3b4','#f2c86f','#b897ff','#ffffff'].map((c,i)=>{const t=i*Math.PI/3-Math.PI/2;return `<circle cx="${50+Math.cos(t)*30}" cy="${50+Math.sin(t)*30}" r="7" fill="${c}"/>`}).join('')}<circle cx="50" cy="50" r="10" fill="${b}"/>`),
  orb:(a,b)=>S(`<circle cx="50" cy="50" r="30" fill="${a}"/><circle cx="40" cy="40" r="10" fill="${b}" opacity=".7"/>`),
  clock:(a,b)=>S(`<circle cx="50" cy="50" r="44" fill="none" stroke="${a}" stroke-width="5"/>${Array.from({length:12},(_,i)=>{const t=i*Math.PI/6;return `<path d="M${50+Math.cos(t)*36} ${50+Math.sin(t)*36}L${50+Math.cos(t)*42} ${50+Math.sin(t)*42}" stroke="${a}" stroke-width="${i%3?2:5}"/>`}).join('')}<g class="hh"><path d="M50 50V26" stroke="${b}" stroke-width="6" stroke-linecap="round"/></g><g class="mh"><path d="M50 50V12" stroke="${a}" stroke-width="3" stroke-linecap="round"/></g><circle cx="50" cy="50" r="5" fill="${b}"/>`),
  gear:(a,b)=>S(`<circle cx="50" cy="50" r="22" fill="none" stroke="${a}" stroke-width="10" stroke-dasharray="9 7"/><circle cx="50" cy="50" r="10" fill="${b}"/>`),
  horizon:(a,b)=>S(`<path d="M20 64a30 30 0 0 1 60 0z" fill="${a}"/><path d="M4 66h92" stroke="${b}" stroke-width="3"/>${[0,1,2,3,4].map(i=>{const t=Math.PI+(i+1)*Math.PI/6;return `<path d="M${50+Math.cos(t)*36} ${64+Math.sin(t)*36}L${50+Math.cos(t)*46} ${64+Math.sin(t)*46}" stroke="${a}" stroke-width="3"/>`}).join('')}<path d="M24 78h52M34 88h32" stroke="${b}" stroke-width="2" opacity=".6"/>`),
  wing:(a,b)=>S(`<path d="M50 90C40 60 20 40 4 30c14 0 24 2 32 8-6-10-10-20-10-30 12 8 20 20 24 34 2-14 2-26-2-38 12 14 16 34 12 58z" fill="${a}"/><path d="M50 90c2-20 0-40-4-56" stroke="${b}" stroke-width="2" fill="none"/>`),
  feather:(a,b)=>S(`<path d="M50 6c18 16 24 44 4 86-2-30-20-50-4-86z" fill="${a}"/><path d="M52 14c-2 26-2 50 2 78" stroke="${b}" stroke-width="2" fill="none"/>`),
  star:(a,b)=>S(`<path d="M50 6l12 30 32 3-24 21 7 32-27-17-27 17 7-32L6 39l32-3z" fill="${a}"/><circle cx="50" cy="52" r="8" fill="${b}"/>`),
  pix:(a,b)=>S(`<g fill="${a}" shape-rendering="crispEdges"><rect x="40" y="0" width="10" height="10"/><rect x="30" y="10" width="10" height="10"/><rect x="40" y="10" width="10" height="10"/><rect x="50" y="10" width="10" height="10"/><rect x="0" y="20" width="10" height="10"/><rect x="10" y="20" width="10" height="10"/><rect x="20" y="20" width="10" height="10"/><rect x="30" y="20" width="10" height="10"/><rect x="40" y="20" width="10" height="10"/><rect x="50" y="20" width="10" height="10"/><rect x="60" y="20" width="10" height="10"/><rect x="70" y="20" width="10" height="10"/><rect x="80" y="20" width="10" height="10"/><rect x="10" y="30" width="10" height="10"/><rect x="20" y="30" width="10" height="10"/><rect x="30" y="30" width="10" height="10"/><rect x="40" y="30" width="10" height="10"/><rect x="50" y="30" width="10" height="10"/><rect x="60" y="30" width="10" height="10"/><rect x="70" y="30" width="10" height="10"/><rect x="20" y="40" width="10" height="10"/><rect x="30" y="40" width="10" height="10"/><rect x="40" y="40" width="10" height="10"/><rect x="50" y="40" width="10" height="10"/><rect x="60" y="40" width="10" height="10"/><rect x="10" y="50" width="10" height="10"/><rect x="20" y="50" width="10" height="10"/><rect x="30" y="50" width="10" height="10"/><rect x="50" y="50" width="10" height="10"/><rect x="60" y="50" width="10" height="10"/><rect x="70" y="50" width="10" height="10"/><rect x="0" y="60" width="10" height="10"/><rect x="10" y="60" width="10" height="10"/><rect x="70" y="60" width="10" height="10"/><rect x="80" y="60" width="10" height="10"/></g><rect x="40" y="30" width="10" height="10" fill="${b}"/>`,'0 0 90 70'),
  milk:(a,b)=>S(`<path d="M50 8C40 30 26 46 26 62a24 24 0 0 0 48 0c0-16-14-32-24-54z" fill="${a}"/><ellipse cx="40" cy="60" rx="5" ry="9" fill="${b}" opacity=".7"/>`),
  mcrown:(a,b)=>S(`<path d="M10 80c0-10 4-14 8-14l4-28 8 22 8-32 12 34 12-34 8 32 8-22 4 28c4 0 8 4 8 14z" fill="${a}"/>${[[22,32],[38,26],[50,24],[62,26],[78,32]].map(([x,y])=>`<circle cx="${x}" cy="${y-6}" r="5" fill="${a}"/>`).join('')}<ellipse cx="50" cy="82" rx="42" ry="8" fill="${b}" opacity=".6"/>`),
  lock:(a,b)=>S(`<path d="M30 46V32a20 20 0 0 1 40 0v14" stroke="${a}" stroke-width="8" fill="none"/><rect x="20" y="44" width="60" height="46" rx="8" fill="${a}"/><circle cx="50" cy="62" r="7" fill="${b}"/><path d="M50 66v12" stroke="${b}" stroke-width="5"/>`),
  key:(a,b)=>S(`<circle cx="30" cy="50" r="16" fill="none" stroke="${a}" stroke-width="7"/><path d="M46 50h44M76 50v14M86 50v10" stroke="${a}" stroke-width="7"/>`),
  clover:(a,b)=>S(`${['#ffffff','#7fe39a','#ffb36b','#7fb8ff'].map((c,i)=>`<g transform="rotate(${i*90} 50 50)"><path d="M50 48c-4-14-20-20-26-10s4 22 26 10z" fill="${c}" stroke="${a}" stroke-width="2"/></g>`).join('')}<path d="M50 52c4 16 2 30-6 42" stroke="${a}" stroke-width="5" fill="none"/>`),
  leaf:(a,b)=>S(`<path d="M50 90C20 70 14 40 30 24c10-10 20-4 20 8 0-12 10-18 20-8 16 16 10 46-20 66z" fill="${a}"/>`),
  melon:(a,b)=>S(`<path d="M8 40a42 42 0 0 0 84 0z" fill="${b}"/><path d="M14 40a36 36 0 0 0 72 0z" fill="${a}"/>${[30,42,58,70].map((x,i)=>`<ellipse cx="${x}" cy="${52+(i%2)*6}" rx="2" ry="3.4" fill="#5a3a1a"/>`).join('')}`,'0 0 100 90'),
  hood:(a,b)=>S(`<path d="M50 10c22 0 36 18 36 40v40H14V50c0-22 14-40 36-40z" fill="${a}"/><path d="M50 22c14 0 24 12 24 28v8H26v-8c0-16 10-28 24-28z" fill="${b}"/><path d="M40 58v20M60 58v20" stroke="${b}" stroke-width="3"/>`),
  harmo:(a,b)=>S(`${[['#ff4d5e',38,38],['#ffd23f',62,38],['#6fb8ff',38,62],['#b48cff',62,62]].map(([c,x,y])=>`<circle cx="${x}" cy="${y}" r="22" fill="${c}" fill-opacity=".62" stroke="#ffffff" stroke-opacity=".85" stroke-width="2.2"/>`).join('')}<path d="M50 34l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#ffffff"/>`),
  qnote:(a,b)=>S(`<path d="M40 76V20c10 6 24 10 30 22-8-6-18-8-24-8v42" fill="${a}"/><ellipse cx="32" cy="78" rx="14" ry="10" fill="${a}" transform="rotate(-20 32 78)"/><ellipse cx="28" cy="74" rx="4" ry="2.6" fill="${b}" opacity=".7" transform="rotate(-20 28 74)"/>`),
  polaris:(a,b)=>S(`<path d="M50 0l7 43 43 7-43 7-7 43-7-43L0 50l43-7z" fill="${a}"/><path d="M50 26l3 21 21 3-21 3-3 21-3-21-21-3 21-3z" fill="${b}"/>`),
};

/* ---- 立体化: 面のグラデーション・上側のツヤ・落ち影・縁の光を足す(画像は最初に1回だけ描かれる) ---- */
const hx=c=>{c=String(c||'#888').replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)||0)};
const mix=(c,t,k)=>{const a=hx(c),b=hx(t);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const recolor=(body,col)=>body.replace(/(fill|stroke)="(?!none)[^"]*"/g,`$1="${col}"`);
function art(name,a,b){
  const raw=ICON[name]('url(#A)','url(#B)'),vb=(raw.match(/viewBox="([^"]+)"/)||[])[1]||'0 0 100 100',body=raw.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
  const [vx,vy,vw,vh]=vb.split(' ').map(Number);
  const g=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${mix(c,'#ffffff',.55)}"/><stop offset=".42" stop-color="${mix(c,'#000000',0)}"/><stop offset="1" stop-color="${mix(c,'#000000',.5)}"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx-6} ${vy-6} ${vw+14} ${vh+16}"><defs>${g('A',a)}${g('B',b)}<linearGradient id="H" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".38" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="rim" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="erode" radius="1.4" in="SourceAlpha" result="e"/><feComposite in="SourceAlpha" in2="e" operator="out"/></filter><mask id="M" maskUnits="userSpaceOnUse" x="${vx-6}" y="${vy-6}" width="${vw+14}" height="${vh+16}">${recolor(body,'#fff')}</mask></defs><g transform="translate(3 6)" opacity=".5" filter="url(#sh)">${recolor(body,'#000')}</g>${body}<rect x="${vx-6}" y="${vy-6}" width="${vw+14}" height="${vh*.62}" fill="url(#H)" mask="url(#M)"/><g filter="url(#rim)" opacity=".55" transform="translate(-.6 -.8)">${recolor(body,'#fff')}</g></svg>`;
}
const uri=svg=>`url('data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g,'%27')}')`;

/* ---- 各グループの演出設定 ----
   bg: 背景, bg2: 盛り上がり後の背景, c1/c2: 色, em: 紋章, pt: 粒, mo: 粒の動き(fall/rise/burst/drift),
   fx: 仕掛け, en: カードの登場(fall/rise/side/zoom), font, tag: ひとこと, snd: 音 */
const GFX={
 'すとぷり':{cap:'STRAWBERRY PRINCE',bg:'radial-gradient(80% 60% at 50% 30%,#5a1030,#2a0b16 60%,#12050a)',bg2:'radial-gradient(80% 60% at 50% 30%,#ff8fab,#b3204a 45%,#3a0a1a)',c1:'#ff4d6d',c2:'#ffe1e8',em:'crown',ec:['#ffd36b','#ff4d6d'],pt:'berry',pc:['#ff3b5c','#ffe680'],mo:'fall',fx:'rays',en:'fall',font:'round',tag:'苺の王子さまたち、全員集合',x2:['bokeh'],bk:['#a86cff','#ff8c2a','#ff6fb5','#3fa6ff','#ffd84a','#ff3b3b'],emv:'drop',snd:{type:'sine',arp:[72,76,79,84,88],ch:[60,64,67,72],kind:'bells'}},
 '浦島坂田船':{cap:'ALL ABOARD',bg:'linear-gradient(180deg,#0b2d4d,#04203a 55%,#021424)',bg2:'linear-gradient(180deg,#ffcf9a,#ff8f6b 30%,#1e5f8f 60%,#04203a)',c1:'#7fd3ea',c2:'#ffe9a8',em:'boat',ec:['#c0392b','#fff3dc'],pt:'bubble',pc:['#bfeaff','#ffffff'],mo:'rise',fx:'waves',en:'rise',font:'mincho',tag:'4人を乗せて、船が出る',x2:['glint'],emv:'bob',snd:{type:'triangle',arp:[62,64,67,69,74,76],ch:[50,57,62,64],kind:'wave'}},
 '騎士X':{cap:'KNIGHT X',bg:'radial-gradient(80% 60% at 50% 40%,#1c2340,#0a0f1e 65%,#04060c)',bg2:'radial-gradient(70% 55% at 50% 40%,#e8eeff,#5a6ea8 35%,#141a33 70%)',c1:'#c9d6ff',c2:'#f2c86f',em:'swords',ec:['#dfe6f5','#f2c86f'],pt:'spark',pc:['#fff3c4','#c9d6ff'],mo:'burst',fx:'swords',en:'side',font:'serif',tag:'誓いの剣が、ひとつに交わる',x2:['beams'],emv:'drop',snd:{type:'sawtooth',arp:[55,62,67,74],ch:[43,50,55,62],kind:'clang'}},
 'AMPTAKxCOLORS':{cap:'AMPTAK × COLORS',bg:'radial-gradient(80% 60% at 50% 40%,#2a1640,#120a1e 65%)',bg2:'conic-gradient(from 0deg at 50% 45%,#ff5a7a,#ffb35a,#ffe35a,#6fe3b4,#5ab0ff,#b97aff,#ff5a7a)',c1:'#ffffff',c2:'#ffe35a',em:'splat',ec:['#ff5a7a','#fff'],pt:'splat',pc:['#ff5a7a','#ffb35a','#ffe35a','#6fe3b4','#5ab0ff','#b97aff'],mo:'burst',fx:'paint',en:'zoom',font:'round',tag:'6つの色が、ひとつに混ざる',x2:['stripes','bokeh'],bk:['#ff5a7a','#ffb35a','#ffe35a','#6fe3b4','#5ab0ff','#b97aff'],emv:'pop',snd:{type:'sawtooth',arp:[67,71,74,79,83,86],ch:[55,59,62,67],kind:'bells'}},
 'いれいす':{cap:'IRREGULAR DICE',bg:'radial-gradient(80% 60% at 50% 40%,#2a0f3d,#13071f 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#ff9fe0,#7a2fb8 45%,#1a0828)',c1:'#ffffff',c2:'#ff7ad9',em:'dice',ec:['#ffffff','#e0245e'],pt:'dice',pc:['#ffffff','#2a0f3d'],mo:'fall',fx:'rays',en:'fall',font:'round',tag:'6人そろえば、ゾロ目の奇跡',x2:['bokeh'],bk:['#ff7ab8','#ff3b3b','#3f7bff','#9b5cff','#ffd84a','#7fd3ff'],emv:'roll',snd:{type:'triangle',arp:[69,73,76,81,85],ch:[57,61,64,69],kind:'dice'}},
 'シクフォニ':{cap:'SIXFONIA',bg:'radial-gradient(80% 60% at 50% 40%,#1c1636,#0c0a1a 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#fff3c4,#b8892e 35%,#2a1a40 70%)',c1:'#f2c86f',c2:'#ffffff',em:'note',ec:['#f2c86f','#fff3c4'],pt:'note',pc:['#ff5a7a','#ffb35a','#ffe35a','#6fe3b4','#5ab0ff','#b97aff'],mo:'drift',fx:'staff',en:'zoom',font:'serif',tag:'6人で奏でる、ひとつのシンフォニー',x2:['eq'],emv:'pop',snd:{type:'triangle',arp:[60,64,67,72,76,79,84],ch:[48,55,60,64,67],kind:'strings'}},
 'すにすて':{cap:'SNEAKER STEP',bg:'linear-gradient(180deg,#14221c,#0b1410 60%,#060a08)',bg2:'radial-gradient(70% 55% at 50% 40%,#fff6c2,#ffd84d 30%,#2f7a5a 65%,#0b1410)',c1:'#ffffff',c2:'#ffd84d',em:'shoe',ec:['#ffffff','#ffd84d'],pt:'foot',pc:['#ffffff','#ffd84d'],mo:'drift',fx:'steps',en:'side',font:'round',tag:'7足のスニーカーで、次の一歩へ',x2:['speed'],emv:'slide',snd:{type:'square',arp:[64,67,71,74,76],ch:[52,59,64,67],kind:'steps'}},
 'めておら':{cap:'METEORITES',bg:'radial-gradient(90% 70% at 50% 0%,#14224a,#050817 70%)',bg2:'radial-gradient(80% 60% at 50% 35%,#cfe8ff,#4a6fd0 35%,#0a1030 75%)',c1:'#9fd8ff',c2:'#ffffff',em:'meteor',ec:['#ffe9a8','#9fd8ff'],pt:'spark',pc:['#ffffff','#9fd8ff'],mo:'burst',fx:'meteor',en:'fall',font:'serif',tag:'夜空を裂いて、流星群が降る',x2:['ring'],emv:'fly',snd:{type:'sine',arp:[76,79,83,88,91],ch:[64,67,71,76],kind:'whoosh'}},
 'とぅるりぷ':{cap:'TRUE & LIP',bg:'radial-gradient(80% 60% at 50% 40%,#3d0710,#1a0306 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#ffd1d9,#e01e3c 35%,#3d0710 75%)',c1:'#ff2e4d',c2:'#ffd1d9',em:'lips',ec:['#e01e3c','#ffd1d9'],pt:'petal',pc:['#e01e3c','#ff6b81'],mo:'fall',fx:'curtain',en:'zoom',font:'serif',tag:'嘘のない声が、心を繋ぐ',x2:['spot'],emv:'pop',snd:{type:'triangle',arp:[62,65,69,72,76],ch:[50,57,60,65],kind:'strings'}},
 'EL6':{cap:'ELEMENT SICKS',bg:'radial-gradient(80% 60% at 50% 40%,#1a1230,#07070f 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#e6d9ff,#6a3fd0 35%,#120a28 70%)',c1:'#b38cff',c2:'#ffffff',em:'hex',ec:['#b38cff','#ffffff'],pt:'orb',pc:['#ff5a5a','#5ab0ff','#6fe3b4','#f2c86f','#b897ff','#ffffff'],mo:'burst',fx:'orbs',en:'zoom',font:'mono',tag:'6つのエレメントが、共鳴する',x2:['ring'],emv:'spin',snd:{type:'square',arp:[62,69,74,76,81],ch:[50,57,62,69],kind:'synth'}},
 'クロノヴァ':{cap:'CHRONO ▷◀ REVERSE',bg:'linear-gradient(90deg,#e9e6f0 0 50%,#0b0b0f 50%)',bg2:'radial-gradient(70% 55% at 50% 40%,#ffffff,#8a8aa0 35%,#0b0b0f 70%)',c1:'#ffffff',c2:'#ff3b5c',em:'clock',ec:['#ffffff','#ff3b5c'],pt:'gear',pc:['#ffffff','#ff3b5c'],mo:'drift',fx:'split',en:'side',font:'mono',tag:'時を、覆せ',x2:['swap','ring'],emv:'pop',snd:{type:'sawtooth',arp:[57,60,64,69,72],ch:[45,52,57,60],kind:'tick'}},
 'さいはて':{cap:'SAIHATE',bg:'linear-gradient(180deg,#031018,#0a2a35 60%,#020a10)',bg2:'linear-gradient(180deg,#0a3a4a,#2a8a7a 35%,#ffd9a0 70%,#2a2040)',c1:'#6fe3b4',c2:'#ffd9a0',em:'horizon',ec:['#ffd9a0','#6fe3b4'],pt:'spark',pc:['#6fe3b4','#b897ff'],mo:'rise',fx:'aurora',en:'rise',font:'mincho',tag:'最果てで、全員と出会えた',x2:['glint'],emv:'rise',snd:{type:'sine',arp:[62,66,69,73,78],ch:[50,57,62,66,69],kind:'pad'}},
 'ブラフラ':{cap:'BLACK FLAP',bg:'radial-gradient(80% 60% at 50% 40%,#1a1a1a,#050505 65%)',bg2:'radial-gradient(70% 55% at 50% 45%,#ffffff,#9a9a9a 30%,#141414 70%)',c1:'#ffffff',c2:'#ff4d4d',em:'wing',ec:['#ffffff','#bdbdbd'],pt:'feather',pc:['#ffffff','#2a2a2a'],mo:'fall',fx:'wings',en:'rise',font:'serif',tag:'傷ついた翼で、もう一度高く',x2:['updraft'],emv:'rise',snd:{type:'triangle',arp:[57,60,64,67,72,76],ch:[45,52,57,64],kind:'whoosh'}},
 'などすた':{cap:'NERD STAR',bg:'radial-gradient(80% 60% at 50% 40%,#22124a,#0d0820 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#f2e6ff,#8a5ad0 35%,#1a0c38 70%)',c1:'#b897ff',c2:'#ffe35a',em:'pix',ec:['#ffe35a','#b897ff'],pt:'pix',pc:['#ffe35a','#b897ff'],mo:'burst',fx:'rays',en:'fall',font:'mono',tag:'6つの星が、ひとつ屋根の下に',x2:['pixels'],emv:'drop',snd:{type:'square',arp:[72,76,79,84,88,91],ch:[60,64,67,72],kind:'chip'}},
 'みるくら':{cap:'GROUP COMPLETE',bg:'radial-gradient(80% 60% at 50% 40%,#3a3240,#1f1a24 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#ffffff,#f6e9d8 40%,#8a7a8a 75%)',c1:'#fff6e8',c2:'#ffb7d0',em:'mcrown',ec:['#ffffff','#ffd9e6'],pt:'milk',pc:['#ffffff','#ffe9f0'],mo:'burst',fx:'rays',en:'zoom',font:'round',tag:'甘い声が、ひとつに溶け合う',x2:['ring','bokeh'],bk:['#ffffff','#fff3e6','#ffe1ec','#ffffff'],emv:'pop',snd:{type:'sine',arp:[67,71,74,79,83],ch:[55,59,62,67],kind:'bells'}},
 'シクプリ':{cap:'SECRET PRISON',bg:'radial-gradient(80% 60% at 50% 40%,#1a0f14,#0b0b0b 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#ffe0e6,#8a2a3a 35%,#140a0e 70%)',c1:'#c0c0c0',c2:'#ff4d6d',em:'lock',ec:['#cfcfcf','#ff4d6d'],pt:'key',pc:['#e0e0e0','#ff8fa3'],mo:'burst',fx:'bars',en:'zoom',font:'serif',tag:'秘密の檻が、いま開く',x2:['alarm'],emv:'shake',snd:{type:'triangle',arp:[57,60,63,67,72],ch:[45,51,57,60],kind:'chain'}},
 'クレノア':{cap:'CLEENOAH',bg:'radial-gradient(80% 60% at 50% 40%,#0f2a1a,#08140c 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#f0fff4,#5ac87a 35%,#0c2414 70%)',c1:'#7fe39a',c2:'#ffffff',em:'clover',ec:['#2f8f4f','#ffffff'],pt:'leaf',pc:['#ffffff','#7fe39a','#ffb36b','#7fb8ff'],mo:'drift',fx:'rays',en:'zoom',font:'serif',tag:'4枚の葉がそろって、四つ葉になる',x2:['corners'],emv:'spin',snd:{type:'sine',arp:[72,76,79,83],ch:[60,64,67,71],kind:'bells'}},
 'めろんぱーかー':{cap:'MELON PARKA',bg:'radial-gradient(80% 60% at 50% 40%,#14331a,#0c1a0c 65%)',bg2:'radial-gradient(70% 55% at 50% 40%,#f2ffd9,#8fd65a 35%,#1a3a14 70%)',c1:'#9be36f',c2:'#ffb36b',em:'melon',ec:['#9be36f','#2a5a1a'],pt:'melon',pc:['#ffb36b','#9be36f'],mo:'fall',fx:'rays',en:'fall',font:'round',tag:'フードをかぶって、全員集合',x2:['bubbles'],emv:'bounce',snd:{type:'square',arp:[67,71,74,76,79],ch:[55,62,67,71],kind:'chip'}},
 'はるもにあ':{cap:'HARMONIA',bg:'radial-gradient(90% 70% at 50% 35%,#1d1430,#0b0814 62%,#050409)',bg2:'radial-gradient(55% 40% at 50% 40%,#fff3dc55,transparent 70%),radial-gradient(120% 80% at 50% 45%,transparent 30%,#07050d 85%),conic-gradient(from 225deg at 50% 42%,#a3283a,#a8801a,#2c64a8,#6a43b0,#a3283a)',c1:'#fff4e0',c2:'#ffd23f',em:'harmo',ec:['#ffffff','#ffffff'],pt:'qnote',pc:['#ff4d5e','#ffd23f','#6fb8ff','#b48cff'],mo:'rise',fx:'harmony',en:'zoom',font:'round',tag:'4つの声が重なって、ひとつのハーモニーになる',x2:['chord','bokeh'],bk:['#ff4d5e','#ffd23f','#6fb8ff','#b48cff'],emv:'pop',
   vc:{ru0811ru:['#ff4d5e',60],uni_uni_neko:['#6fb8ff',64],ito110_e1:['#b48cff',67],aoto_dazo:['#ffd23f',71]},
   snd:{type:'triangle',arp:[60,64,67,71,72,76,79,83],ch:[48,60,64,67,71],kind:'harmony'}},
 'すたぽら':{cap:'STARLIGHT POLARIS',bg:'radial-gradient(90% 70% at 50% 10%,#122450,#040a1c 70%)',bg2:'radial-gradient(70% 55% at 50% 35%,#fffbe8,#6a88d8 35%,#0a1430 75%)',c1:'#fff3c4',c2:'#9fd8ff',em:'polaris',ec:['#fff3c4','#ffffff'],pt:'star',pc:['#fff3c4','#9fd8ff'],mo:'drift',fx:'constellation',en:'rise',font:'serif',tag:'北極星は、いつもここで光る',x2:['flare'],emv:'rise',snd:{type:'sine',arp:[76,81,83,88,93],ch:[64,69,71,76],kind:'bells'}},
};
window.GFX=GFX;
/* 追加の仕掛け: すべて transform / opacity だけで動く */
function x2Html(T,lite){const out=[];const n=lite?.5:1;
  (T.x2||[]).forEach(x=>{
    if(x==='bokeh'){const c=T.bk||T.pc;out.push(`<div class="y-bokeh">${Array.from({length:Math.round(12*n)},(_,i)=>`<i style="--c:${c[i%c.length]};--x:${(4+Math.random()*92).toFixed(0)}%;--s:${(40+Math.random()*70)|0}px;--d:${(Math.random()*-6).toFixed(2)}s;--t:${(5+Math.random()*4).toFixed(1)}s"></i>`).join('')}</div>`)}
    if(x==='glint')out.push(`<div class="y-glint">${Array.from({length:Math.round(10*n)},(_,i)=>`<i style="--x:${(Math.random()*100).toFixed(0)}%;--y:${(55+Math.random()*30).toFixed(0)}%;--d:${(Math.random()*2).toFixed(2)}s"></i>`).join('')}</div>`);
    if(x==='beams')out.push(`<div class="y-beams"><i class="l"></i><i class="r"></i></div>`);
    if(x==='stripes')out.push(`<div class="y-stripes">${T.pc.map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('')}</div>`);
    if(x==='eq')out.push(`<div class="y-eq">${Array.from({length:18},(_,i)=>`<i style="--c:${T.pc[i%T.pc.length]};--d:${(i*.07%0.6).toFixed(2)}s;--h:${(.35+Math.random()*.65).toFixed(2)}"></i>`).join('')}</div>`);
    if(x==='speed')out.push(`<div class="y-speed">${Array.from({length:Math.round(12*n)},()=>`<i style="--y:${(Math.random()*100).toFixed(0)}%;--w:${(60+Math.random()*140)|0}px;--d:${(Math.random()*1.2).toFixed(2)}s;--t:${(.5+Math.random()*.5).toFixed(2)}s"></i>`).join('')}</div>`);
    if(x==='ring')out.push(`<div class="y-ring">${[0,1,2].map(i=>`<i style="--d:${i*.28}s"></i>`).join('')}</div>`);
    if(x==='spot')out.push(`<div class="y-spot"></div>`);
    if(x==='swap')out.push(`<div class="y-swap"></div>`);
    if(x==='updraft')out.push(`<div class="y-up">${Array.from({length:Math.round(14*n)},()=>`<i style="--x:${(Math.random()*100).toFixed(0)}%;--h:${(40+Math.random()*90)|0}px;--d:${(Math.random()*1.6).toFixed(2)}s;--t:${(.9+Math.random()*.8).toFixed(2)}s"></i>`).join('')}</div>`);
    if(x==='pixels')out.push(`<div class="y-pix">${Array.from({length:Math.round(26*n)},(_,i)=>`<i style="--c:${T.pc[i%2]};--x:${(Math.random()*100).toFixed(0)}%;--y:${(Math.random()*100).toFixed(0)}%;--s:${[4,6,8][i%3]}px;--d:${(Math.random()*1.6).toFixed(2)}s"></i>`).join('')}</div>`);
    if(x==='alarm')out.push(`<div class="y-alarm"></div>`);
    if(x==='corners')out.push(`<div class="y-corners">${['#ffffff','#7fe39a','#ffb36b','#7fb8ff'].map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('')}</div>`);
    if(x==='bubbles')out.push(`<div class="y-bub">${Array.from({length:Math.round(14*n)},()=>`<i style="--x:${(Math.random()*100).toFixed(0)}%;--s:${(8+Math.random()*20)|0}px;--d:${(Math.random()*-4).toFixed(2)}s;--t:${(3+Math.random()*3).toFixed(1)}s"></i>`).join('')}</div>`);
    if(x==='chord')out.push(`<div class="y-chord">${(T.pc).map((c,i)=>`<i style="--c:${c};--d:${(i*.16).toFixed(2)}s"></i>`).join('')}</div>`);
    if(x==='flare')out.push(`<div class="y-flare"><i class="h"></i><i class="v"></i><i class="o"></i></div>`);
  });return out.join('')}
window.GFX_ART=(n,a,b)=>art(n,a,b);

/* ---- 仕掛け(fx) ---- */
function fxHtml(T,W,H,lite){
  const n=lite?.5:1;
  switch(T.fx){
    case 'waves':return `<div class="x-waves">${[0,1,2].map(i=>`<i style="--i:${i}"></i>`).join('')}</div>`;
    case 'swords':return `<div class="x-swords"><i class="l" style="background-image:${uri(art('sword',T.ec[0],T.ec[1]))}"></i><i class="r" style="background-image:${uri(art('sword',T.ec[0],T.ec[1]))}"></i></div>`;
    case 'paint':return `<div class="x-paint">${T.pc.map((c,i)=>`<i style="--c:${c};--x:${(10+i*16)}%;--y:${(20+((i*37)%55))}%;--d:${i*.07}s;background-image:${uri(art('splat',c,'#ffffff'))}"></i>`).join('')}</div>`;
    case 'staff':return `<div class="x-staff">${[0,1,2,3,4].map(i=>`<i style="top:${34+i*3.2}%"></i>`).join('')}</div>`;
    case 'steps':return `<div class="x-steps">${Array.from({length:8},(_,i)=>`<i style="--x:${8+i*11}%;--y:${86-(i%2)*5}%;--r:${78}deg;--d:${i*.16}s;background-image:${uri(art('foot',i%2?T.c1:T.c2,'#000000'))}"></i>`).join('')}</div>`;
    case 'meteor':return `<div class="x-meteor">${Array.from({length:Math.round(10*n)},()=>`<i style="--x:${(Math.random()*120).toFixed(0)}%;--y:${(Math.random()*40-20).toFixed(0)}%;--d:${(Math.random()*2.2).toFixed(2)}s;--t:${(.7+Math.random()*.6).toFixed(2)}s"></i>`).join('')}</div>`;
    case 'curtain':return `<div class="x-curtain"><i class="l"></i><i class="r"></i></div>`;
    case 'orbs':return '';
    case 'split':return `<div class="x-split"><i></i></div>`;
    case 'aurora':return `<div class="x-aurora">${['#6fe3b4','#7fd3ea','#b897ff'].map((c,i)=>`<i style="--c:${c};--i:${i}"></i>`).join('')}</div>`;
    case 'wings':return `<div class="x-wings"><i class="l" style="background-image:${uri(art('wing',T.ec[0],T.ec[1]))}"></i><i class="r" style="background-image:${uri(art('wing',T.ec[0],T.ec[1]))}"></i></div>`;
    case 'bars':return `<div class="x-bars">${Array.from({length:9},(_,i)=>`<i style="--x:${4+i*11.5}%;--r:${(i-4)*9}deg;--d:${Math.abs(i-4)*.04}s"></i>`).join('')}</div>`;
    case 'harmony':{const ys=[30,40,60,70];return `<div class="x-harm">${T.pc.map((c,i)=>`<div class="hl" style="--c:${c};--y:${ys[i]}%;--dy:${((50-ys[i])/100*H).toFixed(0)}px;--i:${i};--sx:${i%2?110:-110}vw"><svg viewBox="0 0 400 40" preserveAspectRatio="none">${(()=>{let d='M0 20';const amp=[13,9,11,8][i],per=[100,66.6667,50,40][i];for(let x=0;x<=400;x+=4){d+=' L'+x+' '+(20+Math.sin(x/per*Math.PI*2)*amp).toFixed(1)}return `<path class="gw" d="${d}"/><path d="${d}"/>`})()}</svg></div>`).join('')}<i class="hm"></i></div>`}
    case 'constellation':{const P=[[18,18],[34,12],[48,20],[62,10],[80,16],[70,28],[50,6]];return `<svg class="x-const" viewBox="0 0 100 40" preserveAspectRatio="none">${P.slice(0,-1).map((p,i)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${P[i+1][0]}" y2="${P[i+1][1]}" style="--d:${i*.12}s"/>`).join('')}${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".9"/>`).join('')}</svg>`}
    default:return '';
  }
}

/* ---- 音 ---- */
function sndIntro(T){const k=T.snd.kind;try{if(k==='harmony'){SFX.gBells([69],0);setTimeout(()=>{try{SFX.gBells([81],0)}catch(e){}},420);return}if(k==='wave')SFX.gWave();else if(k==='tick')SFX.gTick(8,.11,2600);else if(k==='chain')SFX.gChain();else if(k==='whoosh')SFX.gSwoosh();else if(k==='dice')SFX.gTick(6,.08,1800);else if(k==='steps')SFX.gTick(8,.16,900);else if(k==='clang')SFX.gSwoosh();else SFX.whoosh()}catch(e){}}
function sndClimax(T){try{if(T.snd.kind==='clang')SFX.gClang();SFX.gChord(T.snd.ch,T.snd.type==='sawtooth'||T.snd.type==='square'?'triangle':T.snd.type);setTimeout(()=>{try{if(T.snd.kind==='bells'||T.snd.kind==='pad'||T.snd.kind==='strings'||T.snd.kind==='harmony')SFX.gBells(T.snd.arp.map(m=>m+12),.1);else SFX.gArp(T.snd.arp.map(m=>m+12),T.snd.type,.08,.022,.5)}catch(e){}},260);setTimeout(()=>{try{SFX.gxCheer()}catch(e){}},500)}catch(e){}}

/* ---- 本体 ---- */
async function gfxStage(root,g,mem,R){
  const T=GFX[g];if(!T)return;
  const sl=ms=>R.skip||R.dead?Promise.resolve():new Promise(r=>setTimeout(r,ms));
  const sfx=f=>{if(R.skip||R.dead)return;try{f()}catch(e){}};
  const W=innerWidth,H=innerHeight,lite=document.documentElement.classList.contains('lite'),n=mem.length;
  root.classList.add('gfx','gf-'+T.fx,'en-'+T.en,'ft-'+T.font,'emv-'+(T.emv||'pop'));
  root.style.setProperty('--c1',T.c1);root.style.setProperty('--c2',T.c2);
  const rows=n<=4?[n]:[Math.ceil(n/2),Math.floor(n/2)],cols=rows[0];
  const cw=Math.min(n<=4?118:104,(W-20)/(cols*.86+.2));root.style.setProperty('--cw',cw+'px');
  const pn=Math.round((lite?10:20)*(T.mo==='burst'?1:.9));
  const parts=Array.from({length:pn},(_,i)=>{const c=T.pc[i%T.pc.length],a=Math.random()*Math.PI*2,d=.35+Math.random()*.65;
    return `<i style="--bx:${(Math.cos(a)*d*W*.55).toFixed(0)}px;--by:${(Math.sin(a)*d*H*.42).toFixed(0)}px;--x:${(Math.random()*100).toFixed(1)}%;--d:${(Math.random()*(T.mo==='burst'?.25:2.4)).toFixed(2)}s;--t:${(3+Math.random()*3).toFixed(2)}s;--s:${(16+Math.random()*18).toFixed(0)}px;--r:${(Math.random()*360)|0}deg;background-image:${uri(art(T.pt,c,T.pc[(i+1)%T.pc.length]===c?'#ffffff':'#f4f4f4'))}"></i>`}).join('');
  const title=[...g].map((c,i)=>`<span style="--i:${i}">${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  root.insertAdjacentHTML('beforeend',`<div class="g-bg" style="background:${T.bg}"></div><div class="g-bg2" style="background:${T.bg2}"></div>
    ${fxHtml(T,W,H,lite)}${x2Html(T,lite)}
    <div class="g-rays"></div>
    <div class="g-em" style="background-image:${uri(art(T.em,T.ec[0],T.ec[1]))}"></div>
    ${T.fx==='orbs'?`<div class="x-orbs">${T.pc.map((c,i)=>`<i style="--i:${i};background:radial-gradient(circle at 35% 30%,#fff,${c} 45%,transparent 72%)"></i>`).join('')}</div>`:''}
    <div class="g-parts mo-${T.mo}">${parts}</div>
    <p class="g-cap">${esc(T.cap)}</p>
    <div class="g-stage"></div>
    <h2 class="g-title">${title}</h2><p class="g-catch">${esc(T.tag)}</p><p class="g-sub">${n}人全員と出会った ・ GROUP COMPLETE</p>
    <div class="g-flash"></div>
    <div class="gx-foot"><button class="gx-x" aria-label="Xでポスト">𝕏</button><button class="gx-close">閉じる</button></div>`);
  if(T.em==='clock'){const em=root.querySelector('.g-em');em.style.backgroundImage='';em.innerHTML=art('clock',T.ec[0],T.ec[1]);em.classList.add('svg')}
  // カード配置
  const st=root.querySelector('.g-stage');let top=H*.16,k=0,maxH=0;const slots=[];
  const ord=[...mem];
  rows.forEach((rc,ri)=>{for(let c=0;c<rc;c++){const a=ord[k++];const d=document.createElement('div');d.className='g-card';d.innerHTML=card(a,{mini:true,static:true,outsideX:true});st.appendChild(d);const v=T.vc&&T.vc[String(a.handle).toLowerCase()];slots.push({d,ri,c,rc,h:a.handle,vi:v?T.pc.indexOf(v[0]):-1,vcol:v?v[0]:''})}});
  slots.forEach(s=>maxH=Math.max(maxH,s.d.getBoundingClientRect().height||cw*1.4));
  const gap=maxH*.86;top=Math.max(H*.11,(H-((rows.length-1)*gap+maxH+150))/2-20);
  slots.forEach((s,i)=>{const off=s.c-(s.rc-1)/2,x=W/2+off*cw*.86-cw/2,y=top+s.ri*gap+off*off*4;
    s.d.style.cssText=`--x:${x}px;--y:${y}px;--r:${off*4}deg;--i:${i};--sx:${(i%2?1:-1)*W}px;z-index:${10+s.ri*10}`+(s.vcol?`;--c1:${s.vcol};--vc:${s.vcol}`:'')});
  const below=top+(rows.length-1)*gap+maxH;
  root.style.setProperty('--below',below+'px');root.querySelectorAll('.x-harm .hl').forEach(el=>{const y0=parseFloat(el.style.getPropertyValue('--y'))/100*H;el.style.setProperty('--dy',(below+8-y0).toFixed(0)+'px')});root.style.setProperty('--emy',(top+((rows.length-1)*gap+maxH)/2)+'px');
  try{hiUp(st)}catch(e){}
  if(R.skip){root.classList.add('s0','s1','s2','s3','s4','end');return}
  // 1. 世界観の導入
  root.classList.add('s0');sfx(()=>sndIntro(T));await sl(900);
  // 2. メンバーのカードが順に登場
  root.classList.add('s1');
  for(let i=0;i<slots.length;i++){slots[i].d.classList.add('in');const v=T.vc&&T.vc[(slots[i].h||'').toLowerCase()];
    if(v){sfx(()=>{SFX.gxLand();SFX.gBells([v[1]+12],0)});const hl=root.querySelectorAll('.x-harm .hl')[slots[i].vi];if(hl)hl.classList.add('on');slots[i].d.classList.add('sing');await sl(Math.max(300,1000/slots.length))}
    else{sfx(()=>SFX.gxLand());await sl(Math.max(110,520/slots.length))}}
  await sl(380);
  // 3. グループ名が灯る
  root.classList.add('s2');[...g].forEach((c,i)=>{if(i%2===0)setTimeout(()=>sfx(()=>SFX.tap()),i*60)});await sl(Math.min(900,260+g.length*60));
  // 4. 盛り上がり
  root.classList.add('s3');sfx(()=>sndClimax(T));try{navigator.vibrate&&navigator.vibrate([30,40,60])}catch(e){}
  await sl(1200);root.classList.add('s4');await sl(700);root.classList.add('end');
}
window.gfxStage=gfxStage;

/* ---- 演出が新しくなったことのお知らせ(すでにコンプしていた人向け) ---- */
function notice(){
  try{
    if((state.gfxVer||0)>=GFX_VER)return;
    const done=(state.groupsDone||[]).filter(g=>GFX[g]);
    if(!done.length){state.gfxVer=GFX_VER;save();return}
    const show=()=>{
      if(document.getElementById('intro')){setTimeout(show,800);return}
      if(document.querySelector('.gfx-notice'))return;
      const b=document.createElement('button');b.className='gfx-notice';b.type='button';
      b.innerHTML=`<span class="gn-ic" aria-hidden="true">✦</span><span class="gn-t"><b>グループの演出が更新されました</b><small>タップで新しい演出を見る（${done.length}組）</small></span>`;
      b.onclick=()=>{b.remove();state.gfxVer=GFX_VER;save();try{SFX.tap()}catch(e){}gcQueue.push(...done);if(!document.getElementById('gcomp').open)playGroup()};
      document.body.appendChild(b);
    };
    show();
  }catch(e){}
}
if(document.readyState==='complete')setTimeout(notice,600);else window.addEventListener('load',()=>setTimeout(notice,600));
})();
