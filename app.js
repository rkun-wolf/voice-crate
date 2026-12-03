'use strict';
/* VOICE CRATE v8 — 画面・演出・音を作り直した版。データ形式・保存キー・バックアップ互換は v7 と同じ。 */
/* 収録データ(roster.js)を元の形に戻す */
const REMOVED_SET=new Set((typeof REMOVED!=='undefined'?REMOVED:[]).map(h=>String(h).toLowerCase()));
const BASE=ROSTER.filter(r=>!REMOVED_SET.has(r.h.toLowerCase())).map(r=>({name:r.n,handle:r.h,followers:r.f,source:r.s,asof:r.d,note:r.t===undefined?undefined:NOTES[r.t],event:r.e,featured:!!r.p||undefined,bio:r.b||undefined,group:r.g||undefined,avatarUrl:r.u||undefined}));
const AVATARS=Object.fromEntries(ROSTER.filter(r=>Number.isInteger(r.a)).map(r=>[r.h.toLowerCase(),r.a]));
const HI_N=225;const atlasUrl=i=>'t/'+Math.floor(i/25)+'.webp?v=68',hiUrl=i=>'hi/'+Math.floor(i/25)+'.webp?v=51';
function hiUp(root){if(!root||window.__lite)return;root.querySelectorAll('.spr[data-a]').forEach(el=>{const i=+el.dataset.a,u=hiUrl(i);if(el.dataset.hi||i>=HI_N)return;el.dataset.hi='1';const im=new Image();im.onload=()=>{el.style.backgroundImage=`url(${u})`;el.style.backgroundSize='500% 500%';el.style.backgroundPosition=`${(i%5)*25}% ${Math.floor((i%25)/5)*25}%`};im.src=u})}
const sprStyle=i=>`background-image:url(${atlasUrl(i)});background-size:500% 500%;background-position:${(i%5)*25}% ${Math.floor((i%25)/5)*25}%`;
const BIOS={};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),key=a=>a.handle.toLowerCase();
const TIERS=[
  {id:'N',min:0,label:'〜999人',weight:45,color:'#b9b3c8',stage:'VOICE CRATE'},
  {id:'R',min:1000,label:'1千人〜',weight:18,color:'#7fd3ea',stage:'A NEW VOICE'},
  {id:'RR',min:5000,label:'5千人〜',weight:10,color:'#6fe3b4',stage:'RISING VOICE'},
  {id:'SR',min:10000,label:'1万人〜',weight:16,color:'#b897ff',stage:'SPOTLIGHT'},
  {id:'SSR',min:100000,label:'10万人〜',weight:8,color:'#f2c86f',stage:'GOLDEN STAGE'},
  {id:'UR',min:1000000,label:'100万人〜',weight:3,color:'#ff9fd8',stage:'RAINBOW ENCORE'}];
/* 演出の強さ(N,R,RR,SR,SSR,UR → 0,1,1,2,3,4)。RRはRと同じ強さで色だけ別 */
const FXL=[0,1,1,2,3,4];
const tier=n=>TIERS.slice().reverse().find(t=>n>=t.min),tierIndex=a=>TIERS.indexOf(tier(a.followers));
const url=s=>{try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?u.href:'#'}catch{return '#'}};

/* パック(見た目だけ。確率は変わらない) */
const SKINS=[
  {id:'silver',cost:0,name:'シルバー',need:0,catch:'はじまりの銀',text:'虹色の光沢が走る銀のパック。いちばん基本の確率で引ける。',feat:['基本の確率','確定枠なし']},
  {id:'midnight',cost:2,name:'ミッドナイト',need:10,catch:'深夜のステージ',text:'深い藍色のパック。開封画面が青い暗闇に沈む。',prefNew:.7,feat:['未入手の歌い手が出やすい','選ばれたレア度の中で70%の確率で、まだ出会っていない人から選ばれる']},
  {id:'ember',cost:2,name:'アンバー',need:30,catch:'夕方の灯り',text:'橙色に焼けたパック。開封画面に暖かい灯りの霞がかかる。',rates:{N:30,R:18,RR:18,SR:22,SSR:9,UR:3},feat:['RR以上が出やすい','RR・SRの確率アップ']},
  {id:'ocean',cost:3,name:'オーシャン',need:60,catch:'青い照明の海',text:'青緑に透けるパック。開封画面の床が水面のように光る。',tenMin:3,feat:['10連でSR以上1枚確定','9枚目までにSR以上が出なければ、10枚目がSR以上になる']},
  {id:'gold',cost:5,name:'ゴールド',need:120,catch:'大舞台の金',text:'金色に輝くパック。開封画面が大きな会場の金色に照らされる。',rates:{N:39,R:16,RR:9,SR:14,SSR:16,UR:6},feat:['SSR・URの確率が2倍']},
  {id:'prism',cost:5,name:'プリズム',need:250,catch:'巡るホログラム',text:'色が巡り続けるパック。ステージでも開封中でも色が変わっていく。',newOnly:true,feat:['まだ出会っていない歌い手が確定','全員と出会った後は通常の抽選になる']},
  {id:'rookie',cost:1,name:'ルーキー',need:20,catch:'まだ見ぬ原石',text:'若草色に透けるパック。開封画面がやわらかな朝の光に包まれる。',rates:{N:55,R:30,RR:15,SR:0,SSR:0,UR:0},prefNew:.6,ptMult:2,feat:['N・R・RRだけが出る代わりに、ポイント2倍','まだ出会っていない人が出やすい（60%）。1枚2pt、ダブりは4pt']},
  {id:'unit',cost:3,name:'ユニット',need:-1,cond:()=>artists().filter(a=>a.group&&owns(key(a))).length>=5,condText:'グループのメンバーを5人集めると解放',condShort:'G5人',condProg:()=>`${Math.min(5,artists().filter(a=>a.group&&owns(key(a))).length)} / 5人`,catch:'ステージに並ぶ仲間',text:'ピンクと紫のツートンのパック。開封画面に2色のスポットライトが交差する。',groupMin:true,feat:['グループに所属する歌い手が1枚確定（1枚引きでも10連でも）','確定枠は、まだ集めていないメンバーが出やすい（70%）','ほかの枠は基本の確率で全員から出る'],tenText:'グループ1枚確定'},
  {id:'otaku',cost:3,name:'オタク道',need:-1,cond:()=>state.otaku.length>=1,condText:'図鑑で1人のオタクになると解放',condShort:'オタク1',condProg:()=>`オタク ${Math.min(1,state.otaku.length)} / 1人`,catch:'推しを重ねる道',text:'黒地にネオンの虹が走るパック。開封画面がライブハウスのネオンに染まる。',prefOwned:.7,dupPt:6,feat:['もう持っているカードが出やすい（70%）','ダブりのポイントが3倍（2pt→6pt）。推しを重ねてオタクに']},
  {id:'legend',cost:8,name:'レジェンド',need:99999,catch:'全員と出会った証',text:'濃い金と紅のパック。開封画面が金と紅に染まる。',rates:{N:0,R:0,RR:0,SR:60,SSR:30,UR:10},feat:['SR以上確定','収録された全員と出会った人だけが使える']}];
const pickupArtist=()=>state.pickup?artists().find(a=>key(a)===state.pickup.h)||null:null;
const packNow=()=>SKINS.find(k=>k.id===state.skin)||SKINS[0];
const poolOf=(P,list,g)=>(g||P.pool==='group')?list.filter(a=>a.group):list;
const packWeights=P=>Object.fromEntries(TIERS.map(t=>[t.id,P.rates?(P.rates[t.id]||0):t.weight]));
/* 選んだパックでの各レア度の確率(%)。収録のないレア度は除いて100%に換算 */
function packRates(P,list){const W=packWeights(P),has=t=>list.some(a=>tier(a.followers).id===t.id),sum=TIERS.filter(has).reduce((s,t)=>s+W[t.id],0)||1;return Object.fromEntries(TIERS.map(t=>[t.id,has(t)?W[t.id]/sum*100:0]))}
/* ピックアップ:ポイントで登録。同じレア度が出たとき50%でその人になる。50枚引くまで続く */
/* カードの着せ替え(枠) と 推しの棚の模様替え */
const FRAMES=[{id:'',name:'なし',cost:0,desc:'いつものカード'},{id:'holo',name:'ホロ',cost:1000,desc:'見る角度で七色に光るホログラム'},{id:'night',name:'夜空',cost:1000,desc:'星がまたたく紺色の夜空'},{id:'gold',name:'金箔',cost:2500,desc:'金箔を押した特別な一枚'}];
/* カード加工: 1枚ごとに積み重ねる加工(全10段階)。ポイントの使い道 */
const KAKOU=[null,{n:'つや出し',c:500,d:'表面にうっすらとツヤが出ます'},{n:'エンボス',c:1000,d:'名前が浮き上がる型押し'},{n:'箔押しの刻印',c:2000,d:'カードの角に箔の刻印が入ります'},{n:'ラメ',c:3500,d:'細かなラメがきらめきます'},{n:'プリズムの縁',c:5000,d:'内側の縁が七色に光ります'},{n:'オーロラ',c:8000,d:'オーロラの光がゆらめきます'},{n:'ダイヤカット',c:12000,d:'宝石のような面の光が入ります'},{n:'星屑',c:18000,d:'星屑がゆっくりまたたきます'},{n:'クリスタル',c:25000,d:'ガラスのように縁が透き通って光ります'},{n:'マスターピース',c:40000,d:'あなただけの最高傑作。金の銘板が付きます'}],KK_MAX=10;
const kkLv=k=>Math.min(KK_MAX,(state.kakou&&state.kakou[k])||0);
const kkCls=lv=>lv?' kk kk-'+lv+Array.from({length:lv},(_,i)=>' kq'+(i+1)).join(''):'';
const kkLayer=lv=>lv?`<span class="kk-layer" aria-hidden="true">${lv>=4?'<i class="kk-lame"></i>':''}${lv>=6?'<i class="kk-aurora"></i>':''}${lv>=7?'<i class="kk-cut"></i>':''}${lv>=8?'<i class="kk-dust"></i>':''}<i class="kk-gloss"></i>${lv>=3?`<i class="kk-seal">${lv>=10?'MASTERPIECE':'✦'+lv}</i>`:''}</span>`:'';
FRAMES.push({id:'z-star',name:'銀の収蔵印',cost:0,lim:25,desc:'図鑑25%達成の記念。博物館の収蔵カードのような、銀の細枠と収蔵印'},{id:'z-crown',name:'月桂冠',cost:0,lim:50,desc:'図鑑50%達成の記念。金の縁取りに月桂樹の枝がかかる深緑の枠'},{id:'z-rainbow',name:'オーロラの星章',cost:0,lim:100,desc:'図鑑100%達成の記念。オーロラの光がめぐり、星がまたたく特別な枠'});
const THEMES=[{id:'',name:'木と金',cost:0,desc:'深い木目と金の飾り'},{id:'aqua',name:'夜の水槽',cost:1200,desc:'青い光がゆれる夜の展示室'},{id:'white',name:'白の展示室',cost:1600,desc:'大理石と銀のギャラリー'},{id:'stage',name:'ライブステージ',cost:2500,desc:'ペンライトのように色がゆっくり移り変わるステージ'}];
THEMES.push({id:'z-archive',name:'はじまりの書庫',cost:0,lim:10,desc:'図鑑10%達成の記念。古い書庫の木棚と、緑のランプのあかり'},{id:'z-laurel',name:'月桂の回廊',cost:0,lim:50,desc:'図鑑50%達成の記念。緑の大理石と金の月桂樹の回廊'},{id:'z-aurora',name:'オーロラの回廊',cost:0,lim:100,desc:'図鑑100%達成の記念。オーロラの光が流れ、星がまたたく特別なケース'});
const FRAME_PAINT={'z-star':{bg:['#1b2029','#0d1016'],line:['#f2f4f8','#9aa3b5','#f2f4f8'],glow:'#c9d1e0',deco:'none'},'z-crown':{bg:['#10261c','#07130d'],line:['#f6dc9a','#c99a45','#f6dc9a'],glow:'#6fd39a',deco:'flecks'},'z-rainbow':{bg:['#1c1830','#0e0c18'],line:['#ff9fd8','#ffd98a','#6fe3b4','#7fd3ea','#b897ff','#ff9fd8'],glow:'#ffffff',deco:'holo'},holo:{bg:['#24203a','#141220'],line:['#ff9fd8','#f2c86f','#6fe3b4','#7fd3ea','#b897ff','#ff9fd8'],glow:'#b897ff',deco:'holo'},night:{bg:['#16224a','#0a0f26'],line:['#dfe8ff','#7c8fd0','#dfe8ff'],glow:'#7c8fd0',deco:'stars'},sakura:{bg:['#3a1d2e','#22121f'],line:['#ffd6e8','#ff9fc8','#ffe9f2'],glow:'#ff9fc8',deco:'petals'},gold:{bg:['#2a2114','#15100a'],line:['#fff3c4','#c99a45','#8a6224','#f6dc9a','#c99a45'],glow:'#f2c86f',deco:'flecks'}};
function paintFrameBg(c,fp,x,y,w,h,r){let g=c.createLinearGradient(x,y,x+w*.3,y+h);g.addColorStop(0,fp.bg[0]);g.addColorStop(1,fp.bg[1]);rr(c,x,y,w,h,r);c.fillStyle=g;c.fill();
  c.save();rr(c,x,y,w,h,r);c.clip();const R=(a,b)=>a+Math.random()*(b-a);
  if(fp.deco==='stars')for(let k=0;k<Math.round(w*h/2600);k++){c.fillStyle=`rgba(255,255,255,${R(.3,.95)})`;c.beginPath();c.arc(x+R(0,w),y+R(0,h),R(.6,2.2)*w/700+.4,0,7);c.fill()}
  if(fp.deco==='petals')for(let k=0;k<Math.round(w*h/9000)+4;k++){c.save();c.translate(x+R(0,w),y+R(0,h));c.rotate(R(0,6));c.fillStyle=`rgba(255,${R(170,215)|0},${R(205,230)|0},${R(.45,.85)})`;c.beginPath();c.ellipse(0,0,w*.018+2,w*.011+1.4,0,0,7);c.fill();c.restore()}
  if(fp.deco==='flecks')for(let k=0;k<Math.round(w*h/5000)+4;k++){c.fillStyle=`rgba(246,220,154,${R(.25,.7)})`;c.fillRect(x+R(0,w),y+R(0,h),R(1,4)*w/400+1,R(1,3)*w/400+1)}
  if(fp.deco==='motif'){paintPattern(c,fp.o,x,y,w,h);fp.pos.forEach(([px,py,sz,rt],i)=>{const im=fp.imgs[i];if(!im||!im.complete)return;const z=Math.max(14,sz*w/120);c.save();c.translate(x+w*px/100,y+h*py/100);c.rotate((rt||0)*Math.PI/180);c.drawImage(im,-z/2,-z/2,z,z);c.restore()});g=c.createRadialGradient(x+w/2,y,4,x+w/2,y,w*.8);g.addColorStop(0,fp.glow+'40');g.addColorStop(1,fp.glow+'00');c.fillStyle=g;c.fillRect(x,y,w,h)}
  if(fp.deco==='holo'){const g2=c.createLinearGradient(x,y,x+w,y+h);['#ff9fd800','#ff9fd833','#f2c86f33','#6fe3b433','#7fd3ea33','#b897ff33','#b897ff00'].forEach((col,k)=>g2.addColorStop(.2+k*.1,col));c.fillStyle=g2;c.fillRect(x,y,w,h)}
  c.restore()}
function frameStroke(c,fp,x,y,w,h){const g=c.createLinearGradient(x,y,x+w,y+h);fp.line.forEach((col,k)=>g.addColorStop(k/(fp.line.length-1),col));return g}
const THEME_PAINT={'':{frame:['#3a2616','#1e130b','#2c1c10','#170e08'],edge:'#d8b46a99',plate:['#f6dc9a','#c99a45','#8a6224','#d4a854'],plateTx:'#3a2408',inner:['#2a0f22','#12060e'],glow:'#5a1d3a',lamp:'#fff4d0',base:['#f3d58f','#b8873a','#7c5420','#c79a4c'],tag:'#1c1208',tagTx:'#f3dca0',bg:['#1a1008','#07050b']},
  sakura:{frame:['#fff0f6','#f3c6d8','#e8a4bd','#d98aa8'],edge:'#ffffffcc',plate:['#fff7fb','#f7c1d6','#e391b3','#f3b2cb'],plateTx:'#7a2a4c',inner:['#c9708f','#5e2240'],glow:'#ffe3ef',lamp:'#ffe9f2',base:['#fff7fb','#f3b2cb','#e391b3','#f7c1d6'],tag:'#5e2240',tagTx:'#ffe3ef',bg:['#2a1420','#0d0609'],petals:1},
  aqua:{frame:['#1d3d5c','#0c1e33','#13304a','#081426'],edge:'#9fe6ff88',plate:['#d6f6ff','#7cc8e6','#3a7ea8','#9fe0f6'],plateTx:'#0b2a44',inner:['#0f3550','#040c18'],glow:'#3fb0e0',lamp:'#dff8ff',base:['#d6f6ff','#7cc8e6','#3a7ea8','#9fe0f6'],tag:'#061a2c',tagTx:'#c9f2ff',bg:['#06142a','#020610']},
  white:{frame:['#ffffff','#e9e6e1','#dcd8d1','#cfcac2'],edge:'#9aa0a888',plate:['#ffffff','#d5d9de','#a7adb5','#e6e9ec'],plateTx:'#3c4148',inner:['#e9e6e1','#bdb7ae'],glow:'#ffffff',lamp:'#ffffff',base:['#ffffff','#d5d9de','#a7adb5','#e6e9ec'],tag:'#3c4148',tagTx:'#f4f1ec',bg:['#2a2a2e','#0c0c10']},
  stage:{frame:['#1a1022','#0b0710','#120a1a','#07050b'],edge:'#ff5fb8aa',plate:['#ff5fb8','#d07ae0','#8f8cff','#4fb6ff'],plateTx:'#ffffff',inner:['#120a1a','#07050b'],glow:'#ff5fb8',lamp:'#ffffff',base:['#ff5fb8','#b897ff','#8f8cff','#4fb6ff'],tag:'#120a1a',tagTx:'#ffd6f0',bg:['#0b0710','#020104'],spots:1}};
const frameOf=id=>FRAMES.find(f=>f.id===id)||FRAMES[0],themeOf=id=>THEMES.find(f=>f.id===id)||THEMES[0];
/* 小さな飾り(イラスト)と、飾りごとの動き */
const MO_VER=1,moUrl=id=>`art/mo/${id}.webp?v=${MO_VER}`;
const MO_MOTION={purple:'fly',pink:'beat',red:'bloom',orange:'hop',yellow:'twinkle',green:'sway',cyan:'rise',blue:'glint',white:'fall',black:'float',sakura:'petal',gold:'leaf'};
const MO_OF={gold:'gold'};
const MO_TRAVEL={rise:1,fall:1,petal:1,leaf:1};
const rnd=seed=>()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
function moEl(id,mot,x,y,w,r,d,du,ty,unit){const half=(w/2).toFixed(2);
  return `<i class="mo m-${mot}" style="left:${x}%;top:${y}${unit==='px'?'px':'%'};width:${w}${unit==='px'?'px':'%'};margin:-${half}${unit==='px'?'px':'%'} 0 0 -${half}${unit==='px'?'px':'%'};--r:${r}deg;--ty:${ty};--du:${du}s;--dl:${d}s"><b style="background-image:url(${moUrl(id)})"></b></i>`}
function spkSpans(fr){const R=rnd(fr.length*131+5),n=fr==='gold'?11:18,out=[];for(let i=0;i<n;i++){const edge=i<(fr==='gold'?8:6),x=edge?(R()<.5?3+R()*9:88+R()*9):8+R()*84,y=10+R()*43,w=(fr==='gold'?3+R()*3.5:2.5+R()*3.5).toFixed(1),du=(fr==='gold'?1.6+R()*1.6:2.2+R()*2.6).toFixed(2),d=-(R()*4).toFixed(2);out.push(`<i class="spk spk-${fr}${R()<.35?' alt':''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${w}%;margin:-${(w/2).toFixed(2)}% 0 0 -${(w/2).toFixed(2)}%;animation-duration:${du}s;animation-delay:${d}s"></i>`)}return out.join('')}
function moSpans(fr){if(fr==='night')return spkSpans(fr);if(fr==='gold')return spkSpans(fr);return moSpansBase(fr)}
function moSpansBase(fr){const id=fr.startsWith('c-')?fr.slice(2):MO_OF[fr];if(!id)return '';const mot=MO_MOTION[id],o=OSHI_COLORS.find(c=>c.id===id),R=rnd(id.length*977+13);
  if(MO_TRAVEL[mot]){const n=id==='gold'?4:6,out=[];for(let i=0;i<n;i++){const w=+(id==='gold'?4+R()*2.5:6+R()*4).toFixed(1),x=+(8+i*(84/(n-1))+(R()-.5)*8).toFixed(1),du=+(mot==='rise'?5+R()*3:mot==='leaf'?9+R()*4:7+R()*4).toFixed(2),d=-(R()*du).toFixed(2),ty=(mot==='rise'?'-':'')+Math.round(62/w*100)+'%';out.push(moEl(id,mot,x,mot==='rise'?55:10,w,Math.round(R()*360),d,du,ty,'%'))}return out.join('')}
  const Z=mot==='hop'?[[16,52],[33,49],[50,53],[67,49],[84,52],[12,13],[88,13]]:mot==='fly'?[[14,42],[30,22],[60,30],[85,14],[72,44],[50,4],[20,8]]:[[50,3.5],[10,14],[90,14],[9,33],[91,33],[11,51],[89,51]];
  return (o?o.pos:[]).slice(0,Z.length).map(([,,s,r],i)=>[Z[i][0],Z[i][1],s,r]).map(([x,y,s,r],i)=>moEl(id,mot,x,y,+(s/2).toFixed(1),r||0,-(i*(mot==='hop'?.17:.53)).toFixed(2),0,'0%','%')).join('')}
function themeMo(tid,H){if(tid.startsWith('n-'))return '';if(tid==='stage'){const C=['#ff4fa8','#4fb6ff','#ffd21f','#3fe08a','#b06bff','#ff8a2b'],out=[];const per=Math.max(8,Math.round(H/60));for(let i=0;i<per;i++){const y=Math.round(30+(H-60)*i/(per-1));[[1.2,0],[98.8,1]].forEach(([x,sd])=>out.push(`<i class="bulb" style="left:${x}%;top:${y}px;--c:${C[(i+sd*3)%C.length]};animation-delay:-${((i*.45)%9).toFixed(2)}s"></i>`))}for(let i=0;i<12;i++){const x=(6+i*88/11).toFixed(1);[[8,0],[H-8,1]].forEach(([y,sd])=>out.push(`<i class="bulb" style="left:${x}%;top:${y}px;--c:${C[(i+sd*2)%C.length]};animation-delay:-${((i*.45)%9).toFixed(2)}s"></i>`))}return out.join('')}const id=({aqua:'cyan'})[tid];if(!id)return '';const mot=MO_MOTION[id],R=rnd(tid.length*331+7),out=[];
  if(MO_TRAVEL[mot]){const n=11;for(let i=0;i<n;i++){const w=Math.round(9+R()*8),x=+(3+i*(94/(n-1))+(R()-.5)*6).toFixed(1),du=+((mot==='rise'?9:13)+R()*6).toFixed(2),d=-(R()*du).toFixed(2);out.push(moEl(id,mot,x,mot==='rise'?H+30:-30,w,Math.round(R()*360),d,du,(mot==='rise'?'-':'')+(H+90)+'px','px'))}return out.join('')}
  const n=12;for(let i=0;i<n;i++){const side=i%2,w=Math.round(11+R()*7),x=side?+(95+R()*3).toFixed(1):+(2+R()*3).toFixed(1),y=Math.round(110+(H-180)*(i/(n-1))+(R()-.5)*60);out.push(moEl(id,mot,x,y,w,Math.round((R()-.5)*40),-(R()*4).toFixed(2),0,'0%','px'))}
  return out.join('')}
/* 推しカラー: 色ごとに個性のある枠と棚 */
const MOTIF={butterfly:c=>`<path fill="${c}" d="M12 7c-1.5-3-5-5-8-4-2 1-1 6 2 8-3 1-4 4-2 6 2 2 5 0 8-5 3 5 6 7 8 5 2-2 1-5-2-6 3-2 4-7 2-8-3-1-6.5 1-8 4z"/><rect x="11.3" y="6" width="1.4" height="12" rx=".7" fill="#fff" fill-opacity=".6"/>`,
  heart:c=>`<path fill="${c}" d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/><ellipse cx="8" cy="8.5" rx="1.6" ry="1" fill="#fff" fill-opacity=".6"/>`,
  star:c=>`<path fill="${c}" d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/>`,
  note:c=>`<path fill="${c}" d="M9 3v12.3A3 3 0 1 0 11 18V8h8v5.3a3 3 0 1 0 2 2.7V3z"/>`,
  rose:c=>`<g fill="${c}"><circle cx="12" cy="6.5" r="4"/><circle cx="17.2" cy="10.3" r="4"/><circle cx="15.2" cy="16.5" r="4"/><circle cx="8.8" cy="16.5" r="4"/><circle cx="6.8" cy="10.3" r="4"/></g><path d="M12 9.5a2.5 2.5 0 1 1-2 4" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>`,
  clover:c=>`<g fill="${c}"><circle cx="12" cy="7.3" r="4.2"/><circle cx="16.7" cy="12" r="4.2"/><circle cx="12" cy="16.7" r="4.2"/><circle cx="7.3" cy="12" r="4.2"/></g><path d="M12 12l5 10" stroke="${c}" stroke-width="1.6"/>`,
  bubble:c=>`<circle cx="12" cy="12" r="9" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="1.8"/><circle cx="8.5" cy="8.5" r="2.2" fill="#fff" fill-opacity=".8"/>`,
  gem:c=>`<path fill="${c}" d="M6 3h12l4 6-10 13L2 9z"/><path fill="#fff" fill-opacity=".45" d="M6 3h6L8 9H2z"/><path fill="#000" fill-opacity=".18" d="M12 22l4-13h6z"/>`,
  snow:c=>`<g stroke="${c}" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5M3.3 7l3.4.9M3.3 7l.9-3.4M20.7 17l-3.4-.9M20.7 17l-.9 3.4"/></g>`,
  moon:c=>`<path fill="${c}" d="M15 2a10 10 0 1 0 7 17A8.5 8.5 0 0 1 15 2z"/>`};
/* pos: [x%, y%, 大きさpx, 回転] */
const OSHI_COLORS=[
  {id:'purple',jp:'紫',c1:'#b06bff',c2:'#e2ccff',m:'butterfly',fn:'夜の蝶',fd:'紫の蝶々が、ななめに飛び交う',tn:'夜蝶ネオン',td:'蝶のネオンサインが灯る、紫の夜',anim:'flutter',
    pos:[[10,90,9,-25],[22,74,12,-15],[16,56,8,-30],[38,62,15,-10],[60,40,11,10],[84,28,17,20],[72,12,9,30],[92,8,8,15],[50,92,7,-20]],pat:'trail'},
  {id:'pink',jp:'ピンク',c1:'#ff5fb0',c2:'#ffd0e8',m:'heart',fn:'ハートアイドル',fd:'水玉とハートの、アイドル衣装みたいな枠',tn:'アイドルステージ',td:'水玉の壁とハートのネオン、キラキラのアイドル部屋',anim:'beat',
    pos:[[50,4,18,0],[8,14,10,-15],[92,16,10,15],[6,58,8,-10],[94,64,9,12],[14,92,11,-8],[86,93,12,8]],pat:'dots'},
  {id:'red',jp:'赤',c1:'#ff3b52',c2:'#ffb3bc',m:'rose',fn:'薔薇の情熱',fd:'四隅に咲く大きな赤い花と、ななめに走るいばらの線',tn:'薔薇のバー',td:'赤いネオンといばら模様の、大人のバー',anim:'glow',
    pos:[[5,5,22,0],[95,5,22,40],[5,95,22,20],[95,95,22,60],[50,97,9,0],[3,50,8,0],[97,50,8,0]],pat:'thorn'},
  {id:'orange',jp:'オレンジ',c1:'#ff8a1f',c2:'#ffd3a3',m:'note',fn:'ライブの五線譜',fd:'オレンジの音符が、リズムに合わせてはずむ',tn:'ライブハウス',td:'五線譜のネオンが走る、熱いライブハウス',anim:'bounce',
    pos:[[12,84,11,-8],[30,80,9,6],[48,86,12,-4],[66,79,10,8],[84,85,11,-6],[20,10,8,0],[80,8,9,0]],pat:'staff'},
  {id:'yellow',jp:'黄',c1:'#ffcc1a',c2:'#fff2a6',m:'star',fn:'スターライト',fd:'上から放たれる光の筋と、輝く黄色い星',tn:'スターダスト',td:'光の筋がそそぐ、星くずの展示室',anim:'twinkle',
    pos:[[50,3,16,0],[14,14,9,15],[86,12,11,-10],[8,48,7,0],[93,40,8,20],[20,90,10,-12],[80,92,9,8],[50,96,6,0]],pat:'rays'},
  {id:'green',jp:'緑',c1:'#2fcf74',c2:'#c2f6d6',m:'clover',fn:'森のクローバー',fd:'左右にのびるつると、四つ葉のクローバー',tn:'森のテラリウム',td:'つるが伸びる、緑のテラリウム',anim:'sway',
    pos:[[4,10,10,-20],[4,32,8,10],[4,56,11,-10],[4,80,9,15],[96,20,9,20],[96,44,11,-15],[96,68,8,10],[96,90,10,-20]],pat:'vine'},
  {id:'cyan',jp:'水色',c1:'#36cfff',c2:'#d0f6ff',m:'bubble',fn:'アクアリウム',fd:'下の波から、水色の泡がぷくぷくのぼる',tn:'アクアネオン',td:'波の光がゆれる、水の中の展示室',anim:'rise',
    pos:[[14,88,13,0],[30,72,9,0],[20,52,7,0],[78,84,11,0],[86,62,8,0],[70,44,6,0],[50,78,7,0],[88,30,5,0],[12,30,5,0]],pat:'wave'},
  {id:'blue',jp:'青',c1:'#3a6bff',c2:'#bcd0ff',m:'gem',fn:'クリスタル',fd:'宝石のカット面のような光と、青い宝石',tn:'クリスタルの間',td:'カット面が光る、青いクリスタルの部屋',anim:'twinkle',
    pos:[[50,4,13,0],[8,10,9,-12],[92,10,9,12],[6,90,10,10],[94,90,10,-10]],pat:'facet'},
  {id:'white',jp:'白',c1:'#e6ebf7',c2:'#ffffff',m:'snow',fn:'雪のレース',fd:'レースの縁取りに、白い雪の結晶が舞う',tn:'雪の聖堂',td:'レースと雪の結晶に包まれた、白い聖堂',anim:'fall',
    pos:[[16,14,12,0],[82,10,9,20],[90,46,11,10],[10,60,8,30],[30,86,10,15],[74,82,13,0],[50,6,7,0]],pat:'lace'}];
