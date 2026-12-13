/* Area checker v1 (2026-12-12, Sam; from the Home Care Chicago office finder): ZIP, city, street address or "use my location"
   -> are you in our service area, how far from the Peoria office (Google driving miles and time), and a drawn driving route.
   ZIP and city work in the browser with no key; address search, driving times and the route use the Google key in data-gkey. */
(function(){
var root=document.getElementById('check-area');if(!root)return;
var D={"office":{"name":"Peoria","addr":"9163 W Union Hills Dr, Suite 114, Peoria, AZ 85382","lat":33.6510372,"lng":-112.2556455},"zips":{"85003":[33.4505,-112.0783],"85004":[33.4516,-112.0699],"85006":[33.4652,-112.0488],"85007":[33.4465,-112.0903],"85008":[33.4639,-111.9878],"85009":[33.4445,-112.1287],"85012":[33.5076,-112.071],"85013":[33.5111,-112.0847],"85014":[33.5072,-112.0577],"85015":[33.5086,-112.1021],"85016":[33.5102,-112.0317],"85017":[33.5088,-112.1231],"85018":[33.5198,-111.9936],"85019":[33.5115,-112.1433],"85020":[33.5661,-112.0556],"85021":[33.5611,-112.0949],"85022":[33.6271,-112.0492],"85023":[33.6341,-112.0932],"85024":[33.6896,-112.0447],"85026":[33.4489,-111.9735],"85027":[33.6775,-112.1023],"85028":[33.5816,-112.0081],"85029":[33.5954,-112.1098],"85031":[33.494,-112.1669],"85032":[33.6259,-112.0025],"85033":[33.4936,-112.214],"85034":[33.4304,-112.0147],"85035":[33.4717,-112.1954],"85037":[33.4867,-112.2683],"85040":[33.4056,-112.0255],"85041":[33.387,-112.1096],"85042":[33.3555,-112.0522],"85043":[33.4331,-112.1972],"85044":[33.3397,-112.0062],"85045":[33.2989,-112.1059],"85048":[33.302,-112.0289],"85050":[33.6874,-111.9989],"85051":[33.5588,-112.1325],"85053":[33.6296,-112.1318],"85054":[33.681,-111.9449],"85083":[33.7454,-112.1746],"85085":[33.7526,-112.0902],"85086":[33.8225,-112.1303],"85087":[33.925,-112.1489],"85118":[33.357,-111.3631],"85119":[33.3868,-111.5082],"85120":[33.3869,-111.5617],"85121":[33.1372,-111.9143],"85122":[32.9167,-111.748],"85123":[32.7131,-111.6784],"85128":[32.9628,-111.5098],"85138":[33.0177,-111.9913],"85139":[32.9239,-112.2067],"85140":[33.2481,-111.4892],"85142":[33.1924,-111.6659],"85143":[33.156,-111.5198],"85147":[33.0978,-111.7248],"85172":[32.9048,-111.9555],"85173":[33.2683,-111.1365],"85191":[32.985,-111.4469],"85193":[32.8133,-111.8404],"85194":[32.9011,-111.628],"85201":[33.4335,-111.8504],"85202":[33.3798,-111.875],"85203":[33.4504,-111.8029],"85204":[33.3957,-111.7866],"85205":[33.4332,-111.7136],"85206":[33.3974,-111.7165],"85207":[33.4533,-111.6367],"85208":[33.4024,-111.6321],"85209":[33.3783,-111.6344],"85210":[33.3897,-111.8435],"85212":[33.3206,-111.6308],"85213":[33.4484,-111.7662],"85215":[33.5119,-111.5794],"85224":[33.3235,-111.8762],"85225":[33.3178,-111.8305],"85226":[33.2751,-111.9251],"85233":[33.3524,-111.8126],"85234":[33.3655,-111.7397],"85236":[33.3229,-111.7196],"85248":[33.2149,-111.8664],"85249":[33.2271,-111.7997],"85250":[33.5271,-111.8894],"85251":[33.4945,-111.9207],"85253":[33.5442,-111.9588],"85254":[33.6146,-111.9497],"85255":[33.6682,-111.8225],"85256":[33.5006,-111.8351],"85257":[33.4632,-111.9138],"85258":[33.5579,-111.8929],"85259":[33.601,-111.8095],"85260":[33.6081,-111.8892],"85262":[33.858,-111.8051],"85263":[33.9331,-111.5595],"85264":[33.6878,-111.4874],"85266":[33.7624,-111.9191],"85268":[33.6067,-111.737],"85281":[33.4274,-111.934],"85282":[33.394,-111.9329],"85283":[33.3646,-111.9316],"85284":[33.3383,-111.9339],"85286":[33.2723,-111.8339],"85295":[33.3053,-111.7365],"85296":[33.3323,-111.7498],"85297":[33.2806,-111.7333],"85298":[33.2398,-111.7282],"85301":[33.5337,-112.1785],"85302":[33.5681,-112.1781],"85303":[33.534,-112.2208],"85304":[33.5945,-112.1795],"85305":[33.53,-112.2557],"85306":[33.6236,-112.1753],"85307":[33.5304,-112.31],"85308":[33.6604,-112.185],"85309":[33.5356,-112.3764],"85310":[33.701,-112.1581],"85320":[33.8356,-113.2322],"85322":[33.1591,-112.872],"85323":[33.4192,-112.3269],"85324":[34.1216,-112.0379],"85326":[33.2292,-112.5829],"85329":[33.4318,-112.2964],"85331":[33.8842,-111.9396],"85332":[34.2071,-112.921],"85335":[33.5854,-112.3268],"85337":[32.9755,-112.8658],"85338":[33.373,-112.4108],"85339":[33.2409,-112.1427],"85340":[33.5164,-112.4236],"85342":[33.9445,-112.4513],"85343":[33.3378,-112.6909],"85345":[33.5723,-112.2481],"85351":[33.6058,-112.2841],"85353":[33.4175,-112.277],"85354":[33.4089,-113.0701],"85355":[33.5746,-112.4529],"85357":[34.0207,-113.4507],"85361":[33.7523,-112.6294],"85362":[34.2855,-112.8432],"85363":[33.585,-112.3049],"85373":[33.6692,-112.3003],"85374":[33.6449,-112.395],"85375":[33.6714,-112.3572],"85377":[33.8232,-111.9133],"85378":[33.6446,-112.3199],"85379":[33.6021,-112.374],"85381":[33.6091,-112.2303],"85382":[33.6556,-112.2476],"85383":[33.7984,-112.3052],"85387":[33.7092,-112.4467],"85388":[33.6024,-112.4321],"85390":[33.9036,-112.8757],"85392":[33.4766,-112.3094],"85395":[33.485,-112.4059],"85396":[33.5365,-112.7025],"85541":[34.2233,-111.3473],"85544":[34.3836,-111.4773],"85545":[33.5652,-111.1404],"85553":[33.7938,-111.2235],"86301":[34.5981,-112.4202],"86303":[34.4971,-112.4326],"86313":[34.5542,-112.4529],"86314":[34.5983,-112.3307],"86315":[34.674,-112.2891],"86322":[34.4723,-111.8076],"86326":[34.6986,-112.0138],"86327":[34.5568,-112.1109],"86329":[34.4859,-112.2766],"86332":[34.304,-112.6179],"86333":[34.323,-112.082],"86338":[34.573,-112.7575],"86343":[34.1927,-112.3195]},"towns":{"Aguila":[33.9374,-113.1673],"Ak-Chin Village":[33.0196,-112.0809],"Anthem":[33.8468,-112.127],"Apache Junction":[33.3828,-111.5405],"Arizona City":[32.7509,-111.6705],"Arlington":[33.3346,-112.7747],"Avondale":[33.3132,-112.3289],"Beaver Valley":[34.3429,-111.2999],"Black Canyon City":[34.0714,-112.1224],"Blackwater":[33.0396,-111.5799],"Buckeye":[33.4316,-112.6416],"Cactus Forest":[32.9578,-111.3169],"Camp Verde":[34.5694,-111.857],"Carefree":[33.8232,-111.9133],"Casa Blanca":[33.1155,-111.9081],"Casa Grande":[32.9069,-111.7635],"Cave Creek":[33.8362,-111.9821],"Chandler":[33.2828,-111.8518],"Chuichu":[32.7403,-111.7822],"Circle City":[33.8149,-112.581],"Citrus Park":[33.5336,-112.4463],"Congress":[34.1534,-112.8656],"Coolidge":[32.9336,-111.5236],"Cordes Lakes":[34.3103,-112.1073],"Deer Creek":[34.0688,-111.3518],"Dewey-Humboldt":[34.5174,-112.2497],"East Verde Estates":[34.2983,-111.3646],"El Mirage":[33.5902,-112.3271],"Eloy":[32.7413,-111.594],"Florence":[33.0694,-111.414],"Flowing Springs":[34.3093,-111.3347],"Fountain Hills":[33.6078,-111.7384],"Freedom Acres":[34.3199,-111.3052],"Geronimo Estates":[34.3691,-111.3618],"Gila Bend":[32.9662,-112.7155],"Gila Crossing":[33.273,-112.1627],"Gilbert":[33.3103,-111.7431],"Gisela":[34.1018,-111.288],"Glendale":[33.5331,-112.1899],"Gold Canyon":[33.3639,-111.423],"Goodyear":[33.254,-112.3665],"Goodyear Village":[33.1973,-111.8723],"Guadalupe":[33.3665,-111.9632],"Jakes Corner":[34.0082,-111.3202],"Komatke":[33.2968,-112.1625],"Lake Montezuma":[34.6369,-111.8009],"Litchfield Park":[33.5018,-112.3595],"Lower Santan Village":[33.1428,-111.7853],"Maricopa":[33.0419,-111.9993],"Maricopa Colony":[33.3626,-112.2268],"Mayer":[34.4233,-112.2407],"Mesa":[33.4006,-111.7165],"Mesa del Caballo":[34.2859,-111.2952],"Morristown":[33.8559,-112.6129],"New River":[33.8826,-112.0861],"Oxbow Estates":[34.1803,-111.343],"Paradise Valley":[33.5522,-111.9613],"Payson":[34.2438,-111.319],"Peeples Valley":[34.2772,-112.7653],"Peoria":[33.7862,-112.308],"Phoenix":[33.5722,-112.0901],"Pine":[34.3803,-111.4605],"Prescott":[34.5922,-112.4467],"Prescott Valley":[34.5979,-112.3185],"Queen Creek":[33.2394,-111.6133],"Queen Valley":[33.283,-111.305],"Rio Verde":[33.7266,-111.6758],"Roosevelt":[33.6574,-111.1271],"Roosevelt Estates":[33.6202,-110.9998],"Round Valley":[34.1878,-111.3018],"Rye":[34.0978,-111.3543],"Sacate Village":[33.1399,-111.9776],"Sacaton":[33.0775,-111.7629],"Sacaton Flats Village":[33.0566,-111.661],"St. Johns":[33.3085,-112.1974],"Santa Cruz":[33.2327,-112.1594],"San Tan Valley":[33.1786,-111.5628],"Scottsdale":[33.6843,-111.8614],"Spring Valley":[34.3452,-112.1592],"Stanfield":[32.8794,-111.9628],"Star Valley":[34.2547,-111.2207],"Stotonic Village":[33.1532,-111.817],"Strawberry":[34.3909,-111.5027],"Sun City":[33.6155,-112.2831],"Sun City West":[33.6714,-112.3572],"Sun Lakes":[33.215,-111.87],"Sunwest":[33.651,-113.4091],"Superior":[33.2716,-111.1242],"Surprise":[33.6708,-112.4525],"Sweet Water Village":[33.12,-111.8379],"Tempe":[33.3884,-111.9318],"Theba":[32.9182,-112.8898],"Tolleson":[33.4484,-112.256],"Tonopah":[33.488,-112.9308],"Tonto Basin":[33.8433,-111.3016],"Upper Santan Village":[33.1164,-111.7442],"Vaiva Vo":[32.7167,-111.9269],"Verde Village":[34.7119,-111.9941],"Wet Camp Village":[33.1412,-111.9017],"Whispering Pines":[34.3727,-111.2812],"Wickenburg":[33.9858,-112.7683],"Wilhoit":[34.4082,-112.6156],"Williamson":[34.7083,-112.5337],"Wintersburg":[33.4196,-112.8676],"Wittmann":[33.775,-112.5251],"Yarnell":[34.2282,-112.7629],"Youngtown":[33.585,-112.3049],"Deer Valley":[33.6775,-112.1023],"Laveen":[33.2409,-112.1427]},"served":["Anthem","Avondale","Chandler","Deer Valley","El Mirage","Gilbert","Glendale","Goodyear","Laveen","Litchfield Park","Mesa","Peoria","Phoenix","Queen Creek","Scottsdale","Sun City","Sun City West","Surprise","Tempe","Tolleson","Youngtown"],"pages":{"Avondale":"/areas/avondale/","Glendale":"/areas/glendale/","Goodyear":"/areas/goodyear/","Peoria":"/areas/peoria/","Sun City":"/areas/sun-city/","Sun City West":"/areas/sun-city-west/","Surprise":"/areas/surprise/"},"poly":[[-113.334,32.505],[-112.203,32.505],[-112.203,33.205],[-111.58,33.205],[-111.58,33.47],[-111.49,33.47],[-111.45,33.95],[-111.72,34.04],[-112.75,34.04],[-113.334,33.38]]};
var ES=(document.documentElement.lang||'').slice(0,2)==='es';
var KEY=(root.dataset.gkey||'').trim(),PHONE='+16025369000',PH='(602) 536-9000',O=D.office;
var L=ES?{yesT:'Sí, atendemos {t}.',yesA:'Sí, {t} está en nuestra zona de servicio del condado de Maricopa.',conf:'Llame al <a href="tel:'+PHONE+'">'+PH+'</a> para confirmar que un cuidador puede llegar los días que necesita.',
 out:'{t} parece estar fuera del condado de Maricopa, donde ofrecemos cuidado. Llame al <a href="tel:'+PHONE+'">'+PH+'</a> y le diremos si un cuidador puede llegar a su casa.',
 page:'Cuidado en casa en {t}',office:'Nuestra oficina en Peoria',hrs:'Lunes a viernes, 8:30 AM a 5:00 PM',drive:'en carro · {m} min',line:'en línea recta',route:'Ruta',dir:'Indicaciones',call:'Llamar',
 from:'Distancia desde <b>{t}</b>',rk:'Ruta en carro',rto:'Desde <b>{t}</b><br>hasta <b>nuestra oficina en Peoria</b>',min:'min',steps:'{n} pasos',open:'Abrir en Google Maps',arr:'Llegada a nuestra oficina en Peoria',cont:'Continúe',
 pick:'Elija su dirección de la lista o pruebe con su código postal.',tryz:'Pruebe con su código postal de 5 dígitos o su ciudad, por ejemplo 85382 o Glendale.',nozip:'No encontramos el código postal {z} cerca de nuestra zona. Llame al <a href="tel:'+PHONE+'">'+PH+'</a> y le diremos si atendemos su zona.',
 noaddr:'No pudimos encontrar esa dirección. Pruebe con su código postal.',geo0:'Su navegador no puede compartir su ubicación. Pruebe con su código postal.',geo1:'Buscando su ubicación…',geo2:'No pudimos obtener su ubicación. Permita el acceso a la ubicación o escriba su código postal.',
 me:'Mi ubicación actual',you:'su ubicación',youL:'Usted',zip:'el código postal {z}',ph:'Código postal, ciudad o dirección',pg:'Con tecnología de Google',live:'Distancia a nuestra oficina: {d} millas.'}
:{yesT:'Yes, we serve {t}.',yesA:'Yes, {t} is in our Maricopa County service area.',conf:'Call <a href="tel:'+PHONE+'">'+PH+'</a> to confirm a caregiver can reach you on the days you need.',
 out:'{t} looks outside Maricopa County, where we provide care. Call <a href="tel:'+PHONE+'">'+PH+'</a> and we will tell you if a caregiver can reach you.',
 page:'Home care in {t}',office:'Our office in Peoria',hrs:'Mon to Fri, 8:30 AM to 5:00 PM',drive:'drive · {m} min',line:'straight line',route:'Route',dir:'Directions',call:'Call',
 from:'Distance from <b>{t}</b>',rk:'Driving route',rto:'From <b>{t}</b><br>to <b>our Peoria office</b>',min:'min',steps:'{n} steps',open:'Open in Google Maps',arr:'Arrive at our Peoria office',cont:'Continue',
 pick:'Pick your address from the list, or try your ZIP code.',tryz:'Try your 5-digit ZIP code or your city, for example 85382 or Glendale.',nozip:'We could not find ZIP {z} near our service area. Call <a href="tel:'+PHONE+'">'+PH+'</a> and we will tell you if we serve your area.',
 noaddr:'We could not look up that address. Try your ZIP code instead.',geo0:'Your browser cannot share your location. Try your ZIP code.',geo1:'Finding your location…',geo2:'We could not get your location. Allow location access, or type your ZIP code.',
 me:'My current location',you:'your location',youL:'You',zip:'ZIP {z}',ph:'ZIP code, city or street address',pg:'Powered by Google',live:'Distance to our office: {d} miles.'};
function tr(s,o){return s.replace(/\{(\w)\}/g,function(_,k){return o[k]})}
var form=root.querySelector('.of-form'),input=root.querySelector('#of-q'),list=root.querySelector('.of-sug'),out=root.querySelector('.of-results'),
    note=root.querySelector('.of-note'),geoBtn=root.querySelector('.of-geo'),live=root.querySelector('.of-live');
if(KEY)input.placeholder=L.ph;
var towns=Object.keys(D.towns).sort(),act=-1,sugs=[],gReady=null,token=null,last=null;
function mi(a,b,c,d){var R=3958.8,r=Math.PI/180,p=(c-a)*r,l=(d-b)*r,x=Math.sin(p/2)*Math.sin(p/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(l/2)*Math.sin(l/2);return 2*R*Math.asin(Math.sqrt(x))}
function inside(lat,lng){var p=D.poly,c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1];if(((yi>lat)!==(yj>lat))&&(lng<(xj-xi)*(lat-yi)/(yj-yi)+xi))c=!c}return c}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[.,]/g,' ').replace(/\b(az|arizona|usa|us)\b/g,' ').replace(/\s+/g,' ').trim()}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function findTown(q){var n=norm(q);if(!n)return null;for(var i=0;i<towns.length;i++)if(norm(towns[i])===n)return towns[i];return null}
function served(t){if(!t)return null;var n=norm(t);for(var i=0;i<D.served.length;i++)if(norm(D.served[i])===n)return D.served[i];return null}
function localSug(q){var n=norm(q);if(n.length<2||/^\d/.test(n))return[];return towns.filter(function(t){var x=norm(t);return x.indexOf(n)===0||x.indexOf(' '+n)>-1})
 .sort(function(a,b){return(served(b)?1:0)-(served(a)?1:0)}).slice(0,6).map(function(t){return{type:'town',label:t,sub:'Arizona'}})}
