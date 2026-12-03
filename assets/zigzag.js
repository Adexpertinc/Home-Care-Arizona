/* Inner pages: photos alternate right / left down the page (desktop). */
(function(){
  function run(){
    if(innerWidth<900)return;
    var skip=/(svc-hero|trust|sp-svc|sp-rows|reviews|faq|cta|crf|bl-sec|post-sec|bl-related)/;
    var want='R';
    [].forEach.call(document.querySelectorAll('main > section'),function(sec){
      if(skip.test(sec.className))return;
      var sr=sec.getBoundingClientRect();
      var img=[].filter.call(sec.querySelectorAll('img'),function(i){var r=i.getBoundingClientRect();return r.width>150&&r.width<sr.width*0.7;})[0];
      if(!img)return;
      var side=function(){var r=img.getBoundingClientRect();return (r.left+r.right)/2>(sr.left+sr.right)/2?'R':'L';};
      if(side()!==want){
        var a=img,p;
        while(a&&a!==sec){p=a.parentElement;var d=getComputedStyle(p).display;
          if((d.indexOf('grid')>-1||d.indexOf('flex')>-1)&&p.children.length>1&&p.querySelector('h2,h3,p')&&!a.contains(p.querySelector('h2'))){
            var ar=a.getBoundingClientRect(),side2=[].some.call(p.children,function(c){if(c===a)return false;var cr=c.getBoundingClientRect();return cr.width>100&&Math.abs(cr.top-ar.top)<ar.height;});
            if(side2)break;}
          a=p;}
        if(a&&a!==sec&&p){
          if(getComputedStyle(p).display.indexOf('flex')>-1){p.style.flexDirection=getComputedStyle(p).flexDirection==='row-reverse'?'row':'row-reverse';}
          else{p.style.direction='rtl';[].forEach.call(p.children,function(c){c.style.direction='ltr';});}
          sec.classList.add('zz-flip');
        }
      }
      want=want==='R'?'L':'R';
    });
  }
  if(document.readyState==='complete')run();else addEventListener('load',run);
})();