const svgUri=(m,c,op=1,rot=0)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${op<1?` opacity="${op}"`:''}><g${rot?` transform="rotate(${rot} 12 12)"`:''}>${MOTIF[m](c)}</g></svg>`);
const sparseUri=o=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" opacity=".55"><g transform="translate(8 10) scale(.7)">${MOTIF[o.m](o.c2)}</g><g transform="translate(62 60) scale(.45) rotate(20 12 12)">${MOTIF[o.m](o.c2)}</g></svg>`);
const mixHex=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v*t+B[i]*(1-t)).toString(16).padStart(2,'0')).join('')};
/* 色ごとの地の模様(CSS) */
const PAT_CSS={trail:(o)=>`radial-gradient(140% 90% at 0% 100%,transparent 54%,${o.c1}22 55%,transparent 57%,transparent 62%,${o.c1}18 63%,transparent 65%)`,
  dots:(o)=>`radial-gradient(${o.c2}2e 1.6px,transparent 2px) 0 0/11px 11px`,
  thorn:(o)=>`repeating-linear-gradient(135deg,transparent 0 14px,${o.c1}1f 14px 15px,transparent 15px 22px,${o.c1}12 22px 23px)`,
  staff:(o)=>`linear-gradient(transparent,transparent)`,
  rays:(o)=>`repeating-conic-gradient(from 160deg at 50% -6%,${o.c1}26 0 4deg,transparent 4deg 12deg)`,
  vine:(o)=>`linear-gradient(90deg,transparent 3.6%,${o.c1}55 3.6% 4.4%,transparent 4.4% 95.6%,${o.c1}55 95.6% 96.4%,transparent 96.4%)`,
  wave:(o)=>`radial-gradient(14px 8px at 50% 100%,${o.c1}55 98%,transparent) 0 100%/22px 12px repeat-x,linear-gradient(transparent 82%,${o.c1}2a)`,
  facet:(o)=>`conic-gradient(from 30deg at 30% 40%,${o.c2}14,transparent 15%,${o.c1}1c 30%,transparent 45%,${o.c2}12 60%,transparent 75%),conic-gradient(from 200deg at 75% 65%,${o.c1}18,transparent 20%,${o.c2}12 40%,transparent 60%)`,
  lace:(o)=>`radial-gradient(circle at 50% 0,${o.c2}55 3px,transparent 3.5px) 0 0/10px 7px repeat-x,radial-gradient(circle at 50% 100%,${o.c2}55 3px,transparent 3.5px) 0 100%/10px 7px repeat-x,radial-gradient(circle at 0 50%,${o.c2}40 3px,transparent 3.5px) 0 0/7px 10px repeat-y,radial-gradient(circle at 100% 50%,${o.c2}40 3px,transparent 3.5px) 100% 0/7px 10px repeat-y`,
  lattice:(o)=>`repeating-linear-gradient(45deg,transparent 0 11px,${o.c1}22 11px 12px),repeating-linear-gradient(-45deg,transparent 0 11px,${o.c1}22 11px 12px)`};