function showSug(arr){sugs=arr;act=-1;
 if(!arr.length){list.hidden=true;input.setAttribute('aria-expanded','false');return}
 list.innerHTML=arr.map(function(s,i){return '<li role="option" id="of-o'+i+'" data-i="'+i+'"><span class="of-sic of-'+s.type+'" aria-hidden="true"></span><span><b>'+esc(s.label)+'</b>'+(s.sub?'<small>'+esc(s.sub)+'</small>':'')+'</span></li>'}).join('')+(arr.some(function(s){return s.type==='addr'})?'<li class="of-pg" aria-hidden="true">'+L.pg+'</li>':'');
 list.hidden=false;input.setAttribute('aria-expanded','true')}
function mark(i){[].forEach.call(list.querySelectorAll('[role=option]'),function(li,n){li.classList.toggle('on',n===i)});act=i;if(i>-1)input.setAttribute('aria-activedescendant','of-o'+i);else input.removeAttribute('aria-activedescendant')}
var timer;
input.addEventListener('input',function(){clearTimeout(timer);var q=input.value.trim();var loc=localSug(q);showSug(loc);
 if(KEY&&q.length>=4&&!/^\d{5}$/.test(q)&&!findTown(q))timer=setTimeout(function(){gSuggest(q,loc)},250)});
