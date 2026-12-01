/* 新しい版の自動更新
   version.json の番号が、いま開いているページの番号(APP_VER)と違えば、
   「更新中」を出してから読み込み直す。ガチャや演出の途中は終わるまで待つ。 */
(function(){
  var CUR=window.APP_VER||'',busyWait=0,pending='';
  function busy(){try{return !!document.querySelector('dialog[open],.nomfx,#gcx')||(typeof charging!=='undefined'&&charging)}catch(e){return false}}
  function overlay(){if(document.getElementById('upd-ov'))return;var d=document.createElement('div');d.id='upd-ov';
    d.innerHTML='<div class="upd-in"><span class="upd-spin" aria-hidden="true"></span><b>最新版に更新中…</b><small>新しい歌い手や機能を読み込んでいます</small></div>';document.body.appendChild(d)}
  function go(v){
    if(busy()){pending=v;clearTimeout(busyWait);busyWait=setTimeout(function(){go(v)},3000);return}
    try{if(sessionStorage.getItem('vc-upd')===v)return;sessionStorage.setItem('vc-upd',v)}catch(e){}
    overlay();setTimeout(function(){var u=location.pathname+'?v='+encodeURIComponent(v)+location.hash;location.replace(u)},1200)}
  function check(){fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.v&&CUR&&j.v!==CUR)go(j.v)}).catch(function(){})}
  window.addEventListener('load',function(){setTimeout(check,2500)});
  setInterval(function(){if(!document.hidden)check()},180000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
})();