/* 色ごとの地の模様(シェア画像) */
function paintPattern(c,o,x,y,w,h){const s=w/240;c.save();c.lineWidth=Math.max(1,s);
  if(o.pat==='dots'){c.fillStyle=o.c2+'33';for(let yy=y;yy<y+h;yy+=11*s)for(let xx=x;xx<x+w;xx+=11*s){c.beginPath();c.arc(xx,yy,1.7*s,0,7);c.fill()}}
  if(o.pat==='thorn'){c.strokeStyle=o.c1+'26';for(let k=-h;k<w;k+=22*s){c.beginPath();c.moveTo(x+k,y);c.lineTo(x+k+h,y+h);c.stroke()}}
  if(false){c.strokeStyle=o.c1+'66';for(let k=0;k<5;k++){const yy=y+h*(.90+k*.02);c.beginPath();c.moveTo(x,yy);c.lineTo(x+w,yy);c.stroke()}}
  if(o.pat==='rays'){c.translate(x+w/2,y-h*.06);c.fillStyle=o.c1+'2a';for(let k=0;k<30;k++){c.rotate(Math.PI/15);c.beginPath();c.moveTo(0,0);c.lineTo(-h*.06,h*1.3);c.lineTo(h*.06,h*1.3);c.fill()}}
  if(o.pat==='vine'){c.strokeStyle=o.c1+'77';c.lineWidth=2*s;[.04,.96].forEach(px=>{c.beginPath();for(let k=0;k<=40;k++){const yy=y+h*k/40,xx=x+w*px+Math.sin(k*.9)*3*s;k?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()})}
  if(o.pat==='wave'){c.fillStyle=o.c1+'55';for(let xx=x;xx<x+w;xx+=22*s){c.beginPath();c.ellipse(xx+11*s,y+h,14*s,8*s,0,Math.PI,0);c.fill()}}
  if(o.pat==='facet'){c.fillStyle=o.c2+'14';[[.3,.4,0],[.75,.65,2]].forEach(([px,py,r0])=>{for(let k=0;k<6;k+=2){c.beginPath();c.moveTo(x+w*px,y+h*py);c.arc(x+w*px,y+h*py,w,r0+k,r0+k+.8);c.fill()}})}
  if(o.pat==='lace'){c.fillStyle=o.c2+'55';for(let xx=x;xx<x+w;xx+=10*s){c.beginPath();c.arc(xx+5*s,y,3*s,0,7);c.fill();c.beginPath();c.arc(xx+5*s,y+h,3*s,0,7);c.fill()}for(let yy=y;yy<y+h;yy+=10*s){c.beginPath();c.arc(x,yy+5*s,3*s,0,7);c.fill();c.beginPath();c.arc(x+w,yy+5*s,3*s,0,7);c.fill()}}
  if(o.pat==='lattice'){c.strokeStyle=o.c1+'2a';for(let k=-h;k<w+h;k+=12*s){c.beginPath();c.moveTo(x+k,y);c.lineTo(x+k+h,y+h);c.moveTo(x+k,y);c.lineTo(x+k-h,y+h);c.stroke()}}
  if(o.pat==='trail'){c.strokeStyle=o.c1+'2a';c.lineWidth=2*s;[1.25,1.45].forEach(r=>{c.beginPath();c.arc(x,y+h,w*r*.62,-Math.PI/2,0);c.stroke()})}
  c.restore()}
const MOTIF_IMG={};
{let css='';
  for(const o of OSHI_COLORS){const nfid='nf-'+o.id;FRAMES.push({id:nfid,name:o.jp+'ネオン',cost:1200,desc:`${o.jp}のネオンが縁を囲む、黒いカード`,oshi:o.jp,neon:1});FRAME_PAINT[nfid]={bg:['#121018','#0b0910'],line:[o.c1,o.c1,o.c1],glow:o.c1,deco:'none'};
    css+=`.card.fr-${nfid}{--nc:${o.c1};background:linear-gradient(170deg,#15121c,#0b0910 70%) padding-box,linear-gradient(${o.c1},${o.c1}) border-box;border-width:2px;animation:nf-flicker 5s steps(1) infinite}
.fc-${nfid} i,.fc-${nfid} .shop-sw{background:linear-gradient(#0b0910,#0b0910) padding-box,linear-gradient(${o.c1},${o.c1}) border-box;border-color:transparent;border-width:2.5px;box-shadow:0 0 8px ${o.c1},0 0 2px ${o.c1}}
`}
  for(const o of OSHI_COLORS){const fid='c-'+o.id,tid='n-'+o.id,bg=mixHex(o.c1,'#14111b',o.dark?.04:.2),bg2=mixHex(o.c1,'#0c0a10',o.dark?.02:.08),uf=svgUri(o.m,o.c1,.24),ub=svgUri(o.m,o.c2,1),pat=PAT_CSS[o.pat](o),mo=moUrl(o.id);
    FRAMES.push({id:fid,name:o.fn,cost:1200,desc:o.fd,oshi:o.jp});THEMES.push({id:tid,name:o.jp+'ネオン',cost:1600,desc:`${o.jp}のネオンが外枠を囲む、黒い棚`,oshi:o.jp});
    const im0=new Image();im0.src=mo;const imgs=o.pos.map(()=>im0);MOTIF_IMG[o.id]=imgs[0];imgs.forEach((im,i)=>MOTIF_IMG[o.id+i]=im);
    FRAME_PAINT[fid]={bg:[bg,bg2],line:[o.c2,o.c1,o.c2],glow:o.c1,deco:'motif',imgs,pos:o.pos,o};
    THEME_PAINT[tid]={frame:['#100d16','#0b0910','#0f0c14','#07050b'],edge:o.c1,plate:['#0d0b12','#0d0b12','#0d0b12','#0d0b12'],plateTx:'#e8e4ef',inner:['#13101a','#07050b'],glow:'#1a1622',lamp:'#fffaf0',base:['#16131c','#16131c','#16131c','#16131c'],tag:'#07050b',tagTx:'#e8e4ef',bg:['#0b0910','#020104'],neon:o.c1,frameOnly:1};
    const mot=o.pos.map(([x,y,s,r])=>`url("${svgUri(o.m,o.c2,.92,r)}") ${x}% ${y}%/${(s/1.35).toFixed(1)}% auto no-repeat`).join(',');
    css+=`.card.fr-${fid}{background:${pat} padding-box,linear-gradient(170deg,${bg},${bg2} 70%) padding-box,linear-gradient(160deg,${o.c2},${o.c1} 45%,${o.c2}) border-box;border-width:2.5px;box-shadow:0 10px 24px -10px #000c,0 0 0 1px #0006,0 0 16px -4px ${o.c1}aa}
.card.fr-${fid} .frame-layer{background:radial-gradient(80% 45% at 50% 0%,${o.c1}30,transparent)}
.fc-${fid} i,.fc-${fid} .shop-sw{background:url("${mo}") center/70% no-repeat,${pat} padding-box,linear-gradient(170deg,${bg},${bg2}) padding-box,linear-gradient(${o.c2},${o.c1}) border-box;border-color:transparent}
.tc-${tid} i,.tc-${tid} .shop-sw{background:linear-gradient(#0b0910,#0b0910) padding-box,linear-gradient(${o.c1},${o.c1}) border-box;border-color:transparent;border-width:3px;box-shadow:0 0 10px ${o.c1},0 0 3px ${o.c1}}
.cabinet[data-theme="${tid}"]{background:linear-gradient(160deg,#100d16,#07050b);box-shadow:0 30px 60px -20px #000,0 0 0 1.5px ${o.c1},0 0 22px -2px ${o.c1},0 0 60px -18px ${o.c1}}
.cabinet[data-theme="${tid}"]::after{opacity:0}
.cabinet[data-theme="${tid}"]::before{border-color:${o.c1};box-shadow:0 0 6px ${o.c1},inset 0 0 6px ${o.c1}88}
.cabinet[data-theme="${tid}"] .cab-crown,.cabinet[data-theme="${tid}"] .cab-base{background:#0d0b12;box-shadow:inset 0 0 0 1px #ffffff14}
.cabinet[data-theme="${tid}"] .cab-title,.cabinet[data-theme="${tid}"] .cab-n{color:#e8e4ef;text-shadow:none}
.cabinet[data-theme="${tid}"] .shelf-grid{background:linear-gradient(180deg,#13101a,#07050b);box-shadow:inset 0 10px 24px #000c}
.cabinet[data-theme="${tid}"] .case-lamp{background:linear-gradient(90deg,transparent,#fffaf0,transparent);box-shadow:0 0 8px #fff8}
.cabinet[data-theme="${tid}"] .case-plinth{background:#16131c;box-shadow:inset 0 1px 0 #ffffff1a,0 6px 10px #000b}
.cabinet[data-theme="${tid}"] .cab-fx::after{box-shadow:inset 0 0 0 2px ${o.c1},inset 0 0 26px ${o.c1};animation:fx-flicker 5s steps(1) infinite}
.cabinet[data-theme="${tid}"] .slot::after{background:#ffffff14;box-shadow:0 1px 0 #ffffff22,0 8px 14px #000c}
`}
  css+=`@keyframes om-flutter{0%,100%{transform:translate(0,0)}50%{transform:translate(4px,-5px)}}
@keyframes om-beat{0%,100%{transform:scale(1)}15%{transform:scale(1.025)}30%{transform:scale(1)}45%{transform:scale(1.02)}}
@keyframes om-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes om-twinkle{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes om-sway{0%,100%{transform:translateX(0)}50%{transform:translateX(2px)}}
@keyframes om-rise{0%{transform:translateY(4px);opacity:.7}50%{opacity:1}100%{transform:translateY(-6px);opacity:.7}}
@keyframes om-glow{0%,100%{opacity:.75;filter:brightness(1)}50%{opacity:1;filter:brightness(1.35)}}
@keyframes om-fall{0%{transform:translateY(-4px)}100%{transform:translateY(5px)}}
@keyframes nf-flicker{0%,100%{box-shadow:0 0 0 1px var(--nc),0 0 10px var(--nc),0 0 26px -4px var(--nc),inset 0 0 12px -4px var(--nc)}8%{box-shadow:0 0 0 1px var(--nc),0 0 4px var(--nc),0 0 10px -6px var(--nc),inset 0 0 6px -4px var(--nc)}9%{box-shadow:0 0 0 1px var(--nc),0 0 10px var(--nc),0 0 26px -4px var(--nc),inset 0 0 12px -4px var(--nc)}54%{box-shadow:0 0 0 1px var(--nc),0 0 5px var(--nc),0 0 12px -6px var(--nc),inset 0 0 6px -4px var(--nc)}55%{box-shadow:0 0 0 1px var(--nc),0 0 12px var(--nc),0 0 30px -4px var(--nc),inset 0 0 14px -4px var(--nc)}}
@media (prefers-reduced-motion:reduce){.frame-layer{animation:none!important}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}
const motifsReady=()=>Promise.all(Object.values(MOTIF_IMG).map(i=>i.decode?i.decode().catch(()=>{}):0));
const PICK_COST={N:50,R:80,RR:100,SR:150,SSR:250,UR:400},PICK_LEN=50,PICK_RATE=.5,SHELF_MAX=12,SHELF_COUNT=3;
/* 引いた回数の称号 */
const TITLES=[[0,'はじめての客'],[10,'通いはじめ'],[50,'常連の客'],[100,'最前列'],[300,'名物の客'],[600,'夜の主'],[1000,'伝説の客']];
/* 同じカードの枚数で深まる絆 */
const OTAKU_N=3,TO_N=5;
const isOtaku=k=>!!(state.otaku&&state.otaku.includes(k));
/* 絆: 1枚で出会い / 3枚以上で図鑑から「オタクになる」を選ぶとオタク / オタクで5枚以上は古参 */
/* 古参の上: 常連(7) 最前(10) 認知(15) 生涯推し(20) 殿堂(25) 伝説(30) 神推し(40) 共鳴(50) 運命(60) 永遠(70) 守り星(80) 一心同体(90) 唯一無二(100)。全16段階。到達するとポイント */
const BONDS=[{n:0,jp:'',en:''},{n:1,jp:'出会い',en:'VOICE CARD'},{n:3,jp:'オタク',en:'OTAKU'},{n:5,jp:'古参',en:'KOSAN'},{n:7,jp:'常連',en:'REGULAR',pt:50},{n:10,jp:'最前',en:'FRONT ROW',pt:100},{n:15,jp:'認知',en:'NOTICED',pt:150},{n:20,jp:'生涯推し',en:'LIFETIME',pt:200},{n:25,jp:'殿堂',en:'HALL OF FAME',pt:300},{n:30,jp:'伝説のオタク',en:'LEGEND',pt:400},{n:40,jp:'神推し',en:'GOD OSHI',pt:1000},{n:50,jp:'魂の共鳴',en:'RESONANCE',pt:1500},{n:60,jp:'運命の推し',en:'DESTINY',pt:2000},{n:70,jp:'永遠の推し',en:'ETERNAL',pt:2500},{n:80,jp:'推しの守り星',en:'GUARDIAN STAR',pt:3000},{n:90,jp:'一心同体',en:'ONE SOUL',pt:4000},{n:100,jp:'唯一無二',en:'ONE & ONLY',pt:10000}];
const BOND_MAX=BONDS.length-1;
const bondLvOf=(n,ot)=>{if(!n)return 0;if(!ot||n<OTAKU_N)return 1;let lv=2;for(let i=3;i<=BOND_MAX;i++)if(n>=BONDS[i].n)lv=i;return lv};
const bond=(n,k)=>{const lv=bondLvOf(n,!!(n>=OTAKU_N&&k&&isOtaku(k)));return {lv,label:BONDS[lv].jp,en:BONDS[lv].en}};
let bondGain=[];
/* 常連より上の飾り: 段階ごとに足されていく */
const bondDeco=lv=>`<span class="bond-deco" aria-hidden="true">${lv>=16?'<i class="bd-prism"></i>':''}<i class="bd-star"><b></b></i>${lv>=5?'<i class="bd-pen"></i>':''}${lv>=6?'<i class="bd-heart"></i>':''}${lv>=8?'<i class="bd-hall">HALL OF FAME</i>':''}${lv>=9?'<i class="bd-halo"></i>':''}${lv>=10?'<i class="bd-god">GOD</i>':''}${lv>=11?'<i class="bd-res"><b></b><b></b></i><i class="bd-fil f1"></i><i class="bd-fil f2"></i><i class="bd-fil f3"></i><i class="bd-fil f4"></i>':''}${lv>=12?'<i class="bd-thread"></i><i class="bd-bow"><b></b></i>':''}${lv>=13?'<i class="bd-inf"><b></b></i><i class="bd-tw t1"></i><i class="bd-tw t2"></i><i class="bd-tw t3"></i><i class="bd-tw t4"></i><i class="bd-tw t5"></i>':''}${lv>=14?'<i class="bd-orbit"><s></s><b></b></i>':''}${lv>=15?'<i class="bd-twin"><s></s><b></b></i>':''}${lv>=16?'<i class="bd-crown"><b></b><u></u><u></u><u></u></i><i class="bd-one"><span>ONE &amp; ONLY</span></i>':''}</span>`;
/* 結果画面: 絆が上がったことを大きく知らせる */
function bondPop(list){const host=$('#results');if(!host||!host.open||!list.length)return;const g=list.reduce((m,x)=>x.lv>m.lv?x:m,list[0]),a=artists().find(x=>key(x)===g.k);if(!a)return;host.querySelector('.bondpop')?.remove();
  const el=document.createElement('div');el.className='bondpop bl-'+g.lv;el.setAttribute('role','status');
  el.innerHTML=`<small>BOND UP</small><b>${BONDS[g.lv].en}</b><em>${esc(a.name)}の「${BONDS[g.lv].jp}」に</em>${g.pt?`<i>+${g.pt}pt</i>`:''}`;host.appendChild(el);
  try{SFX.stamp();setTimeout(()=>SFX.fanfare(),180);if(g.lv>=10)setTimeout(()=>SFX.gxCheer(),300);if(g.lv>=BOND_MAX)setTimeout(()=>{try{SFX.gBells([72,76,79,84,88,91],.1)}catch(e){}},700)}catch(e){}buzz(g.lv>=10?[40,30,80,30,120]:[20,30,50]);
  $('#points').textContent=(state.points||0).toLocaleString();
  setTimeout(()=>el.classList.add('out'),g.lv>=BOND_MAX?4200:g.lv>=10?3200:2000);setTimeout(()=>el.remove(),g.lv>=BOND_MAX?4700:g.lv>=10?3700:2500)}
const bondNext=lv=>lv>=2&&lv<BOND_MAX?BONDS[lv+1]:null;
const bondCls=lv=>`bond-${Math.min(lv,3)}`+(lv>3?' bl'+Array.from({length:lv-3},(_,i)=>' bge-'+(i+4)).join('')+' bl-'+lv:'');
/* 常連以上に上がったときのポイント(同じ段階で二度はもらえない) */
function payBond(k,lv){state.bondPaid=state.bondPaid||{};const was=state.bondPaid[k]||3;if(lv<=was)return 0;let pt=0;for(let i=was+1;i<=lv;i++)pt+=BONDS[i].pt||0;state.bondPaid[k]=lv;state.points=(state.points||0)+pt;return pt}

function validArtist(a){return a&&typeof a.name==='string'&&a.name.trim().length>0&&a.name.length<=50&&typeof a.handle==='string'&&/^[a-z0-9_]{1,15}$/i.test(a.handle)&&Number.isSafeInteger(a.followers)&&a.followers>=0&&a.followers<=1e9&&typeof a.asof==='string'&&typeof a.source==='string'&&url(a.source)!=='#'&&(a.bio===undefined||(typeof a.bio==='string'&&a.bio.length<=5000))}
function validState(s){return s&&Number.isSafeInteger(s.total)&&s.total>=0&&s.owned&&typeof s.owned==='object'&&!Array.isArray(s.owned)&&Object.entries(s.owned).every(([k,v])=>/^[a-z0-9_]{1,15}$/i.test(k)&&Number.isSafeInteger(v)&&v>=0)&&Array.isArray(s.custom)&&s.custom.length<=20000&&s.custom.every(validArtist)}
/* v8で増えた項目は任意。古いバックアップでも読み込めるように、ここで補う */
function normalize(s){
  s.v=1;s.sound=!!s.sound;s.fast=!!s.fast;
  if(s.soundDefault!==2){s.sound=true;s.soundDefault=2}
  if(!SKINS.some(k=>k.id===s.skin))s.skin='silver';
  if(!Array.isArray(s.recent))s.recent=[];s.recent=s.recent.filter(h=>typeof h==='string'&&/^[a-z0-9_]{1,15}$/.test(h)).slice(0,12);
  if(!s.visit||typeof s.visit!=='object'||typeof s.visit.last!=='string'||!Number.isSafeInteger(s.visit.n))s.visit={last:'',n:0};
  if(!Array.isArray(s.seenSkins))s.seenSkins=['silver'];s.seenSkins=s.seenSkins.filter(x=>SKINS.some(k=>k.id===x));
  if(!Number.isSafeInteger(s.points)||s.points<0)s.points=0;
  s.pickup=null;
  if(!s.pickup||typeof s.pickup!=='object'||typeof s.pickup.h!=='string'||!/^[a-z0-9_]{1,15}$/.test(s.pickup.h)||!Number.isSafeInteger(s.pickup.left)||s.pickup.left<=0)s.pickup=null;
  if(!Array.isArray(s.shelf))s.shelf=[];{if(!Array.isArray(s.shelves))s.shelves=[s.shelf,[],[]];const cnt={};s.shelves=Array.from({length:SHELF_COUNT},(_,i)=>(Array.isArray(s.shelves[i])?s.shelves[i]:[]).filter(h=>{if(typeof h!=='string'||!/^[a-z0-9_]{1,15}$/.test(h))return false;cnt[h]=(cnt[h]||0)+1;return cnt[h]<=Math.max(1,(s.owned&&s.owned[h])||0)}).slice(0,SHELF_MAX));if(!Number.isInteger(s.shelfIdx)||s.shelfIdx<0||s.shelfIdx>=SHELF_COUNT)s.shelfIdx=0;s.shelf=s.shelves[s.shelfIdx]}
  {const hs=new Set(BASE.map(b=>b.handle.toLowerCase()));if(!Array.isArray(s.otaku))s.otaku=Object.keys(s.owned||{}).filter(h=>(s.owned[h]||0)>=3);s.otaku=s.otaku.filter(h=>BASE.some(b=>b.handle.toLowerCase()===h));if(!Array.isArray(s.fav))s.fav=[];s.fav=s.fav.filter(h=>BASE.some(b=>b.handle.toLowerCase()===h));if(!Array.isArray(s.groupsDone))s.groupsDone=completeGroups(s.owned||{});s.groupsDone=s.groupsDone.filter(g=>BASE.some(b=>b.group===g));s.shelf=s.shelf.filter(h=>hs.has(h));s.recent=s.recent.filter(h=>hs.has(h));if(s.pickup&&!hs.has(s.pickup.h))s.pickup=null}
  if(!Array.isArray(s.frames))s.frames=[];s.frames=s.frames.filter(x=>FRAMES.some(f=>f.id&&f.id===x));
  if(!s.cardFrame||typeof s.cardFrame!=='object')s.cardFrame={};for(const h in s.cardFrame)if(!s.frames.includes(s.cardFrame[h]))delete s.cardFrame[h];
  {const okH=h=>typeof h==='string'&&/^[a-z0-9_]{1,15}$/.test(h);const clean=(o,max)=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const h in o){const v=o[h];if(okH(h)&&Number.isSafeInteger(v)&&v>0)r[h]=Math.min(v,max)}return r};s.kakou=clean(s.kakou,KK_MAX);s.cheer=clean(s.cheer,1e12);if(!Number.isSafeInteger(s.cheerTotal)||s.cheerTotal<0)s.cheerTotal=Object.values(s.cheer).reduce((a,b)=>a+b,0);if(!Number.isSafeInteger(s.nomN)||s.nomN<0)s.nomN=0}
  if(!Array.isArray(s.themes))s.themes=[];s.themes=s.themes.filter(x=>THEMES.some(f=>f.id&&f.id===x));if(!s.themes.includes(s.theme))s.theme='';
  return s}
const fresh=()=>normalize({v:1,total:0,owned:{},custom:[],sound:true});
let state;try{state=JSON.parse(localStorage.getItem('voice-crate-v1'));if(!validState(state))throw Error();normalize(state)}catch{state=fresh()}
const owns=k=>Object.hasOwn(state.owned,k)?state.owned[k]:0;
let _artC=null,_artK='';function artists(){const k=state.custom.length?JSON.stringify(state.custom):'';if(_artC&&_artK===k)return _artC;const m=new Map(BASE.map(a=>[key(a),a]));state.custom.forEach(a=>m.set(key(a),{...m.get(key(a)),...a}));_artK=k;return _artC=[...m.values()]}
function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),3200)}
function save(){try{localStorage.setItem('voice-crate-v1',JSON.stringify(state))}catch{toast('保存できません。バックアップを書き出してください。')}}
function random(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
function pick(list,minTier=0,grp=false){const P0=packNow(),P=grp?{...P0,prefNew:.7}:P0,W=packWeights(P);list=poolOf(P,list,grp);
  const roll=cand=>{const pools=TIERS.map((t,i)=>({t,i,w:W[t.id],a:cand.filter(a=>tier(a.followers).id===t.id)})).filter(p=>p.a.length&&p.w>0&&p.i>=minTier);if(!pools.length)return null;let r=random()*pools.reduce((s,p)=>s+p.w,0),p=pools.at(-1);for(const q of pools){r-=q.w;if(r<0){p=q;break}}let arr=p.a;const pu=pickupArtist();if(pu&&arr.includes(pu)&&random()<PICK_RATE)return pu;if(P.prefNew&&random()<P.prefNew){const un=arr.filter(a=>!owns(key(a)));if(un.length)arr=un}if(P.prefOwned&&random()<P.prefOwned){const ow=arr.filter(a=>owns(key(a)));if(ow.length)arr=ow}return arr[Math.floor(random()*arr.length)]};
  if(P.newOnly){const un=list.filter(a=>!owns(key(a)));if(un.length){const got=roll(un);if(got)return got}}
  return roll(list)||roll(list.filter(()=>true))||list[Math.floor(random()*list.length)]}
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const quick=()=>reduced()||state.fast;
const buzz=p=>{try{if(!reduced())navigator.vibrate?.(p)}catch{}};

/* ---------------- 音(すべてその場で合成) ---------------- */
const SFX=(()=>{
  let ac,master,verb,NB;
  function ctx(){if(!state.sound)return null;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
    NB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const vg=ac.createGain();vg.gain.value=.32;vg.connect(master);verb=window.liteVerb(ac,vg)}
    if(ac.state!=='running')ac.resume();clearTimeout(ctx.sus);ctx.sus=setTimeout(()=>{try{ac.suspend()}catch(e){}},6000);return ac}catch{return null}}
  const hz=m=>440*2**((m-69)/12);
  function tone(f,at,dur,{type='sine',vol=.06,attack=.006,wet=.5,glide=0}={}){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(glide)o.frequency.exponentialRampToValueAtTime(f*glide,at+dur);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(master);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(verb)}o.start(at);o.stop(at+dur+.05)}
  function noise(at,dur,{vol=.08,type='bandpass',f0=1200,f1=null,q=1,wet=.3}={}){const s=ac.createBufferSource();s.buffer=NB;s.loop=true;s.loopStart=0;s.loopEnd=NB.duration;const fl=ac.createBiquadFilter();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f0,at);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,at+dur);const g=ac.createGain();g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(fl);fl.connect(g);g.connect(master);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(verb)}s.start(at,Math.random()*1.5);s.stop(at+dur+.02)}
  const bell=(m,at,vol=.05,dur=1.1)=>{tone(hz(m),at,dur,{vol,type:'sine'});tone(hz(m+12),at,dur*.6,{vol:vol*.35,type:'sine'});tone(hz(m+19),at,dur*.35,{vol:vol*.15,type:'triangle'})};
  const PENTA=[0,2,4,7,9,12,14,16,19,21,24];
  const CHORDS=[[60,64,67],[62,65,69],[63,67,70],[64,67,71],[65,69,72,76],[67,71,74,79]];
  return {
    /* カード加工: 磨く音 → 段階が上がるほど高く華やかに */
    kakou(lv){if(!ctx())return;const t=ac.currentTime;noise(t,.32,{vol:.07,type:'bandpass',f0:900,f1:5200,q:1.4,wet:.3});noise(t+.18,.22,{vol:.05,type:'bandpass',f0:1400,f1:7000,q:1.6,wet:.3});const base=72+Math.min(lv,10);[0,4,7,12,16].slice(0,2+Math.ceil(lv/3)).forEach((d,k)=>bell(base+d,t+.36+k*.07,.045,1.3));if(lv>=10){[60,64,67,72].forEach(m=>tone(hz(m),t+.75,1.8,{vol:.035,type:'sawtooth',attack:.08,wet:.9}));tone(hz(36),t+.75,1.2,{vol:.12,type:'sine',wet:.3})}},
    /* 推し応援: やわらかい鈴と小さな拍手 */
    cheer(big){if(!ctx())return;const t=ac.currentTime;const ms=big>=10000?[79,83,86,91,95]:big>=1000?[79,83,86]:[83,88];ms.forEach((m,k)=>bell(m,t+k*.055,.04,.9));for(let i=0;i<(big>=10000?7:big>=1000?4:2);i++)noise(t+.05+i*.06+Math.random()*.03,.05,{vol:.05,type:'bandpass',f0:1800+Math.random()*1200,q:.8,wet:.4})},
    /* EL6: テープを剥がす音 / 6色の打撃 / 集束 / 覆す瞬間 */
    elTape(i=0){if(!ctx())return;const t=ac.currentTime;noise(t,.24,{vol:.09,type:'bandpass',f0:2600+i*300,f1:900,q:2.2,wet:.15});noise(t+.04,.12,{vol:.05,type:'highpass',f0:5000,wet:.1})},
    elHit(m=60){if(!ctx())return;const t=ac.currentTime;tone(hz(m-24),t,.5,{vol:.16,type:'sine',glide:.6,wet:.15});[0,7,12].forEach(d=>{tone(hz(m+d),t,.55,{vol:.035,type:'sawtooth',attack:.004,wet:.55});tone(hz(m+d)*1.007,t,.55,{vol:.025,type:'square',attack:.004,wet:.55})});noise(t,.09,{vol:.09,type:'highpass',f0:3500,wet:.2})},
    elRise(){if(!ctx())return;const t=ac.currentTime;noise(t,1.3,{vol:.07,type:'bandpass',f0:300,f1:6000,q:.9,wet:.6});tone(hz(43),t,1.3,{vol:.07,type:'sawtooth',glide:2,attack:.5,wet:.5});for(let i=0;i<10;i++)tone(hz(67+i),t+i*.11,.12,{vol:.02,type:'square',wet:.3})},
    elFlip(){if(!ctx())return;const t=ac.currentTime;tone(hz(31),t,1.6,{vol:.26,type:'sine',glide:.5,wet:.3});noise(t,.6,{vol:.16,type:'lowpass',f0:900,f1:90,wet:.5});[[55,62,67,71],[57,64,69,72]].forEach((ch,j)=>ch.forEach(m=>{tone(hz(m),t+j*.42,1.5,{vol:.04,type:'sawtooth',attack:.01,wet:.7});tone(hz(m+12),t+j*.42,1.2,{vol:.018,type:'square',attack:.01,wet:.7})}));noise(t+.05,1.4,{vol:.07,type:'highpass',f0:6000,wet:.9})},
    tap(){if(!ctx())return;const t=ac.currentTime;tone(1500,t,.05,{vol:.03,type:'triangle',wet:0});noise(t,.03,{vol:.03,f0:4000,wet:0})},
    toggle(on){if(!ctx())return;const t=ac.currentTime;[72,76,79].forEach((m,i)=>bell(on?m:m-12,t+i*.05,.035,.5))},
    drop(){if(!ctx())return;const t=ac.currentTime;tone(110,t,.35,{vol:.16,type:'sine',glide:.45,wet:.1});noise(t,.12,{vol:.06,type:'lowpass',f0:600,wet:.1})},
    /* 開封前の段階音。レア度ごとに楽器も形も変える */
    step(i){if(!ctx())return;const t=ac.currentTime;
      if(i===1){[84,91].forEach((m,k)=>bell(m,t+k*.06,.05,.9));noise(t,.06,{vol:.03,type:'highpass',f0:7000,wet:.4});return}
      if(i===2){[79,83,86,90,95].forEach((m,k)=>bell(m,t+k*.045,.035,.8));noise(t,.5,{vol:.04,type:'bandpass',f0:1200,f1:4000,q:.6,wet:.6});return}
      if(i===3){tone(55,t,.6,{vol:.16,type:'sine',glide:.7,wet:.2});[67,71,74,79].forEach((m,k)=>tone(hz(m),t+.02+k*.03,.9,{vol:.03,type:'triangle',wet:.8}));noise(t,.7,{vol:.05,type:'highpass',f0:6000,wet:.8});return}
      if(i===4){[55,62,67,71].forEach(m=>{tone(hz(m),t,.7,{vol:.04,type:'sawtooth',attack:.01,wet:.5});tone(hz(m)*1.005,t,.7,{vol:.025,type:'sawtooth',attack:.01,wet:.5})});tone(hz(43),t,.6,{vol:.14,type:'sine',wet:.1});noise(t,1,{vol:.08,type:'highpass',f0:4500,wet:.7});return}
      if(i===5){tone(45,t,1.4,{vol:.2,type:'sine',glide:.5,wet:.4});noise(t,1.2,{vol:.1,type:'lowpass',f0:700,f1:120,wet:.6});[60,64,67,72,76,79,84].forEach((m,k)=>{tone(hz(m),t+.05+k*.04,1.6,{vol:.025,type:'sawtooth',attack:.15,wet:.9});tone(hz(m)*1.006,t+.05+k*.04,1.6,{vol:.02,type:'sine',attack:.2,wet:.9})});return}
      this.hum(i)},
    /* カードが表になった時の音(レア度ごと) */
    revealT(r){if(!ctx())return;const t=ac.currentTime;
      if(r===0){tone(hz(72),t,.35,{vol:.04,type:'triangle',wet:.3});return}
      if(r===1){[76,83].forEach((m,k)=>bell(m,t+k*.08,.05,1.1));return}
      if(r===2){[74,78,81,86,90].forEach((m,k)=>bell(m,t+k*.06,.04,1.2));noise(t,.6,{vol:.035,type:'bandpass',f0:2000,f1:5000,wet:.7});return}
      if(r===3){[72,76,79,84,88].forEach((m,k)=>tone(hz(m),t+k*.07,1,{vol:.045,type:'triangle',wet:.7}));noise(t,1,{vol:.05,type:'highpass',f0:7000,wet:.8});tone(hz(48),t,.8,{vol:.1,type:'sine',wet:.3});return}
      if(r===4){[[60,64,67],[62,65,69],[64,67,72,76]].forEach((ch,j)=>ch.forEach(m=>{tone(hz(m),t+j*.16,j===2?1.6:.15,{vol:.04,type:'sawtooth',attack:.01,wet:.5});tone(hz(m+12),t+j*.16,j===2?1.6:.15,{vol:.02,type:'square',attack:.01,wet:.5})}));noise(t+.32,1.4,{vol:.09,type:'highpass',f0:5000,wet:.8});return}
      this.boom();this.reveal(4)},
    hum(i){if(!ctx())return;const t=ac.currentTime;const ch=CHORDS[i];ch.forEach((m,k)=>tone(hz(m-12),t+k*.012,.55,{vol:.035,type:i>=3?'sawtooth':'triangle',attack:.02,wet:.6}));tone(hz(ch[0]-24),t,.5,{vol:.09,type:'sine',wet:.1});noise(t,.08,{vol:.05,type:'highpass',f0:6000,wet:.2})},
    roll(ms){if(!ctx())return;const t=ac.currentTime,n=Math.floor(ms/55);for(let i=0;i<n;i++){const at=t+(ms/1000)*(1-Math.pow(1-i/n,1.6));noise(at,.04,{vol:.025+i/n*.05,type:'bandpass',f0:2500,q:2,wet:.1})}},
    tension(){if(!ctx())return;const t=ac.currentTime;tone(hz(43),t,1.1,{vol:.08,type:'sine',wet:.3});tone(hz(44),t,1.1,{vol:.05,type:'sine',wet:.3})},
    promote(i){if(!ctx())return;const t=ac.currentTime;noise(t,.5,{vol:.12,type:'highpass',f0:800,f1:9000,wet:.5});CHORDS[i].forEach((m,k)=>tone(hz(m),t+.05+k*.04,1.2,{vol:.05,type:'sawtooth',attack:.01,wet:.7}))},
    ready(){if(!ctx())return;const t=ac.currentTime;bell(84,t,.03,.6)},
    slash(){if(!ctx())return;const t=ac.currentTime;noise(t,.12,{vol:.22,type:'highpass',f0:2500,f1:12000,q:.7,wet:.15});tone(2900,t+.01,.35,{vol:.05,type:'sine',glide:.92,wet:.5});tone(4300,t+.01,.2,{vol:.025,type:'triangle',wet:.4});tone(90,t+.03,.25,{vol:.14,type:'sine',glide:.5,wet:0})},
    whoosh(){if(!ctx())return;const t=ac.currentTime;noise(t,.9,{vol:.09,type:'lowpass',f0:300,f1:2200,wet:.4})},
    gxDrum(){if(!ctx())return;const t=ac.currentTime;noise(t,.07,{vol:.08,type:'highpass',f0:1800,wet:.15});tone(190,t,.08,{vol:.05,type:'triangle',glide:.7,wet:.1})},
    gxLand(){if(!ctx())return;const t=ac.currentTime;tone(105,t,.28,{vol:.13,type:'sine',glide:.5,wet:.2});noise(t,.12,{vol:.06,type:'lowpass',f0:1600,wet:.2});tone(1800,t+.02,.08,{vol:.012,type:'triangle',wet:.4})},
    gxRiser(){if(!ctx())return;const t=ac.currentTime;noise(t,1.1,{vol:.07,type:'bandpass',f0:300,f1:5000,q:2,wet:.5});tone(220,t,1.1,{vol:.025,type:'sawtooth',glide:2.2,wet:.5})},
    gxCheer(){if(!ctx())return;const t=ac.currentTime;noise(t,3,{vol:.07,type:'bandpass',f0:800,f1:1300,q:.5,wet:.7});noise(t+.15,2.6,{vol:.045,type:'bandpass',f0:2600,f1:1900,q:.8,wet:.7});[0,.5,1.1].forEach((d,i)=>tone(2100+i*300,t+.3+d,.45,{vol:.012,type:'sine',glide:1.25,wet:.6}))},
    gArp(ns,type='triangle',step=.09,vol=.03,dur=.7){if(!ctx())return;const t=ac.currentTime;ns.forEach((m,i)=>tone(hz(m),t+i*step,dur,{type,vol,wet:.6}))},
    gChord(ns,type='triangle',dur=2.6,vol=.02){if(!ctx())return;const t=ac.currentTime;ns.forEach((m,i)=>tone(hz(m),t+i*.02,dur,{type,vol,attack:.25,wet:.8}));tone(hz(ns[0]-12),t,dur,{vol:.05,type:'sine',attack:.2,wet:.4})},
    gBells(ns,step=.12){if(!ctx())return;const t=ac.currentTime;ns.forEach((m,i)=>bell(m,t+i*step,.03,1.4))},
    gTick(n=6,gap=.12,f=3200){if(!ctx())return;const t=ac.currentTime;for(let i=0;i<n;i++)noise(t+i*gap,.025,{vol:.05,type:'highpass',f0:f,wet:.2})},
    gWave(){if(!ctx())return;const t=ac.currentTime;noise(t,2.4,{vol:.09,type:'lowpass',f0:300,f1:1400,q:.6,wet:.7});noise(t+1,1.6,{vol:.06,type:'lowpass',f0:1400,f1:300,q:.6,wet:.7})},
    gChain(){if(!ctx())return;const t=ac.currentTime;for(let i=0;i<7;i++){const at=t+i*.05+Math.random()*.03;tone(1800+Math.random()*1600,at,.12,{vol:.015,type:'square',wet:.5});noise(at,.04,{vol:.05,type:'bandpass',f0:5000,q:3,wet:.4})}},
    gSwoosh(){if(!ctx())return;const t=ac.currentTime;noise(t,.6,{vol:.08,type:'bandpass',f0:500,f1:6000,q:1.5,wet:.5})},
    gClang(){if(!ctx())return;const t=ac.currentTime;[1,2.76,5.4].forEach((k,i)=>tone(420*k,t,1.2,{vol:.03/(i+1),type:'sine',wet:.7}));noise(t,.08,{vol:.12,type:'highpass',f0:3000,wet:.5})},
    atrRain(dur=4){if(!ctx())return;const t=ac.currentTime;noise(t,dur,{vol:.06,type:'highpass',f0:2600,f1:3200,q:.4,wet:.5});noise(t,dur,{vol:.05,type:'lowpass',f0:700,f1:500,q:.3,wet:.6});for(let i=0;i<Math.floor(dur*9);i++){const at=t+Math.random()*dur,f=900+Math.random()*1400;tone(f,at,.05,{vol:.006+Math.random()*.008,type:'sine',glide:1.6,wet:.4})}},
    atrDrop(){if(!ctx())return;const t=ac.currentTime;tone(700+Math.random()*200,t,.12,{vol:.05,type:'sine',glide:2.1,wet:.6});tone(1800,t+.02,.06,{vol:.01,type:'triangle',wet:.5})},
    atrThunder(){if(!ctx())return;const t=ac.currentTime;noise(t,2.2,{vol:.14,type:'lowpass',f0:500,f1:60,q:.7,wet:.8});tone(48,t,1.6,{vol:.12,type:'sine',glide:.7,wet:.4})},
    gkLamp(){if(!ctx())return;const t=ac.currentTime;noise(t,.05,{vol:.08,type:'lowpass',f0:900,wet:.1});tone(100,t,.7,{vol:.05,type:'sawtooth',attack:.02,wet:.2});tone(200,t+.02,.5,{vol:.02,type:'square',wet:.2})},
    gkHit(m=72){if(!ctx())return;const t=ac.currentTime;tone(120,t,.25,{vol:.18,type:'sine',glide:.4,wet:.15});noise(t,.08,{vol:.1,type:'highpass',f0:2200,wet:.3});noise(t+.01,.35,{vol:.05,type:'bandpass',f0:600,f1:3000,q:.7,wet:.5});tone(hz(m),t+.02,.35,{vol:.04,type:'square',wet:.4});tone(hz(m+12),t+.02,.25,{vol:.02,type:'triangle',wet:.5})},
    gkBulb(i=0){if(!ctx())return;const t=ac.currentTime;noise(t,.02,{vol:.06,type:'highpass',f0:5000,wet:.1});tone(hz(84+(i%5)*2),t+.01,.12,{vol:.012,type:'triangle',wet:.4})},
    gkMem(m=72){if(!ctx())return;const t=ac.currentTime;tone(160,t,.2,{vol:.1,type:'sine',glide:.5,wet:.2});noise(t,.06,{vol:.05,type:'highpass',f0:3000,wet:.3});bell(m,t+.03,.045,1.1);bell(m+7,t+.1,.022,.8)},
    gkCue(last=false){if(!ctx())return;const t=ac.currentTime;tone(last?1760:880,t,last?.5:.16,{vol:.05,type:'square',wet:.15});if(last)tone(1320,t,.5,{vol:.03,type:'square',wet:.15})},
    gkJingle(){if(!ctx())return;const t=ac.currentTime;[60,64,67,72,76,79,84].forEach((m,i)=>tone(hz(m),t+i*.055,.5,{vol:.035,type:'square',wet:.3}));[[60,64,67,72],[65,69,72,77],[67,71,74,79]].forEach((c,k)=>c.forEach(m=>tone(hz(m),t+.45+k*.22,k===2?1.6:.25,{vol:.022,type:'sawtooth',attack:.01,wet:.5})));tone(hz(36),t+.45,1.8,{vol:.09,type:'sine',wet:.3});noise(t+.45,1.2,{vol:.05,type:'highpass',f0:6000,wet:.6})},
    sjHum(){if(!ctx())return;const t=ac.currentTime;tone(55,t,1.4,{vol:.06,type:'sawtooth',attack:.3,wet:.5});noise(t,1.2,{vol:.04,type:'lowpass',f0:200,f1:500,q:.5,wet:.6})},
    sjSpot(){if(!ctx())return;const t=ac.currentTime;noise(t,.04,{vol:.14,type:'lowpass',f0:1200,wet:.1});tone(70,t,.3,{vol:.12,type:'sine',glide:.6,wet:.2});noise(t+.02,.5,{vol:.02,type:'highpass',f0:6000,wet:.4})},
    sjHit(m=52){if(!ctx())return;const t=ac.currentTime;tone(95,t,.3,{vol:.2,type:'sine',glide:.45,wet:.15});noise(t,.1,{vol:.09,type:'highpass',f0:1800,wet:.3});[0,7,12].forEach(d=>tone(hz(m+d),t+.01,.4,{vol:.022,type:'sawtooth',wet:.35}))},
    sjHuh(){if(!ctx())return;const t=ac.currentTime;tone(330,t,.18,{vol:.07,type:'square',glide:1.8,wet:.2});tone(600,t+.2,.32,{vol:.06,type:'square',glide:.55,wet:.25});noise(t,.06,{vol:.06,type:'highpass',f0:4000,wet:.2})},
    sjRise(){if(!ctx())return;const t=ac.currentTime;noise(t,.7,{vol:.08,type:'bandpass',f0:300,f1:4000,q:1.5,wet:.5});tone(110,t,.7,{vol:.03,type:'sawtooth',glide:2,wet:.5})},
    sjSlam(i=0){if(!ctx())return;const t=ac.currentTime;tone(i>3?50:62+i*3,t,.45,{vol:.22,type:'sine',glide:.5,wet:.2});noise(t,.18,{vol:.12,type:'lowpass',f0:900,f1:150,wet:.3});noise(t,.05,{vol:.06,type:'highpass',f0:3000,wet:.2})},
    sjStamp(){if(!ctx())return;const t=ac.currentTime;tone(48,t,.7,{vol:.26,type:'sine',glide:.5,wet:.25});noise(t,.12,{vol:.14,type:'lowpass',f0:600,wet:.2});noise(t+.02,.4,{vol:.05,type:'bandpass',f0:900,f1:300,q:.8,wet:.5})},
    sjRiff(){if(!ctx())return;const t=ac.currentTime;[[40,47,52],[40,47,52],[43,50,55],[45,52,57],[40,47,52,59]].forEach((c,k)=>c.forEach(m=>{const at=t+[0,.16,.36,.56,.8][k],d=k===4?1.6:.14;tone(hz(m),at,d,{vol:.028,type:'sawtooth',attack:.005,wet:.35});tone(hz(m)*1.006,at,d,{vol:.02,type:'square',attack:.005,wet:.35})}));[0,.16,.36,.56,.8].forEach(d=>{tone(90,t+d,.2,{vol:.12,type:'sine',glide:.5,wet:.1});noise(t+d,.05,{vol:.05,type:'highpass',f0:5000,wet:.2})})},
    atrClear(){if(!ctx())return;const t=ac.currentTime;[56,63,68,72,75].forEach((m,i)=>tone(hz(m),t+i*.03,3.2,{vol:.022,type:'triangle',attack:.5,wet:.8}));[80,82,84,87,89,91,96].forEach((m,i)=>bell(m,t+.35+i*.13,.028,1.6));tone(hz(44),t,3,{vol:.05,type:'sine',attack:.4,wet:.4})},
    gxPop(){if(!ctx())return;const t=ac.currentTime;tone(150,t,.3,{vol:.09,type:'sine',glide:.45,wet:.3});noise(t,.09,{vol:.08,type:'highpass',f0:2400,wet:.3});for(let i=0;i<7;i++)noise(t+.22+i*.045+Math.random()*.03,.03,{vol:.035,type:'highpass',f0:4000,wet:.5})},
    boom(){if(!ctx())return;const t=ac.currentTime;tone(70,t,1.2,{vol:.22,type:'sine',glide:.45,wet:.3});noise(t,.5,{vol:.12,type:'lowpass',f0:900,f1:120,wet:.5})},
    tear(){if(!ctx())return;const t=ac.currentTime;noise(t,.32,{vol:.16,type:'bandpass',f0:700,f1:7000,q:.8,wet:.25});tone(hz(96),t+.22,.6,{vol:.03,type:'sine'})},
    deal(i){if(!ctx())return;const t=ac.currentTime;noise(t,.06,{vol:.035,type:'highpass',f0:3000+i*200,wet:0})},
    flip(i,r){if(!ctx())return;const t=ac.currentTime,m=67+PENTA[i%PENTA.length];bell(m,t,.035+r*.008,.8);noise(t,.04,{vol:.03,type:'highpass',f0:5000,wet:0});if(r>=2)CHORDS[r].forEach((c,k)=>tone(hz(c+12),t+.06+k*.05,.9,{vol:.025,type:'triangle',wet:.7}))},
    reveal(r){if(!ctx())return;const t=ac.currentTime;
      if(r<=1){bell(76+r*3,t,.05,1.2);return}
      if(r===2){[72,76,79,84].forEach((m,i)=>bell(m,t+i*.07,.05,1));return}
      noise(t,1.3,{vol:.07,type:'highpass',f0:5000,wet:.6});
      const seq=r===4?[60,64,67,72,76,79,84,88]:[60,64,67,72,76,79];seq.forEach((m,i)=>tone(hz(m),t+i*.06,.9,{vol:.045,type:'triangle',wet:.6}));
      (r===4?[48,55,60,64,67,71,76]:[48,55,60,64,67]).forEach(m=>{tone(hz(m),t+.4,2.2,{vol:.03,type:'sawtooth',attack:.25,wet:.9});tone(hz(m)*1.004,t+.4,2.2,{vol:.02,type:'sawtooth',attack:.25,wet:.9})})},
    stamp(){if(!ctx())return;const t=ac.currentTime;tone(220,t,.12,{vol:.08,type:'square',glide:.5,wet:.1});noise(t,.05,{vol:.05,type:'lowpass',f0:1500,wet:0})},
    favOn(){if(!ctx())return;const t=ac.currentTime;bell(88,t,.05,.6);bell(95,t+.07,.045,.9);noise(t,.08,{vol:.03,type:'highpass',f0:5000,wet:.3})},
  favOff(){if(!ctx())return;const t=ac.currentTime;tone(hz(64),t,.12,{vol:.05,type:'triangle',glide:.7,wet:.1})},
  trade(){if(!ctx())return;const t=ac.currentTime;[67,71,74,79,83].forEach((m,i)=>bell(m,t+i*.06,.05,1.2));noise(t,.3,{vol:.05,type:'bandpass',f0:3000,f1:8000,wet:.4})},
  fanfare(){if(!ctx())return;const t=ac.currentTime;[[60,64,67],[62,65,69],[64,67,72,76]].forEach((ch,i)=>ch.forEach((m,k)=>tone(hz(m),t+i*.16+k*.008,i===2?1.4:.22,{vol:i===2?.07:.05,type:'sawtooth',wet:.35})));[84,88,91,96].forEach((m,i)=>bell(m,t+.5+i*.07,.05,1.6));noise(t+.48,.5,{vol:.08,type:'highpass',f0:3000,f1:9000,wet:.4})},
  lvup(){if(!ctx())return;const t=ac.currentTime;[76,83,88].forEach((m,i)=>bell(m,t+i*.075,.05,1.1));bell(95,t+.26,.035,1.6)},
  unlock(){if(!ctx())return;const t=ac.currentTime;[72,79,84,88,91].forEach((m,i)=>bell(m,t+i*.09,.045,1.3))},
    close(){if(!ctx())return;const t=ac.currentTime;tone(660,t,.12,{vol:.025,type:'sine',glide:.6,wet:.2})}
  }})();

/* ---------------- 紙吹雪・火花(1枚のcanvasで描く) ---------------- */
const FXMAX=260;
const FX=(()=>{const cv=$('#fx'),c=cv.getContext('2d');let P=[],raf=0,dpr=1;
  function size(){dpr=Math.min(1.5,window.devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr}size();addEventListener('resize',size);
  function loop(){c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>p.life>0);for(const p of P){p.life-=1;p.vx*=p.drag;p.vy=p.vy*p.drag+p.g;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;const a=Math.min(1,p.life/p.fade);c.globalAlpha=a;c.fillStyle=p.color;{const co=Math.cos(p.rot)*dpr,si=Math.sin(p.rot)*dpr;c.setTransform(co,si,-si,co,p.x*dpr,p.y*dpr)}
      if(p.kind==='leaf'){c.scale(1,.45+Math.abs(Math.sin(p.life*.15))*.55);c.beginPath();c.ellipse(0,0,p.s*1.6,p.s*.7,0,0,7);c.fill()}else if(p.kind==='confetti'){c.scale(1,Math.cos(p.life*.2));c.fillRect(-p.s,-p.s*.5,p.s*2,p.s)}else if(p.kind==='star'){c.beginPath();for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.moveTo(0,0);c.quadraticCurveTo(p.s*.18,p.s*.18,0,p.s*1.6)}c.fill()}else{c.fillRect(-p.s,-p.s,p.s*2,p.s*2)}}
    c.globalAlpha=1;raf=P.length?requestAnimationFrame(loop):0}
  function burst(x,y,{n=30,colors=['#fff'],speed=6,kind='spark',g=.12,life=60,size=2.4,spread=Math.PI*2,dir=-Math.PI/2}={}){if(reduced())return;n=Math.round(n*(window.__fxk||1)*(window.__lite?.5:1));n=Math.max(0,Math.min(n,FXMAX-P.length));for(let i=0;i<n;i++){const a=dir+(Math.random()-.5)*spread,v=speed*(.35+Math.random());P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g,drag:.965,life:life*(.6+Math.random()*.6),fade:22,rot:Math.random()*6,vr:(Math.random()-.5)*.3,s:size*(.6+Math.random()),color:colors[i%colors.length],kind})}if(P.length>700)P=P.slice(-700);if(!raf)raf=requestAnimationFrame(loop)}
  function rain(colors,n=90){if(reduced())return;n=Math.round(n*(window.__fxk||1)*(window.__lite?.5:1));n=Math.max(0,Math.min(n,FXMAX-P.length));for(let i=0;i<n;i++)P.push({x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.5,vx:(Math.random()-.5)*1.5,vy:2+Math.random()*2.5,g:.03,drag:.995,life:160+Math.random()*80,fade:30,rot:Math.random()*6,vr:(Math.random()-.5)*.25,s:3+Math.random()*2.5,color:colors[i%colors.length],kind:'confetti'});if(!raf)raf=requestAnimationFrame(loop)}
  function clear(){P=[]}
  return {burst,rain,clear}})();
const RAINBOW=['#93f5ff','#a78bff','#ff9fd8','#fff3a6','#89ffd8'];
const colorsFor=r=>r===5?RAINBOW:r===4?['#f2c86f','#fff1c4','#e8a94b','#ffffff']:r===3?['#b897ff','#e3d6ff','#8f7bff']:r===2?['#6fe3b4','#d6fff0','#3fc995']:r===1?['#7fd3ea','#dff7ff']:['#d8d3e2','#ffffff'];
/* レア度ごとの粒の出方 */
function tierFX(x,y,r,big=1){if(reduced())return;const C=colorsFor(r);
  if(r===1)FX.burst(x,y,{n:24*big,colors:C,speed:5*big,kind:'spark',g:0,life:34,size:1.8});
  else if(r===2){FX.burst(x,y,{n:26*big,colors:C,speed:3.5*big,kind:'leaf',g:-.06,life:70,size:3,spread:2.4});FX.burst(x,y,{n:12*big,colors:['#ffffff'],speed:4,kind:'spark',g:0,life:30,size:1.4})}
  else if(r===3){FX.burst(x,y,{n:34*big,colors:C,speed:6*big,kind:'star',g:.02,life:60,size:2.6});FX.burst(x,y-20,{n:14*big,colors:['#ffffff','#e3d6ff'],speed:9,kind:'spark',dir:-Math.PI/2,spread:.5,g:.05,life:40})}
  else if(r===4){FX.burst(x,y,{n:46*big,colors:C,speed:8*big,kind:'confetti',g:.18,life:90,size:3.2});FX.burst(x,y,{n:20*big,colors:['#fff6d0'],speed:10,kind:'star',g:.05,life:50,size:2.4})}
  else if(r===5){FX.burst(x,y,{n:60*big,colors:RAINBOW,speed:10*big,kind:'star',g:.03,life:90,size:3});FX.burst(x,y,{n:40*big,colors:RAINBOW,speed:6,kind:'leaf',g:-.04,life:90,size:3})}}
function centerOf(el){const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}

/* ---------------- カード ---------------- */
function avatarHtml(a){const custom=a.avatarUrl&&url(a.avatarUrl)!=='#'?url(a.avatarUrl):null;if(custom)return `<img src="${esc(custom)}" alt="${esc(a.name)}のプロフィールアイコン" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="avatar-fallback" hidden><i class="disc" aria-hidden="true"></i><small>画像を読み込めません</small></span>`;const i=AVATARS[key(a)];return Number.isInteger(i)?`<i class="spr" role="img" aria-label="${esc(a.name)}のプロフィールアイコン" data-a="${i}" style="${sprStyle(i)}"></i>`:`<span class="avatar-fallback"><i class="disc" aria-hidden="true"></i><small>アイコン未取得</small></span>`}
document.addEventListener('error',e=>{if(e.target.matches?.('.portrait img')){e.target.hidden=true;if(e.target.nextElementSibling)e.target.nextElementSibling.hidden=false}},true);
function profileUrl(a){return 'https://x.com/'+encodeURIComponent(a.handle)}
function profileBio(a){return typeof a.bio==='string'?a.bio:(typeof a.evidenceBio==='string'?a.evidenceBio:(BIOS[key(a)]||''))}
const pips=lv=>`<span class="pips" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}${lv>3?`<i class="on gem g${lv}">${lv}</i>`:''}</span>`;
function card(a,o={}){const t=tier(a.followers),r=t.id.toLowerCase(),n=owns(key(a)),mini=o.mini?' mini':'';
  if(!n&&!o.result&&!o.static)return `<article class="card locked-card rank-${r}${mini}" style="--t:${t.color}"><button class="card-inspect" data-handle="${esc(key(a))}" aria-label="${esc(a.name)}、${t.id}、未入手のカード"><div class="card-top"><b class="rk">${t.id}</b><small>未入手</small></div><div class="portrait locked-portrait" aria-label="アイコンは未入手のため非表示"><span>?</span></div><h3>${esc(a.name)}</h3><div class="handle">@ ? ? ?</div><div class="followers">?<small>フォロワー数</small></div><p class="artist-bio">? ? ?</p></button></article>`;
  const fr=o.frame!==undefined?o.frame:(state.cardFrame[key(a)]||''),kk=o.kk!==undefined?o.kk:kkLv(key(a)),b=bond(n,key(a)),mk=o.otaku,tag=(o.pick?'<small class="is-pick">PICK UP</small>':'')+(mk==='to'||mk==='up'?`<small class="is-to">${b.en} UP</small>`:mk==='ready'?'<small class="is-otaku" aria-label="オタク解放"><span class="t-full">オタク解放</span><span class="t-short">OTAKU OK</span></small>':o.isNew?'<small class="is-new">NEW</small>':o.pick?'':b.lv>=3?`<small class="is-to">${b.en}</small>`:b.lv>=2?'<small class="is-otaku">OTAKU</small>':`<small>VOICE CARD</small>`);
  const content=`<div class="card-top"><b class="rk">${t.id}</b>${tag}${a.group?`<span class="g-top">${GTAG}<span>${esc(a.group)}</span></span>`:''}</div><div class="portrait">${avatarHtml(a)}<span class="portrait-foil" aria-hidden="true"></span>${b.lv>=2&&!o.static&&!o.result?`<span class="otaku-ribbon${b.lv>=3?' is-to':''}${b.lv>3?' up':''}" aria-label="${b.label}">${b.en}</span>`:''}${a.group?`<span class="g-mark" title="${esc(a.group)}">${GTAG}</span>`:''}</div><div class="name-row"><h3>${esc(a.name)}</h3>${a.group?`<span class="g-tag">${GTAG}<span>${esc(a.group)}</span></span>`:''}</div><div class="handle">@${esc(a.handle)}</div><div class="followers">${a.followers.toLocaleString()}<small>参考フォロワー数</small></div><p class="artist-bio${profileBio(a)?'':' bio-missing'}">${esc(profileBio(a)||'プロフィール文は未取得です。')}</p>${n?`<div class="card-count">${pips(b.lv)}<span>${b.label} ×${n}</span></div>`:''}`;
  return `<article data-card-handle="${esc(key(a))}" class="card ${n?'acquired':''} rank-${r}${mini} ${bondCls(b.lv)}${fr?' fr-'+fr:''}${kkCls(kk)}" style="--t:${t.color}">${fr?`<span class="frame-layer" aria-hidden="true">${moSpans(fr)}</span>`:''}${kkLayer(kk)}${n?'<span class="card-reflection" aria-hidden="true"></span><span class="card-glitter" aria-hidden="true"></span>':''}${b.lv>=2?'<span class="otaku-shine" aria-hidden="true"></span>':''}${b.lv>=3?`<span class="to-shine" aria-hidden="true"><i class="to-crown">${b.en}</i></span>`:''}${b.lv>3?bondDeco(b.lv):''}${n&&!o.result&&!o.static&&!o.mini?favBtn(key(a),a.name):''}${o.static?`<div class="card-inner">${content}</div>`:`<button class="card-inspect" data-handle="${esc(key(a))}" aria-label="${esc(a.name)}、${t.id}、詳細を開く">${content}</button>${o.outsideX?'':`<div class="card-acts"><a class="x-profile" href="${esc(profileUrl(a))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(a.name)}のXプロフィールを開く"><span aria-hidden="true">𝕏</span><em> 本人のXを開く</em></a>${n&&!o.result?oshiBtn(key(a),o.mini):''}</div>`}`}</article>`}
const GTAG='<svg class="g-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 2.8v4.1c0 .4.2.8.5 1.1l6 6c.6.6 1.5.6 2.1 0l4-4c.6-.6.6-1.5 0-2.1l-6-6c-.3-.3-.7-.5-1.1-.5H2.9c-.8 0-1.4.6-1.4 1.4z"/><circle cx="4.8" cy="4.8" r="1.3" fill="#140f1c"/></svg>';
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
const isFav=k=>state.fav.includes(k);
const otakuLv=a=>{const k=key(a),n=state.owned[k]||0;return n?Math.max(0,bond(n,k).lv-1):0};
const favBtn=(k,name)=>{const on=isFav(k);return `<button class="fav-star${on?' on':''}" data-fav="${esc(k)}" aria-pressed="${on}" aria-label="${esc(name)}を${on?'お気に入りから外す':'お気に入りに登録'}">${STAR}</button>`};
/* 推しの棚: 同じ推しは持っている枚数まで何枚でも飾れる(棚は全SHELF_MAX枠) */
const shelfN=k=>state.shelf.reduce((n,x)=>n+(x===k),0),shelfOwn=k=>(state.owned&&state.owned[k])||0;
const shelfAll=k=>state.shelves.reduce((n,sh)=>n+sh.reduce((m,x)=>m+(x===k),0),0),shelfTotal=()=>state.shelves.reduce((n,sh)=>n+sh.length,0);
const shelfCanAdd=k=>state.shelf.length<SHELF_MAX&&shelfAll(k)<shelfOwn(k);
function setShelf(i){i=Math.max(0,Math.min(SHELF_COUNT-1,i|0));if(state.shelfIdx===i&&state.shelf===state.shelves[i])return;state.shelfIdx=i;state.shelf=state.shelves[i];save();try{renderShelfTabs()}catch(e){}}
const oshiBtn=(k,mini)=>{const n=shelfN(k),on=n>0,more=shelfCanAdd(k);return `<button class="oshi-btn${on?' on':''}" data-oshi="${esc(k)}" aria-pressed="${on}" aria-label="${on?(more?`推しの棚にもう1枚飾る(今${n}枚)`:'推しの棚から1枚外す'):'推しの棚に飾る'}"><span aria-hidden="true">${on?(n>1?`飾り中×${n}`:'飾り中')+(more?' ＋':''):'棚に飾る'}</span></button>`};
function addOshi(k){const B=`棚${state.shelfIdx+1}`;if(shelfAll(k)>=shelfOwn(k)){toast(`持っている${shelfOwn(k)}枚すべて飾っています`);return false}if(state.shelf.length>=SHELF_MAX){toast(`${B}は${SHELF_MAX}枠うまっています。外すか、推しの棚の画面で別の棚に切り替えてください`);return false}state.shelf.push(k);SFX.unlock();const n=shelfN(k);toast(n>1?`${B}に飾りました(この棚で${n}枚目)`:`${B}に飾りました`);save();update();return true}
function removeOshi(k){const i=state.shelf.lastIndexOf(k);if(i<0)return false;state.shelf.splice(i,1);SFX.tap();const n=shelfN(k);toast(n?`棚${state.shelfIdx+1}から1枚外しました(残り${n}枚)`:`棚${state.shelfIdx+1}から外しました`);save();update();return true}
function toggleOshi(k){if(shelfCanAdd(k))return addOshi(k);if(shelfN(k)>0&&shelfAll(k)>=shelfOwn(k))return removeOshi(k);addOshi(k)}
function bind(root){root.querySelectorAll('[data-handle]').forEach(b=>b.onclick=()=>{SFX.tap();owns(b.dataset.handle)?viewer(b.dataset.handle):detail(b.dataset.handle)});root.querySelectorAll('[data-oshi]').forEach(b=>b.onclick=e=>{e.stopPropagation();toggleOshi(b.dataset.oshi)});root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=e=>{e.stopPropagation();toggleFav(b.dataset.fav,b)})}
function detail(k){const a=artists().find(a=>key(a)===k);if(!a)return;const n=owns(k),t=tier(a.followers);
  if(!n){$('#detail-body').innerHTML=`<div class="locked-detail" style="--t:${t.color}"><div class="locked-symbol">?</div><b class="rk big">${t.id}</b><h3>${esc(a.name)}</h3><p>まだ出会っていない歌い手です。</p><p class="dim">フォロワー数：?　プロフィール：? ? ?</p><button class="btn btn-main" id="locked-draw">ガチャで出会う</button></div>`;$('#locked-draw').onclick=()=>{$('#detail').close();show('gacha')};$('#detail-body').insertAdjacentHTML('beforeend',detailActions(a,false));bindActions(a);$('#detail').showModal();return}
  const b=bond(n,k),nextTxt=!n?'':b.lv>=BOND_MAX?`最高の絆（${BONDS[BOND_MAX].jp}）`:b.lv>=2?`あと${bondNext(b.lv).n-n}枚で${bondNext(b.lv).jp}`:n>=OTAKU_N?'下の「オタクになる」でオタクになれます':`あと${OTAKU_N-n}枚でオタクになれます`;
  $('#detail-body').innerHTML=`<div class="detail-tabs seg"><button class="pill selected" data-detail-view="card">カード</button><button class="pill" data-detail-view="profile">プロフィール</button></div><div class="detail-card-view">${card(a,{static:true})}<p class="tilt-help">タップで全画面 ／ 指でなぞって光を動かそう</p><p class="bond-line">${pips(b.lv)}<span>絆「${b.label}」 ×${n}　${nextTxt}</span></p></div><div class="detail-profile-view" hidden><h3>${esc(a.name)}</h3><div class="handle">@${esc(a.handle)}</div><div class="followers">${a.followers.toLocaleString()}<small>参考フォロワー数</small></div><p class="full-bio">${esc(profileBio(a)||'プロフィール文は未取得です。')}</p><p>人数の基準日：${esc(a.asof)}</p><p>${esc(a.note||'この端末で手動登録したデータです。')}</p>${a.event?`<p><a href="${esc(url(a.event))}" target="_blank" rel="noopener noreferrer">共演の出演情報</a></p>`:''}<p><a href="${esc(url(a.source))}" target="_blank" rel="noopener noreferrer">フォロワー数の参照元</a></p><p class="profile-url">${esc(profileUrl(a))}</p><button class="btn btn-ghost copy-profile" data-copy-profile="${esc(a.handle)}">XのURLをコピー</button></div><a class="btn btn-main detail-x" href="${esc(profileUrl(a))}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">𝕏</span> 本人のXを開く</a>`;
  $('#detail-body').insertAdjacentHTML('beforeend',detailActions(a,true));bindActions(a);
  hiUp($('#detail-body'));const tactile=$('#detail-body .detail-card-view>.card');tactile.dataset.k=k;tactile.onkeydown=e=>{if(e.key==='Enter'){SFX.tap();viewer(k)}};tactile.tabIndex=0;tactile.setAttribute('aria-label',a.name+'のカード。指でなぞるか矢印キーで傾けられます。');
  $('#detail-body').querySelectorAll('[data-detail-view]').forEach(bt=>bt.onclick=()=>{SFX.tap();const profile=bt.dataset.detailView==='profile';$('#detail-body .detail-card-view').hidden=profile;$('#detail-body .detail-profile-view').hidden=!profile;$('#detail-body').querySelectorAll('[data-detail-view]').forEach(x=>x.classList.toggle('selected',x===bt))});
  $('#detail').showModal()}

function detailActions(a,owned){const k=key(a),t=tier(a.followers),cost=PICK_COST[t.id],isPick=state.pickup?.h===k,onShelf=state.shelf.includes(k);
  const n=owns(k),ot=isOtaku(k);
  const otakuBox=owned&&n>=OTAKU_N?`<div class="otaku-box${ot?' on':''}"><div class="ob-head"><b>${ot?bond(n,k).en:'オタクになれます'}</b><span>${ot?(n>=TO_N?`あなたはこのカードの${bond(n,k).label}です${bondNext(bond(n,k).lv)?`。次の「${bondNext(bond(n,k).lv).jp}」まであと${bondNext(bond(n,k).lv).n-n}枚`:''}<button class="kosan-share" data-kosan-share="${esc(k)}">${bond(n,k).label}記念をポスト</button>`:`あと${TO_N-n}枚で古参<button class="kosan-share" data-otaku-share="${esc(k)}">オタク記念をポスト</button>`):`${n}枚集めたので、このカードのオタクになれます`}</span></div><button class="btn ${ot?'btn-ghost':'btn-otaku'}" id="act-otaku">${ot?'オタクをやめる':(n>=TO_N?`オタクになる（すぐ${BONDS[bondLvOf(n,true)].jp}）`:'オタクになる')}</button></div>`:'';
  const dress=owned?frameBox(k):'';
  return `${otakuBox}${dress}${owned&&typeof ptBoxes==='function'?ptBoxes(k):''}<div class="detail-actions">${owned?shelfBtns(k):''}</div>`}
function shelfBtns(k){const n=shelfN(k),all=shelfAll(k),own=shelfOwn(k),more=shelfCanAdd(k),B=`棚${state.shelfIdx+1}`;return `<div class="shelf-acts" id="shelf-acts"><div class="shelf-pick" role="group" aria-label="飾る棚を選ぶ">${Array.from({length:SHELF_COUNT},(_,i)=>`<button type="button" class="sp-b${i===state.shelfIdx?' on':''}" data-sp="${i}">棚${i+1}<small>${state.shelves[i].length}/${SHELF_MAX}</small></button>`).join('')}</div><button class="btn ${more?'btn-main':'btn-ghost'}" id="act-shelf" ${more?'':'disabled'}>${n?`${B}にもう1枚飾る`:`${B}に飾る`}</button>${n?'<button class="btn btn-ghost" id="act-shelf-rm">1枚外す</button>':''}<p class="shelf-note">${B}に <b>${n}</b> 枚　・　全部の棚で ${all} / 持っている ${own}枚</p></div>`}
function bindActions(a){const k=key(a);bindFrame(a);try{bindPt(a)}catch(e){}const ob=$('#act-otaku');if(ob)ob.onclick=()=>toggleOtaku(a);
  const bindShelf=()=>{const box=$('#shelf-acts');if(!box)return;box.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{SFX.tap();setShelf(+b.dataset.sp);box.outerHTML=shelfBtns(k);bindShelf()});$('#act-shelf').onclick=()=>{addOshi(k);box.outerHTML=shelfBtns(k);bindShelf()};const rm=$('#act-shelf-rm');if(rm)rm.onclick=()=>{removeOshi(k);box.outerHTML=shelfBtns(k);bindShelf()}};bindShelf()}
/* ---------------- 抽選と開封演出 ---------------- */
if(state.draws==null){state.draws=state.total||0;}
/* 10連の解放と料金: 1回引くを10回で解放 / 毎日1回目は無料・2回目から少しポイント */
const REPEAT_IN_TEN=.1,TEN_NEED=10,TEN_COST=30,RARE_PT={4:3,5:10};let tenPaid=0;
const packCost=(P=packNow())=>P.cost||0,tenFee=(P=packNow())=>packCost(P)*5,costLabel=n=>n?`${n}pt`:'無料';
function nope(sel,msg){toast(msg);try{SFX.tap()}catch(e){}const b=$(sel);if(b){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope')}}
function oneGate(){const c=packCost();if(!c)return true;if((state.points||0)<c){nope('#one',`${packNow().name}パックの1回引くには${c}ptが必要です(今は${state.points||0}pt)。シルバーパックなら無料で引けます`);return false}state.points-=c;tenPaid=c;save();const pe=$('#points');if(pe)pe.textContent=state.points.toLocaleString();return true}
const tenOpen=()=>!!state.tenOpen||(state.total||0)>=TEN_NEED;
const tenDaily=()=>state.tenFree!==today(),tenFreeN=()=>(tenDaily()?1:0)+(state.tenTickets||0),tenFreeToday=()=>tenFreeN()>0;
function tenGate(){
  if(!tenOpen()){const left=Math.max(0,TEN_NEED-(state.total||0));toast(`10連は「1回引く」をあと${left}回で解放されます`);try{SFX.tap()}catch(e){}const b=$('#ten');b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');return false}
  const fee=tenFee(),free=tenFreeToday(),need=(free?0:TEN_COST)+fee;
  if((state.points||0)<need){nope('#ten',free?`${packNow().name}パックの10連は無料券の分のほかに${fee}ptが必要です(今は${state.points||0}pt)`:`${packNow().name}パックの10連には${need}ptが必要です(今は${state.points||0}pt)。1回引くでポイントがたまります`);return false}
  if(free){if(tenDaily())state.tenFree=today();else state.tenTickets=Math.max(0,(state.tenTickets||0)-1)}
  state.points-=need;tenPaid=need;save();const pe=$('#points');if(pe)pe.textContent=state.points.toLocaleString();return true}
function tenUI(){const b=$('#ten');if(!b)return;const open=tenOpen();
  if(open&&!state.tenOpen){state.tenOpen=true;save();if((state.total||0)<=TEN_NEED+1&&!state.tenCelebrated){state.tenCelebrated=true;save();setTimeout(tenUnlockFx,($('#results').open?0:200))}}
  b.classList.toggle('ten-locked',!open);let badge=b.querySelector('.ten-badge');if(!badge){badge=document.createElement('span');badge.className='ten-badge';b.appendChild(badge)}
  if(!open){const left=Math.max(0,TEN_NEED-(state.total||0));b.querySelector('.d-main').innerHTML=`<i class="ten-lock" aria-hidden="true"></i>10連で出会う`;badge.textContent=`あと${left}回で解放`;b.setAttribute('aria-label',`10連は1回引くをあと${left}回で解放`)}
  else{b.querySelector('.d-main').textContent='10連で出会う';const free=tenFreeToday();const fee=tenFee();badge.textContent=free?(tenFreeN()>1?`${tenFreeN()}回無料`:'1回無料')+(fee?` +${fee}pt`:''):`${TEN_COST+fee}pt`;badge.classList.toggle('free',free);b.setAttribute('aria-label',free?`10連で出会う、無料あと${tenFreeN()}回${fee?`、パック代${fee}pt`:''}`:`10連で出会う、${TEN_COST+fee}pt`)}
  const ag=$('#again');if(ag&&current.length===10)ag.textContent=tenFreeToday()?`もう10連(1回無料${tenFee()?` +${tenFee()}pt`:''})`:`もう10連 · ${TEN_COST+tenFee()}pt`;if(ag&&current.length===1)ag.textContent=packCost()?`もう1回引く · ${packCost()}pt`:'もう1回引く'}
function tenUnlockFx(){const b=$('#ten');if(!b)return;const run=()=>{b.classList.remove('ten-open-fx');void b.offsetWidth;b.classList.add('ten-open-fx');toast('10連が解放されました。1回無料で引けます');try{SFX.favOn()}catch(e){}try{buzz([12,40,20])}catch(e){}};
  if($('#results').open){$('#results').addEventListener('close',()=>setTimeout(run,250),{once:true})}else run()}
/* 図鑑の達成ごほうび: 10/25/50/75/100% で ポイント・称号・限定枠 */
const ZK=[{p:10,t:'図鑑ルーキー',pt:200,th:'z-archive'},{p:25,t:'図鑑コレクター',pt:500,f:'z-star',pf:'z-silver'},{p:50,t:'図鑑マスター',pt:1500,f:'z-crown',th:'z-laurel'},{p:75,t:'図鑑の達人',pt:3000,pf:'z-sky'},{p:100,t:'全員集合',pt:10000,f:'z-rainbow',th:'z-aurora',pf:'z-aurora'}];
function zkPct(){const L=artists(),u=L.filter(a=>owns(key(a))).length;return L.length?u/L.length*100:0}
function zkTitle(){const d=state.zk||[];let t='';ZK.forEach(m=>{if(d.includes(m.p))t=m.t});return t}
function zkCheck(){if(!Array.isArray(state.zk))state.zk=[];ZK.forEach(m=>{if(!state.zk.includes(m.p))return;if(m.th&&!state.themes.includes(m.th)){state.themes.push(m.th);save()}if(m.pf){state.pfs=state.pfs||[];if(!state.pfs.includes(m.pf)){state.pfs.push(m.pf);save()}}});const pc=zkPct(),got=[];
  for(const m of ZK){if(pc>=m.p&&!state.zk.includes(m.p)){state.zk.push(m.p);state.points+=m.pt;if(m.f&&!state.frames.includes(m.f))state.frames.push(m.f);if(m.th&&!state.themes.includes(m.th))state.themes.push(m.th);if(m.pf){state.pfs=state.pfs||[];if(!state.pfs.includes(m.pf))state.pfs.push(m.pf)}got.push(m)}}
  if(got.length){save();const pe=$('#points');if(pe)pe.textContent=state.points.toLocaleString();zkShow(got)}zkRow()}
function zkRow(){const host=$('#comp');if(!host)return;let r=$('#zk-row');if(!r){r=document.createElement('div');r.id='zk-row';r.className='zk-row';host.after(r)}
  const pc=zkPct(),next=ZK.find(m=>!(state.zk||[]).includes(m.p)),L=artists(),u=L.filter(a=>owns(key(a))).length,t=zkTitle();
  r.innerHTML=`<div class="zk-title"><small>図鑑の称号</small><b>${t?esc(t):'まだなし'}</b></div>`+(next?`<div class="zk-next"><small>次のごほうび ・ 図鑑${next.p}%</small><b>+${next.pt.toLocaleString()}pt${next.f?`・限定枠「${esc(frameOf(next.f).name)}」`:''}${next.th?`・限定の棚「${esc(themeOf(next.th).name)}」`:''}${next.pf?`・限定のプロフィール「${esc(pfOf(next.pf).name)}」`:''}・称号「${esc(next.t)}」</b><i class="zk-bar"><span style="width:${Math.min(100,pc/next.p*100).toFixed(1)}%"></span></i><em>あと${Math.max(0,Math.ceil(L.length*next.p/100)-u)}人</em></div>`:`<div class="zk-next"><b>すべてのごほうびを獲得しました</b></div>`)+`<div class="zk-share"><button class="share-mini" data-xshare="zukan">𝕏 図鑑をポスト</button>${state.otaku.length?'<button class="share-mini" data-xshare="oshis">𝕏 推したちをポスト</button>':''}<button class="share-mini" data-xshare="profile">𝕏 プロフィールをポスト</button></div>`}
let zkQ=[];
function zkShow(got){zkQ.push(...got);const go=()=>{if(document.querySelector('dialog[open]')||document.getElementById('intro')){setTimeout(go,700);return}
  const list=zkQ.splice(0);if(!list.length)return;const top=list[list.length-1],sum=list.reduce((a,m)=>a+m.pt,0),frs=list.filter(m=>m.f);
  let d=$('#zkdone');if(!d){d=document.createElement('dialog');d.id='zkdone';d.className='zkdone';document.body.appendChild(d)}
  d.innerHTML=`<div class="zk-in"><small>COLLECTION ${top.p}%</small><b class="zk-big">図鑑${top.p}%達成</b><p class="zk-t">称号「${esc(top.t)}」</p><ul>${`<li><span>ボーナス</span><b>+${sum.toLocaleString()}pt</b></li>`}${frs.map(m=>`<li><span>限定枠</span><b>${esc(frameOf(m.f).name)}</b></li>`).join('')}${list.filter(m=>m.th).map(m=>`<li><span>限定の棚</span><b>${esc(themeOf(m.th).name)}</b></li>`).join('')}${list.filter(m=>m.pf).map(m=>`<li><span>限定のプロフィール</span><b>${esc(pfOf(m.pf).name)}</b></li>`).join('')}</ul>${frs.length?'<p class="zk-note">限定枠は図鑑でカードを開いて「着せ替え」から付けられます</p>':''}${list.some(m=>m.th)?'<p class="zk-note">限定の棚は推しの棚の「模様替え」から使えます</p>':''}${list.some(m=>m.pf)?'<p class="zk-note">限定のプロフィールはマイページの「デザイン」から使えます</p>':''}<button class="btn btn-main" id="zk-ok">受け取る</button><button class="share-mini" id="zk-share">𝕏 達成をポスト</button></div>`;
  d.showModal();try{SFX.fanfare()}catch(e){}try{buzz([20,40,60])}catch(e){}try{FX.rain(['#f2c86f','#b897ff','#6fe3b4','#ff9fd8'],90)}catch(e){}
  $('#zk-ok').onclick=()=>{d.close();update()};$('#zk-share').onclick=()=>shareExtra('zk',{p:top.p,t:top.t,pt:sum,frames:frs.map(m=>frameOf(m.f).name),themes:list.filter(m=>m.th).map(m=>themeOf(m.th).name),pfs:list.filter(m=>m.pf).map(m=>pfOf(m.pf).name)})};setTimeout(go,600)}
let creatorHit=null,gained=0,otakuUps=new Map(),pickHits=new Set(),pickEnded=null,skipCut=false,current=[],newFlags=[],revealed=new Set(),animationRun=0,animationTimers=[],charging=false,tearReady=false,topRank=0,beforeUnique=0;
function later(fn,ms){const run=animationRun;const id=setTimeout(()=>{if(run===animationRun)fn()},ms);animationTimers.push(id)}
function setDrawLock(on){$('#one').disabled=$('#ten').disabled=$('#pack').disabled=on}
function stopAnimation(){$('#cutin').hidden=true;animationRun++;animationTimers.forEach(clearTimeout);animationTimers=[];charging=false;tearReady=false;$('#results').classList.remove('charging','rank-impact');$('#charge').hidden=true;$('#result-scene').hidden=false;setDrawLock(false)}

function draw(n){if(charging||lvBusy)return;tenPaid=0;if(n===10&&!tenGate())return;if(n===1&&!window.__nom&&!oneGate())return;window.__fxk=n>1?.45:1;state.draws=(state.draws||0)+1;try{expBefore=otakuExp()}catch(e){expBefore=null}const rl=$('#result-lv');if(rl)rl.innerHTML='';skipCut=false;stopAnimation();FX.clear();current=[];newFlags=[];revealed=new Set();const list=artists();beforeUnique=list.filter(a=>owns(key(a))).length;
  const P=packNow();gained=0;bondGain=[];otakuUps=new Map();pickHits=new Set();pickEnded=null;for(let i=0;i<n;i++){const guar=n===10&&P.tenMin&&i===n-1&&!current.some(x=>tierIndex(x)>=P.tenMin);const gGuar=P.groupMin&&i===n-1&&!current.some(x=>x.group);let a=pick(list,guar?P.tenMin:0,gGuar);if(window.__nom&&i===0){const f=list.find(x=>key(x)===window.__nom)||artists().find(x=>key(x)===window.__nom);if(f)a=f;window.__nom=null}if(!gGuar&&n>1&&!P.newOnly&&current.length&&random()<REPEAT_IN_TEN){const same=current.filter(x=>tierIndex(x)===tierIndex(a));if(same.length)a=same[Math.floor(random()*same.length)]}const k=key(a);const isNew=!owns(k);gained+=(isNew?1:(P.dupPt||2))*(P.ptMult||1);gained+=RARE_PT[tierIndex(a)]||0;if(state.pickup&&state.pickup.h===k)pickHits.add(i);if(state.pickup){state.pickup.left--;if(state.pickup.left<=0){pickEnded=state.pickup.h;state.pickup=null}}newFlags.push(isNew);state.owned[k]=owns(k)+1;if(state.owned[k]===OTAKU_N&&!isOtaku(k))otakuUps.set(i,'ready');if(state.owned[k]===TO_N&&isOtaku(k))otakuUps.set(i,'to');if(isOtaku(k)){const nl=bondLvOf(state.owned[k],true);if(nl>bondLvOf(state.owned[k]-1,true)&&nl>3){otakuUps.set(i,'up');bondGain.push({k,lv:nl,pt:payBond(k,nl)})}}state.total++;current.push(a);state.recent=[k,...state.recent.filter(x=>x!==k)].slice(0,12);if(Number.isInteger(AVATARS[k])){const img=new Image();img.src=atlasUrl(AVATARS[k]);if(img.decode)img.decode().catch(()=>{});(window.__pre=window.__pre||[]).push(img);if(window.__pre.length>40)window.__pre.splice(0,20)}}
  creatorHit=null;current.forEach((a,i)=>{if(!creatorHit&&String(key(a)).toLowerCase()===CREATOR_H){const first=!!newFlags[i],bonus=first?CREATOR_BONUS[0]:CREATOR_BONUS[1];gained+=bonus;creatorHit={i,first,bonus}}});
  state.points+=gained;save();window.__dirty=true;
  topRank=Math.max(...current.map(tierIndex));
  // 結果画面の下ごしらえ
  $('#result-summary').textContent='';$('#hint').textContent=n===1?'':'光る裏面は当たりの予感';
  $('#result-title').textContent=n===1?'あなたに届いた、一枚。':'10枚の出会い。';
  $('#result-grid').className='grid'+(n===1?' single':' ten');$('#results').classList.toggle('single-result',n===1);
  $('#single-profile').hidden=true;$('#single-profile').removeAttribute('href');$('#share').hidden=true;$('#share-text-only').hidden=true;
  $('#result-grid').innerHTML=current.map((a,i)=>{const r=tierIndex(a);return `<button class="card back ${n===1?'':'mini'} ${FXL[r]>=2?'hint-'+TIERS[r].id.toLowerCase():''}" style="--t:${TIERS[r].color};--d:${i}" data-index="${i}" aria-label="${i+1}枚目をめくる"><span class="back-face"><span class="disc" aria-hidden="true"></span><small>VOICE CRATE</small></span></button>`}).join('');
  $('#result-grid').querySelectorAll('button').forEach(b=>b.onclick=()=>reveal(Number(b.dataset.index)));
  $('#reveal').disabled=false;$('#reveal').hidden=true;$('#again').textContent=n===1?(packCost()?`もう1回引く · ${packCost()}pt`:'もう1回引く'):'もう10連';
  $('#results').showModal();$('#results').scrollTop=0;charging=true;$('#results').classList.add('charging');$('#charge').hidden=false;$('#result-scene').hidden=true;setDrawLock(true);
  runCharge(n)}

function runCharge(n){const scene=$('#charge'),R=topRank,q=quick();
  scene.className='charge-scene';scene.dataset.rank='n';scene.dataset.skin=state.skin;scene.style.setProperty('--c',TIERS[0].color);$('#results').dataset.rank=TIERS[R].id.toLowerCase();
  $('#charge-status').textContent='SOUND CHECK';$('#charge-level').textContent='';$('#charge-caption').textContent=n===10?'10枚の歌声が、待っている。':'まだ見ぬ歌声が、ここに。';
  $$('.charge-meter i').forEach(i=>i.className='');
  if(q){later(()=>{setRank(scene,R);scene.classList.add('ready');tearReady=true;openPack()},120);return}
  const one=n===1;
  later(()=>{scene.classList.add('in');SFX.drop();buzz(15)},one?0:60);
  later(()=>{scene.classList.add('lit')},one?100:260);
  // 昇格:SR以上のとき35%で「止まったふり」を入れる(結果は抽選済み。見せ方だけ)
  const L=FXL[R],fake=!one&&L>=2&&random()<.35;let t=one?180:400;
  for(let i=1;i<=R;i++){
    if(fake&&i===R){const at=t;later(()=>{scene.classList.add('stall');$('#charge-caption').textContent='……?';SFX.tension()},at);t+=one?480:620;later(()=>{scene.classList.remove('stall');scene.classList.add('promote');$('#charge-caption').textContent='まだ、終わらない。';SFX.promote(i);buzz([30,40,60])},t-120)}
    const at=t,idx=i;later(()=>{setRank(scene,idx);SFX.step(idx);if(FXL[idx]>=2)buzz(FXL[idx]*12)},at);
    t+=(one?150:200)+(FXL[i]>=2?(one?70:80):0)}
  later(()=>{if(L>=3){scene.classList.add('gate');FX.burst(innerWidth/2,innerHeight*.45,{n:L===4?90:60,colors:colorsFor(R),speed:9,kind:'star',size:3,life:80})}if(L===4)FX.rain(RAINBOW,80)},t);
  t+=L>=3?(one?300:420):(one?90:140);
  later(readyNow,t)}
/* 開封できる状態にする(途中でタップしたときもここへ飛ぶ) */
function readyNow(){const scene=$('#charge');if(!charging||tearReady)return;animationTimers.forEach(clearTimeout);animationTimers=[];scene.classList.remove('stall');scene.classList.add('in','lit');if(scene.dataset.rank!==TIERS[topRank].id.toLowerCase())setRank(scene,topRank);scene.classList.add('ready');tearReady=true;$('#charge-caption').textContent='タップで開封';SFX.ready();later(()=>{if(tearReady)openPack()},current.length===1?300:550)}
function setRank(scene,i){const T=TIERS[i];scene.style.setProperty('--c',T.color);scene.dataset.rank=T.id.toLowerCase();$('#charge-level').textContent=T.id;$('#charge-status').textContent=T.stage;$$('.charge-meter i').forEach((el,k)=>el.className=k<=i?'on':'');scene.classList.remove('beat');void scene.offsetWidth;scene.classList.add('beat');if(i>0){const [x,y]=centerOf($('#c-pack'));tierFX(x,y,i,.8);const st=$('#c-stfx');st.dataset.t=T.id.toLowerCase();st.classList.remove('go');void st.offsetWidth;st.classList.add('go')}}
function openPack(dir=1){if(!tearReady||!charging)return;tearReady=false;const scene=$('#charge');scene.style.setProperty('--dir',dir);scene.style.setProperty('--cut-from',dir>0?'left center':'right center');scene.classList.add('torn');SFX.slash();buzz([8,20,12]);const L=FXL[topRank];const [x,y]=centerOf($('#c-pack'));const pr=$('#c-pack').getBoundingClientRect();FX.burst(x,pr.top+pr.height*.13,{n:26,colors:['#ffffff',...colorsFor(topRank)],speed:11,kind:'spark',dir:dir>0?0:Math.PI,spread:.5,g:.05,life:28,size:1.6});FX.burst(x,y-60,{n:40+L*20,colors:colorsFor(topRank),speed:7+L,kind:L>=3?'star':'spark',dir:-Math.PI/2,spread:1.6});later(()=>{if(L>=3&&!quick()&&!skipCut)cutin();else land()},quick()?120:(current.length===1?220:300))}
/* SSR・URだけの特別演出(カットイン) */
function cutin(){const best=current.reduce((m,a)=>a.followers>m.followers?a:m,current[0]),r=tierIndex(best),L=FXL[r],ur=L===4,el=$('#cutin');
  $('#charge').hidden=true;el.hidden=false;el.className='cutin';el.dataset.rank=ur?'ur':'ssr';
  $('#ci-sub').textContent=ur?'RAINBOW ENCORE':'GOLDEN STAGE';$('#ci-rank').textContent=TIERS[r].id;$('#ci-word').textContent=ur?'ENCORE ENCORE ENCORE':'SPOTLIGHT SPOTLIGHT';$('#ci-name').textContent='';
  $('#ci-card').innerHTML=card(best,{result:true,static:true,isNew:newFlags[current.indexOf(best)]});
  const add=(c,ms)=>later(()=>el.classList.add(c),ms);let t=0;
  if(ur){add('go',80);later(()=>{SFX.boom();buzz([40,30,80])},120);add('shock',200);add('quake',220);later(()=>SFX.roll(900),300);add('rays',560);add('word',640);later(()=>{el.classList.add('title');SFX.promote(r);FX.burst(innerWidth/2,innerHeight*.3,{n:80,colors:RAINBOW,speed:10,kind:'star',size:3,life:80})},1000);later(()=>{el.classList.add('card');SFX.whoosh()},1320);later(()=>{el.classList.add('flash');SFX.reveal(4);FX.rain(RAINBOW,140);buzz([30,40,90])},2000);t=2150}
  else{add('go',60);later(()=>{SFX.roll(800)},100);later(()=>{el.classList.add('open');SFX.whoosh()},280);add('rays',820);add('word',820);later(()=>{el.classList.add('title');SFX.promote(r);FX.burst(innerWidth/2,innerHeight*.3,{n:60,colors:colorsFor(r),speed:9,kind:'star',size:3,life:70})},940);later(()=>{el.classList.add('card');SFX.whoosh()},1180);later(()=>{el.classList.add('flash');SFX.reveal(3);FX.rain(colorsFor(r),70);buzz([20,30,60])},1600);t=1720}
  const name=best.name;[...name].forEach((ch,i)=>later(()=>{$('#ci-name').textContent+=ch},t+i*42));
  later(()=>el.classList.add('done'),t+[...name].length*42+150);
  later(endCutin,t+[...name].length*42+1100)}
function endCutin(){const el=$('#cutin');if(el.hidden)return;el.hidden=true;land()}
$('#cutin').addEventListener('click',()=>{const el=$('#cutin');if(el.classList.contains('done')){endCutin()}else{animationTimers.forEach(clearTimeout);animationTimers=[];el.classList.add('go','open','rays','title','card','done');$('#ci-name').textContent=current.reduce((m,a)=>a.followers>m.followers?a:m,current[0]).name}});

/* なぞって開封(左右どちらへのスワイプでも可。タップでも開く) */
(()=>{let sx=null,moved=0;const pk=$('#c-pack');
  pk.addEventListener('pointerdown',e=>{if(!tearReady)return;e.preventDefault();sx=e.clientX;moved=0});
  window.addEventListener('pointermove',e=>{if(sx===null)return;const dx=e.clientX-sx,d=Math.abs(dx);moved=Math.max(moved,d);$('#charge').style.setProperty('--cut-from',dx>=0?'left center':'right center');pk.style.setProperty('--tear',Math.min(1,d/90));if(d>55){sx=null;openPack(dx>=0?1:-1)}});
  window.addEventListener('pointerup',()=>{if(sx===null)return;sx=null;openPack()});
  window.addEventListener('pointercancel',()=>{sx=null;pk.style.setProperty('--tear',0)})})();
function land(){if(!charging)return;$('#cutin').hidden=true;animationTimers.forEach(clearTimeout);animationTimers=[];charging=false;tearReady=false;$('#results').classList.remove('charging');$('#charge').hidden=true;$('#result-scene').hidden=false;setDrawLock(false);$('#results').classList.add('rank-impact');$('#c-pack').style.setProperty('--tear',0);
  const grid=$('#result-grid');grid.classList.add('dealing');
  if(current.length===1){later(()=>reveal(0),quick()?40:110)}
  else{current.forEach((_,i)=>later(()=>SFX.deal(i),i*45));let t=quick()?80:420;current.forEach((a,i)=>{later(()=>reveal(i),t);t+=quick()?40:(FXL[tierIndex(a)]>=3?420:FXL[tierIndex(a)]>=2?300:130)})}}
function reveal(i){if(charging){land();return}if(revealed.has(i))return;revealed.add(i);const a=current[i],r=tierIndex(a),L=FXL[r];
  const el=document.createElement('div');el.innerHTML=card(a,{result:true,isNew:newFlags[i],outsideX:current.length===1,mini:current.length>1,pick:pickHits.has(i),otaku:otakuUps.get(i)});const b=el.firstElementChild;b.classList.add('revealed');if(current.length===1)hiUp(b);b.style.setProperty('--d',i);
  const old=$('#result-grid').children[i];old.replaceWith(b);bind(b);
  SFX.flip(i,L);if(current.length>1&&r>=1)setTimeout(()=>SFX.revealT(r),120);if(newFlags[i])setTimeout(()=>{if(revealed.has(i))SFX.stamp()},260);
  if(r>=1){const fx=document.createElement('span');fx.className='rv-fx';fx.setAttribute('aria-hidden','true');b.prepend(fx)}if(current.length===1||L>=2)requestAnimationFrame(()=>{const [x,y]=centerOf(b);if(r>=1)tierFX(x,y,r,current.length===1?1.4:.45)});
  if(current.length===1){SFX.revealT(r);if(L>=3)FX.rain(colorsFor(r),L===4?120:60);const link=$('#single-profile');link.href=profileUrl(a);link.setAttribute('aria-label',a.name+'のXプロフィールを開く');link.hidden=false}
  else if(L>=3){b.classList.add('big-hit')}
  if(revealed.size===current.length)finish()}
function finish(){$('#reveal').disabled=true;let lvMs=0;try{lvMs=resultLevel()||0}catch(e){console.error(e)}{const urs=current.filter(a=>tierIndex(a)===5);if(urs.length)setTimeout(()=>{const rs=$('#result-summary');if(!rs||rs.querySelector('.ur-share'))return;const b=document.createElement('button');b.className='share-mini ur-share';b.textContent='𝕏 UR降臨をポスト';const u=urs.sort((a,b)=>b.followers-a.followers)[0];b.onclick=()=>shareExtra('ur',{},[u]);rs.appendChild(b)},300)}if(creatorHit){const ch=creatorHit;setTimeout(()=>creatorFx(ch),(quick()?250:600)+lvMs)}if(window.__dirty){window.__dirty=false;setTimeout(update,60)}setTimeout(checkGroups,(quick()?250:700)+lvMs);const best=current.reduce((m,a)=>a.followers>m.followers?a:m,current[0]),bi=tierIndex(best),newCount=newFlags.filter(Boolean).length;
  $('#hint').textContent='気になる歌声をタップ。本人のXで、続きを。';
  $('#result-summary').innerHTML=`<span>NEW <b>${newCount}</b>枚</span><span>最高 <b style="color:${TIERS[bi].color}">${TIERS[bi].id}</b></span><span>図鑑 <b>${artists().filter(a=>owns(key(a))).length}</b>/${artists().length}</span><span class="pt-gain">+<b>${gained}</b>pt</span>${tenPaid?`<span class="pt-cost">-<b>${tenPaid}</b>pt</span>`:''}${(()=>{const to=[...otakuUps].filter(([,v])=>v==='to'||v==='up').length,rd=otakuUps.size-to;return (to?`<span class="otaku-up to">絆UP <b>${to}</b>人</span>`:'')+(rd?`<span class="otaku-up">オタク解放 <b>${rd}</b>人</span>`:'')})()}`;if(otakuUps.size){const ent=[...otakuUps],toE=ent.find(([,v])=>v==='up')||ent.find(([,v])=>v==='to'),e=toE||ent[0],fa=current[e[0]];if(toE){const sb=document.createElement('button');sb.className='kosan-share';sb.dataset.kosanShare=key(fa);sb.textContent=`${bond(owns(key(fa)),key(fa)).label}記念をポスト`;$('#result-summary').appendChild(sb)}setTimeout(()=>{toast(toE?`${fa.name}の${bond(owns(key(fa)),key(fa)).label}になりました`:`${fa.name}が3枚に。図鑑から「オタクになる」を選べます`);if(toE){SFX.fanfare()}},400);if(bondGain.length)setTimeout(()=>bondPop(bondGain),quick()?300:900)}if(pickEnded)setTimeout(()=>toast('ピックアップの期間が終わりました'),600);
  if(current.length>1){if(FXL[bi]>=3)SFX.reveal(FXL[bi]);if(FXL[bi]>=3)FX.rain(colorsFor(bi),FXL[bi]===4?110:50);const idx=current.indexOf(best);$('#result-grid').children[idx]?.classList.add('mvp')}
  {const lst=current.map((a,i)=>Object.assign(Object.create(a),{_new:!!newFlags[i]})),sh=$('#share');sh.hidden=false;prepShare('result',lst);sh.onclick=()=>shareNow('result',lst);const st=$('#share-text-only');st.href=intentUrl('result',lst);st.hidden=false}
  if(lvMs)setTimeout(checkUnlock,lvMs);else checkUnlock()}
function shareUrl(best,newCount){const t=TIERS[tierIndex(best)].id,lines=current.length===1?`VOICE CRATEで1回引いたら【${t}】${best.name}さんに出会った。`:`VOICE CRATEで10連。NEW ${newCount}枚、最高は【${t}】${best.name}さん。`;const u=location.protocol.startsWith('http')?location.origin+location.pathname:'';return 'https://x.com/intent/post?text='+encodeURIComponent(lines+'\n#歌い手ガチャ'+(u?'\n'+u:''))}

/* ---------------- 解放・称号・来場 ---------------- */
function uniqueCount(){return artists().filter(a=>owns(key(a))).length}
function unlockedSkins(){const u=uniqueCount();return SKINS.filter(s=>s.cond?s.cond():u>=Math.min(s.need,artists().length))}
let unlockQueue=[];
function checkUnlock(){const fresh=unlockedSkins().filter(s=>!state.seenSkins.includes(s.id));if(!fresh.length)return;fresh.forEach(s=>state.seenSkins.push(s.id));save();unlockQueue.push(...fresh);setTimeout(showUnlock,quick()?200:900)}
function showUnlock(){if($('#gcomp')&&$('#gcomp').open){$('#gcomp').addEventListener('close',()=>setTimeout(showUnlock,300),{once:true});return}const s=unlockQueue.shift();if(!s)return;$('#unlock-name').textContent=s.name+'パック';$('#unlock-text').textContent=s.text;const box=$('#unlock');box.dataset.skin=s.id;{const us=$('#unlock-share');if(us)us.onclick=()=>shareExtra('pack',{id:s.id,name:s.name,catch:s.catch||''})}if(!box.open)box.showModal();SFX.unlock();FX.burst(innerWidth/2,innerHeight*.42,{n:50,colors:['#fff','#f2c86f','#b897ff','#7fd3ea'],speed:7,kind:'star'});
  $('#unlock-ok').onclick=()=>{state.skin=s.id;save();update();box.close();showUnlock()};$('#unlock-later').onclick=()=>{box.close();showUnlock()}}
function visit(){const d=today();if(state.visit.last===d)return;const y=new Date(Date.now()-864e5).toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'});state.visit={last:d,n:state.visit.last===y?state.visit.n+1:1};save()}

/* ---------------- 画面の更新 ---------------- */
const pageSize=()=>window.matchMedia('(max-width:650px)').matches?9:24;
let page=0,ownedOnly=false,skinView=null,groupView=false;
function collection(){const q=$('#search').value.toLowerCase().trim(),t=$('#filter').value,list=artists().filter(a=>(!ownedOnly||owns(key(a)))&&(t==='all'||tier(a.followers).id===t)&&(!q||(a.name+' @'+a.handle+' '+(a.group||'')).toLowerCase().includes(q))).sort((a,b)=>(isFav(key(b))-isFav(key(a)))||(otakuLv(b)-otakuLv(a))||b.followers-a.followers||a.name.localeCompare(b.name,'ja'));
  $('.pagination').hidden=groupView;$('#grid').classList.toggle('grouped',groupView);
  if(groupView){const all=artists(),gs=new Map();all.forEach(a=>{if(a.group){if(!gs.has(a.group))gs.set(a.group,[]);gs.get(a.group).push(a)}});
    const order=[...gs.entries()].sort((x,y)=>Math.max(...y[1].map(a=>a.followers))-Math.max(...x[1].map(a=>a.followers)));let shown=0,gcount=0;
    const html=order.map(([g,mem])=>{const vis=list.filter(a=>a.group===g);if(!vis.length&&!(q&&g.toLowerCase().includes(q)))return '';const got=mem.filter(a=>owns(key(a))).length,done=got===mem.length;shown+=vis.length;gcount++;
      return `<section class="group-block${done?' done':''}"><header class="group-head"><h3>${esc(g)}</h3><span class="group-prog"><b>${got}</b> / ${mem.length}</span>${done?`<button class="group-comp" data-g="${esc(g)}" aria-label="${esc(g)}のコンプリート演出をもう一度見る"><span class="gc-play" aria-hidden="true">▶</span>演出を見る</button>`:''}<i class="group-bar" style="--p:${got/mem.length}"></i></header><div class="group-grid">${vis.map(a=>card(a)).join('')}</div></section>`}).join('');
    $('#count').textContent=shown.toLocaleString()+'名 ／ '+gcount+'グループ';$('#grid').innerHTML=html||'<p class="empty">該当するグループはありません。</p>';bind($('#grid'));return}
  page=Math.max(0,Math.min(page,Math.ceil(list.length/pageSize())-1));$('#count').textContent=list.length.toLocaleString()+'名';$('#grid').classList.toggle('search-single',!!q&&list.length===1);
  $('#grid').innerHTML=list.slice(page*pageSize(),(page+1)*pageSize()).map(a=>card(a)).join('')||'<p class="empty">該当するカードはありません。</p>';bind($('#grid'));
  {const tot=Math.max(1,Math.ceil(list.length/pageSize()));$('#pagenum').innerHTML=`<b>${page+1}</b> / ${tot}<i aria-hidden="true">▾</i>`;
   const sel=$('#pg-select');if(sel){if(+sel.dataset.n!==tot){sel.innerHTML=Array.from({length:tot},(_,i)=>`<option value="${i}">${i+1}ページ目 / ${tot}</option>`).join('');sel.dataset.n=tot}sel.value=String(page)}
   $('#prev').disabled=$('#pg-first').disabled=page===0;$('#next').disabled=$('#pg-last').disabled=(page+1)*pageSize()>=list.length}}
function update(){const list=artists(),owned=list.filter(a=>owns(key(a))),u=owned.length;
  $('#total').textContent=state.total.toLocaleString();$('#unique').innerHTML=`${u}<small> / ${list.length.toLocaleString()}</small>`;
  const best=u?tier(Math.max(...owned.map(a=>a.followers))):null;$('#best').textContent=best?best.id:'—';$('#best').style.color=best?best.color:'';
  $('#navcount').textContent=u;
  $('#sound .sound-label').textContent=state.sound?'音 ON':'音 OFF';$('#sound').setAttribute('aria-pressed',String(state.sound));$('#sound').classList.toggle('on',state.sound);$('#sound').setAttribute('aria-label',state.sound?'効果音を無効にする':'効果音を有効にする');
  $('#streak b').textContent=state.visit.n||1;$('#points').textContent=state.points.toLocaleString();
  {const box=$('#pickup');if(box){box.hidden=true;box.innerHTML=''}}
  {$('#shelfcount').textContent=shelfTotal();state.shelves.forEach((S,bi)=>{const sh=S.map(h=>list.find(a=>key(a)===h)).filter(Boolean);const sn=$('#shelf-n-'+bi);if(sn)sn.innerHTML=`<b>${sh.length}</b> / ${SHELF_MAX}`;const g=$('#shelf-grid-'+bi);if(!g)return;g.innerHTML=Array.from({length:SHELF_MAX},(_,i)=>{const a=sh[i];if(!a)return `<div class="slot empty" style="--i:${i}"><div class="case-box"><span class="case-lamp" aria-hidden="true"></span><button class="slot-add" aria-label="図鑑から飾る"><span>+</span><small>図鑑から飾る</small></button><span class="case-glass" aria-hidden="true"></span></div><div class="case-plinth"><span class="plate blank">EMPTY</span></div></div>`;const t=tier(a.followers);return `<div class="slot" style="--t:${t.color};--i:${i}"><div class="case-box"><span class="case-lamp" aria-hidden="true"></span><span class="case-halo" aria-hidden="true"></span>${card(a,{mini:true,outsideX:true})}<span class="case-glass" aria-hidden="true"></span></div><div class="case-plinth"><span class="plate"><b>${t.id}</b><em>${esc(a.name)}</em></span></div></div>`}).join('');bind(g);g.querySelectorAll('.slot-add').forEach(b=>b.onclick=()=>{setShelf(bi);show('collection');$('#owned').click()})});renderShelfTabs()}
  try{renderLevel()}catch(e){}
  // 次の解放
  const next=SKINS.find(s=>!s.cond&&s.need>u&&s.need<=list.length)||(u<list.length?{name:'図鑑コンプリート',need:list.length}:null);
  const prev=SKINS.filter(s=>!s.cond&&s.need<=u).map(s=>s.need).sort((a,b)=>a-b).at(-1)||0;
  if(next){$('#goal-text').innerHTML=`あと<b>${next.need-u}</b>名で「${esc(next.name)}${next.name.includes('コンプ')?'':'パック'}」`;const pct=Math.round((u-prev)/Math.max(1,next.need-prev)*100);$('#goal-pct').textContent=Math.round(u/list.length*100)+'%';$('#goal-bar').style.width=pct+'%'}else{$('#goal-text').textContent='全員と出会いました';$('#goal-pct').textContent='100%';$('#goal-bar').style.width='100%'}
  // パック
  const un=unlockedSkins().map(s=>s.id),needOf=s=>Math.min(s.need,list.length);$('#skins').innerHTML=SKINS.map(s=>{const ok=un.includes(s.id);return `<button class="skin ${state.skin===s.id?'selected':''} ${ok?'':'locked'} ${skinView===s.id?'viewing':''}" data-skin="${s.id}" aria-pressed="${state.skin===s.id}" aria-label="${s.name}パック${ok?'':'（'+(s.cond?s.condText:needOf(s)+'名で解放')+'）'}"><span class="skin-pack" data-skin="${s.id}"><img src="art/voice-pack.webp" alt="" width="600" height="900" loading="lazy"></span><small>${ok?s.name:s.cond?s.condShort:needOf(s)+'名'}</small></button>`}).join('');
  $$('#skins .skin').forEach(b=>b.onclick=()=>{SFX.tap();skinView=b.dataset.skin;if(un.includes(b.dataset.skin)&&state.skin!==b.dataset.skin){state.skin=b.dataset.skin;save();const p=$('#pack');p.classList.remove('swap');void p.offsetWidth;p.classList.add('swap')}update()});
  {const v=SKINS.find(s=>s.id===skinView)||SKINS.find(s=>s.id===state.skin),ok=un.includes(v.id),need=needOf(v);
   $('#skin-info').dataset.skin=v.id;$('#skin-info').innerHTML=`<span class="si-pack skin-pack" data-skin="${v.id}"><img src="art/voice-pack.webp" alt="${v.name}パックの見た目" width="600" height="900"></span><div class="si-body"><div class="si-head"><b>${v.name}パック</b><span class="si-catch">${v.catch}</span><span class="si-state ${ok?'ok':''}">${state.skin===v.id?'使用中':ok?'解放済み':'未解放'}</span></div><p class="si-cost">1回 <b>${costLabel(v.cost||0)}</b>　10連 <b>${TEN_COST+(v.cost||0)*5}pt</b>${v.cost?`（無料の10連でも${(v.cost||0)*5}pt）`:''}</p><ul class="si-feat">${v.feat.map((f,j)=>`<li class="${j?'':'main'}">${esc(f)}</li>`).join('')}</ul><p class="si-rates">${(()=>{const pr=packRates(v,poolOf(v,list));return TIERS.filter(t=>pr[t.id]>0).map(t=>`<span style="color:${t.color}">${t.id}</span> ${pr[t.id].toFixed(1)}%`).join('　')})()}</p><p>${v.text}</p><p class="si-foot">${v.cond?(ok?'条件を達成して解放済み':`${v.condText}（${v.condProg()}）`):ok?(v.need?`${need}名と出会って解放`:'最初から使える'):`あと${Math.max(0,need-u)}名と出会うと解放（${u} / ${need}名）`}</p></div>`}
  $('#pack').dataset.skin=state.skin;{const P=packNow();$('#one .d-sub').textContent=P.name+'パック · '+costLabel(packCost(P));$('#ten .d-sub').textContent=P.name+'パック · '+(P.tenText||(P.tenMin?'SR以上1枚確定':'10枚'))}try{tenUI()}catch(e){console.error(e)}setTimeout(()=>{try{zkCheck()}catch(e){console.error(e)}},0);
  // レア度ごと
  $('#tiers').innerHTML=TIERS.map(t=>{const all=list.filter(a=>tier(a.followers).id===t.id).length,have=owned.filter(a=>tier(a.followers).id===t.id).length;return `<div class="tier-box rank-${t.id.toLowerCase()}" style="--t:${t.color};--p:${all?have/all*100:0}%"><b>${t.id}</b><span class="tb-count">${have}<small>/${all}</small></span><i class="tb-bar"></i><p>${t.label}</p></div>`}).join('');
  // 最近
  const recent=state.recent.map(h=>list.find(a=>key(a)===h)).filter(a=>a&&owns(key(a)));$('#recent-title').hidden=!recent.length;
  $('#recent').innerHTML=recent.map(a=>{const t=tier(a.followers);return `<button class="recent-item rank-${t.id.toLowerCase()}" data-handle="${esc(key(a))}" style="--t:${t.color}" aria-label="${esc(a.name)}の詳細"><span class="portrait">${avatarHtml(a)}</span><b>${t.id}</b></button>`}).join('');bind($('#recent'));
  // 背景に浮かぶカード(手に入れた歌い手だけ)
  const fl=owned.filter(a=>Number.isInteger(AVATARS[key(a)])).sort((a,b)=>b.followers-a.followers).slice(0,6);
  $('#float-cards').innerHTML=fl.map((a,i)=>`<span class="fc fc${i}" style="--t:${tier(a.followers).color}"><i class="spr" style="${sprStyle(AVATARS[key(a)])}"></i></span>`).join('')+[0,1,2,3,4,5].slice(fl.length).map(i=>`<span class="fc fc${i} q" style="--t:${TIERS[TIERS.length-1-i%TIERS.length].color}"><b>?</b></span>`).join('');
  $('#progress-text').textContent=`収録 ${list.length.toLocaleString()}名`;
  // 図鑑のコンプ率
  $('#comp').innerHTML=`<div class="comp-ring" style="--p:${list.length?u/list.length*100:0}"><b>${list.length?Math.floor(u/list.length*100):0}<small>%</small></b></div><div class="comp-tiers">${TIERS.map(t=>{const all=list.filter(a=>tier(a.followers).id===t.id).length,have=owned.filter(a=>tier(a.followers).id===t.id).length;return `<div style="--t:${t.color};--p:${all?have/all*100:0}%"><b>${t.id}</b><i></i><span>${have}/${all}</span></div>`}).join('')}</div>`;
  collection();
}
function show(id){if(id==='profile')setTimeout(renderProfile,0);if(id==='shelf')setTimeout(()=>{chipCenter($('#theme-box'));const sc=$('#shelf-scroller');if(sc)sc.scrollTo({left:sc.clientWidth*state.shelfIdx,behavior:'instant'});applyTheme()},0);$$('.page').forEach(e=>e.hidden=e.id!==id);$$('.tabs button').forEach(e=>e.classList.toggle('active',e.dataset.page===id));document.body.dataset.page=id;window.scrollTo({top:0,behavior:'instant'})}

/* ---------------- 操作 ---------------- */
$$('.tabs button').forEach(b=>b.onclick=()=>{SFX.tap();show(b.dataset.page)});$('.brand').onclick=e=>{e.preventDefault();show('gacha')};
$('#one').onclick=()=>draw(1);$('#pack').onclick=()=>draw(1);$('#ten').onclick=()=>draw(10);
$('#reveal').onclick=()=>{let k=0;current.forEach((_,i)=>{if(!revealed.has(i))setTimeout(()=>reveal(i),k++*55)})};
$$('.close').forEach(b=>b.onclick=()=>{const d=b.closest('dialog');if(d.id==='results'){stopAnimation();FX.clear()}SFX.close();d.close()});
$('#results').addEventListener('cancel',()=>{stopAnimation();FX.clear()});
$('#skip-charge').onclick=()=>{if(!charging)return;skipCut=true;setRank($('#charge'),topRank);tearReady=true;openPack()};
$('#charge').addEventListener('click',e=>{if(e.target.closest('#skip-charge'))return;if(!$('#charge').classList.contains('ready')){readyNow();return}if(!e.target.closest('#c-pack'))openPack()});
$('#again').onclick=()=>{const n=current.length;$('#results').close();draw(n)};
$('#sound').onclick=()=>{state.sound=!state.sound;save();update();SFX.toggle(state.sound)};
$('#search').oninput=()=>{ownedOnly=false;$('#all').classList.add('selected');$('#owned').classList.remove('selected');page=0;collection()};
$('#filter').onchange=()=>{page=0;collection()};const goPage=p=>{page=Math.max(0,p);collection();$('#grid').scrollIntoView({block:'start',behavior:'smooth'})};
$('#prev').onclick=()=>goPage(page-1);$('#next').onclick=()=>goPage(page+1);
$('#pg-first').onclick=()=>{SFX.tap();goPage(0)};$('#pg-last').onclick=()=>{SFX.tap();goPage(Math.max(0,(+$('#pg-select').dataset.n||1)-1))};
$('#pg-select').onchange=e=>{SFX.tap();goPage(+e.target.value||0)};
$('#all').onclick=()=>{ownedOnly=false;page=0;$('#all').classList.add('selected');$('#owned').classList.remove('selected');collection()};$('#owned').onclick=()=>{ownedOnly=true;page=0;$('#owned').classList.add('selected');$('#all').classList.remove('selected');collection()};
$('#rates-open').onclick=()=>{const list=artists(),P=packNow(),pr=packRates(P,poolOf(P,list));$('#rates-pack').textContent=P.name+'パックの提供割合';$('#rates-feat').innerHTML=P.feat.map(f=>`<li>${esc(f)}</li>`).join('');const pu=pickupArtist();let puLine='';if(pu){const t=tier(pu.followers),cand=list.filter(a=>tier(a.followers).id===t.id).length,base=pr[t.id]/100,chance=base*(PICK_RATE+(1-PICK_RATE)/cand)*100,normal=base/cand*100;puLine=`<p class="pu-rate">ピックアップ中：${esc(pu.name)}（${t.id}）　1枚あたり約${chance.toFixed(2)}%（通常は約${normal.toFixed(3)}%）。${t.id}が出たとき50%でこの人になります。パックの特徴（未入手確定など）でこの人が対象外のときは、通常の抽選です。</p>`}$('#rates-body').innerHTML=puLine+`<table><thead><tr><th>レア度</th><th>Xフォロワー数</th><th>確率</th></tr></thead><tbody>${TIERS.map((t,i)=>`<tr><td style="color:${t.color}">${t.id}</td><td>${i===0?'0〜999人':i===TIERS.length-1?'100万人以上':t.min.toLocaleString()+'〜'+(TIERS[i+1].min-1).toLocaleString()+'人'}</td><td>${pr[t.id].toFixed(1)}%</td></tr>`).join('')}</tbody></table>`;$('#rates').showModal()};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy-profile]');if(!b)return;const handle=b.dataset.copyProfile;if(!/^[A-Za-z0-9_]{1,15}$/.test(handle))return;const link='https://x.com/'+handle;try{await navigator.clipboard.writeText(link);toast('XのURLをコピーしました')}catch{toast('コピーできません。表示されているURLを長押ししてコピーしてください。')}});
window.addEventListener('resize',()=>{clearTimeout(collection.resizeTimer);collection.resizeTimer=setTimeout(collection,120)});

/* ---------------- カードを指で傾ける ---------------- */
let cardGesture=null,ignoreCardClickUntil=0;
const clampTilt=(n,m)=>Math.max(-m,Math.min(m,n));
function paintTilt(el,x,y,px=50,py=50){el.style.setProperty('--rx',y+'deg');el.style.setProperty('--ry',x+'deg');el.style.setProperty('--mx',px+'%');el.style.setProperty('--my',py+'%');el.style.setProperty('--foil-angle',(125+x*3-y*2)+'deg')}
function releaseTilt(g){if(!g)return;clearTimeout(g.el.tiltTimer);g.el.tiltTimer=setTimeout(()=>{g.el.classList.remove('tilting');paintTilt(g.el,0,0)},450)}
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.card.acquired');if(!el||e.target.closest('a,button.close')||e.button!==0)return;clearTimeout(el.tiltTimer);const box=el.getBoundingClientRect();cardGesture={el,id:e.pointerId,x:e.clientX,y:e.clientY,box,moved:false}});
document.addEventListener('pointermove',e=>{const g=cardGesture;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>5)g.moved=true;if(!g.moved)return;if(!g.el.hasPointerCapture(e.pointerId))g.el.setPointerCapture(e.pointerId);g.el.classList.add('tilting');const px=Math.max(0,Math.min(100,(e.clientX-g.box.left)/g.box.width*100)),py=Math.max(0,Math.min(100,(e.clientY-g.box.top)/g.box.height*100));paintTilt(g.el,reduced()?0:clampTilt(dx/g.box.width*45,22),reduced()?0:clampTilt(-dy/g.box.height*45,18),px,py)});
function finishCardGesture(e){const g=cardGesture;if(!g||e.pointerId!==g.id)return;if(!g.moved&&e.type==='pointerup'&&g.el.dataset.k&&g.el.closest('#detail-body')){const k=g.el.dataset.k;cardGesture=null;SFX.tap();viewer(k);return}if(g.moved)ignoreCardClickUntil=performance.now()+300;if(g.el.hasPointerCapture(e.pointerId))g.el.releasePointerCapture(e.pointerId);releaseTilt(g);cardGesture=null}
document.addEventListener('pointerup',finishCardGesture);document.addEventListener('pointercancel',finishCardGesture);
document.addEventListener('click',e=>{if(performance.now()<ignoreCardClickUntil&&e.target.closest('.card.acquired')){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('keydown',e=>{const el=e.target.closest?.('#detail-body .detail-card-view>.card.acquired');if(!el||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape'].includes(e.key))return;if(e.key==='Escape'){paintTilt(el,0,0);el.classList.remove('tilting');return}e.preventDefault();el.classList.add('tilting');const x=e.key==='ArrowLeft'?-18:e.key==='ArrowRight'?18:0,y=e.key==='ArrowUp'?15:e.key==='ArrowDown'?-15:0;paintTilt(el,reduced()?0:x,reduced()?0:y,50+x*2,50-y*2);releaseTilt({el})});

/* 起動 */
visit();state.seenSkins=[...new Set([...state.seenSkins,...unlockedSkins().map(s=>s.id)])];save();document.body.dataset.page='gacha';update();

/* カードだけを全画面で見る */
function viewer(k){const a=artists().find(a=>key(a)===k);if(!a||!owns(k))return detail(k);const t=tier(a.followers),v=$('#viewer');
  v.style.setProperty('--t',t.color);$('#viewer-stage').innerHTML=card(a,{static:true});const c=$('#viewer-stage .card');c.tabIndex=0;c.setAttribute('aria-label',a.name+'のカード。指でなぞると傾きます。');
  hiUp($('#viewer-stage'));v.dataset.k=k;{const vs=$('#viewer-share');vs.onclick=()=>shareNow('card',[a]);setTimeout(()=>{if($('#viewer').open&&$('#viewer').dataset.k===k)prepShare('card',[a])},700)}const vx=$('#viewer-x');vx.href='https://x.com/'+encodeURIComponent(a.handle);vx.setAttribute('aria-label',a.name+'のXを新しいタブで開く');vx.onclick=()=>SFX.tap();if(!v.open)v.showModal();v.classList.remove('in');void v.offsetWidth;v.classList.add('in');}
$('#viewer-close').onclick=()=>{SFX.close();$('#viewer').close()};
$('#viewer-detail').onclick=()=>{const k=$('#viewer').dataset.k;$('#viewer').close();SFX.tap();detail(k)};
$('#viewer').addEventListener('click',e=>{if(performance.now()<ignoreCardClickUntil)return;if(!e.target.closest('.card,.viewer-bar')){SFX.close();$('#viewer').close()}});

$('#view-list').onclick=()=>{groupView=false;page=0;$('#view-list').classList.add('selected');$('#view-group').classList.remove('selected');SFX.tap();collection()};
$('#view-group').onclick=()=>{groupView=true;$('#view-group').classList.add('selected');$('#view-list').classList.remove('selected');SFX.tap();collection()};

/* ---------------- Xへのシェア(画像つき) ---------------- */
const intentUrl=(k,l)=>'https://x.com/intent/post?text='+encodeURIComponent(shareText(k,l));
const SHARE_URL='https://rkun-wolf.github.io/voice-crate/';
const SHARE_TAGS=['歌い手ガチャ','VOICECRATE'];
const tagOf=n=>{const t=String(n).split(/[／/（(@＠【\[|｜]/)[0].replace(/[\s　・。！!？?♪☆★]/g,'');return /^[\p{L}\p{N}_ー々〆ヶ]+$/u.test(t)&&t.length<=20?t:''};
function shareText(kind,list){if(EXTRA_KINDS.includes(kind)){const tg=[...SHARE_TAGS];if((kind==='ur'||kind==='creator')&&list[0]){const nt=tagOf(list[0].name);if(nt&&!tg.includes(nt))tg.push(nt)}return extraText(kind,list)+'\n'+tg.map(x=>'#'+x).join(' ')+'\n'+SHARE_URL}const b=list.reduce((m,a)=>a.followers>m.followers?a:m,list[0]),t=tier(b.followers).id;
  let s;if(kind==='shelf'){const nm=[...new Set(list.map(a=>a.name))];s=`わたしの推しの棚。\n${nm.slice(0,4).join('、')}${nm.length>4?` ほか${nm.length-4}人`:''}`}else if(kind==='group')s=`VOICE CRATEで${list[0].group}が全員そろった。\n${list.length}人コンプリート。`;else if(EXTRA_KINDS.includes(kind)){s=extraText(kind,list)}else if(kind==='otaku'){s=`${b.name}のオタクになりました。\n${owns(key(b))}枚集めた推しカード。`}else if(kind==='kosan'){s=`${b.name}の${bond(owns(key(b)),key(b)).label}になりました。\n${owns(key(b))}枚集めた、わたしの推しカード。`}else if(kind==='card'){const n=owns(key(b)),bd=bond(n,key(b));s=`推しカードを自慢させて。\n【${t}】${b.name}${bd.lv>=2?`（${bd.label} ×${n}）`:''}`}
  else if(list.length===1)s=`VOICE CRATEを1回引いたら【${t}】${b.name}さんに出会った。`;
  else{const nw=list.filter(a=>a._new).length;s=`VOICE CRATEで10連。\nNEW ${nw}枚、最高は【${t}】${b.name}さん。`}
  const tags=[...SHARE_TAGS];const nt=kind==='shelf'?'推しの棚':tagOf(kind==='group'?list[0].group:b.name);tags.push(nt&&!tags.includes(nt)?nt:'歌い手');
  return s+'\n'+tags.map(x=>'#'+x).join(' ')+'\n'+SHARE_URL}
const loadImg=(u,xo)=>new Promise((ok,ng)=>{const im=new Image();if(xo)im.crossOrigin='anonymous';im.onload=()=>ok(im);im.onerror=ng;im.src=u});
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
async function drawIcon(c,a,x,y,s,r,hi){const i=AVATARS[key(a)];c.save();rr(c,x,y,s,s,r);c.clip();c.fillStyle='#16121c';c.fillRect(x,y,s,s);
  if(Number.isInteger(i)){const k=i%25;let done=false;if(hi&&i<HI_N){try{const im=await loadImg(hiUrl(i));c.drawImage(im,(k%5)*400,Math.floor(k/5)*400,400,400,x,y,s,s);done=true}catch(e){}}if(!done){for(let t=0;t<2&&!done;t++){try{const im=await loadImg(atlasUrl(i)+(t?'&r='+Date.now():''));c.drawImage(im,(k%5)*192,Math.floor(k/5)*192,192,192,x,y,s,s);done=true}catch(e){}}}}else if(a.avatarUrl){try{const im=await loadImg(a.avatarUrl,1);c.drawImage(im,x,y,s,s)}catch(e){}}c.restore()}
function fitText(c,t,max,size,font){let z=size;const min=Math.max(14,Math.round(size*.62));do{c.font=font.replace('$',z);z-=2}while(c.measureText(t).width>max&&z>=min);let s=String(t);if(c.measureText(s).width>max){while(s.length>1&&c.measureText(s+'…').width>max)s=s.slice(0,-1);s+='…'}return s}
async function makeShareImage(kind,list){const cv=await makeShareImage0(kind,list);try{drawLvBadge(cv,kind)}catch(e){}return cv}
async function makeShareImage0(kind,list){if(kind==='shelf')return makeShelfImage(list);if(EXTRA_KINDS.includes(kind))return makeExtraImage(kind,list);const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  await motifsReady();try{await Promise.all(['900 40px Unbounded','700 40px "Zen Kaku Gothic New"','900 40px "Zen Kaku Gothic New"'].map(f=>document.fonts.load(f)))}catch(e){}
  const JP='"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",sans-serif',EN='Unbounded,'+JP;
  const best=list.reduce((m,a)=>a.followers>m.followers?a:m,list[0]),bt=tier(best.followers);
  /* 背景 */
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#17111f');g.addColorStop(1,'#07050b');c.fillStyle=g;c.fillRect(0,0,W,H);
  g=c.createRadialGradient(W/2,H*.42,40,W/2,H*.42,W*.8);g.addColorStop(0,bt.color+'55');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.globalAlpha=.10;c.translate(W/2,H*.42);for(let k=0;k<18;k++){c.rotate(Math.PI/9);c.fillStyle=bt.color;c.beginPath();c.moveTo(0,0);c.lineTo(-40,-H);c.lineTo(40,-H);c.fill()}c.restore();
  for(let k=0;k<70;k++){c.fillStyle=`rgba(255,255,255,${Math.random()*.5})`;c.beginPath();c.arc(Math.random()*W,Math.random()*H,Math.random()*2.2,0,7);c.fill()}
  /* 見出し */
  c.textAlign='center';c.fillStyle='#f4ead2';c.font=`700 34px ${EN}`;c.fillText('VOICE CRATE',W/2,92);c.font=`700 24px ${JP}`;c.fillStyle='#ffffff99';c.fillText(kind==='group'?'GROUP COMPLETE':kind==='card'?'推しカード':kind==='kosan'?`${bond(owns(key(list[0])),key(list[0])).label}になりました`:kind==='otaku'?'オタクになりました':list.length>1?'10連ガチャの結果':'ガチャの結果',W/2,132);
  if(list.length===1){const a=list[0],t=tier(a.followers),n=owns(key(a)),bd=bond(n,key(a)),cx=170,cy=160,cw=740,ch=1110;
    c.save();c.shadowColor=t.color;c.shadowBlur=60;rr(c,cx,cy,cw,ch,44);c.fillStyle='#1a1622';c.fill();c.restore();
    const fp=FRAME_PAINT[state.cardFrame[key(a)]];if(fp){paintFrameBg(c,fp,cx,cy,cw,ch,44);c.lineWidth=14;c.strokeStyle=frameStroke(c,fp,cx,cy,cw,ch);rr(c,cx,cy,cw,ch,44);c.stroke()}else{g=c.createLinearGradient(cx,cy,cx+cw,cy+ch);g.addColorStop(0,'#241d30');g.addColorStop(1,'#120e18');rr(c,cx,cy,cw,ch,44);c.fillStyle=g;c.fill()}
    c.lineWidth=fp?4:6;if(fp&&bd.lv<2){c.strokeStyle='#0000'}else if(bd.lv>=2){g=c.createLinearGradient(cx,cy,cx+cw,cy+ch);['#f2c86f','#ff9fd8','#b897ff','#7fd3ea','#6fe3b4','#f2c86f'].forEach((col,k)=>g.addColorStop(k/5,col));c.strokeStyle=g}else c.strokeStyle=t.color;if(fp)rr(c,cx+12,cy+12,cw-24,ch-24,34);else rr(c,cx,cy,cw,ch,44);c.stroke();
    c.textAlign='left';c.fillStyle=t.color;c.font=`900 54px ${EN}`;c.fillText(t.id,cx+44,cy+82);
    c.textAlign='right';if(bd.lv>=2){const bl=bd.en;c.font=`900 26px ${EN}`;const tw=c.measureText(bl).width+30;g=c.createLinearGradient(cx+cw-44-tw,0,cx+cw-44,0);g.addColorStop(0,'#f2c86f');g.addColorStop(.5,'#ff9fd8');g.addColorStop(1,'#7fd3ea');rr(c,cx+cw-44-tw,cy+46,tw,46,23);c.fillStyle=g;c.fill();c.fillStyle='#1a1520';c.fillText(bl,cx+cw-59,cy+80)}else{c.fillStyle='#ffffff88';c.font=`700 24px ${EN}`;c.fillText('VOICE CARD',cx+cw-44,cy+78)}
    await drawIcon(c,a,cx+44,cy+116,cw-88,30,true);
    c.textAlign='left';c.fillStyle='#f4ead2';const nm=fitText(c,a.name,cw-88,64,`900 $px ${JP}`);c.fillText(nm,cx+44,cy+116+cw-88+84);
    c.fillStyle='#ffffff88';c.font=`500 30px ${JP}`;c.fillText('@'+a.handle,cx+44,cy+116+cw-88+130);
    c.fillStyle='#ffffff22';c.fillRect(cx+44,cy+116+cw-88+158,cw-88,2);
    c.fillStyle='#f4ead2';c.font=`900 60px ${EN}`;c.fillText(a.followers.toLocaleString(),cx+44,cy+116+cw-88+238);
    c.fillStyle='#ffffff77';c.font=`500 24px ${JP}`;c.fillText('参考フォロワー数'+(bd.lv?`　／　${bd.label} ×${n}`:''),cx+44,cy+116+cw-88+280)}
  else{const cols=kind==='group'?Math.min(list.length<=4?list.length:Math.ceil(list.length/2),5):5,gw=184,gh=300,gx=(W-cols*gw-(cols-1)*14)/2,gy=kind==='group'?220:250;
    for(let k=0;k<list.length;k++){const a=list[k],t=tier(a.followers),x=gx+(k%cols)*(gw+14),y=gy+Math.floor(k/cols)*(gh+28),mvp=a===best;
      const fp=FRAME_PAINT[state.cardFrame[key(a)]];c.save();c.shadowColor=t.color;c.shadowBlur=mvp?40:16;rr(c,x,y,gw,gh,22);c.fillStyle='#1a1622';c.fill();c.restore();if(fp){paintFrameBg(c,fp,x,y,gw,gh,22);c.lineWidth=mvp?8:6;c.strokeStyle=frameStroke(c,fp,x,y,gw,gh)}else{c.lineWidth=mvp?6:3;c.strokeStyle=t.color}rr(c,x,y,gw,gh,22);c.stroke();
      c.textAlign='left';c.fillStyle=t.color;c.font=`900 26px ${EN}`;c.fillText(t.id,x+14,y+38);if(a._new){c.textAlign='right';c.fillStyle='#ff9fd8';c.font=`900 18px ${EN}`;c.fillText('NEW',x+gw-14,y+35)}
      await drawIcon(c,a,x+12,y+52,gw-24,14,false);c.textAlign='center';c.fillStyle='#f4ead2';const nm=fitText(c,a.name,gw-20,24,`700 $px ${JP}`);c.fillText(nm,x+gw/2,y+gh-30)}
    const nw=list.filter(a=>a._new).length,rows=Math.ceil(list.length/cols),y0=gy+rows*(gh+28)+40;c.textAlign='center';c.fillStyle='#f4ead2';if(kind==='group'){const gn=fitText(c,list[0].group,W-120,96,`900 $px ${JP}`);c.save();c.shadowColor='#ff9fd8';c.shadowBlur=30;c.fillText(gn,W/2,y0+70);c.restore();c.font=`700 34px ${JP}`;c.fillStyle='#f2c86f';c.fillText(`${list.length}人全員コンプリート`,W/2,y0+130);c.textAlign='center';c.fillStyle='#ffffff66';c.font=`500 22px ${JP}`;c.fillText('#歌い手ガチャ  #VOICECRATE',W/2,H-36);return cv}c.font=`900 44px ${JP}`;c.fillText(`NEW ${nw}枚`,W/2,y0+30);
    c.font=`700 34px ${JP}`;c.fillStyle=bt.color;const bl=`最高【${bt.id}】${best.name}`;const bl2=fitText(c,bl,W-160,34,`700 $px ${JP}`);c.fillText(bl2,W/2,y0+90);
    c.fillStyle='#ffffff77';c.font=`500 24px ${JP}`;c.fillText(`図鑑 ${uniqueCount()} / ${artists().length}名`,W/2,y0+140)}
  c.textAlign='center';c.fillStyle='#ffffff66';c.font=`500 22px ${JP}`;c.fillText('#歌い手ガチャ  #VOICECRATE',W/2,H-36);
  return cv}
async function openShare(kind,list){const box=$('#sharebox');$('#share-img').removeAttribute('src');$('#share-status').textContent='画像を作っています…';if(!box.open)box.showModal();SFX.tap();
  const text=shareText(kind,list);$('#share-text').textContent=text;$('#share-x').href='https://x.com/intent/post?text='+encodeURIComponent(text);
  let cv;try{cv=await makeShareImage(kind,list)}catch(e){$('#share-status').textContent='画像を作れませんでした。文章だけでポストできます。';return}
  const url=cv.toDataURL('image/jpeg',.9);$('#share-img').src=url;$('#share-status').innerHTML=SHARE_CAN?'下の「画像ごと共有する」からXを選ぶと、画像つきで投稿できます。':'<b>1.</b> 画像を長押しして保存　<b>2.</b>「ポストする」を押し、保存した画像を添付';
  const sb=$('#share-native');sb.hidden=true;cv.toBlob(b=>{if(!b)return;const f=new File([b],'voice-crate.jpg',{type:'image/jpeg'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){sb.hidden=false;sb.onclick=async()=>{try{await navigator.share({files:[f],text})}catch(e){}}}}catch(e){}},'image/jpeg',.9)}
$('#share-close').onclick=()=>$('#sharebox').close();
$('#sharebox').addEventListener('click',e=>{if(e.target.id==='sharebox')$('#sharebox').close()});


/* ---------------- グループ全員そろった演出 ---------------- */
function groupMembers(g){return BASE.filter(b=>b.group===g)}
function completeGroups(owned){const gs=[...new Set(BASE.map(b=>b.group).filter(Boolean))];return gs.filter(g=>groupMembers(g).every(b=>owned[b.handle.toLowerCase()]>0||owned[b.handle]>0))}
const gcQueue=[];
function checkGroups(){const done=completeGroups(state.owned).filter(g=>!state.groupsDone.includes(g));if(!done.length)return;done.forEach(g=>state.groupsDone.push(g));save();gcQueue.push(...done);if(!$('#gcomp').open)playGroup()}
const hueOf=g=>[...g].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,7);
function playGroup(g){g=g||gcQueue.shift();if(!g)return;const box=$('#gcomp'),mem=groupMembers(g).map(b=>artists().find(a=>key(a)===key(b))).filter(Boolean).sort((a,b)=>b.followers-a.followers),n=mem.length,cols=n<=4?n:Math.ceil(n/2);
  box.style.setProperty('--gh',hueOf(g));box.style.setProperty('--cols',cols);box.dataset.g=g;
  $('#gc-cards').innerHTML=mem.map((a,i)=>`<div class="gc-slot" style="--i:${i};--r:${((i%cols)-(cols-1)/2)*4}deg">${card(a,{mini:true,static:true,outsideX:true})}</div>`).join('');
  {const gs=$('#gc-share');gs.onclick=()=>shareNow('group',mem);setTimeout(()=>prepShare('group',mem),2600)}$('#gc-name').textContent=g;$('#gc-sub').textContent=`${n}人全員と出会った`;
  $('#gc-confetti').innerHTML=Array.from({length:44},(_,k)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.2).toFixed(2)};--d:${(Math.random()*.5).toFixed(2)}s;--c:${['#f2c86f','#ff9fd8','#b897ff','#7fd3ea','#6fe3b4','#fff'][k%6]};--s:${(4+Math.random()*6).toFixed(1)}px;--rot:${Math.floor(Math.random()*720)}deg"></i>`).join('');
  hiUp($('#gc-cards'));box.classList.remove('play','bang');if(!box.open)box.showModal();void box.offsetWidth;box.classList.add('play');SFX.whoosh();
  const step=reduced()?0:150;clearTimeout(box._t);box._ts=[];
  mem.forEach((a,i)=>box._ts.push(setTimeout(()=>SFX.stamp(),260+i*step)));
  box._ts.push(setTimeout(()=>{box.classList.add('bang');SFX.boom();setTimeout(()=>SFX.fanfare(),120);if(navigator.vibrate)try{navigator.vibrate([30,40,60])}catch(e){}},360+n*step+250))}
