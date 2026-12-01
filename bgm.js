/* 場面ごとのBGM(すべてコードで鳴らしている自作曲)
   ・ホーム   「Midnight Crate」 夜のシティポップ。88BPM・王道進行。伴奏→主旋律→きらきら、と3周で育つ
   ・図鑑     「Archive」         ゆっくり眺める用のローファイ。74BPM・跳ねるリズム・レコードのノイズ
   ・推しの棚 「Glass Showcase」  ガラスケースの夢見心地。66BPM・オルゴールの分散和音とやわらかいパッド
   ・交換所   「Boutique」        小さなお店の軽快なラウンジ。104BPM・はねるピチカートとグロッケン */
(function(){
  const hz=m=>440*2**((m-69)/12),BAR=16;
  const SONGS={
    home:{bpm:88,
      prog:[{c:[53,57,60,64],b:41},{c:[55,59,62,64],b:43},{c:[52,55,59,62],b:40},{c:[55,57,60,64],b:45},{c:[53,57,60,62],b:38},{c:[53,55,59,62],b:43},{c:[55,59,60,64],b:36},{c:[55,58,60,64],b:36}],
      mel:[[[0,76,3],[3,79,3],[6,81,2],[8,79,4],[12,76,4]],[[0,74,3],[3,76,3],[6,79,6],[12,76,2],[14,74,2]],[[0,71,3],[3,74,3],[6,76,4],[10,74,2],[12,72,4]],[[0,69,6],[8,72,2],[10,74,2],[12,76,4]],[[0,77,3],[3,76,3],[6,74,2],[8,72,4],[12,74,4]],[[0,79,6],[6,77,2],[8,76,2],[10,74,2],[12,71,4]],[[0,72,4],[4,76,4],[8,79,4],[12,83,4]],[[0,84,10]]]},
    zukan:{bpm:74,swing:.33,
      prog:[{c:[58,62,65,69],b:43},{c:[58,62,64,69],b:36},{c:[57,60,64,67],b:41},{c:[53,57,60,64],b:38},{c:[57,62,65,69],b:34},{c:[55,60,64,67],b:33},{c:[53,58,62,65],b:31},{c:[53,55,58,60],b:36}],
      mel:[[[2,74,4],[8,72,2],[10,69,6]],[[4,70,4],[10,69,2],[12,67,4]],[[0,69,6],[8,72,4],[12,76,4]],[[2,74,8],[12,72,4]],[[0,74,3],[4,77,4],[10,74,2],[12,72,4]],[[2,72,4],[8,69,8]],[[0,70,4],[6,69,2],[8,67,4],[12,65,4]],[[0,67,12]]]},
    shop:{bpm:104,
      prog:[{c:[60,64,67,71],b:36},{c:[57,60,64,67],b:33},{c:[62,65,69,72],b:38},{c:[59,62,65,67],b:43},{c:[64,67,71,74],b:40},{c:[57,60,64,69],b:45},{c:[62,65,69,72],b:38},{c:[55,59,62,65],b:43}],
      mel:[[[0,84,2],[2,83,2],[4,79,4],[10,76,2],[12,79,4]],[[0,81,6],[8,79,2],[10,76,2],[12,72,4]],[[0,74,2],[2,77,2],[4,81,4],[10,79,2],[12,77,4]],[[0,76,4],[4,74,4],[8,71,8]],[[0,79,2],[2,83,2],[4,86,4],[10,83,2],[12,79,4]],[[0,81,4],[4,84,4],[8,81,2],[10,79,2],[12,76,4]],[[0,77,2],[2,76,2],[4,74,4],[8,72,4],[12,74,4]],[[0,72,12]]]},
    shelf:{bpm:66,
      prog:[{c:[51,55,58,62],b:39},{c:[53,57,60,67],b:39},{c:[53,57,60,62],b:38},{c:[53,55,58,62],b:43},{c:[55,58,60,63],b:36},{c:[53,57,60,65],b:45},{c:[53,57,58,62],b:46},{c:[53,58,60,65],b:46}],
      mel:[[[0,79,4],[4,82,4],[8,86,8]],[[0,84,4],[4,81,4],[8,79,8]],[[0,77,6],[8,81,4],[12,84,4]],[[0,82,12]],[[0,79,4],[4,82,4],[8,84,4],[12,87,4]],[[0,86,6],[8,84,4],[12,81,4]],[[0,82,8],[8,81,4],[12,77,4]],[[0,79,12]]]}
  };
  const SONG_OF={gacha:'home',collection:'zukan',shelf:'shelf',profile:'home'};
  const SHOP_DIALOGS=['ptinfo','shopview'];
  let ac=null,out=null,verb=null,NB=null,timer=0,step=0,nextT=0,playing=false,cur='home',switching=0;
  const S16=()=>60/SONGS[cur].bpm/4;
  function init(){
    if(ac)return true;
    try{
      ac=new(window.AudioContext||window.webkitAudioContext)();
      out=ac.createGain();out.gain.value=0;
      const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;
      out.connect(lp);lp.connect(ac.destination);
      verb=ac.createConvolver();const len=Math.floor(ac.sampleRate*2.6),b=ac.createBuffer(2,len,ac.sampleRate);
      for(let c=0;c<2;c++){const d=b.getChannelData(c);let e=1;const k=Math.exp(Math.log(.0006)/len);for(let i=0;i<len;i++){d[i]=(Math.random()*2-1)*e;e*=k}}
      verb.buffer=b;const vg=ac.createGain();vg.gain.value=.28;verb.connect(vg);vg.connect(out);
      NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      return true}catch(e){ac=null;return false}}
  function voice(f,t,dur,{type='sine',vol=.05,atk=.01,rel=null,wet=.3,pan=0,cut=0,detune=0}={}){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;if(detune)o.detune.value=detune;
    let node=o;if(cut){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;o.connect(fl);node=fl}
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+(rel??dur));
    node.connect(g);let dst=g;
    if(ac.createStereoPanner&&pan){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);dst=p}
    dst.connect(out);if(wet){const w=ac.createGain();w.gain.value=wet;dst.connect(w);w.connect(verb)}
    o.start(t);o.stop(t+(rel??dur)+.05)}
  function nz(t,dur,{vol=.05,type='highpass',f=7000,q=.7}={}){const s=ac.createBufferSource();s.buffer=NB;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+dur+.02)}
  // 楽器
  const ep=(m,t,dur,vol=.028,cut=2600)=>{const f=hz(m);voice(f,t,dur,{vol,atk:.008,rel:dur+.6,wet:.35,cut});voice(f*2,t,.5,{vol:vol*.35,atk:.004,rel:.45,wet:.2,type:'triangle'});voice(f*3.01,t,.18,{vol:vol*.12,atk:.002,rel:.2,wet:.2})};
  const bass=(m,t,dur,vol=.11)=>voice(hz(m),t,dur,{type:'triangle',vol,atk:.01,rel:dur*.95,wet:0,cut:700});
  const lead=(m,t,dur,vol=.03)=>{const f=hz(m);voice(f,t,dur,{type:'triangle',vol,atk:.02,rel:dur+.25,wet:.45,cut:3200});voice(f*1.004,t,dur,{type:'sine',vol:vol*.6,atk:.03,rel:dur+.25,wet:.45,pan:.2})};
  const vibe=(m,t,vol=.03)=>{const f=hz(m);voice(f,t,1.4,{vol,atk:.004,rel:1.6,wet:.5,pan:-.15});voice(f*4,t,.3,{vol:vol*.18,atk:.002,rel:.3,wet:.4})};
  const mbox=(m,t,vol=.022,pan=0)=>{const f=hz(m);voice(f,t,1.2,{vol,atk:.002,rel:1.5,wet:.6,pan});voice(f*2.76,t,.25,{vol:vol*.25,atk:.001,rel:.3,wet:.5,pan});voice(f*5.4,t,.08,{vol:vol*.1,atk:.001,rel:.1,wet:.4,pan})};
  const pad=(ms,t,dur,vol=.012)=>ms.forEach((m,i)=>{voice(hz(m),t,dur,{vol,atk:dur*.35,rel:dur*1.1,wet:.7,detune:-6,cut:1800,pan:i%2?.3:-.3});voice(hz(m),t,dur,{vol:vol*.8,atk:dur*.4,rel:dur*1.1,wet:.7,detune:7,cut:1600})});
  const sparkle=(m,t)=>voice(hz(m),t,.6,{vol:.012,atk:.002,rel:.7,wet:.7,pan:Math.random()*.8-.4});
  function kick(t,v=.32){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g);g.connect(out);o.start(t);o.stop(t+.3)}
  const snare=t=>{nz(t,.18,{vol:.07,type:'bandpass',f:1800,q:.8});voice(190,t,.1,{vol:.04,rel:.1,wet:.15})};
  const rim=t=>{nz(t,.05,{vol:.05,type:'bandpass',f:3200,q:3});voice(820,t,.04,{vol:.02,rel:.05,wet:.1})};
  const hat=(t,open,v=.022)=>nz(t,open?.22:.045,{vol:open?v*1.1:v,f:8000});
  const crackle=t=>{if(Math.random()<.35)nz(t+Math.random()*.1,.012,{vol:.02+Math.random()*.03,type:'highpass',f:2500})};
  // 曲ごとの譜面
  function schedHome(t,s,S){const sg=SONGS.home,loop=Math.floor(s/(BAR*8)),bar=Math.floor(s/BAR)%8,p=s%BAR,ch=sg.prog[bar],form=loop%3;
    if(p===0)ch.c.forEach((m,i)=>ep(m,t+i*.012,S*6));
    if(p===7||p===10)ch.c.forEach(m=>ep(m,t,S*2.5,.018));
    const bp={0:[0,3],3:[0,2],6:[12,2],10:[7,3],14:[0,2]}[p];if(bp)bass(ch.b+bp[0],t,S*bp[1]);
    if(p===0||p===7||p===10)kick(t);if(p===4||p===12)snare(t);if(p%2===0)hat(t,p===14);
    if(form>0)for(const [st,m,l] of sg.mel[bar])if(st===p)lead(m,t,S*l);
    if(form===2&&p%4===2){const pool=ch.c.map(m=>m+24);sparkle(pool[(p/4|0)%pool.length],t)}
    if(form===0&&p%4===0&&bar%2===1)sparkle(ch.c[3]+24,t)}
  function schedZukan(t,s,S){const sg=SONGS.zukan,loop=Math.floor(s/(BAR*8)),bar=Math.floor(s/BAR)%8,p=s%BAR,ch=sg.prog[bar],form=loop%3;
    const sw=p%2===1?S*sg.swing:0;t+=sw;
    if(p===0)ch.c.forEach((m,i)=>ep(m,t+i*.02,S*10,.024,1800));
    if(p===11)ch.c.slice(1).forEach(m=>ep(m,t,S*3,.014,1600));
    const bp={0:[0,6],6:[0,2],10:[7,4],14:[12,2]}[p];if(bp)bass(ch.b+bp[0],t,S*bp[1],.1);
    if(p===0||p===10)kick(t,.24);if(p===4||p===12)rim(t);if(p%2===0||p===7)hat(t,false,.012);
    crackle(t);
    if(form>0)for(const [st,m,l] of sg.mel[bar])if(st===p)vibe(m,t,form===2?.03:.026);
    if(form===2&&p===8&&bar%2===0)vibe(ch.c[3]+12,t,.012)}
  function schedShelf(t,s,S){const sg=SONGS.shelf,loop=Math.floor(s/(BAR*8)),bar=Math.floor(s/BAR)%8,p=s%BAR,ch=sg.prog[bar],form=loop%3;
    if(p===0)pad(ch.c,t,S*16);
    if(p===0)bass(ch.b,t,S*14,.07);
    if(p%2===0){const arp=[0,1,2,3,2,1,2,3],m=ch.c[arp[(p/2)%8]]+12;mbox(m,t,.016,(p%4?.25:-.25))}
    if(p===0)kick(t,.12);
    if(form>0)for(const [st,m,l] of sg.mel[bar])if(st===p)mbox(m,t,form===2?.03:.026,.1);
    if(form===2&&p===12&&bar%2===1)sparkle(ch.c[2]+36,t)}
  const pluck=(m,t,vol=.03,pan=0)=>{const f=hz(m);voice(f,t,.22,{type:'triangle',vol,atk:.003,rel:.25,wet:.25,cut:2400,pan});voice(f*2,t,.08,{vol:vol*.3,atk:.002,rel:.1,wet:.15,pan})};
  const glock=(m,t,vol=.026)=>{const f=hz(m);voice(f,t,.9,{vol,atk:.002,rel:1,wet:.45,pan:.15});voice(f*3,t,.2,{vol:vol*.25,atk:.001,rel:.25,wet:.3,pan:.15})};
  const shaker=(t,v=.014)=>nz(t,.06,{vol:v,type:'bandpass',f:6000,q:1.2});
  function schedShop(t,s,S){const sg=SONGS.shop,loop=Math.floor(s/(BAR*8)),bar=Math.floor(s/BAR)%8,p=s%BAR,ch=sg.prog[bar],form=loop%3;
    if(p===2||p===6||p===10||p===14)ch.c.forEach((m,i)=>pluck(m,t+i*.008,.012,i%2?.25:-.25));
    if(p===0||p===7)ep(ch.c[0],t,S*3,.012,2200);
    const bp={0:[0,3],3:[7,1],4:[12,2],8:[0,3],11:[7,1],12:[5,2],14:[7,2]}[p];if(bp)bass(ch.b+bp[0],t,S*bp[1],.09);
    if(p===0||p===8)kick(t,.2);if(p===4||p===12)rim(t);shaker(t,p%2?.009:.015);
    if(form>0)for(const [st,m,l] of sg.mel[bar])if(st===p)glock(m,t,form===2?.03:.026);
    if(form===0&&p===12&&bar%2===1)glock(ch.c[3]+24,t,.014)}
  const SCHED={home:schedHome,zukan:schedZukan,shelf:schedShelf,shop:schedShop};
  function tick(){if(!playing)return;const S=S16();while(nextT<ac.currentTime+.25){SCHED[cur](nextT,step,S);step++;nextT+=S}}
  function fadeTo(v,sec){const t=ac.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(v,t+sec)}
  function start(song){if(!init())return;if(ac.state!=='running')ac.resume();if(song&&song!==cur){cur=song;step=0}if(playing)return;playing=true;nextT=ac.currentTime+.08;
    fadeTo(.7,1.2);clearInterval(timer);timer=setInterval(tick,60);tick()}
  function stop(){if(!ac||!playing)return;playing=false;clearInterval(timer);fadeTo(0,.5)}
  function want(){try{if(!state.sound||document.hidden||document.getElementById('intro'))return null;const od=[...document.querySelectorAll('dialog[open]')].map(d=>d.id);if(od.length)return od.every(id=>SHOP_DIALOGS.includes(id))?'shop':null;return SONG_OF[document.body.dataset.page]||null}catch(e){return null}}
  function check(){if(switching)return;const w=want();
    if(w&&playing&&w!==cur){switching=1;stop();setTimeout(()=>{switching=0;const w2=want();if(w2)start(w2)},650);return}
    if(w&&!playing)start(w);else if(!w&&playing)stop()}
  setInterval(check,250);document.addEventListener('visibilitychange',check);
  // スマホは触ったときにしか音を出せないので、最初の操作で準備する
  ['pointerdown','touchend','keydown'].forEach(ev=>addEventListener(ev,()=>{if(init()&&ac.state!=='running')ac.resume();check()},{passive:true}));
  // 確認用: 曲を音声データに書き出す
  async function render(sec,song='home'){const sr=44100,oc=new OfflineAudioContext(2,sr*sec,sr);const keep=[ac,out,verb,NB,cur];ac=null;cur=song;
    const Real=window.AudioContext;window.AudioContext=function(){return oc};init();window.AudioContext=Real;out.gain.value=.7;
    const S=S16();let t=.05,s=0;while(t<sec-1){SCHED[song](t,s,S);s++;t+=S}const buf=await oc.startRendering();[ac,out,verb,NB,cur]=keep;return [buf.getChannelData(0),buf.getChannelData(1)]}
  window.BGM={start,stop,render,get playing(){return playing},get song(){return cur}};
})();