input.addEventListener('keydown',function(e){if(list.hidden)return;var n=sugs.length;
 if(e.key==='ArrowDown'){e.preventDefault();mark((act+1)%n)}else if(e.key==='ArrowUp'){e.preventDefault();mark((act-1+n)%n)}
 else if(e.key==='Escape'){showSug([])}else if(e.key==='Enter'&&act>-1){e.preventDefault();choose(sugs[act])}});
list.addEventListener('mousedown',function(e){var li=e.target.closest('[role=option]');if(li){e.preventDefault();choose(sugs[+li.dataset.i])}});
input.addEventListener('blur',function(){setTimeout(function(){showSug([])},150)});
input.addEventListener('focus',function(){if(KEY)loadG().catch(function(){gReady=null})});
function loadG(){if(gReady)return gReady;gReady=new Promise(function(res,rej){
 if(window.google&&google.maps&&google.maps.importLibrary)return res();
 window.__acG=function(){res()};var s=document.createElement('script');
 s.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(KEY)+'&v=weekly&loading=async&language='+(ES?'es':'en')+'&region=US&callback=__acG';s.async=true;s.onerror=function(){gReady=null;rej()};document.head.appendChild(s)});
 return gReady}
function gPlaces(){return loadG().then(function(){return google.maps.importLibrary('places')})}
function gSuggest(q,loc){gPlaces().then(function(P){if(!token)token=new P.AutocompleteSessionToken();
 return P.AutocompleteSuggestion.fetchAutocompleteSuggestions({input:q,sessionToken:token,includedRegionCodes:['us'],locationBias:{center:{lat:O.lat,lng:O.lng},radius:50000}})})
 .then(function(r){if(input.value.trim()!==q)return;var g=(r.suggestions||[]).filter(function(s){return s.placePrediction}).slice(0,5).map(function(s){var p=s.placePrediction;
   return{type:'addr',label:p.mainText?p.mainText.toString():p.text.toString(),sub:p.secondaryText?p.secondaryText.toString():'',pred:p,full:p.text.toString()}});
  showSug(loc.concat(g))}).catch(function(){})}