function closeGroup(){const box=$('#gcomp');(box._ts||[]).forEach(clearTimeout);box.close();SFX.close();if(gcQueue.length)setTimeout(()=>playGroup(),350)}
$('#gc-close').onclick=closeGroup;

$('#gcomp').addEventListener('cancel',e=>{e.preventDefault();closeGroup()});
document.addEventListener('click',e=>{const b=e.target.closest('.group-comp[data-g]');if(b){SFX.tap();playGroup(b.dataset.g)}});
$('#results').addEventListener('close',()=>{if(window.__dirty){window.__dirty=false;update()}});

/* 画像つき共有: 画像を先に作っておき、押した瞬間に共有シートを開く(対応していない場合は画像を保存できる画面を出す) */
const SHARE_CAN=(()=>{try{return !!(navigator.canShare&&navigator.share&&navigator.canShare({files:[new File([new Blob(['x'])],'t.jpg',{type:'image/jpeg'})]}))}catch(e){return false}})();
let shareCache={sig:'',file:null,busy:null};
const shareSig=(k,l)=>k+':'+(EXTRA_KINDS.includes(k)?JSON.stringify(SHX[k]||'')+'|':'')+l.map(a=>key(a)+(a._new?'*':'')).join(',');
function prepShare(kind,list){const sig=shareSig(kind,list);if(shareCache.sig===sig&&(shareCache.file||shareCache.busy))return shareCache.busy;shareCache={sig,file:null,busy:null};
  const run=()=>makeShareImage(kind,list).then(cv=>new Promise(ok=>cv.toBlob(b=>{if(shareCache.sig===sig&&b)shareCache.file=new File([b],'voice-crate.jpg',{type:'image/jpeg'});ok()},'image/jpeg',.9))).catch(()=>{});
  shareCache.busy=new Promise(ok=>{const go=()=>run().then(ok);if('requestIdleCallback' in window)requestIdleCallback(go,{timeout:900});else setTimeout(go,120)});return shareCache.busy}
