var HC_ES=document.documentElement.lang==="es";
/* Reviews carousel: one row of cards, scroll with buttons, swipe or keyboard. */
(function(){
  var list=document.querySelector('.hca-rev .rev-grid'); if(!list) return;
  var prev=document.querySelector('.rv-prev'), next=document.querySelector('.rv-next');
  function step(){ var c=list.children[0]; return c ? c.getBoundingClientRect().width+24 : 320; }
  function upd(){ var max=list.scrollWidth-list.clientWidth-2; prev.disabled=list.scrollLeft<=2; next.disabled=list.scrollLeft>=max; }
  prev.addEventListener('click',function(){ list.scrollBy({left:-step(),behavior:'smooth'}); });
  next.addEventListener('click',function(){ list.scrollBy({left:step(),behavior:'smooth'}); });
  list.addEventListener('scroll',function(){ clearTimeout(list._t); list._t=setTimeout(upd,80); },{passive:true});
  list.setAttribute('tabindex','0'); list.setAttribute('aria-label',HC_ES?'Reseñas de Google':'Google reviews');
  addEventListener('resize',upd); upd();
})();
/* Avatars with initials, Read more on long reviews */
(function(){
  document.querySelectorAll('.hca-rev .rev').forEach(function(card){
    var by=card.querySelector('.rev-by'), name=by&&by.querySelector('strong');
    if(by&&name&&!by.querySelector('.rev-av')){
      var who=document.createElement('span'); who.className='rev-who';
      while(by.firstChild) who.appendChild(by.firstChild);
      var av=document.createElement('span'); av.className='rev-av'; av.setAttribute('aria-hidden','true');
      var nm=name.textContent.trim(),pp=nm.split(/\s+/),ini=((pp[0]||'')[0]||'')+(pp.length>1?(pp[pp.length-1][0]||''):'');ini=ini.toUpperCase();var cols=['#2460A7','#0E7C72','#B5532B','#7A4EA3','#3B7A3B','#A33A5B'],h=0;for(var i=0;i<nm.length;i++)h+=nm.charCodeAt(i);
      av.textContent=ini;av.style.cssText='background:'+cols[h%cols.length]+'!important;color:#fff!important;box-shadow:none!important;border:0!important;font-weight:800;';
      by.appendChild(av); by.appendChild(who);
    }
    var p=card.querySelector('blockquote p'); if(!p) return;
    var b=document.createElement('button'); b.type='button'; b.className='rev-more'; b.textContent=HC_ES?'Leer más':'Read more';
    b.setAttribute('aria-expanded','false');
    b.addEventListener('click',function(){var o=card.classList.toggle('is-open');b.textContent=o?(HC_ES?'Leer menos':'Read less'):(HC_ES?'Leer más':'Read more');b.setAttribute('aria-expanded',o);});
    p.parentNode.after(b);
    function chk(){ if(card.classList.contains('is-open')) return; b.hidden=p.scrollHeight<=p.clientHeight+2; }
    chk(); addEventListener('resize',chk); if(document.fonts) document.fonts.ready.then(chk);
  });
})();
