/* Entrance animation like the v5 design: headings and cards rise in as they scroll into view. Off for reduced motion. */
(function(){
  if (!('animate' in Element.prototype) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var list=[],seen=new Set();
  function add(el,d){ if(el && !seen.has(el)){ seen.add(el); list.push([el,d]); } }
  var groups='.card-grid,.steps,.rev-grid,.area-links,.faq-list,.trust ul,.why-grid,.vx-grid';
  document.querySelectorAll('main h2').forEach(function(h){ if(!h.closest(groups) && !h.closest('.crf-card')) add(h.parentElement,0); });
  document.querySelectorAll('main .crf-card, main .pfc-in, main .rich, main .dir-in, main .cta-in').forEach(function(el){ add(el,120); });
  document.querySelectorAll(groups).forEach(function(g){ [].slice.call(g.children).forEach(function(c,i){ add(c,Math.min(i,8)*85); }); });
  var vh=innerHeight||document.documentElement.clientHeight;
  function run(el,d){ try{ el.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{duration:760,delay:d,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}); }catch(e){} }
  var below=[];
  list.forEach(function(x){ if(x[0].getBoundingClientRect().top<vh) run(x[0],x[1]); else below.push(x); });
  if(!('IntersectionObserver' in window)) return;
  var delays=new Map(below);
  var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ io.unobserve(en.target); run(en.target,delays.get(en.target)||0); } }); },{threshold:.05});
  below.forEach(function(x){ io.observe(x[0]); });
})();
