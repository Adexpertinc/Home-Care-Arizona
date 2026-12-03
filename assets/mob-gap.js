/* Phones: when two neighbouring sections share the same background, drop the second one's top padding so the gap stays 60px. */
(function(){function run(){var ss=[].slice.call(document.querySelectorAll('main > section'));ss.forEach(function(s){s.classList.remove('mob-same');});if(innerWidth>=900)return;
for(var i=1;i<ss.length;i++){var a=getComputedStyle(ss[i-1]),b=getComputedStyle(ss[i]);if(/hero|trust|cta/.test(ss[i].className)||/hero/.test(ss[i-1].className))continue;
if(a.backgroundColor===b.backgroundColor&&a.backgroundImage==='none'&&b.backgroundImage==='none')ss[i].classList.add('mob-same');}}
if(document.readyState==='complete')run();else addEventListener('load',run);addEventListener('resize',function(){clearTimeout(run.t);run.t=setTimeout(run,200);});})();