function shareNow(kind,list){SFX.tap();const sig=shareSig(kind,list),text=shareText(kind,list);
  if(SHARE_CAN&&shareCache.sig===sig&&shareCache.file){navigator.share({files:[shareCache.file],text}).catch(e=>{if(e&&e.name!=='AbortError')openShare(kind,list)});return}
  openShare(kind,list)}

/* お気に入り */
function toggleFav(k,btn){const i=state.fav.indexOf(k),on=i<0;if(on)state.fav.unshift(k);else state.fav.splice(i,1);save();
  if(on){SFX.favOn();buzz(10)}else SFX.favOff();
  if(btn){btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on);btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
  toast(on?'お気に入りに登録しました':'お気に入りから外しました');clearTimeout(toggleFav._t);toggleFav._t=setTimeout(()=>{const y=scrollY;collection();scrollTo(0,y)},650)}
/* 推しの棚を画像でシェア */
$('#shelf-share').onclick=()=>{const list=state.shelf.map(k=>artists().find(a=>key(a)===k)).filter(Boolean);if(!list.length){toast('まず図鑑から推しを飾ってください');return}shareNow('shelf',list)};

async function makeShelfImage(list){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  await motifsReady();try{await Promise.all(['900 40px Unbounded','700 40px "Zen Kaku Gothic New"','900 40px "Zen Kaku Gothic New"'].map(f=>document.fonts.load(f)))}catch(e){}
  const JP='"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",sans-serif',EN='Unbounded,'+JP;
  const T=THEME_PAINT[state.theme]||THEME_PAINT[''];
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,T.bg[0]);g.addColorStop(1,T.bg[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  /* 木の枠 */
  const fx=50,fy=70,fw=W-100,fh=H-150;g=c.createLinearGradient(fx,fy,fx+fw,fy+fh);[0,.4,.7,1].forEach((p,k)=>g.addColorStop(p,T.frame[k]));rr(c,fx,fy,fw,fh,40);c.fillStyle=g;c.fill();if(T.spots){c.save();c.shadowColor='#ff5fb8';c.shadowBlur=60;c.strokeStyle='#ff5fb8';c.lineWidth=4;rr(c,fx,fy,fw,fh,40);c.stroke();c.shadowColor='#4fb6ff';c.strokeStyle='#4fb6ff88';c.stroke();c.restore()}
  if(T.neon){c.save();c.shadowColor=T.neon;c.shadowBlur=40;c.strokeStyle=T.neon;c.lineWidth=5;rr(c,fx,fy,fw,fh,40);c.stroke();c.stroke();c.restore()}
  c.lineWidth=3;c.strokeStyle=T.edge;rr(c,fx+8,fy+8,fw-16,fh-16,34);c.stroke();
  /* 金のプレート */
  const px=fx+40,py=fy+30,pw=fw-80,ph=80;g=T.spots?c.createLinearGradient(px,0,px+pw,0):c.createLinearGradient(0,py,0,py+ph);[0,.48,.52,1].forEach((p,k)=>g.addColorStop(p,T.plate[k]));rr(c,px,py,pw,ph,18);c.fillStyle=g;c.fill();
  if(T.neon&&!T.frameOnly){c.save();c.shadowColor=T.neon;c.shadowBlur=22;c.strokeStyle=T.neon;c.lineWidth=3;rr(c,px,py,pw,ph,18);c.stroke();c.restore();c.shadowColor=T.neon;c.shadowBlur=16}
  c.fillStyle=T.plateTx;c.textAlign='center';c.font=`900 34px ${EN}`;c.fillText('O S H I   S H E L F',W/2,py+54);c.textAlign='right';c.font=`700 26px ${JP}`;c.fillText(`${list.length} / 12`,px+pw-26,py+52);
  /* 内側(ベルベット) */
  const ix=fx+40,iy=py+ph+24,iw=fw-80,ih=fh-(iy-fy)-40;g=c.createLinearGradient(0,iy,0,iy+ih);g.addColorStop(0,T.inner[0]);g.addColorStop(1,T.inner[1]);rr(c,ix,iy,iw,ih,22);c.fillStyle=g;c.fill();
  if(T.spots){[['#ff5fb8',ix+iw*.18],['#4fb6ff',ix+iw*.82]].forEach(([col,sx])=>{g=c.createRadialGradient(sx,iy,10,sx,iy,iw*.7);g.addColorStop(0,col+'77');g.addColorStop(1,col+'00');c.fillStyle=g;rr(c,ix,iy,iw,ih,22);c.fill()})}else{g=c.createRadialGradient(W/2,iy,10,W/2,iy,iw*.8);g.addColorStop(0,T.glow);g.addColorStop(1,T.glow+'00');c.fillStyle=g;rr(c,ix,iy,iw,ih,22);c.fill()}
  c.shadowBlur=0;if(T.o)paintPattern(c,T.o,ix,iy,iw,ih);if(T.img&&T.img.complete){c.save();rr(c,ix,iy,iw,ih,22);c.clip();c.globalAlpha=.16;for(let yy=iy;yy<iy+ih;yy+=90)for(let xx=ix+((yy-iy)/90%2?45:0);xx<ix+iw;xx+=90)c.drawImage(T.img,xx,yy,36,36);c.restore()}
  if(T.petals){c.save();rr(c,ix,iy,iw,ih,22);c.clip();for(let k=0;k<40;k++){c.save();c.translate(ix+Math.random()*iw,iy+Math.random()*ih);c.rotate(Math.random()*6);c.fillStyle=`rgba(255,${180+Math.random()*40|0},215,${.35+Math.random()*.4})`;c.beginPath();c.ellipse(0,0,9,5,0,0,7);c.fill();c.restore()}c.restore()}
  const cols=3,rows=Math.max(1,Math.ceil(list.length/cols)),gap=26,cw=(iw-60-gap*(cols-1))/cols,kw=Math.min(cw*.8,((ih-40-(rows-1)*18)/rows-64)/1.19),isz=kw-20,kh=kw*.19+isz+14,caseH=kh+36,cellH=caseH+34,vgap=Math.min(40,(ih-40-rows*cellH)/Math.max(1,rows-1)),totalH=rows*cellH+(rows-1)*vgap,top=iy+(ih-totalH)/2;
  for(let k=0;k<list.length;k++){const a=list[k],t=tier(a.followers),col=k%cols,row=Math.floor(k/cols),x=ix+30+col*(cw+gap),y=top+row*(cellH+vgap);
    g=c.createLinearGradient(0,y,0,y+caseH*.8);g.addColorStop(0,T.lamp+'40');g.addColorStop(1,T.lamp+'00');c.fillStyle=g;c.beginPath();c.moveTo(x+cw*.35,y);c.lineTo(x+cw*.65,y);c.lineTo(x+cw,y+caseH*.8);c.lineTo(x,y+caseH*.8);c.closePath();c.fill();
    rr(c,x,y,cw,caseH,14);c.fillStyle='#ffffff0d';c.fill();c.lineWidth=2;c.strokeStyle='#ffffff40';c.stroke();
    g=c.createRadialGradient(x+cw/2,y+caseH*.5,4,x+cw/2,y+caseH*.5,cw*.6);g.addColorStop(0,t.color+'55');g.addColorStop(1,t.color+'00');c.fillStyle=g;c.fillRect(x,y,cw,caseH);
    const kx=x+(cw-kw)/2,ky=y+18,fp=FRAME_PAINT[state.cardFrame[key(a)]];c.save();c.shadowColor=t.color;c.shadowBlur=18;rr(c,kx,ky,kw,kh,12);c.fillStyle='#1a1622';c.fill();c.restore();if(fp){paintFrameBg(c,fp,kx,ky,kw,kh,12);c.lineWidth=5;c.strokeStyle=frameStroke(c,fp,kx,ky,kw,kh)}else{c.lineWidth=3;c.strokeStyle=t.color}rr(c,kx,ky,kw,kh,12);c.stroke();
    c.textAlign='left';c.fillStyle=t.color;c.font=`900 ${Math.round(kw*.11)}px ${EN}`;c.fillText(t.id,kx+10,ky+kw*.14);
    await drawIcon(c,a,kx+10,ky+kw*.19,isz,10,false);
    c.save();rr(c,x,y,cw,caseH,14);c.clip();g=c.createLinearGradient(x,y,x+cw,y+caseH);g.addColorStop(.18,'#ffffff00');g.addColorStop(.24,'#ffffff30');g.addColorStop(.31,'#ffffff00');c.fillStyle=g;c.fillRect(x,y,cw,caseH);c.restore();
    const by=y+caseH;g=c.createLinearGradient(0,by,0,by+34);[0,.45,.55,1].forEach((p,k)=>g.addColorStop(p,T.base[k]));rr(c,x-4,by,cw+8,34,6);c.fillStyle=g;c.fill();
    rr(c,x+8,by+6,cw-16,22,4);c.fillStyle=T.tag;c.fill();c.textAlign='center';c.fillStyle=T.tagTx;const pl=fitText(c,a.name,cw-40,17,`700 $px ${JP}`);c.fillText(pl,x+cw/2,by+23)}
  c.textAlign='center';c.fillStyle='#ffffff66';c.font=`500 22px ${JP}`;c.fillText('VOICE CRATE  #歌い手ガチャ  #推しの棚',W/2,H-36);return cv}

/* オタクになる・やめる */
function toggleOtaku(a){const k=key(a),n=owns(k);if(n<OTAKU_N)return;const on=!isOtaku(k);
  if(on){state.otaku.push(k);save();update();const to=n>=TO_N;SFX.fanfare();buzz(to?[30,40,90]:[20,30,40]);const blv=bondLvOf(n,true),bpt=payBond(k,blv);if(bpt){$('#points').textContent=state.points.toLocaleString();save()}toast(to?`${a.name}の${BONDS[blv].jp}になりました${bpt?`（+${bpt}pt）`:''}`:`${a.name}のオタクになりました`);
    $('#detail').close();setTimeout(()=>{viewer(k);$('#viewer').classList.add(to?'to-burst':'otaku-burst');setTimeout(()=>$('#viewer').classList.remove('to-burst','otaku-burst'),2200);bondStamp(a,to)},200);if(typeof checkUnlock==='function')setTimeout(()=>{const v=$('#viewer');if(v&&v.open)v.addEventListener('close',()=>setTimeout(checkUnlock,350),{once:true});else checkUnlock()},400)}
  else{state.otaku=state.otaku.filter(x=>x!==k);save();update();SFX.favOff();toast(`${a.name}のオタクをやめました`);detail(k)}}

/* ポイントの説明 */
$('#ptinfo-go').onclick=()=>{$('#ptinfo').close();SFX.tap();if(shopTab==='p'){show('profile');setTimeout(()=>$('#pf-dress')?.scrollIntoView({behavior:'smooth',block:'center'}),150)}else if(shopTab==='f'){show('collection');$('#owned')?.click();toast('カードを開くと「着せ替え」から枠を付けられます')}else{show('shelf');setTimeout(()=>$('#theme-box')?.scrollIntoView({behavior:'smooth',block:'center'}),120)}};
$('#ptinfo-close').onclick=()=>{$('#ptinfo').close();SFX.close()};
$('#ptinfo').addEventListener('click',e=>{if(e.target.id==='ptinfo')$('#ptinfo').close()});

/* ===== カードの着せ替え(図鑑の詳細) ===== */
let framePrev=null;
const chip=(x,cls,attr,own,cur,sel)=>`<button class="dress-chip ${cls}${x.id===sel?' sel':''}${own?'':' lock'}" ${attr}="${x.id}" aria-pressed="${x.id===sel}"><i aria-hidden="true"></i><span>${x.name}</span><small>${own?(x.id===cur?'使用中':'持っている'):x.cost+'pt'}</small></button>`;
function frameBox(k){const cur=state.cardFrame[k]||'',sel=framePrev??cur,f=frameOf(sel),have=!f.id||state.frames.includes(f.id);
  return `<div class="dress-box"><div class="ob-head"><b>着せ替え</b><span>カードの枠を変えられます。シェア画像にも反映されます</span></div><div class="dress-chips">${FRAMES.filter(x=>!x.lim||state.frames.includes(x.id)).map(x=>chip(x,'fc-'+(x.id||'none'),'data-frame',!x.id||state.frames.includes(x.id),cur,sel)).join('')}</div>
  <p class="dress-desc">${esc(f.desc)}${!have?'（お試し中）':''}</p>${have?(sel!==cur?`<button class="btn btn-main" id="frame-apply">この枠にする</button>`:''):`<button class="btn btn-main" id="frame-buy" ${state.points<f.cost?'disabled':''}>${f.name}の枠を交換する <small>${f.cost}pt</small></button><p class="act-note">${state.points<f.cost?`ポイントが足りません（${state.points} / ${f.cost}pt）。ガチャを引くと貯まります。`:`一度交換すると、持っているどのカードにも使えます。今のポイント ${state.points}pt`}</p>`}</div>`}
function refreshDress(a){const k=key(a),v=$('#detail-body .detail-card-view>.card');if(v){const tmp=document.createElement('div');tmp.innerHTML=card(a,{static:true,frame:framePrev??(state.cardFrame[k]||'')});const nc=tmp.firstElementChild;nc.dataset.k=k;nc.tabIndex=0;nc.onkeydown=v.onkeydown;nc.setAttribute('aria-label',v.getAttribute('aria-label')||'');v.replaceWith(nc);hiUp($('#detail-body'))}
  const box=$('#detail-body .dress-box');if(box){box.outerHTML=frameBox(k);bindFrame(a)}}
function buyFrame(id){const f=frameOf(id);if(!f.id||f.lim||state.frames.includes(f.id)||state.points<f.cost)return false;state.points-=f.cost;state.frames.push(f.id);save();update();SFX.trade();buzz([20,30,40]);toast(`${f.name}の枠と交換しました（-${f.cost}pt）`);return true}
function buyTheme(id){const t=themeOf(id);if(!t.id||t.lim||state.themes.includes(t.id)||state.points<t.cost)return false;state.points-=t.cost;state.themes.push(t.id);save();update();SFX.trade();buzz([20,30,40]);toast(`「${t.name}」と交換しました（-${t.cost}pt）`);return true}
function chipCenter(root){requestAnimationFrame(()=>chipCenterNow(root))}
function chipCenterNow(root){const sel=root&&root.querySelector('.dress-chip.sel'),row=sel&&sel.parentElement;if(row)row.scrollLeft=sel.offsetLeft-row.clientWidth/2+sel.offsetWidth/2}
function bindFrame(a){const k=key(a);chipCenter($('#detail-body .dress-box'));$$('#detail-body [data-frame]').forEach(b=>b.onclick=()=>{SFX.tap();const id=b.dataset.frame,own=!id||state.frames.includes(id);if(own){if(id)state.cardFrame[k]=id;else delete state.cardFrame[k];framePrev=null;save();collection();toast(id?`${a.name}を${frameOf(id).name}の枠にしました`:'枠を元に戻しました')}else framePrev=id;refreshDress(a)});
  const by=$('#frame-buy');if(by)by.onclick=()=>{if(buyFrame(framePrev)){state.cardFrame[k]=framePrev;framePrev=null;save();collection()}refreshDress(a)};
  const ap=$('#frame-apply');if(ap)ap.onclick=()=>{if(framePrev)state.cardFrame[k]=framePrev;else delete state.cardFrame[k];framePrev=null;save();collection();SFX.favOn();refreshDress(a)}}
$('#detail').addEventListener('close',()=>{framePrev=null});

/* ===== 推しの棚の模様替え ===== */
let themePrev=null;
function applyTheme(){const id=themePrev??state.theme;$$('#shelf-scroller .cabinet').forEach((cab,i)=>{cab.dataset.theme=id||'classic';const fx=cab.querySelector('.cab-fx');if(!fx)return;const want=i===state.shelfIdx?id:'';if(fx.dataset.t!==want){fx.dataset.t=want;fx.innerHTML=want?themeMo(id,cab.offsetHeight||1400):''}});renderThemeBox()}
/* 推しの棚: 3つの棚を横スクロールで切り替える */
function renderShelfTabs(){const t=$('#shelf-tabs');if(!t)return;t.innerHTML=state.shelves.map((S,i)=>`<button type="button" class="st-b${i===state.shelfIdx?' on':''}" data-st="${i}" aria-pressed="${i===state.shelfIdx}">棚${i+1}<small>${S.length}/${SHELF_MAX}</small></button>`).join('');t.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{SFX.tap();goShelf(+b.dataset.st,true)})}
function goShelf(i,scroll){setShelf(i);renderShelfTabs();applyTheme();const sc=$('#shelf-scroller');if(scroll&&sc)sc.scrollTo({left:sc.clientWidth*i,behavior:'smooth'})}
{const sc=document.getElementById('shelf-scroller');if(sc){let tm;sc.addEventListener('scroll',()=>{clearTimeout(tm);tm=setTimeout(()=>{const i=Math.round(sc.scrollLeft/Math.max(1,sc.clientWidth));if(i!==state.shelfIdx){goShelf(i,false);try{SFX.tap()}catch(e){}}},120)},{passive:true})}}
function renderThemeBox(){const box=$('#theme-box');if(!box)return;const cur=state.theme,sel=themePrev??cur,f=themeOf(sel),have=!f.id||state.themes.includes(f.id);
  box.innerHTML=`<div class="ob-head"><b>模様替え</b><span>ケースの色・背景・照明を変えられます。棚の画像にも反映されます</span></div><div class="dress-chips">${THEMES.filter(x=>!x.lim||state.themes.includes(x.id)).map(x=>chip(x,'tc-'+(x.id||'classic'),'data-theme-id',!x.id||state.themes.includes(x.id),cur,sel)).join('')}</div><p class="dress-desc">${esc(f.desc)}${!have?'（お試し中）':''}</p>${have?(sel!==cur?`<button class="btn btn-main" id="theme-apply">この模様にする</button>`:''):`<button class="btn btn-main" id="theme-buy" ${state.points<f.cost?'disabled':''}>${f.name}を交換する <small>${f.cost}pt</small></button><p class="act-note">${state.points<f.cost?`ポイントが足りません（${state.points} / ${f.cost}pt）。ガチャを引くと貯まります。`:`今のポイント ${state.points}pt`}</p>`}`;
  box.querySelectorAll('[data-theme-id]').forEach(b=>b.onclick=()=>{SFX.tap();const id=b.dataset.themeId,own=!id||state.themes.includes(id);if(own){state.theme=id;themePrev=null;save();toast(`棚を「${themeOf(id).name}」にしました`)}else themePrev=id;applyTheme()});
  const by=$('#theme-buy');if(by)by.onclick=()=>{if(buyTheme(themePrev)){state.theme=themePrev;themePrev=null;save()}applyTheme()};
  chipCenter(box);
  const ap=$('#theme-apply');if(ap)ap.onclick=()=>{state.theme=themePrev;themePrev=null;save();SFX.favOn();applyTheme()}}
