/* 軽量モード: 動きが重い端末を自動で見分けて、飾りの動き・粒・高画質の画像を控える */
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
