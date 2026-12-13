/* Bottom call bar reveal v1 (2026-12-12, Sam): on phones the fixed Call / Get Started bar stays hidden while the hero's own
   Call / Get Started buttons are on screen, and slides up once they are off screen. Pages without hero buttons keep the bar. */
(function(){
var root=document.documentElement,bar=document.querySelector('.sticky-call');
function ready(){root.classList.add('sc-ready')}
if(!bar){ready();return}
var h1=document.querySelector('main h1'),hero=h1&&h1.closest('section'),call=hero&&hero.querySelector('a.btn[href^="tel:"]');
var group=call&&(call.closest('.btns')||call);
if(!group||!('IntersectionObserver' in window)){ready();return}
new IntersectionObserver(function(e){document.body.classList.toggle('sc-hide',e[e.length-1].isIntersecting);ready()},{threshold:0}).observe(group);
})();