applyTheme();

/* ===== 交換所(ホーム上部のポイントから開く) ===== */
let shopTab='f',expBefore=null,lvBusy=false;
function openShop(){const P=packNow(),isF=shopTab==='f',isP=shopTab==='p',L=isP?PFS:isF?FRAMES:THEMES,owned=x=>isP?pfOwned(x.id):isF?state.frames.includes(x.id):state.themes.includes(x.id),using=x=>isP?(state.pf||'')===x.id:isF?Object.values(state.cardFrame).includes(x.id):state.theme===x.id,
  tile=x=>{const own=owned(x),can=state.points>=x.cost;return `<li class="sx ${isP?'sx-p pc-'+x.id:isF?'sx-f fc-'+x.id:'sx-t tc-'+x.id}${own?' own':''}"${isP?` style="${pfStyle(x.id)}"`:''}><button class="sx-view" data-view="${shopTab}:${x.id}" aria-label="${esc(x.name)}を大きく見る"><i class="shop-sw" aria-hidden="true"></i><span class="sx-zoom" aria-hidden="true">拡大</span></button><b>${esc(x.name)}</b>${own?`<span class="sx-tag${using(x)?' on':''}">${using(x)?'使用中':'交換ずみ'}</span>`:`<button class="sx-buy" data-buy="${shopTab}:${x.id}" ${can?'':'disabled'} aria-label="${esc(x.name)}を${x.cost}ポイントで交換">${x.cost.toLocaleString()}<small>pt</small></button>`}</li>`},
  basic=L.filter(x=>x.id&&!x.oshi&&!x.lim),oshi=L.filter(x=>x.oshi&&!x.neon),neonF=L.filter(x=>x.neon),limF=L.filter(x=>x.lim),nOwn=L.filter(x=>x.id&&!x.lim&&owned(x)).length,nAll=L.filter(x=>x.id&&!x.lim).length;
  $('#ptinfo-body').innerHTML=`<div class="pt-now"><span>持っているポイント</span><b>${state.points.toLocaleString()}</b><small>pt</small></div>
  <div class="sx-tabs seg" role="tablist"><button class="pill${isF?' selected':''}" data-stab="f" role="tab" aria-selected="${isF}">カードの枠</button><button class="pill${shopTab==='t'?' selected':''}" data-stab="t" role="tab" aria-selected="${shopTab==='t'}">棚の模様</button><button class="pill${isP?' selected':''}" data-stab="p" role="tab" aria-selected="${isP}">プロフィール</button></div>
  <p class="shop-help">${isP?'交換したデザインは、マイページの「デザイン」から切り替えられます。プロフィール画像にも反映されます。':isF?'交換した枠は、図鑑でカードを開いて「着せ替え」から付けられます。':'交換した模様は、推しの棚の下の「模様替え」で切り替えられます。'}<span class="sx-count">交換ずみ ${nOwn} / ${nAll}</span></p>
  <h4 class="sx-h">ベーシック</h4><ul class="sx-grid">${basic.map(tile).join('')}</ul>
  <h4 class="sx-h">${isP?'推しカラーのネオン':isF?'推しカラーの枠':'推しカラーのネオン'}</h4><ul class="sx-grid">${oshi.map(tile).join('')}</ul>${neonF.length?`<h4 class="sx-h">推しカラーのネオン枠</h4><ul class="sx-grid">${neonF.map(tile).join('')}</ul>`:''}${limF.length?`<h4 class="sx-h">${isP?'図鑑の達成でもらえるデザイン':isF?'図鑑の達成でもらえる枠':'図鑑の達成でもらえる棚'}</h4><ul class="sx-grid">${limF.map(x=>`<li class="sx ${isP?'sx-p pc-':isF?'sx-f fc-':'sx-t tc-'}${x.id}${owned(x)?' own':''}"${isP?` style="${pfStyle(x.id)}"`:''}><button class="sx-view" data-view="${shopTab}:${x.id}" aria-label="${esc(x.name)}を大きく見る"><i class="shop-sw" aria-hidden="true"></i><span class="sx-zoom" aria-hidden="true">拡大</span></button><b>${esc(x.name)}</b><span class="sx-tag${owned(x)?' on':''}">${owned(x)?'獲得ずみ':'図鑑'+x.lim+'%で獲得'}</span></li>`).join('')}</ul>`:''}
  <details class="sx-earn"><summary>ポイントのためかた</summary><ul class="pt-list"><li>ガチャで1枚引くごとに <b>1pt</b></li><li>持っているカード（ダブり）は <b>2pt</b></li><li>SSRは <b>+3pt</b>、URは <b>+10pt</b></li><li>ルーキーパックはポイント2倍、オタク道パックはダブりが <b>6pt</b></li><li>称号が変わる・図鑑の達成率が上がるとボーナス</li><li>10連は毎日1回無料、2回目からは <b>${TEN_COST}pt</b></li><li>シルバー以外のパックは1回ごとにパック代（<b>1〜8pt</b>）。10連はパック代5回分</li></ul><p class="pt-foot">今のパック：${esc(P.name)}</p></details>`;
  $('#ptinfo-go').textContent=isP?'マイページで使う':isF?'図鑑で着せ替えする':'推しの棚で模様替えする';
  $$('#ptinfo-body [data-stab]').forEach(b=>b.onclick=()=>{if(shopTab===b.dataset.stab)return;shopTab=b.dataset.stab;SFX.tap();openShop();$('#ptinfo').scrollTo?.(0,0)});
  $$('#ptinfo-body [data-view]').forEach(b=>b.onclick=()=>{const [kind,id]=b.dataset.view.split(':');if(kind==='p'){pfPrev=id;$('#ptinfo').close();SFX.tap();show('profile');setTimeout(()=>$('#pf-dress')?.scrollIntoView({behavior:'smooth',block:'center'}),150);return}openShopView(kind,id)});
  $$('#ptinfo-body [data-buy]').forEach(b=>b.onclick=()=>{const [kind,id]=b.dataset.buy.split(':');const ok=kind==='p'?buyPf(id):kind==='f'?buyFrame(id):buyTheme(id);if(ok){if(kind==='t'){state.theme=id;save();applyTheme()}collection();const y=$('#ptinfo').scrollTop;openShop();$('#ptinfo').scrollTop=y}});
  const d=$('#ptinfo');if(!d.open){d.showModal();SFX.tap()}}