function cityOf(addr){var m=String(addr||'').match(/,\s*([^,]+),\s*AZ\b/);return m?m[1].trim():null}
function choose(s){showSug([]);
 if(s.type==='town'){input.value=s.label;var c=D.towns[s.label];run({lat:c[0],lng:c[1],label:s.label,origin:s.label+', AZ',town:s.label,method:'town'});return}
 input.value=s.full;var pl=s.pred.toPlace();
 pl.fetchFields({fields:['location','formattedAddress']}).then(function(){token=null;var fa=pl.formattedAddress||s.full;
  run({lat:pl.location.lat(),lng:pl.location.lng(),label:fa,origin:fa,town:cityOf(fa),method:'address',drive:true})})
 .catch(function(){say(L.noaddr)})}
form.addEventListener('submit',function(e){e.preventDefault();var q=input.value.trim();showSug([]);if(!q){input.focus();return}
 var z=q.match(/\b(\d{5})\b/);
 if(z&&(!KEY||/^\s*\d{5}(-\d{4})?\s*$/.test(q))){
  var c=D.zips[z[1]];if(!c){say(tr(L.nozip,{z:esc(z[1])}),true);return}
  run({lat:c[0],lng:c[1],label:tr(L.zip,{z:z[1]}),origin:z[1],method:'zip'});return}
 var t=findTown(q)||(localSug(q)[0]||{}).label;
 if(t&&(findTown(q)||!KEY)){input.value=t;var c2=D.towns[t];run({lat:c2[0],lng:c2[1],label:t,origin:t+', AZ',town:t,method:'town'});return}
 if(KEY){say(L.pick);input.dispatchEvent(new Event('input'));return}
 say(L.tryz)});
