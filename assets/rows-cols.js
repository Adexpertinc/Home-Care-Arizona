/* Services-at-home: balance boxes. 4 items with one long item: photo + 3 stacked, long item full width below (2 columns). */
(function(){
  [].forEach.call(document.querySelectorAll('section.sp-rows .nr-list'),function(list){
    var rows=[].filter.call(list.children,function(c){return c.classList.contains('nr-row');});
    if(rows.length<2)return;
    if(rows.length===3){var c3=document.createElement('div');c3.className='nr-col nr-col-r';rows.forEach(function(r){c3.appendChild(r);});list.appendChild(c3);list.classList.add('nr-cols','nr-featlay','nr-three');return;}
    if(rows.length===4){
      var lens=rows.map(function(r){return r.textContent.length;}),max=Math.max.apply(null,lens),i=lens.indexOf(max);
      var rest=lens.filter(function(_,k){return k!==i;}),avg=rest.reduce(function(a,b){return a+b;},0)/rest.length;
      if(max>avg*1.6){
        var feat=rows.splice(i,1)[0],col=document.createElement('div');col.className='nr-col nr-col-r';
        rows.forEach(function(r){col.appendChild(r);});list.appendChild(col);
        feat.classList.add('nr-feat');list.appendChild(feat);list.classList.add('nr-cols','nr-featlay');return;
      }
    }
    var extra=rows.length===5?rows.pop():null;
    var L=document.createElement('div'),R=document.createElement('div');L.className='nr-col nr-col-l';R.className='nr-col nr-col-r';
    rows.forEach(function(r,k){(k%2?R:L).appendChild(r);});
    list.appendChild(L);list.appendChild(R);if(extra)list.appendChild(extra);
    list.classList.add('nr-cols');
  });
})();