$('#pt-btn').onclick=openShop;

/* ===== オタクレベル ===== */
const OLV_TITLES=[[1,'推し不在'],[5,'通りすがりのリスナー'],[10,'新人オタク'],[15,'常連さん'],[20,'中堅オタク'],[30,'筋金入りオタク'],[40,'歌い手マニア'],[55,'伝説のオタク'],[70,'推しの守護者'],[99,'歌い手オタクの神'],[100,'推しと生きる者'],[120,'鼓膜の住人'],[150,'全通の覇者'],[180,'ペンライトの化身'],[200,'最前の主'],[250,'推しが人生'],[300,'歌い手界の生き字引'],[350,'界隈の語り部'],[400,'拡散の伝道師'],[450,'推しの歴史そのもの'],[500,'オタクの頂'],[600,'歌声を浴びし者'],[666,'推しに魂を売った者'],[700,'千の夜を推した者'],[777,'ガチャの女神に愛されし者'],[800,'天上のコール隊'],[888,'末広がりの推し事師'],[950,'推し宇宙の創造主'],[999,'オタク最終形態'],[1000,'歌い手オタクの創世神']];
const OLV_EXP=[['1枚引く',1],['新しい歌い手に出会う',3],['オタクになる',10],['古参になる',20],['常連より上に1段階上がる',15],['グループをコンプリート',30]];
const OLV_MAX=1000;/* 99までは1レベルごとに+5、99から先は1レベル300EXPで一定 */const lvNeed=l=>l<99?10+(l-1)*5:300;
function otakuExp(){const own=artists().filter(a=>owns(key(a))),ot=state.otaku.filter(k=>owns(k)),to=ot.filter(k=>owns(k)>=TO_N).length;const up=ot.reduce((s,k)=>s+Math.max(0,bondLvOf(owns(k),true)-3),0);return (state.total||0)+own.length*3+ot.length*10+to*20+up*15+(state.groupsDone||[]).length*30}
function otakuLevel(exp=otakuExp()){let l=1,rest=exp;while(l<OLV_MAX&&rest>=lvNeed(l)){rest-=lvNeed(l);l++}const ti=OLV_TITLES.filter(([m])=>l>=m).length-1;return {exp,lv:l,cur:l>=OLV_MAX?1:rest,need:l>=OLV_MAX?1:lvNeed(l),ti,title:OLV_TITLES[ti][1],next:OLV_TITLES[ti+1]||null}}
const titleReward=ti=>ti*100;
let lvPopQ=null;
function renderLevel(){const L=otakuLevel(),b=$('#olv');if(!b)return;
  $('#olv-n').textContent=L.lv;$('#olv-title').textContent=L.title;$('#olv-fill').style.transform=`scaleX(${(L.cur/L.need).toFixed(3)})`;$('#olv-num').textContent=L.lv>=OLV_MAX?'MAX':`${L.cur} / ${L.need}`;b.setAttribute('aria-label',`オタクレベル${L.lv}、称号「${L.title}」。押すと称号の一覧を開きます`);
  if(!Number.isInteger(state.lvSeen)){state.lvSeen=L.lv;state.lvTi=L.ti;save();return}
  if(L.lv>state.lvSeen&&expBefore==null&&!charging){let bonus=0;for(let t=(state.lvTi??0)+1;t<=L.ti;t++)bonus+=titleReward(t);const newTitle=L.ti>(state.lvTi??0);if(newTitle)state.tenTickets=(state.tenTickets||0)+1;if(bonus)state.points+=bonus;state.lvSeen=L.lv;state.lvTi=Math.max(state.lvTi??0,L.ti);save();if(bonus)$('#points').textContent=state.points.toLocaleString();if($('#results').open)levelPop(L,newTitle,bonus)}}
function levelPop(L,newTitle,bonus){if(!$('#results').open)return;if(newTitle){const rs=$('#result-summary');if(rs&&!rs.querySelector('.title-share')){const b=document.createElement('button');b.className='share-mini title-share';b.textContent='𝕏 新しい称号をポスト';const lv=L.lv,tt=L.title;b.onclick=()=>shareExtra('title',{lv,title:tt});rs.appendChild(b)}}const host=$('#results');host.querySelector('.lvpop')?.remove();const el=document.createElement('div');el.className='lvpop'+(newTitle?' title':'');el.setAttribute('role','status');
  el.innerHTML=`<small>LEVEL UP!</small><b>Lv.${L.lv}</b>${newTitle?`<em>称号「${esc(L.title)}」${bonus?` +${bonus}pt`:''}</em><em class="lv-ten">10連 1回無料</em>`:''}`;host.appendChild(el);SFX.lvup();buzz(newTitle?[15,30,15]:12);setTimeout(()=>el.classList.add('out'),newTitle?1500:950);setTimeout(()=>el.remove(),newTitle?1850:1300)}
function openLvInfo(){const L=otakuLevel();$('#lvinfo-body').innerHTML=`<div class="lv-share"><button class="share-mini" data-xshare="title">𝕏 称号をポスト</button><button class="share-mini" data-xshare="profile">𝕏 プロフィールをポスト</button></div><div class="lv-now"><div><small>オタクレベル</small><b>Lv.${L.lv}</b></div><div class="lv-tt">${esc(L.title)}</div><div class="olv-bar big"><i style="transform:scaleX(${(L.cur/L.need).toFixed(3)})"></i></div><p>${L.lv>=OLV_MAX?'最高レベルです':`次のレベルまで あと ${L.need-L.cur} EXP`}${L.next?`　／　「${esc(L.next[1])}」まで あと ${L.next[0]-L.lv} レベル`:''}</p></div>
  <h3>称号</h3><ol class="lv-list">${OLV_TITLES.map(([m,t],i)=>`<li class="${i<L.ti?'got':i===L.ti?'now':''}"><span>Lv.${m}</span><b>${esc(t)}</b><em>${i===0?'':`+${titleReward(i)}pt`}</em></li>`).join('')}</ol>
  <h3>EXPのたまり方</h3><ul class="pt-list">${OLV_EXP.map(([a,v])=>`<li>${a}　<b>+${v}</b></li>`).join('')}</ul>
  <p class="pt-foot">新しい称号になるとポイントがもらえます。Lv.100から先は、1レベル300EXPで上がります（最高Lv.1000）。称号とレベルは、シェア画像にも入ります。</p>`;const d=$('#lvinfo');if(!d.open)d.showModal();SFX.tap()}
function drawLvBadge(cv,kind){const c=cv.getContext('2d'),L=otakuLevel(),W=cv.width,txt=`${L.title}　Lv.${L.lv}`;c.save();c.font=`800 24px "Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",sans-serif`;const tw=c.measureText(txt).width,x=kind==='shelf'?(W-tw)/2-18:W-tw-62,y=kind==='shelf'?18:26;
  const g=c.createLinearGradient(x,0,x+tw+36,0);g.addColorStop(0,'#f2c86f33');g.addColorStop(1,'#ff9fd833');c.fillStyle=g;rr(c,x,y,tw+36,40,20);c.fill();c.lineWidth=1.5;c.strokeStyle='#f2c86f99';c.stroke();c.fillStyle='#fff3c4';c.textBaseline='middle';c.textAlign='left';c.fillText(txt,x+18,y+21);c.restore()}
$('#olv')?.addEventListener('click',openLvInfo);
$('#lvinfo-close')?.addEventListener('click',()=>{$('#lvinfo').close();SFX.close()});
renderLevel();

/* ===== 交換所: タッチで大きく確認 ===== */
function sampleArtists(n){const sc=a=>{const k=key(a),lv=bond(owns(k),k).lv;return (isFav(k)?4:0)+(lv>=3?3:lv>=2?2:0)};const own=artists().filter(a=>owns(key(a))&&Number.isInteger(AVATARS[key(a)])).sort((a,b)=>sc(b)-sc(a)||b.followers-a.followers),top=artists().filter(a=>Number.isInteger(AVATARS[key(a)])).sort((a,b)=>b.followers-a.followers);return [...own,...top.filter(a=>!own.includes(a))].slice(0,n)}
function openShopView(kind,id){const isF=kind==='f',x=(isF?FRAMES:THEMES).find(v=>v.id===id);if(!x)return;const own=isF?state.frames.includes(id):state.themes.includes(id),can=state.points>=x.cost;
  let stage='';
  if(isF){const a=sampleArtists(1)[0];stage=`<div class="sv-card">${card(a,{static:true,frame:id})}</div>`}
  else{const L=sampleArtists(3);stage=`<div class="cabinet sv-cab" data-theme="${id||'classic'}"><div class="cab-crown"><span class="cab-title">OSHI SHELF</span></div><div class="shelf-grid">${L.map((a,i)=>{const t=tier(a.followers);return `<div class="slot" style="--t:${t.color};--i:${i}"><div class="case-box"><span class="case-lamp" aria-hidden="true"></span><span class="case-halo" aria-hidden="true"></span>${card(a,{mini:true,outsideX:true,static:true})}<span class="case-glass" aria-hidden="true"></span></div><div class="case-plinth"><span class="plate"><b>${t.id}</b><em>${esc(a.name)}</em></span></div></div>`}).join('')}</div><div class="cab-base" aria-hidden="true"></div><div class="cab-fx" aria-hidden="true">${themeMo(id,330)}</div></div>`}
  $('#shopview-body').innerHTML=`<div class="sv-kind">${isF?'カードの枠':'棚の模様'}${x.oshi?' ・ 推しカラー':''}</div><h2 class="sv-name">${esc(x.name)}</h2><div class="sv-stage">${stage}</div><p class="sv-desc">${esc(x.desc)}</p>${own?`<div class="sx-tag on sv-own">交換ずみ</div>`:`<button class="btn btn-main sv-buy" id="sv-buy" ${can?'':'disabled'}>${x.cost.toLocaleString()}pt で交換する</button><p class="act-note">${can?`今のポイント ${state.points.toLocaleString()}pt`:`ポイントが足りません（${state.points.toLocaleString()} / ${x.cost.toLocaleString()}pt）`}</p>`}`;
  hiUp($('#shopview-body'));
  const bb=$('#sv-buy');if(bb)bb.onclick=()=>{const ok=isF?buyFrame(id):buyTheme(id);if(ok){if(!isF){state.theme=id;save();applyTheme()}collection();openShop();openShopView(kind,id)}};
  const d=$('#shopview');if(!d.open)d.showModal();SFX.tap()}
$('#shopview-close')?.addEventListener('click',()=>{$('#shopview').close();SFX.close()});
$('#shopview')?.addEventListener('click',e=>{if(e.target.id==='shopview')$('#shopview').close()});

/* リザルト画面: 経験値メーターが伸びて、満タンでレベルアップ */
function lvAt(exp){return otakuLevel(exp)}
function resultLevel(){const box=$('#result-lv');if(!box||expBefore==null)return;const after=otakuExp(),A=lvAt(expBefore),B=lvAt(after),gain=after-expBefore;expBefore=null;
  box.innerHTML=`<div class="rl-row"><b class="olv-lv">Lv.<span class="rl-n">${A.lv}</span></b><span class="rl-title">${esc(A.title)}</span><span class="rl-exp">+${gain} EXP</span></div><div class="olv-bar rl-bar"><i style="transition:none;transform:scaleX(${(A.cur/A.need).toFixed(3)})"></i></div>`;
  const bar=box.querySelector('.rl-bar i'),num=box.querySelector('.rl-n'),tt=box.querySelector('.rl-title');
  const ups=B.lv-A.lv;let step=0,timer=0;const D=quick()?90:230,go=(f,ms=D)=>{bar.style.transition=`transform ${ms}ms cubic-bezier(.3,.7,.3,1)`;bar.style.transform=`scaleX(${f})`};
  const finishUp=()=>{state.lvSeen=Math.max(state.lvSeen||1,B.lv);let bonus=0;const newTitle=B.ti>(state.lvTi??0);if(newTitle)state.tenTickets=(state.tenTickets||0)+1;if(newTitle){for(let t=(state.lvTi??0)+1;t<=B.ti;t++)bonus+=titleReward(t);state.points+=bonus;state.lvTi=B.ti;$('#points').textContent=state.points.toLocaleString()}save();return {newTitle,bonus}};
  if(ups<=0){setTimeout(()=>go((B.cur/B.need).toFixed(3),360),40);return 0}
  /* レベルアップする回数だけ、満タン→リセットをくり返す(多いときは最大3回で省略) */
  const shown=Math.min(ups,3);const res=finishUp();
  const tick=()=>{if(step<shown){go(1);setTimeout(()=>{step++;const lv=step===shown?B.lv:A.lv+step;num.textContent=lv;box.classList.remove('flash');void box.offsetWidth;box.classList.add('flash');
        if(step===shown){tt.textContent=B.title;levelPop(B,res.newTitle,res.bonus)}else SFX.tap();
        bar.style.transition='none';bar.style.transform='scaleX(0)';void bar.offsetWidth;setTimeout(tick,step===shown?40:50)},D+30)}
      else go((B.cur/B.need).toFixed(3),D)};
  const total=40+shown*(D+80)+(res.newTitle?1900:1300);lvLock(total);setTimeout(tick,40);return total}

function lvLock(ms){lvBusy=true;const btns=['#again','#share','#c-pack','#one','#ten'].map(q=>$(q)).filter(Boolean);btns.forEach(b=>b.classList.add('lv-wait'));const ag=$('#again');if(ag)ag.disabled=true;
  clearTimeout(lvLock.t);lvLock.t=setTimeout(()=>{lvBusy=false;btns.forEach(b=>b.classList.remove('lv-wait'));if(ag)ag.disabled=false},ms)}
/* 1枚引きの結果の大きさはCSSだけで決める(縮める計算は演出中にカードが暴れるため使わない) */
window.fitSingle=function(){};

/* 制作者(あーるくん。)のカードを引いたときの小さな演出とボーナス */
const CREATOR_H='rkun_wolf',CREATOR_BONUS=[300,30];
function creatorFx(ch){const box=$('#results');if(!box||!box.open)return;const card=$('#result-grid')?.children[ch.i];
  if(card&&!card.querySelector('.creator-tag')){card.classList.add('creator-card');const t=document.createElement('span');t.className='creator-tag';t.textContent='CREATOR';const rk=card.querySelector('.card-top .rk');if(rk)rk.after(t);else card.appendChild(t);
    for(let j=0;j<7;j++){const sp=document.createElement('i');sp.className='creator-spark';sp.style.setProperty('--x',(Math.random()*90+5).toFixed(0)+'%');sp.style.setProperty('--d',(j*90)+'ms');card.appendChild(sp);setTimeout(()=>sp.remove(),1800+j*90)}}
  {const rs=$('#result-summary'),ca=current[ch.i];if(rs&&ca&&!rs.querySelector('.creator-share')){const b=document.createElement('button');b.className='share-mini creator-share';b.textContent='𝕏 制作者カードをポスト';b.onclick=()=>shareExtra('creator',{},[ca]);rs.appendChild(b)}}box.querySelector('.ctoast')?.remove();const el=document.createElement('div');el.className='ctoast';el.setAttribute('role','status');
  el.innerHTML=`<small>${ch.first?'はじめまして':'また会えた'}</small><b>制作者のカードです</b><em>ボーナス +${ch.bonus}pt</em>`;box.appendChild(el);
  try{SFX.favOn()}catch(e){}try{buzz([10,40,10])}catch(e){}
  setTimeout(()=>el.classList.add('out'),2300);setTimeout(()=>el.remove(),2700)}


document.addEventListener('click',e=>{const b=e.target.closest('[data-kosan-share]');if(!b)return;e.stopPropagation();const a=artists().find(x=>key(x)===b.dataset.kosanShare);if(a)shareNow('kosan',[a])},true);

/* ===== 追加のシェア画像 ===== */
var EXTRA_KINDS=['zk','title','pack','zukan','oshis','profile','ur','creator'];var SHX={};
function extraText(kind,list){const x=SHX[kind]||{},a=list[0];
  if(kind==='zk')return `VOICE CRATEの図鑑${x.p}%を達成。\n称号「${x.t}」をもらった。`;
  if(kind==='title')return `オタクレベルLv.${x.lv}。\n称号「${x.title}」になりました。`;
  if(kind==='pack')return `「${x.name}パック」を解放した。\n${x.catch||''}`;
  if(kind==='zukan'){const L=artists(),u=L.filter(a=>owns(key(a))).length;return `わたしのVOICE CRATE図鑑。\n${u.toLocaleString()} / ${L.length.toLocaleString()}人と出会った（${zkPct().toFixed(1)}%）。`}
  if(kind==='oshis'){const n=x.n||list.length;return `わたしの推したち。\n${list.slice(0,4).map(a=>a.name).join('、')}${n>4?` ほか${n-4}人`:''}`}
  if(kind==='profile'){const L=otakuLevel();return `わたしのVOICE CRATE。\nLv.${L.lv}「${L.title}」・図鑑${zkPct().toFixed(1)}%`}
  if(kind==='ur')return `URが降臨した。\n【UR】${a.name}さんに出会った。`;
  if(kind==='creator')return `VOICE CRATEで制作者のカードを引いた。\n${a.name}さんに出会った。`;
  return ''}
async function makeExtraImage(kind,list){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  try{await Promise.all(['900 40px Unbounded','700 40px "Zen Kaku Gothic New"','900 40px "Zen Kaku Gothic New"'].map(f=>document.fonts.load(f)))}catch(e){}
  const JP='"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN",sans-serif',EN='Unbounded,'+JP,x=SHX[kind]||{};
  const PD=kind==='profile'?pfOf(state.pf).p:null;const accent=PD?PD.ray:{zk:'#f2c86f',title:'#ff9fd8',pack:'#7fd3ea',zukan:'#b897ff',oshis:'#ff9fd8',profile:'#f2c86f',ur:'#ffd98a',creator:'#f2c86f'}[kind]||'#b897ff';
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,PD?PD.bg[0]:'#1a1226');g.addColorStop(1,PD?PD.bg[1]:'#07050b');c.fillStyle=g;c.fillRect(0,0,W,H);
  if(PD&&PD.neon){const tg=c.createRadialGradient(W/2,H*.35,20,W/2,H*.4,W);tg.addColorStop(0,PD.neon+'2a');tg.addColorStop(1,PD.neon+'10');c.fillStyle=tg;c.fillRect(0,0,W,H);c.save();c.strokeStyle=PD.neon;c.lineWidth=10;c.shadowColor=PD.neon;c.shadowBlur=40;rr(c,24,24,W-48,H-48,40);c.stroke();c.restore()}if(PD&&PD.holo){const hg=c.createLinearGradient(0,0,W,H);['#ff9fd822','#f2c86f22','#6fe3b422','#7fd3ea22','#b897ff22'].forEach((col,i)=>hg.addColorStop(i/4,col));c.fillStyle=hg;c.fillRect(0,0,W,H)}if(PD&&PD.stage){['#ff4fa8','#4fb6ff','#ffd21f','#3fe08a','#b06bff'].forEach((col,i)=>{const sg=c.createRadialGradient(W*(.1+i*.2),0,10,W*(.1+i*.2),0,H*.7);sg.addColorStop(0,col+'55');sg.addColorStop(1,'#0000');c.fillStyle=sg;c.fillRect(0,0,W,H)})}if(PD&&PD.aurora){[['#ff9fd8',.15,.2],['#6fe3b4',.45,.35],['#7fd3ea',.7,.25],['#b897ff',.9,.4]].forEach(([col,x,y])=>{const ag=c.createRadialGradient(W*x,H*y,10,W*x,H*y,W*.7);ag.addColorStop(0,col+'44');ag.addColorStop(1,'#0000');c.fillStyle=ag;c.fillRect(0,0,W,H)})}if(PD&&PD.stars){for(let k=0;k<60;k++){c.fillStyle='#ffffff'+(['88','cc','55'][k%3]);c.beginPath();c.arc(Math.random()*W,Math.random()*H,Math.random()*2.6+.6,0,7);c.fill()}}if(PD&&PD.light){c.save();c.fillStyle='#16111fee';c.shadowColor='#0006';c.shadowBlur=30;rr(c,60,40,W-120,H-80,44);c.fill();c.restore()}
  g=c.createRadialGradient(W/2,H*.42,40,W/2,H*.42,W*.85);g.addColorStop(0,accent+'55');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,W,H);
  if(!(PD&&(PD.plain||PD.neon))){c.save();c.globalAlpha=kind==='ur'?.16:.08;c.translate(W/2,H*.42);for(let k=0;k<18;k++){c.rotate(Math.PI/9);c.fillStyle=accent;c.beginPath();c.moveTo(0,0);c.lineTo(-40,-H);c.lineTo(40,-H);c.fill()}c.restore()}
  for(let k=0;k<80;k++){c.fillStyle=`rgba(255,255,255,${Math.random()*.5})`;c.beginPath();c.arc(Math.random()*W,Math.random()*H,Math.random()*2.2,0,7);c.fill()}
  const sub={zk:'COLLECTION ACHIEVED',title:'NEW TITLE',pack:'NEW PACK UNLOCKED',zukan:'MY COLLECTION',oshis:'MY OSHI',profile:'MY PROFILE',ur:'UR ARRIVED',creator:'CREATOR CARD'}[kind];
  c.textAlign='center';c.fillStyle='#f4ead2';c.font=`700 34px ${EN}`;c.fillText('VOICE CRATE',W/2,92);c.font=`800 20px ${EN}`;c.fillStyle=accent;c.fillText(sub,W/2,130);
  const big=(t,y,size,col='#fff3c4')=>{c.font=`900 ${size}px ${JP}`;const tw=c.measureText(t).width;if(tw>W-120){c.font=`900 ${Math.floor(size*(W-120)/tw)}px ${JP}`}c.fillStyle=col;c.shadowColor=accent;c.shadowBlur=24;c.fillText(t,W/2,y);c.shadowBlur=0};
  const txt=(t,y,size,col='#e9e2f3',w=700)=>{c.font=`${w} ${size}px ${JP}`;c.fillStyle=col;c.fillText(t,W/2,y)};
  const ring=async(cx,cy,r,pct,label)=>{c.lineWidth=26;c.strokeStyle='#ffffff18';c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();const gg=c.createLinearGradient(cx-r,cy,cx+r,cy);gg.addColorStop(0,'#b897ff');gg.addColorStop(1,'#f2c86f');c.strokeStyle=gg;c.lineCap='round';c.beginPath();c.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,pct/100));c.stroke();c.lineCap='butt';c.font=`900 ${Math.round(r*.55)}px ${EN}`;c.fillStyle='#fff3c4';c.fillText(label,cx,cy+r*.2)};
  const icons=async(arr,y,size,cols,showName)=>{const gap=18,tw=cols*size+(cols-1)*gap,x0=(W-tw)/2;for(let i=0;i<arr.length;i++){const a=arr[i],cx=x0+(i%cols)*(size+gap),cy=y+Math.floor(i/cols)*(size+(showName?64:gap)),t=tier(a.followers);c.save();c.shadowColor=t.color;c.shadowBlur=16;rr(c,cx-4,cy-4,size+8,size+8,22);c.fillStyle=t.color;c.fill();c.restore();await drawIcon(c,a,cx,cy,size,18,size>150);c.font=`900 20px ${EN}`;c.textAlign='left';c.fillStyle='#0b0812';rr(c,cx+6,cy+6,c.measureText(t.id).width+16,30,10);c.fill();c.fillStyle=t.color;c.fillText(t.id,cx+14,cy+29);c.textAlign='center';if(showName){c.font=`700 22px ${JP}`;c.fillStyle='#f3eee4';let n=a.name;while(c.measureText(n).width>size+12&&n.length>2)n=n.slice(0,-2)+'…';c.fillText(n,cx+size/2,cy+size+34)}}};
  const hero=async(a,y,s)=>{const t=tier(a.followers),cx=(W-s)/2;c.save();c.shadowColor=kind==='ur'?'#ffd98a':t.color;c.shadowBlur=60;rr(c,cx-10,cy0(y)-10,s+20,s+20,40);const gg=c.createLinearGradient(cx,y,cx+s,y+s);(kind==='ur'?['#ff9fd8','#ffd98a','#6fe3b4','#7fd3ea','#b897ff']:[t.color,'#fff3c4',t.color]).forEach((col,i,arr)=>gg.addColorStop(i/(arr.length-1),col));c.fillStyle=gg;c.fill();c.restore();await drawIcon(c,a,cx,y,s,32,true)};
  const cy0=y=>y;
  if(kind==='zk'){await ring(W/2,430,200,x.p,x.p+'%');big(`図鑑${x.p}%達成`,760,84);txt(`称号「${x.t}」`,840,44,'#ff9fd8',900);let yy=920;txt(`ボーナス +${(x.pt||0).toLocaleString()}pt`,yy,34,'#f2c86f',800);(x.frames||[]).forEach(f=>{yy+=56;txt(`限定枠「${f}」を獲得`,yy,34,'#9ff0c8',800)});(x.themes||[]).forEach(f=>{yy+=56;txt(`限定の棚「${f}」を獲得`,yy,34,'#9fd8ff',800)});(x.pfs||[]).forEach(f=>{yy+=56;txt(`限定のプロフィール「${f}」を獲得`,yy,32,'#ffc9e8',800)});const own=artists().filter(a=>owns(key(a))).sort((a,b)=>b.followers-a.followers).slice(0,6);await icons(own,yy+60,120,6,false)}
  else if(kind==='title'){c.font=`900 150px ${EN}`;c.fillStyle='#fff3c4';c.shadowColor=accent;c.shadowBlur=30;c.fillText('Lv.'+x.lv,W/2,420);c.shadowBlur=0;txt('称号',540,34,'#c9bfd8',700);big(`「${x.title}」`,640,92);const L=otakuLevel();let fav=oshiPicks().slice(0,5);if(!fav.length)fav=artists().filter(a=>owns(key(a))).sort((a,b)=>b.followers-a.followers).slice(0,5);txt('わたしの推し',800,30,'#c9bfd8',700);await icons(fav,840,150,Math.min(5,fav.length||1),true)}
  else if(kind==='pack'){try{const im=await loadImg('art/voice-pack.webp');const ph=620,pw=ph*2/3;c.save();c.shadowColor=accent;c.shadowBlur=60;c.translate(W/2,520);c.rotate(-.05);try{c.filter=PACK_FILTER[x.id]||'none'}catch(e){}c.drawImage(im,-pw/2,-ph/2,pw,ph);c.filter='none';c.restore()}catch(e){}big(`${x.name}パック`,940,84);txt('を解放した',1010,40,'#e9e2f3',800);if(x.catch)txt(x.catch,1080,32,accent,700)}
  else if(kind==='zukan'){const L=artists(),u=L.filter(a=>owns(key(a))).length;await ring(W/2,360,170,zkPct(),zkPct().toFixed(1)+'%');txt(`${u.toLocaleString()} / ${L.length.toLocaleString()}人と出会った`,610,40,'#f3eee4',800);const zt=zkTitle();if(zt)txt(`図鑑の称号「${zt}」`,665,32,'#f2c86f',800);
    let yy=720;const cnt=TIERS.slice().reverse().map(t=>{const all=L.filter(a=>tier(a.followers).id===t.id),have=all.filter(a=>owns(key(a))).length;return {t,all:all.length,have}});const bw=720,bx=(W-bw)/2;
    for(const r of cnt){c.textAlign='left';c.font=`900 26px ${EN}`;c.fillStyle=r.t.color;c.fillText(r.t.id,bx,yy+22);c.fillStyle='#ffffff18';rr(c,bx+110,yy+4,bw-260,18,9);c.fill();c.fillStyle=r.t.color;rr(c,bx+110,yy+4,Math.max(18,(bw-260)*(r.all?r.have/r.all:0)),18,9);c.fill();c.textAlign='right';c.font=`700 24px ${EN}`;c.fillStyle='#e9e2f3';c.fillText(`${r.have}/${r.all}`,bx+bw,yy+22);yy+=46}
    c.textAlign='center';const top=L.filter(a=>owns(key(a))&&tierIndex(a)>=4).sort((a,b)=>b.followers-a.followers).slice(0,7);if(top.length){txt('持っているUR・SSR',yy+50,28,'#c9bfd8',700);await icons(top,yy+80,110,7,false)}}
  else if(kind==='oshis'){big('わたしの推したち',260,80);const arr=list.slice(0,9);await icons(arr,340,230,3,true);c.textAlign='center';arr.forEach((a,i)=>{const b=bond(owns(key(a)),key(a)),size=230,gap=18,tw=3*size+2*gap,x0=(W-tw)/2,cx=x0+(i%3)*(size+gap),cy=340+Math.floor(i/3)*(size+64);const lb=b.en;c.font=`900 18px ${EN}`;const w=c.measureText(lb).width+20;c.fillStyle=b.lv>=3?'#f2c86f':'#ff9fd8';rr(c,cx+size-w-8,cy+size-38,w,30,15);c.fill();c.fillStyle='#1a1520';c.fillText(lb,cx+size-8-w/2,cy+size-16)})}
  else if(kind==='profile'){const L=otakuLevel(),best=oshiPicks()[0];if(best){await hero(best,200,360);txt('いちばんの推し',620,28,'#c9bfd8',700);txt(best.name,670,44,'#fff3c4',900)}else{c.save();rr(c,(W-360)/2,200,360,360,40);c.fillStyle='#16121c';c.fill();c.lineWidth=4;c.strokeStyle=accent+'99';c.stroke();c.restore();c.font=`900 180px ${EN}`;c.fillStyle='#ffffff55';c.fillText('?',W/2,445);txt('いちばんの推し',620,28,'#c9bfd8',700);txt('推し不在',670,44,'#fff3c4',900)}
    const rows=[['オタクレベル',`Lv.${L.lv}`],['称号',L.title],['図鑑',`${zkPct().toFixed(1)}%（${artists().filter(a=>owns(key(a))).length}人）`],['図鑑の称号',zkTitle()||'まだなし'],['引いた回数',`${(state.draws||0).toLocaleString()}回`],['引いた枚数',`${(state.total||0).toLocaleString()}枚`],['オタク・古参',`${state.otaku.length}人`]];
    let yy=730;const bx=170,bw=W-340;for(const [k,v] of rows){c.fillStyle='#ffffff0d';rr(c,bx,yy,bw,72,18);c.fill();c.textAlign='left';c.font=`700 28px ${JP}`;c.fillStyle='#c9bfd8';c.fillText(k,bx+30,yy+47);c.textAlign='right';c.font=`900 30px ${JP}`;c.fillStyle='#fff3c4';let vv=String(v);while(c.measureText(vv).width>bw-280&&vv.length>2)vv=vv.slice(0,-2)+'…';c.fillText(vv,bx+bw-30,yy+47);yy+=78}c.textAlign='center'}
  else if(kind==='ur'||kind==='creator'){const a=list[0];await hero(a,230,560);big(kind==='ur'?'UR降臨':'制作者のカード',920,kind==='ur'?120:84,kind==='ur'?'#ffe9a8':'#fff3c4');txt(a.name,1010,52,'#ffffff',900);c.font=`700 30px ${EN}`;c.fillStyle='#c9bfd8';c.fillText('@'+a.handle,W/2,1060);txt(`${a.followers.toLocaleString()} 参考フォロワー数`,1110,28,'#c9bfd8',700)}
  c.textAlign='center';c.font=`700 24px ${JP}`;c.fillStyle='#ffffff66';c.fillText('#歌い手ガチャ  #VOICECRATE',W/2,H-48);
  return cv}
