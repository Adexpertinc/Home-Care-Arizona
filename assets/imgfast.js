/* Load photos early so they are ready before the visitor scrolls to them (mobile especially) */
(function(){
  function go(){
    var imgs=[].slice.call(document.querySelectorAll('img[loading="lazy"]'));
    if(!imgs.length) return;
    function eager(i){ if(i.loading==='lazy'){ i.loading='eager'; i.decoding='async'; } }
    // images within ~3 screens of the top right away, the rest as soon as the page has loaded
    var lim=innerHeight*3;
    imgs.forEach(function(i){ if(i.getBoundingClientRect().top<lim) eager(i); });
    function rest(){ imgs.forEach(eager); }
    if(document.readyState==='complete') setTimeout(rest,300); else addEventListener('load',function(){ setTimeout(rest,300); });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();
