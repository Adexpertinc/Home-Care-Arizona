(function(){
function setBg(f,img){try{f.style.setProperty('--fp','url("'+img.currentSrc.replace(/"/g,'')+'")')}catch(e){}}
function center(){document.querySelectorAll('.nr-center').forEach(function(f){var i=f.querySelector('img');if(i){if(i.complete)setBg(f,i);i.addEventListener('load',function(){setBg(f,i)})}})}
function steps(){document.querySelectorAll('.ps-media').forEach(function(f){
 function sync(){var on=f.querySelector('img.is-on')||f.querySelector('img');if(on)setBg(f,on)}
 sync();
 var mo=new MutationObserver(sync);mo.observe(f,{subtree:true,attributes:true,attributeFilter:['class','src'],childList:true});
 f.querySelectorAll('img').forEach(function(i){i.addEventListener('load',sync)});
})}
function go(){center();steps()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