geoBtn.addEventListener('click',function(){if(!navigator.geolocation){say(L.geo0);return}
 geoBtn.classList.add('busy');say(L.geo1);
 navigator.geolocation.getCurrentPosition(function(p){geoBtn.classList.remove('busy');input.value=L.me;
  run({lat:p.coords.latitude,lng:p.coords.longitude,label:L.you,origin:p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5),method:'geolocation',drive:true})},
  function(){geoBtn.classList.remove('busy');say(L.geo2)},{enableHighAccuracy:false,timeout:10000,maximumAge:600000})});
[].forEach.call(root.querySelectorAll('.of-try'),function(b){b.addEventListener('click',function(){input.value=b.textContent;form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{cancelable:true}))})});
function say(t,html){note.hidden=false;note[html?'innerHTML':'textContent']=t;out.hidden=true;if(box)box.hidden=true}
function dirUrl(origin){return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(origin)+'&destination='+encodeURIComponent('Home Care Powered by AUAF, '+O.addr)+'&travelmode=driving'}
function fmt(n){return n<10?n.toFixed(1):Math.round(n)}
function pageFor(t){var p=t&&D.pages[t];return p?(ES?'/es'+p:p):null}
function run(f){last=f;if(KEY)f.drive=true;f.d=mi(f.lat,f.lng,O.lat,O.lng);render(f);
 try{(window.dataLayer=window.dataLayer||[]).push({event:'area_checker_search',checker_method:f.method,checker_in_area:inside(f.lat,f.lng)?'yes':'no',checker_miles:Math.round(f.d*10)/10,checker_zip:f.method==='zip'?f.origin:''})}catch(e){}
 if(f.drive&&KEY)route(f)}
