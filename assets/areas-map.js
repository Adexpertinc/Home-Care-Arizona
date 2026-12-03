/* Areas map: cycles through city hotspots, shows each city's photo; hover/focus a pin or a city link to jump. Puzzle assembles on view. */
(function(){
  var m=document.querySelector('.hm'); if(m){
    var pins=[].slice.call(m.querySelectorAll('.hm-pin')),cards=[].slice.call(m.querySelectorAll('.hm-card'));
    pins.forEach(function(p){p.tabIndex=-1;});
    var links=[].slice.call(document.querySelectorAll('.av-pins a')),i=0,timer,hold=false;
    var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(c){pins.forEach(function(p){p.classList.toggle('on',p.dataset.c===c);});
      cards.forEach(function(k){k.classList.toggle('on',k.dataset.c===c);});
      links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href').indexOf('/'+c+'/')>-1);});}
    function next(){ if(!hold){ show(pins[i%pins.length].dataset.c); i++; } timer=setTimeout(next,2600); }
    pins.forEach(function(p,n){p.addEventListener('mouseenter',function(){hold=true;i=n;show(p.dataset.c);});p.addEventListener('mouseleave',function(){hold=false;});});
    links.forEach(function(a){var c=(a.getAttribute('href').match(/areas\/([^/]+)/)||[])[1];if(!c)return;
      a.addEventListener('mouseenter',function(){hold=true;show(c);});a.addEventListener('focus',function(){hold=true;show(c);});
      a.addEventListener('mouseleave',function(){hold=false;});a.addEventListener('blur',function(){hold=false;});});
    if(reduce) show('peoria'); else next();
  }
  var pz=document.querySelector('.pz');
  if(pz){ if(!('IntersectionObserver' in window)){pz.classList.add('in');}
    else{var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){pz.classList.add('in');io.disconnect();}},{threshold:.35});io.observe(pz);} }
})();
(function(){var pz=document.querySelector('.pz');if(!pz)return;function chk(){if(pz.classList.contains('in'))return removeEventListener('scroll',chk);var r=pz.getBoundingClientRect();if(r.top<innerHeight*.8&&r.bottom>0)pz.classList.add('in');}addEventListener('scroll',chk,{passive:true});chk();})();
(function(){var m=document.querySelector('.hm');if(!m)return;var routes=[].slice.call(m.querySelectorAll('.hm-route'));
  new MutationObserver(function(){var on=m.querySelector('.hm-pin.on');var c=on&&on.dataset.c;routes.forEach(function(r){r.classList.toggle('on',r.dataset.c===c);});})
  .observe(m,{subtree:true,attributes:true,attributeFilter:['class']});})();
