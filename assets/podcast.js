(function(){
var grid=document.getElementById('pod-grid');if(!grid)return;
var SHOW=grid.dataset.show||'2538571',LANG=grid.dataset.lang||'en-US';
var T={play:grid.dataset.play||'Play episode',hide:grid.dataset.hide||'Hide player',nw:grid.dataset.new||'New'};
var PAGE=12,shown=PAGE,f='all',q='';
var more=document.querySelector('.pod-more'),empty=document.querySelector('.pod-empty');
function cards(){return [].slice.call(grid.querySelectorAll('.pod-card'));}
function apply(){var m=0;cards().forEach(function(c){var ok=(f==='all'||c.dataset.topic===f)&&(!q||c.dataset.q.indexOf(q)>-1);if(ok){m++;}c.hidden=!(ok&&m<=shown);});
 if(more)more.parentNode.hidden=m<=shown;if(empty)empty.hidden=m>0;}
document.querySelectorAll('.pod-f').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.pod-f').forEach(function(x){x.classList.remove('is-on');x.setAttribute('aria-pressed','false')});b.classList.add('is-on');b.setAttribute('aria-pressed','true');f=b.dataset.f;shown=PAGE;apply();});});
var inp=document.getElementById('pod-q'),t;if(inp)inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){q=inp.value.trim().toLowerCase();shown=PAGE;apply();},150);});
if(more)more.addEventListener('click',function(){shown+=PAGE;apply();});
grid.addEventListener('click',function(e){var b=e.target.closest('.pod-play');if(!b)return;var c=b.closest('.pod-card'),p=c.querySelector('.pod-player'),id=c.dataset.id;
 if(p.childNodes.length){p.innerHTML='';b.classList.remove('is-open');b.lastChild.textContent=T.play;return;}
 var d=document.createElement('div');d.id='buzzsprout-player-'+id;p.appendChild(d);var s=document.createElement('script');s.src='https://www.buzzsprout.com/'+SHOW+'/episodes/'+id+'.js?container_id=buzzsprout-player-'+id+'&player=small';p.appendChild(s);
 b.classList.add('is-open');b.lastChild.textContent=T.hide;});
apply();
fetch('https://rss.buzzsprout.com/'+SHOW+'.rss').then(function(r){return r.text()}).then(function(x){
 var doc=new DOMParser().parseFromString(x,'text/xml'),have={};cards().forEach(function(c){have[c.dataset.id]=1});
 var built=Date.parse(grid.dataset.built||0),items=[].slice.call(doc.querySelectorAll('item')).reverse(),added=0;
 items.forEach(function(it){var g=(it.querySelector('guid')||{}).textContent||'',id=(g.match(/(\d+)$/)||[])[1];if(!id||have[id])return;
  var title=it.querySelector('title').textContent,d=new Date(it.querySelector('pubDate').textContent);if(!(d.getTime()>built))return;
  var dur=(it.getElementsByTagName('itunes:duration')[0]||{}).textContent||'';var mins=dur?Math.max(1,Math.round(+dur/60)):'';
  var c=document.createElement('article');c.className='pod-card';c.dataset.topic='home';c.dataset.id=id;c.dataset.q=title.toLowerCase();
  var esc=function(s){var e=document.createElement('span');e.textContent=s;return e.innerHTML};
  c.innerHTML='<div class="pod-meta"><span class="pod-chip pod-c-home">'+T.nw+'</span><span>'+d.toLocaleDateString(LANG,{month:'short',day:'numeric',year:'numeric'})+(mins?' · '+mins+' min':'')+'</span></div><h3>'+esc(title)+'</h3><div class="pod-act"><button class="pod-play" type="button"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'+T.play+'</button></div><div class="pod-player"></div>';
  grid.insertBefore(c,grid.firstChild);added++;});
 if(added)apply();}).catch(function(){});
})();