function oshiPicks(){const L=artists();const pick=k=>L.find(a=>key(a)===k);const out=[];const push=a=>{if(a&&owns(key(a))&&!out.includes(a))out.push(a)};
  state.fav.forEach(k=>push(pick(k)));L.filter(a=>isOtaku(key(a))).sort((a,b)=>owns(key(b))-owns(key(a))).forEach(push);return out}
function shareExtra(kind,data,list){SHX[kind]=data||{};shareNow(kind,list||[])}

document.addEventListener('click',e=>{const b=e.target.closest('[data-xshare],[data-otaku-share]');if(!b)return;e.stopPropagation();
  if(b.dataset.otakuShare){const a=artists().find(x=>key(x)===b.dataset.otakuShare);if(a)shareNow('otaku',[a]);return}
  const k=b.dataset.xshare;if(k==='zukan')shareExtra('zukan',{p:+zkPct().toFixed(1)});else if(k==='oshis'){const L=artists().filter(a=>isOtaku(key(a))).sort((a,b)=>owns(key(b))-owns(key(a))||b.followers-a.followers);shareExtra('oshis',{n:L.length},L.slice(0,9))}
  else if(k==='profile'){const L=otakuLevel();shareExtra('profile',{lv:L.lv,p:+zkPct().toFixed(1),t:state.total})}else if(k==='title'){const L=otakuLevel();shareExtra('title',{lv:L.lv,title:L.title})}},true);

var PACK_FILTER={midnight:'hue-rotate(205deg) saturate(1.5) brightness(.72) contrast(1.15)',ember:'sepia(.75) hue-rotate(-18deg) saturate(2.2) brightness(.92)',ocean:'sepia(.5) hue-rotate(150deg) saturate(2.4) brightness(.9)',gold:'sepia(1) saturate(2.6) hue-rotate(-8deg) brightness(1.02) contrast(1.05)',legend:'sepia(1) saturate(3) hue-rotate(-12deg) brightness(.75) contrast(1.4)'};
/* オタク・古参になった瞬間: 英語の札がスタンプのように押され、そのあとシェアできる */
function bondStamp(a,to){const v=$('#viewer');if(!v)return;v.querySelector('.stamp-cta')?.remove();
  const go=()=>{const cardEl=v.querySelector('.viewer-stage .card');if(!cardEl)return;cardEl.querySelector('.bond-stamp')?.remove();
    const st=document.createElement('div');st.className='bond-stamp'+(to?' kosan':'');const bb=bond(owns(key(a)),key(a));if(bb.lv>3)st.classList.add('up','bl-'+bb.lv);st.innerHTML=`<b>${bb.en}</b><small>${bb.label}</small>`;cardEl.appendChild(st);
    setTimeout(()=>{try{SFX.stamp()}catch(e){}try{buzz(to?[40,30,60]:[30])}catch(e){}cardEl.classList.remove('stamp-hit');void cardEl.offsetWidth;cardEl.classList.add('stamp-hit')},380);
    setTimeout(()=>{const cta=document.createElement('div');cta.className='stamp-cta';cta.innerHTML=`<p>${esc(a.name)}の${bond(owns(key(a)),key(a)).label}になりました</p><button class="btn btn-main" type="button">𝕏 ${bond(owns(key(a)),key(a)).label}記念をポスト</button>`;
      cta.querySelector('button').onclick=()=>shareNow(to?'kosan':'otaku',[a]);v.appendChild(cta)},1300)};
  setTimeout(go,650);v.addEventListener('close',()=>{v.querySelector('.stamp-cta')?.remove();v.querySelectorAll('.bond-stamp').forEach(x=>x.remove())},{once:true})}
THEME_PAINT['z-archive']={frame:['#3a2414','#1e1209','#2c1a0e','#160d06'],edge:'#7fd3a0aa',plate:['#e9dcc0','#b89a6a','#7a5a32','#cbb08a'],plateTx:'#2a1a0a',inner:['#1d150d','#0c0805'],glow:'#2e5a3a',lamp:'#c8ffd8',base:['#5a3a1e','#3a2410','#24160a','#4a2e16'],tag:'#1c1208',tagTx:'#e9dcc0',bg:['#140d08','#060403']};
THEME_PAINT['z-laurel']={frame:['#173a2a','#0b1f16','#123024','#08160f'],edge:'#f2c86fcc',plate:['#f6dc9a','#c99a45','#8a6224','#d4a854'],plateTx:'#2a1c08',inner:['#0f2a1e','#06120c'],glow:'#2f7a52',lamp:'#fff3c4',base:['#f3d58f','#b8873a','#7c5420','#c79a4c'],tag:'#0b1f16',tagTx:'#f6dc9a',bg:['#0a1a12','#030806']};
THEME_PAINT['z-aurora']={frame:['#241a40','#0e0c1c','#1a1838','#0a0816'],edge:'#b897ffdd',plate:['#f6dc9a','#c99a45','#8a6224','#d4a854'],plateTx:'#1a1406',inner:['#0e1636','#04071a'],glow:'#3a4f9a',lamp:'#e8eeff',base:['#1c2550','#121a3a','#0a0f26','#18204a'],tag:'#060a1c',tagTx:'#e8eeff',bg:['#0a0f26','#020410']};

/* マイページ(プロフィール) */
function renderProfile(){const box=$('#profile-body');if(!box)return;const L=otakuLevel(),A=artists(),u=A.filter(a=>owns(key(a))).length,best=oshiPicks()[0],ot=state.otaku.length,ko=state.otaku.filter(k=>owns(k)>=TO_N).length;
  const rows=[['オタクレベル',`Lv.${L.lv}`],['称号',L.title],['図鑑',`${zkPct().toFixed(1)}%（${u.toLocaleString()}人）`],['図鑑の称号',zkTitle()||'まだなし'],['引いた回数',`${(state.draws||0).toLocaleString()}回`],['引いた枚数',`${(state.total||0).toLocaleString()}枚`],['オタク・古参',`${ot}人（うち古参以上${ko}人）`],['来場',`${(state.visit&&state.visit.n)||1}日連続`],['ポイント',`${(state.points||0).toLocaleString()}pt`]];
  const pid=pfPrev??(state.pf||'');box.innerHTML=`<div class="pf-card pc-${pid||'classic'}" style="${pfStyle(pid)}"><div class="pf-best">${best?`<button class="pf-icon rank-${tier(best.followers).id.toLowerCase()}" data-handle="${esc(key(best))}" style="--t:${tier(best.followers).color}" aria-label="${esc(best.name)}のカードを見る">${avatarHtml(best)}</button><small>いちばんの推し</small><b>${esc(best.name)}</b>`:`<div class="pf-icon empty">?</div><small>いちばんの推し</small><b>推し不在</b>`}</div>
  <div class="pf-lv"><span>Lv.${L.lv}</span><em>${esc(L.title)}</em><i class="pf-bar"><span style="width:${(L.lv>=OLV_MAX?100:L.cur/L.need*100).toFixed(1)}%"></span></i></div>
  <ul class="pf-rows">${rows.map(([k,v])=>`<li><span>${k}</span><b>${esc(v)}</b></li>`).join('')}</ul>
  <button class="btn btn-main pf-post" data-xshare="profile">𝕏 プロフィールを画像でポスト</button>
  <div class="pf-more"><button class="share-mini" data-xshare="zukan">𝕏 図鑑をポスト</button>${ot?'<button class="share-mini" data-xshare="oshis">𝕏 推したちをポスト</button>':''}<button class="share-mini" data-xshare="title">𝕏 称号をポスト</button></div>
  <div class="pf-links"><button class="pill" id="pf-titles">称号の一覧</button><button class="pill" id="pf-zukan">図鑑を見る</button></div>
  <div class="theme-box dress-box" id="pf-dress">${pfDressBox(pid)}</div><p class="pf-note">「いちばんの推し」は、図鑑で星(お気に入り)を付けた1人目です。星がないときは、オタク・古参の人から選ばれます。どちらもいないときは「推し不在」です。</p></div>`;
  bind(box);$('#pf-titles').onclick=()=>{SFX.tap();openLvInfo();if(!$('#lvinfo').open)$('#lvinfo').showModal()};$('#pf-zukan').onclick=()=>{SFX.tap();show('collection')};bindPfDress();hiUp(box)}

/* プロフィールカードのデザイン(交換所) */
var pfPrev=null;
var PFS=[{id:'',name:'シンプル',cost:0,desc:'飾りのない、すっきりしたプロフィール',p:{bg:['#1a1522','#100c16'],ray:'#8a7fa8',acc:'#e8e2f0',bd:'#ffffff1f',plain:1}},
 {id:'holo',name:'ホロ',cost:1000,desc:'見る角度で七色に光るホログラム',p:{bg:['#24203a','#141220'],ray:'#b897ff',acc:'#ff9fd8',bd:'#b897ff',holo:1}},
 {id:'night',name:'夜空',cost:1000,desc:'星がまたたく紺色の夜空',p:{bg:['#16224a','#0a0f26'],ray:'#7c8fd0',acc:'#dfe8ff',bd:'#7c8fd0',stars:1}},
 {id:'gold',name:'金箔',cost:2500,desc:'金箔を押した特別なプロフィール',p:{bg:['#2a2114','#15100a'],ray:'#f6dc9a',acc:'#fff3c4',bd:'#c99a45',flecks:1}},
 {id:'aqua',name:'夜の水槽',cost:1200,desc:'青い光がゆれる夜の展示室',p:{bg:['#1d3d5c','#081426'],ray:'#5fc8ff',acc:'#9fe6ff',bd:'#5fc8ff'}},
 {id:'white',name:'白の展示室',cost:1600,desc:'大理石と銀のギャラリー',p:{bg:['#e9e6ef','#c8c4d2'],ray:'#ffffff',acc:'#5a4a7a',bd:'#ffffff',light:1}},
 {id:'stage',name:'ライブステージ',cost:2500,desc:'ペンライトの光が色を変えるステージ',p:{bg:['#1a1022','#07050b'],ray:'#ff5fb8',acc:'#4fb6ff',bd:'#ff5fb8',stage:1}}];
OSHI_COLORS.forEach(o=>PFS.push({id:'n-'+o.id,name:o.jp+'ネオン',cost:1600,oshi:1,desc:`${o.jp}のネオンが縁を囲む、黒いプロフィール`,p:{bg:['#100d16','#07050b'],ray:o.c1,acc:o.c1,bd:o.c1,neon:o.c1}}));
function pfOf(id){return PFS.find(x=>x.id===(id||''))||PFS[0]}
function pfOwned(id){return !id||(state.pfs||[]).includes(id)}
function buyPf(id){const x=pfOf(id);if(!x.id||x.lim||pfOwned(id)||state.points<x.cost)return false;state.points-=x.cost;(state.pfs=state.pfs||[]).push(id);state.pf=id;pfPrev=null;save();update();try{SFX.favOn()}catch(e){}toast(`プロフィールを「${x.name}」にしました`);if($('#profile')&&!$('#profile').hidden)renderProfile();return true}
function pfStyle(id){const p=pfOf(id).p;return `--pf-bg1:${p.bg[0]};--pf-bg2:${p.bg[1]};--pf-ray:${p.ray};--pf-acc:${p.acc};--pf-bd:${p.bd}`}
function pfDressBox(sel){const cur=state.pf||'',x=pfOf(sel),have=pfOwned(sel);
  return `<div class="ob-head"><b>デザイン</b><span>マイページとプロフィール画像の見た目を変えられます</span></div><div class="dress-chips">${PFS.map(y=>`<button class="dress-chip pc-${y.id||'classic'}${y.id===sel?' sel':''}${pfOwned(y.id)?'':' lock'}${y.lim?' lim':''}" data-pf="${y.id}" style="${pfStyle(y.id)}"><i aria-hidden="true"></i><span>${esc(y.name)}</span><small>${pfOwned(y.id)?(y.id===cur?'使用中':'持っている'):y.lim?'図鑑'+y.lim+'%':y.cost+'pt'}</small></button>`).join('')}</div><p class="dress-desc">${esc(x.desc)}${!have?'（お試し中）':''}</p>${have?(sel!==cur?'<button class="btn btn-main" id="pf-apply">このデザインにする</button>':''):x.lim?`<p class="act-note pf-limnote">図鑑${x.lim}%を達成するともらえるデザインです（今${zkPct().toFixed(1)}%）</p>`:`<button class="btn btn-main" id="pf-buy" ${state.points<x.cost?'disabled':''}>${esc(x.name)}を交換する <small>${x.cost}pt</small></button><p class="act-note">${state.points<x.cost?`ポイントが足りません（${state.points} / ${x.cost}pt）`:`今のポイント ${state.points}pt`}</p>`}`}
function bindPfDress(){$$('#pf-dress [data-pf]').forEach(b=>b.onclick=()=>{SFX.tap();const id=b.dataset.pf;if(pfOwned(id)){state.pf=id;pfPrev=null;save()}else pfPrev=id;const y=scrollY;renderProfile();scrollTo(0,y)});
  const ap=$('#pf-apply');if(ap)ap.onclick=()=>{state.pf=pfPrev;pfPrev=null;save();SFX.tap();renderProfile()};const by=$('#pf-buy');if(by)by.onclick=()=>{buyPf(pfPrev)};chipCenter?.($('#pf-dress'))}

PFS.push({id:'z-silver',name:'銀の収蔵票',cost:0,lim:25,desc:'図鑑25%達成の記念。博物館の収蔵票のような銀の細枠',p:{bg:['#1b2029','#0d1016'],ray:'#c9d1e0',acc:'#e6eaf2',bd:'#c9d1e0',plain:1}},
 {id:'z-sky',name:'星図の天球',cost:0,lim:75,desc:'図鑑75%達成の記念。星座の線と金の天球の輪が浮かぶ夜空',p:{bg:['#141c3c','#060a1c'],ray:'#6f8cff',acc:'#f6dc9a',bd:'#c9d6ff',stars:1}},
 {id:'z-aurora',name:'オーロラ',cost:0,lim:100,desc:'図鑑100%達成の記念。オーロラの光がゆっくり流れる特別なプロフィール',p:{bg:['#1c1830','#0d0b17'],ray:'#b897ff',acc:'#7fd3ea',bd:'#b897ff',aurora:1}});



/* 全画面表示: 右上の×と、カードの外側のタップで必ず戻れるようにする */
(function(){
  const v=document.getElementById('viewer'),x=document.getElementById('viewer-close-top'),st=document.getElementById('viewer-stage');
  const shut=()=>{try{SFX.close()}catch(e){}if(v&&v.open)v.close()};
  if(x)x.addEventListener('click',e=>{e.stopPropagation();shut()});
  if(st)st.addEventListener('click',e=>{if(e.target===st)shut()});
})();

/* 上部の帯の高さを測り、ページ切り替えをそのすぐ下に止める */
(function(){
  const h=document.querySelector('header.top');if(!h)return;
  const set=()=>document.documentElement.style.setProperty('--hh',Math.round(h.getBoundingClientRect().height)+'px');
  set();if(window.ResizeObserver)new ResizeObserver(set).observe(h);addEventListener('resize',set);
})();

/* ===== グループコンプリート: ステージ開演(豪華版) ===== */
(function(){
function vlen(s){let n=0;for(const ch of s)n+=/[\x00-\x7f]/.test(ch)?.62:1;return Math.max(n,1)}
function fitFont(s,w,max,lines=1){return Math.min(max,Math.floor(w*lines/vlen(s)*.98))}
function centerOut(n){const o=[],m=(n-1)/2;const idx=[...Array(n).keys()].sort((a,b)=>Math.abs(a-m)-Math.abs(b-m)||a-b);return idx}
function order(mem){// 一番レア度が高いカードを中央に
  const s=[...mem].sort((a,b)=>tierIndex(b)-tierIndex(a)||b.followers-a.followers);const pos=centerOut(s.length),out=new Array(s.length);pos.forEach((p,k)=>out[p]=s[k]);return out}
function confetti(root,hue){const c=document.createElement('div');c.className='gx-confetti';
  const cols=[`hsl(${hue} 90% 70%)`,`hsl(${hue+50} 90% 70%)`,`hsl(${hue-50} 90% 70%)`,'#f2c86f','#fff','#ff9fd8'];
  c.innerHTML=Array.from({length:70},(_,k)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(-Math.random()-.25).toFixed(2)};--d:${(Math.random()*.35).toFixed(2)}s;--c:${cols[k%6]};--s:${(5+Math.random()*7).toFixed(1)}px;--rot:${Math.floor(Math.random()*900)}deg"></i>`).join('');root.appendChild(c)}
function slotEl(a,i,top){const d=document.createElement('div');d.className='gx-slot'+(top?' top':'');d.style.setProperty('--i',i);d.innerHTML=card(a,{mini:true,static:true,outsideX:true});return d}
function foot(root,n,subTop){const s=document.createElement('p');s.className='gx-sub';s.style.top=subTop+'px';s.textContent=`${n}人全員と出会った`;root.appendChild(s);
  const f=document.createElement('div');f.className='gx-foot';f.innerHTML='<button class="gx-x" aria-label="Xでポスト">𝕏</button><button class="gx-close">閉じる</button>';root.appendChild(f);f.querySelector('.gx-close').onclick=()=>root.remove()}

async function gxStage(root,g,mem,R){const sl=(ms)=>R.skip||R.dead?Promise.resolve():new Promise(r=>setTimeout(r,ms)),sfx=(n)=>{if(R.skip||R.dead)return;try{SFX[n]&&SFX[n]()}catch(e){}};const n=mem.length,W=innerWidth,H=innerHeight,hue=hueOf(g);root.style.setProperty('--h',hue);
  const lasers=Array.from({length:8},(_,k)=>{const L=k<4;const a=L?(-55+k*12):(55-(k-4)*12);return `<i class="a-laser" style="--lx:${L?6+k*3:94-(k-4)*3}%;--la:${a}deg;--lb:${a+(L?38:-38)}deg;--lt:${1.6+k*.23}s;--lc:${(hue+k*45)%360}"></i>`}).join('');
  root.insertAdjacentHTML('beforeend',`<div class="a-fog"></div><div class="a-grid"></div><div class="a-lights"></div>${lasers}<p class="a-cap">GROUP COMPLETE</p><div class="a-vision"><div class="a-name"></div></div><p class="a-flash">GROUP COMPLETE</p><div class="gx-stage"></div><div class="a-crowd">${Array.from({length:16},(_,k)=>`<i style="left:${4+k*6}%;--c:${(hue+k*37)%360};--d:${(k%5)*-.1}s"></i>`).join('')}</div><div class="a-cam">${Array.from({length:12},()=>`<i style="--l:${(Math.random()*96).toFixed(1)}%;--b:${(4+Math.random()*12).toFixed(1)}%;--d:${(Math.random()*2.4).toFixed(2)}s"></i>`).join('')}</div><div class="a-white"></div>`);
  const st=root.querySelector('.gx-stage'),nm=root.querySelector('.a-name');
  nm.style.setProperty('--nf',fitFont(g,W*.8,56,g.length>8?2:1)+'px');nm.innerHTML=[...g].map(c=>`<span>${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  const rows=n<=5?[n]:[Math.ceil(n/2),Math.floor(n/2)],cols=rows[0];
  const cw=Math.min(n<=5?118:104,(W-24)/(cols*.84+.16));root.style.setProperty('--cw',cw+'px');
  const ord=order(mem),topT=Math.max(...mem.map(tierIndex)),slots=[],baseY=H*.335;let k=0,maxH=0;
  rows.forEach((rc,ri)=>{for(let c=0;c<rc;c++){const a=ord[k];const el=slotEl(a,k,false);st.appendChild(el);slots.push({el,ri,c,rc,a});k++}});
  // 主役(一番レア度が高く、1段目の中央に近いカード)は最後に降ろす
  let star=slots.filter(s=>s.ri===0).sort((p,q)=>tierIndex(q.a)-tierIndex(p.a)||Math.abs(p.c-(p.rc-1)/2)-Math.abs(q.c-(q.rc-1)/2))[0];
  slots.forEach(s=>{maxH=Math.max(maxH,s.el.getBoundingClientRect().height)});
  const rowGap=maxH*.9;
  slots.forEach(s=>{const off=s.c-(s.rc-1)/2,x=W/2+off*cw*.86-cw/2,y=baseY+s.ri*rowGap+Math.pow(Math.abs(off),2)*5,r=off*4,sc=s===star?1.06:1;
    s.el.style.cssText+=`;--x:${x}px;--y:${y}px;--r:${r}deg;--sc:${sc};z-index:${s===star?30:s.ri?20:10}`;s.x=x+cw/2;s.y=y+maxH;s.cy=y+maxH/2;
    const sp=document.createElement('i');sp.className='a-spot';sp.style.cssText=`--sx:${s.x}px;--sw:${cw*2.2}px;--sh:${s.y+10+H*.06}px;--sr:0deg`;st.prepend(sp);s.sp=sp;
    const fl=document.createElement('i');fl.className='a-floor';fl.style.cssText=`left:${s.x-cw*.8}px;top:${s.y-13}px`;st.insertBefore(fl,s.el);s.fl=fl;
    const rg=document.createElement('i');rg.className='a-ring'+(s===star?' big':'');rg.style.cssText=`left:${s.x-cw*.9}px;top:${s.y-cw*.25}px`;st.insertBefore(rg,s.el);s.rg=rg;
    const sk=document.createElement('i');sk.className='a-spark';sk.style.cssText=`left:${s.x}px;top:${s.y-6}px`;sk.innerHTML=Array.from({length:s===star?18:10},(_,q,arr)=>`<i style="--a:${-90+(q/(s===star?17:9))*180-90}deg;--r:${(s===star?70:40)+Math.random()*30}px"></i>`).join('');st.appendChild(sk);s.sk=sk});
  {const cr=document.createElement('i');cr.className='a-crown';cr.style.cssText=`left:${star.x-cw*.95}px;top:${star.cy-cw*.95}px`;st.insertBefore(cr,st.firstChild);star.cr=cr}
  // 花火・きらめき
  const fwHost=document.createElement('div');root.appendChild(fwHost);
  const fws=[[.18,.16],[.82,.13],[.5,.05],[.3,.3],[.72,.28]].map(([fx,fy],q)=>{const d=document.createElement('div');d.className='a-fw';d.style.cssText=`left:${fx*W}px;top:${fy*H}px`;const col=[`hsl(${hue} 100% 75%)`,'#ffe39a',`hsl(${hue+60} 100% 75%)`,'#ff9fd8','#9ff0ff'][q];d.innerHTML=Array.from({length:20},(_,z)=>`<i style="--a:${z*18}deg;--fl:${30+Math.random()*26}px;--fc:${col}"></i>`).join('');fwHost.appendChild(d);return d});
  root.insertAdjacentHTML('beforeend',Array.from({length:10},()=>`<i class="a-glint" style="left:${(Math.random()*92).toFixed(1)}%;top:${(30+Math.random()*45).toFixed(1)}%;--g:${(14+Math.random()*16).toFixed(0)}px;--d:${(Math.random()*2.2).toFixed(2)}s"></i>`).join(''));
  const band=document.createElement('p');band.className='a-band';band.textContent='GROUP COMPLETE';const subTop=baseY+(rows.length-1)*rowGap+maxH+18;band.style.top=subTop+'px';root.appendChild(band);foot(root,n,subTop+38);confetti(root,hue);
  const white=root.querySelector('.a-white'),flash=()=>{white.classList.remove('on');void white.offsetWidth;white.classList.add('on')};
  const land=(s)=>{s.fl.classList.add('on');s.rg.classList.add('on');s.sk.classList.add('on')};
  // 1. 暗転 → 文字の閃光
  root.classList.add('s0');sfx('whoosh');await sl(1150);root.classList.add('s1');
  // 2. スポットライトと着地
  const rest=slots.filter(s=>s!==star);
  for(const s of rest){s.sp.classList.add('on');await sl(110);s.el.classList.add('drop');sfx('whoosh');await sl(300);land(s);sfx('gxLand');await sl(80)}
  // 3. 主役: ドラムロール → スローで着地 → 揺れ
  await sl(150);root.classList.add('roll');star.sp.classList.add('on');sfx('gxRiser');for(let q=0;q<7;q++){sfx('gxDrum');await sl(q<4?120:85)}
  root.classList.remove('roll');star.el.classList.add('drop','big');await sl(560);land(star);star.cr.classList.add('on');flash();root.classList.add('shake');sfx('boom');try{navigator.vibrate&&navigator.vibrate([50,30,90])}catch(e){}
  await sl(520);root.classList.remove('shake');
  // 4. ビジョンに名前が1文字ずつ点灯
  root.classList.add('s2');const sp=[...nm.children];
  for(const c of sp){c.classList.add('on','flick');sfx('tap');await sl(Math.max(60,560/sp.length))}
  await sl(120);root.classList.add('glitch');await sl(380);root.classList.remove('glitch');
  // 5. 全点灯・花火・紙吹雪
  flash();root.classList.add('s3','burst');sfx('boom');setTimeout(()=>sfx('fanfare'),120);setTimeout(()=>sfx('gxCheer'),200);try{navigator.vibrate&&navigator.vibrate([30,40,60])}catch(e){}
  fws.forEach((d,q)=>setTimeout(()=>{d.classList.add('on');sfx('gxPop')},R.skip?0:q*230));
  await sl(1000);root.classList.add('end')}


window.gxStage=gxStage;window.gxConfetti=confetti;})();
function playGroup(g){g=g||gcQueue.shift();if(!g)return;const box=$('#gcomp');
  const mem=groupMembers(g).map(b=>artists().find(a=>key(a)===key(b))).filter(Boolean).sort((a,b)=>b.followers-a.followers);
  if(box._gx)box._gx.dead=true;box.querySelector('#gcx')?.remove();
  const R={skip:reduced(),dead:false};box._gx=R;box.classList.add('gx');box.dataset.g=g;box.style.setProperty('--gh',hueOf(g));
  const root=document.createElement('div');root.id='gcx';root.className='A';box.appendChild(root);
  root.insertAdjacentHTML('beforeend','<button type="button" class="gx-skip" aria-label="演出をスキップ">スキップ<i aria-hidden="true">›</i></button>');
  if(!box.open)box.showModal();
  const p=(window.UNIT_STAGES&&window.UNIT_STAGES[g]?window.UNIT_STAGES[g]:window.ATR_UNIT===g&&window.atrStage?window.atrStage:window.GFX&&window.GFX[g]&&window.gfxStage?window.gfxStage:gxStage)(root,g,mem,R);
  const xb=()=>root.querySelector('.gx-x'),cb=()=>root.querySelector('.gx-close');
  const wire=()=>{const x=xb(),c=cb();if(x&&!x._w){x._w=1;x.onclick=e=>{e.stopPropagation();shareNow('group',mem)}}if(c&&!c._w){c._w=1;c.onclick=e=>{e.stopPropagation();closeGroup()}}};wire();
  const sk=root.querySelector('.gx-skip');if(sk)sk.onclick=e=>{e.stopPropagation();if(R.skip)return;R.skip=true;try{SFX.tap()}catch(_){}root.querySelectorAll('.gx-slot').forEach(s=>s.classList.add('drop'));sk.classList.add('gone');setTimeout(()=>{if(!R.dead)root.classList.add('end')},700)};
  root.addEventListener('click',e=>{if(e.target.closest('button'))return;if(!R.skip&&!root.classList.contains('end')){R.skip=true;root.querySelectorAll('.gx-slot').forEach(s=>s.classList.add('drop'))}});
  p.then(()=>{wire();root.querySelector('.gx-skip')?.remove()});
  setTimeout(()=>{try{prepShare('group',mem)}catch(e){}},2600);
  try{hiUp(root)}catch(e){}}
function closeGroup(){const box=$('#gcomp');if(box._gx)box._gx.dead=true;(box._ts||[]).forEach(clearTimeout);box.close();SFX.close();if(gcQueue.length)setTimeout(()=>playGroup(),350)}
