/* 軽量モード: 動きが重い端末を自動で見分けて、飾りの動き・粒・高画質の画像を控える */
/* 音の響き: 重い畳み込み(Convolver)の代わりに、遅延を4本だけ使う軽い響き */
window.liteVerb=function(ac,dest){var inp=ac.createGain(),lp=ac.createBiquadFilter(),out=ac.createGain();lp.type='lowpass';lp.frequency.value=2600;inp.connect(lp);out.gain.value=.85;
  [[.043,.5],[.061,.46],[.079,.42],[.097,.38]].forEach(function(v,i){var d=ac.createDelay(.2),g=ac.createGain();d.delayTime.value=v[0];g.gain.value=v[1];lp.connect(d);d.connect(g);g.connect(d);
    if(ac.createStereoPanner){var pn=ac.createStereoPanner();pn.pan.value=i%2?.45:-.45;d.connect(pn);pn.connect(out)}else d.connect(out)});
  out.connect(dest);return inp};
/* しばらく触らないと、ホーム画面の飾りの動きを止める(触ればすぐ動き出す) */
(function(){var r=document.documentElement,t=0;function wake(){if(r.classList.contains('idle'))r.classList.remove('idle');clearTimeout(t);t=setTimeout(function(){r.classList.add('idle')},8000)}
  ['pointerdown','touchstart','scroll','keydown','wheel'].forEach(function(e){addEventListener(e,wake,{passive:true,capture:true})});wake()})();
(function(){
  var KEY='vc-lite',root=document.documentElement,bad=0;
  function on(){window.__lite=true;root.classList.add('lite')}
  try{if(localStorage.getItem(KEY)==='1'){on();return}}catch(e){}
  var mem=navigator.deviceMemory;
  if(mem&&mem<=3){on();return}
  // 最初の数秒のなめらかさを測る(見えている間だけ)
  function probe(){
    if(document.hidden||window.__lite)return;
    var t=[],last=0,n=0;
    function f(ts){if(last)t.push(ts-last);last=ts;if(++n<100)requestAnimationFrame(f);else judge()}
    function judge(){
      if(document.hidden)return;
      t.sort(function(a,b){return a-b});
      var med=t[t.length>>1],slow=t.filter(function(x){return x>34}).length/t.length;
      if(med>24||slow>.25){bad++;if(bad>=2){on();try{localStorage.setItem(KEY,'1')}catch(e){}}else setTimeout(probe,3500)}
    }
    requestAnimationFrame(f);
  }
  window.addEventListener('load',function(){setTimeout(probe,2500)});
})();
