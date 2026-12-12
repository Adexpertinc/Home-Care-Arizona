var HC_ES=document.documentElement.lang==="es";
/* Service pages: every .sp-steps section works like the homepage "Getting started" (photo per step, auto + click). */
(function(){
  [].forEach.call(document.querySelectorAll('main .sp-steps'),function(sec){
    var list=sec.querySelector('.steps'),head=sec.querySelector('.sec-head');if(!list)return;
    var steps=[].slice.call(list.children),pics=[];try{pics=JSON.parse(sec.getAttribute('data-pics')||'[]');}catch(e){}
    if(!pics.length)return;
    steps.forEach(function(li,i){var src=pics[i%pics.length];var f=document.createElement('span');f.className='ps-mimg';f.setAttribute('aria-hidden','true');var im=new Image();im.src=src.split('#')[0];im.alt=(window.HC_ALTS||{})[im.src.replace(location.origin,'').split('?')[0]]||'';var op=/#op=(\d+),(\d+)/.exec(src);if(op)im.style.setProperty('object-position',op[1]+'% '+op[2]+'%','important');im.loading='lazy';f.appendChild(im);li.insertBefore(f,li.firstChild);});
    var grid=document.createElement('div');grid.className='ps-grid';var copy=document.createElement('div');copy.className='ps-copy';
    list.parentNode.insertBefore(grid,list);grid.appendChild(copy);if(head)copy.appendChild(head);copy.appendChild(list);
    var side=document.createElement('div');side.className='ps-side';
    side.innerHTML='<div class="ps-stage"><span class="ps-frame" aria-hidden="true"></span><div class="ps-media"></div></div><div class="ps-tabs" role="group" aria-label="'+(HC_ES?'Elija un paso':'Choose a step')+'"></div>';
    var media=side.querySelector('.ps-media'),tabs=side.querySelector('.ps-tabs');
    var imgs=steps.map(function(_,i){var im=new Image();var u=pics[i%pics.length];im.src=u.split('#')[0];im.alt=(window.HC_ALTS||{})[im.src.replace(location.origin,'').split('?')[0]]||'';var op=/#op=(\d+),(\d+)/.exec(u);if(op)im.style.setProperty('object-position',op[1]+'% '+op[2]+'%','important');im.decoding='async';media.appendChild(im);return im;});
    var cap=document.createElement('div');cap.className='ps-cap';cap.setAttribute('aria-hidden','true');media.appendChild(cap);grid.appendChild(side);
    var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,T=6000,cur=0,timer,paused=false;sec.style.setProperty('--ps-t',T+'ms');
    var btns=steps.map(function(li,n){var bar=document.createElement('span');bar.className='ps-bar';li.appendChild(bar);li.tabIndex=0;li.setAttribute('role','button');
      li.addEventListener('click',function(){go(n);});li.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go(n);}});
      var b=document.createElement('button');b.type='button';b.textContent=n+1;b.setAttribute('aria-label',(HC_ES?'Paso ':'Step ')+(n+1));b.addEventListener('click',function(){go(n);});tabs.appendChild(b);return b;});
    function go(n){cur=n;steps.forEach(function(li,i){li.classList.toggle('is-on',i===n);btns[i].classList.toggle('on',i===n);var b=li.querySelector('.ps-bar');b.style.animation='none';b.offsetWidth;b.style.animation='';});
      imgs.forEach(function(im,i){im.classList.toggle('is-on',i===n);});var h=steps[n].querySelector('h3'),e=head&&head.querySelector('.eyebrow');cap.innerHTML='<small>0'+(n+1)+(e?' · '+e.textContent:'')+'</small><b>'+(h?h.textContent:'')+'</b>';clearTimeout(timer);if(!reduce)timer=setTimeout(tick,T);}
    function tick(){if(paused){timer=setTimeout(tick,500);return;}go((cur+1)%steps.length);}
    grid.addEventListener('mouseenter',function(){paused=true;sec.classList.add('ps-paused');});grid.addEventListener('mouseleave',function(){paused=false;sec.classList.remove('ps-paused');});
    go(0);
  });
})();
