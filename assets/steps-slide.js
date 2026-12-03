/* Getting started: clicking a step, a number, or every 6s shows its photo. Pauses on hover. */
(function(){
  var sec=document.querySelector('main .band.process'); if(!sec) return;
  var list=sec.querySelector('.steps'), head=sec.querySelector('.sec-head'); if(!list) return;
  var steps=[].slice.call(list.children);
  var pics=[['/images/gen/g779.webp','An adult son making a phone call at the kitchen table with a notepad, an elderly parent seated beside them'],['/images/gen/g780.webp','A care coordinator in a plain heather gray polo visiting an older Native American man with gray hair in a ponytail at home, sitting together and takin'],['/images/gen/g781.webp','A care coordinator in a plain light blue polo and an older Black man with a gray goatee looking over a printed care plan together at the dining table'],['/images/gen/g782.webp','A caregiver in a plain teal polo arriving at the front door of a single-story Arizona home with a tote bag, warmly greeted by an older Hispanic woman ']];
  var grid=document.createElement('div'); grid.className='ps-grid';
  var copy=document.createElement('div'); copy.className='ps-copy';
  list.parentNode.insertBefore(grid,list); grid.appendChild(copy);
  if(head) copy.appendChild(head); copy.appendChild(list);
  var side=document.createElement('div'); side.className='ps-side';
  side.innerHTML='<div class="ps-stage"><span class="ps-frame" aria-hidden="true"></span><div class="ps-media"></div></div><div class="ps-tabs" role="group" aria-label="Choose a step"></div>';
  var media=side.querySelector('.ps-media'), tabs=side.querySelector('.ps-tabs');
  var imgs=pics.map(function(p){var i=new Image();i.src=p[0];i.alt=p[1];i.decoding='async';media.appendChild(i);return i;});
  var cap=document.createElement('div'); cap.className='ps-cap'; cap.setAttribute('aria-hidden','true'); media.appendChild(cap);
  grid.appendChild(side);
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, T=6000, cur=0, timer, paused=false;
  sec.style.setProperty('--ps-t',T+'ms');
  var btns=steps.map(function(li,n){
    var bar=document.createElement('span'); bar.className='ps-bar'; li.appendChild(bar);
    li.tabIndex=0; li.setAttribute('role','button');
    li.addEventListener('click',function(){go(n);});
    li.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go(n);}});
    var b=document.createElement('button'); b.type='button'; b.textContent=n+1; b.setAttribute('aria-label','Step '+(n+1));
    b.addEventListener('click',function(){go(n);}); tabs.appendChild(b); return b;
  });
  function go(n){
    cur=n;
    steps.forEach(function(li,i){li.classList.toggle('is-on',i===n);li.setAttribute('aria-pressed',i===n);btns[i].classList.toggle('on',i===n);
      var b=li.querySelector('.ps-bar'); b.style.animation='none'; b.offsetWidth; b.style.animation='';});
    imgs.forEach(function(im,i){im.classList.toggle('is-on',i===n);});
    var h=steps[n].querySelector('h3'), e=head&&head.querySelector('.eyebrow');
    cap.innerHTML='<small>0'+(n+1)+' · '+(e?e.textContent:'')+'</small><b>'+(h?h.textContent:'')+'</b>';
    clearTimeout(timer); if(!reduce) timer=setTimeout(tick,T);
  }
  function tick(){ if(paused){timer=setTimeout(tick,500);return;} go((cur+1)%steps.length); }
  grid.addEventListener('mouseenter',function(){paused=true;sec.classList.add('ps-paused');});
  grid.addEventListener('mouseleave',function(){paused=false;sec.classList.remove('ps-paused');});
  go(0);
})();
/* Phones: each step gets its own photo above its text; no waiting for the slider */
(function(){var sec=document.querySelector('main .band.process');if(!sec)return;
  var pics=['/images/real/step1.jpg','/images/real/step2.jpg','/images/real/step3.jpg'];
  [].slice.call(sec.querySelectorAll('.steps>li')).forEach(function(li,i){if(!pics[i]||li.querySelector('.ps-mimg'))return;
    var f=document.createElement('span');f.className='ps-mimg';f.setAttribute('aria-hidden','true');
    var im=new Image();im.src=pics[i];im.alt='';im.loading='lazy';im.decoding='async';f.appendChild(im);li.insertBefore(f,li.firstChild);});})();