function render(f,dr){var sv=served(f.town),inA=inside(f.lat,f.lng),name=sv||f.town||f.label,pg=pageFor(sv);
 var ok=!!sv||inA,v=sv?tr(L.yesT,{t:esc(sv)}):inA?tr(L.yesA,{t:esc(f.method==='address'||f.method==='geolocation'?(f.town||L.you):name)}):tr(L.out,{t:esc(f.town||f.label)});
 note.hidden=true;
 out.innerHTML='<div class="ac-verdict '+(ok?'is-yes':'is-no')+'"><span class="ac-vi" aria-hidden="true">'+(ok?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg viewBox="0 0 24 24"><path d="M12 7v6M12 17h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>')+'</span><div><p class="ac-v">'+v+'</p>'+
  (ok?'<p class="ac-c">'+L.conf+'</p>':'')+(pg?'<a class="ac-pg" href="'+pg+'">'+tr(L.page,{t:esc(sv)})+' →</a>':'')+'</div></div>'+
  '<p class="of-sum">'+tr(L.from,{t:esc(f.label)})+'</p><ol class="of-list"><li class="of-card is-near">'+
  '<div class="of-top"><span class="of-name">'+L.office+'</span><span class="of-dist"><b>'+(dr?fmt(dr.mi):fmt(f.d))+' mi</b><small>'+(dr?tr(L.drive,{m:dr.min}):L.line)+'</small></span></div>'+
  '<p class="of-addr">'+esc(O.addr)+'</p><p class="of-hrs">'+L.hrs+'</p>'+
  '<div class="of-btns">'+(KEY?'<button type="button" class="of-b of-rt">'+L.route+'</button>':'')+'<a class="of-b of-dir" href="'+dirUrl(f.origin)+'" target="_blank" rel="noopener">'+L.dir+'</a><a class="of-b of-call" href="tel:'+PHONE+'">'+L.call+'</a></div></li></ol>';
 out.hidden=false;live.textContent=tr(L.live,{d:fmt(dr?dr.mi:f.d)});
 if(!dr&&matchMedia('(max-width:760px)').matches)setTimeout(function(){out.scrollIntoView({behavior:'smooth',block:'start'})},60)}
/* drawn route (Google key only) */
var MAPID=root.dataset.mapid||'DEMO_MAP_ID',box=root.querySelector('.of-route'),mapEl=root.querySelector('.of-map'),panel=root.querySelector('.of-rpanel'),map=null,lines=[],youM=null,offM=null,anim=0,cur=null;
var ICON={LEFT:'M14 7H9a4 4 0 0 0-4 4v6M9 3L5 7l4 4',RIGHT:'M10 7h5a4 4 0 0 1 4 4v6M15 3l4 4-4 4',STRAIGHT:'M12 20V5M7 10l5-5 5 5',UTURN:'M8 20V9a4 4 0 0 1 8 0v4M12 10l4 4 4-4',RAMP:'M8 20V12l8-7M11 5h5v5',ROUND:'M12 20v-5M12 15a4 4 0 1 0-4-4M8 11l-3-1M8 11l1-3',DEST:'M6 21V4M6 4h11l-2.5 4L17 12H6'};
function icon(m){m=m||'';var k=/UTURN/.test(m)?'UTURN':/ROUNDABOUT/.test(m)?'ROUND':/RAMP|MERGE|FORK/.test(m)?'RAMP':/LEFT/.test(m)?'LEFT':/RIGHT/.test(m)?'RIGHT':'STRAIGHT';
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICON[k]+'"/></svg>'}
function pinEl(){var d=document.createElement('div');d.className='of-pin on';
 d.innerHTML='<span class="of-pin-b"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.5L12 5l8 6.5V20h-5.5v-5h-5v5H4z" fill="currentColor"/></svg></span><span class="of-pin-l">'+L.office+'</span>';return d}
function youEl(){var d=document.createElement('div');d.className='of-you';d.innerHTML='<span class="of-you-p"></span><span class="of-you-d"></span><span class="of-you-l">'+L.youL+'</span>';return d}
function ensureMap(){if(map)return Promise.resolve();return loadG().then(function(){return Promise.all([google.maps.importLibrary('maps'),google.maps.importLibrary('marker')])}).then(function(M){
 box.hidden=false;map=new M[0].Map(mapEl,{mapId:MAPID,center:{lat:O.lat,lng:O.lng},zoom:10,disableDefaultUI:true,zoomControl:true,gestureHandling:'cooperative',clickableIcons:false});
 offM=new M[1].AdvancedMarkerElement({map:map,position:{lat:O.lat,lng:O.lng},content:pinEl(),title:L.office,zIndex:10})})}
function route(f){if(!KEY||!box)return;cur=f;
 ensureMap().then(function(){return google.maps.importLibrary('routes')}).then(function(R){
  return R.Route.computeRoutes({origin:{lat:f.lat,lng:f.lng},destination:{lat:O.lat,lng:O.lng},travelMode:'DRIVING',fields:['path','distanceMeters','durationMillis','legs','viewport']})
   .then(function(res){if(cur!==f)return;var rt=res.routes&&res.routes[0];if(!rt)throw 0;
    render(f,{mi:rt.distanceMeters/1609.344,min:Math.max(1,Math.round(rt.durationMillis/60000))});draw(f,rt)})})
 .catch(function(){if(box&&!map)box.hidden=true})}
function draw(f,rt){box.hidden=false;
 google.maps.importLibrary('marker').then(function(M){if(youM)youM.map=null;youM=new M.AdvancedMarkerElement({map:map,position:{lat:f.lat,lng:f.lng},content:youEl(),title:L.youL,zIndex:20})});
 lines.forEach(function(l){l.setMap(null)});cancelAnimationFrame(anim);
 var path=rt.path.map(function(p){return{lat:p.lat,lng:p.lng}});
 var under=new google.maps.Polyline({map:map,path:[],strokeColor:'#ffffff',strokeOpacity:1,strokeWeight:10,zIndex:1});
 var top=new google.maps.Polyline({map:map,path:[],strokeColor:'#2460A7',strokeOpacity:1,strokeWeight:6,zIndex:2});lines=[under,top];
 if(rt.viewport)map.fitBounds(rt.viewport,matchMedia('(max-width:760px)').matches?{top:50,bottom:40,left:30,right:110}:{top:60,bottom:50,left:60,right:200});
 var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=null,T=Math.min(1600,400+path.length*12);
 function step(ts){if(!t0)t0=ts;var k=reduce?1:Math.min(1,(ts-t0)/T),n=Math.max(2,Math.ceil(path.length*(1-Math.pow(1-k,3))));var p=path.slice(0,n);under.setPath(p);top.setPath(p);if(k<1)anim=requestAnimationFrame(step)}
 anim=requestAnimationFrame(step);
 var leg=rt.legs[0],steps=leg.steps||[],m=(rt.distanceMeters/1609.344),min=Math.max(1,Math.round(rt.durationMillis/60000));
 panel.innerHTML='<p class="of-rp-k">'+L.rk+'</p><p class="of-rp-to">'+tr(L.rto,{t:esc(f.label)})+'</p>'+
  '<div class="of-rp-st"><span><b>'+min+'</b> '+L.min+'</span><span><b>'+fmt(m)+'</b> mi</span></div>'+
  '<a class="of-b of-dir of-rp-go" href="'+dirUrl(f.origin)+'" target="_blank" rel="noopener">'+L.open+'</a>'+
  '<details class="of-rp-steps"'+(matchMedia('(max-width:760px)').matches?'':' open')+'><summary>'+tr(L.steps,{n:steps.length})+'</summary><ol>'+
  steps.map(function(s){var lv=s.localizedValues||{};return '<li><span class="of-mv">'+icon(s.maneuver)+'</span><span class="of-si">'+esc(s.instructions||L.cont)+'<small>'+esc(lv.distance||'')+'</small></span></li>'}).join('')+
  '<li class="of-arr"><span class="of-mv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICON.DEST+'"/></svg></span><span class="of-si">'+L.arr+'<small>'+esc(O.addr)+'</small></span></li></ol></details>'}
out.addEventListener('click',function(e){if(!e.target.closest('.of-rt')||!last)return;route(last);box.scrollIntoView({behavior:'smooth',block:'start'})});
})();
