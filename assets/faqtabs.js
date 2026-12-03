(function(){var nav=document.querySelector('.fh-nav');if(!nav)return;var links=[].slice.call(nav.querySelectorAll('a[href^="#"]')),map={};
function setTop(){var h=document.querySelector('header,.hdr,.site-header'),t=0;if(h){var p=getComputedStyle(h).position;if(p==='sticky'||p==='fixed')t=Math.round(h.getBoundingClientRect().height)}document.documentElement.style.setProperty('--fh-top',t+'px')}
setTop();addEventListener('resize',setTop);
links.forEach(function(a){var g=document.getElementById(a.getAttribute('href').slice(1));if(g)map[g.id]=a});
function on(id){links.forEach(function(a){a.classList.toggle('is-on',a===map[id])});var a=map[id];if(a&&nav.scrollWidth>nav.clientWidth){nav.scrollTo({left:a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2,behavior:'smooth'})}}
if(!('IntersectionObserver' in window))return;var cur=null;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.target.id!==cur){cur=e.target.id;on(cur)}})},{rootMargin:'-30% 0px -60% 0px'});
Object.keys(map).forEach(function(id){io.observe(document.getElementById(id))});
links.forEach(function(a){a.addEventListener('click',function(){on(a.getAttribute('href').slice(1))})});
})();
