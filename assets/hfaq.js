/* Home Care Arizona FAQ hub v1 (2026-12-12, from Home Care Chicago v2): search, live count, topics, show more, a link for every question */
(function(){
var hub=document.querySelector('.faq-hub'),bar=hub&&hub.querySelector('.hf-bar');if(!bar)return;
var lang=(document.documentElement.lang||bar.dataset.lang||'en').slice(0,2),input=bar.querySelector('input'),count=bar.querySelector('.hf-count'),empty=hub.querySelector('.hf-empty');
var groups=[].slice.call(hub.querySelectorAll('.fh-group')),btns=[].slice.call(bar.querySelectorAll('.hf-chip'));
var LIMIT=groups.length>1?6:1e9,cat='all',open={};
function items(g){return[].slice.call(g.querySelectorAll('.faq-list>details'))}
function lbl(n){var a=n%10,b=n%100;switch(lang){
 case'es':return n+(n===1?' respuesta':' respuestas');
 case'pl':return n+(n===1?' odpowiedź':' odpowiedzi');
 case'ru':return n+(a===1&&b!==11?' ответ':a>=2&&a<=4&&(b<12||b>14)?' ответа':' ответов');
 case'ar':return n+(n>=3&&n<=10?' إجابات':' إجابة');
 case'fa':return n+' پاسخ';
 default:return n+(n===1?' answer':' answers')}}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[‌ـ]/g,'')}
var total=groups.reduce(function(n,g){return n+items(g).length},0);
btns.forEach(function(b){var g=b.dataset.cat==='all'?null:document.getElementById(b.dataset.cat),x=b.querySelector('b');if(x)x.textContent=g?items(g).length:total});
function run(){var q=norm(input.value.trim()),w=q?q.split(/\s+/):[],n=0,shown=0;
 groups.forEach(function(g){var on=cat==='all'||g.id===cat,full=!!q||cat!=='all'||open[g.id],c=0;
  items(g).forEach(function(d,i){if(!d._t)d._t=norm(d.textContent);
   var m=on&&w.every(function(x){return d._t.indexOf(x)>-1}),v=m&&(full||i<LIMIT);
   d.hidden=!v;if(m)n++;if(v){c++;shown++;if(q&&shown<=3)d.open=true}});
  var mb=g.querySelector('.hf-more');if(mb)mb.hidden=full||!on||items(g).length<=LIMIT;
  g.hidden=c===0});
 count.textContent=lbl(n);if(empty)empty.hidden=n>0}
function pick(id){cat=id;btns.forEach(function(x){x.setAttribute('aria-selected',String(x.dataset.cat===id))});run()}
bar.addEventListener('click',function(e){var b=e.target.closest('.hf-chip');if(!b)return;pick(b.dataset.cat);
 b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
 if(matchMedia('(max-width:1000px)').matches)setTimeout(function(){scrollTo({top:bar.getBoundingClientRect().top+scrollY-84,behavior:'smooth'})},180)});
hub.addEventListener('click',function(e){var b=e.target.closest('.hf-more');if(!b)return;var g=b.closest('.fh-group');open[g.id]=true;run();var d=items(g)[LIMIT];if(d)d.querySelector('summary').focus({preventScroll:true})});
input.addEventListener('input',run);
groups.forEach(function(g){items(g).forEach(function(d){d.addEventListener('toggle',function(){if(d.open&&d.id&&history.replaceState)history.replaceState(null,'','#'+d.id)})})});
function hash(){var id=decodeURIComponent(location.hash.slice(1));if(!id)return;
 if(btns.some(function(b){return b.dataset.cat===id})){pick(id);return}
 var d=document.getElementById(id);if(!d||d.tagName!=='DETAILS'||!hub.contains(d))return;
 var g=d.closest('.fh-group');input.value='';open[g.id]=true;pick('all');d.open=true;setTimeout(function(){d.scrollIntoView({block:'start'})},60)}
run();hash();addEventListener('hashchange',hash);
})();
