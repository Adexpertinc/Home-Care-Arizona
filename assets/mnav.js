/* Phone menu: services shown like the desktop mega menu (colorful animated icons), colored logo on a light panel */
(function(){
  var m=document.getElementById('mnav');if(!m)return;
  var lg=m.querySelector('.mnav-top .logo img');if(lg)lg.src='/brand/logo.svg';
  var mega={};[].forEach.call(document.querySelectorAll('.sub-mega a'),function(a){var i=a.querySelector('.ico');if(i)mega[a.getAttribute('href')]=i.innerHTML;});
  var d=m.querySelector('.mnav-list details');if(!d)return;
  var ul=d.querySelector('ul');ul.classList.add('mn-svc');
  [].forEach.call(ul.querySelectorAll('a'),function(a){var h=a.getAttribute('href');if(mega[h]){var s=document.createElement('span');s.className='mn-ico';s.setAttribute('aria-hidden','true');s.innerHTML=mega[h];a.insertBefore(s,a.firstChild);a.parentNode.classList.add('mn-card');if(location.pathname===h)a.setAttribute('aria-current','page');}else a.parentNode.classList.add('mn-all');});
  /* other submenus (Areas, About ...): same rounded rows with a small icon */
  var PIN='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1E3A5F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" fill="#BDEBDD"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg>';
  var INFO='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1E3A5F" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="5" fill="#BFDBFB"/><path d="M12 11v5M12 8h.01"/></svg>';
  [].forEach.call(m.querySelectorAll('.mnav-list details'),function(dd,k){if(k===0)return;var u=dd.querySelector('ul');if(!u)return;u.classList.add('mn-svc');
    var isArea=/areas/i.test(dd.querySelector('summary').textContent);
    [].forEach.call(u.querySelectorAll('li'),function(li){var a=li.querySelector('a');if(!a)return;var h=a.getAttribute('href');
      if(/^All /.test(a.textContent.trim())){li.classList.add('mn-all');return;}
      li.classList.add('mn-card');var s=document.createElement('span');s.className='mn-ico';s.setAttribute('aria-hidden','true');s.innerHTML=isArea?PIN:INFO;a.insertBefore(s,a.firstChild);if(location.pathname===h)a.setAttribute('aria-current','page');});});
})();

(function(){document.querySelectorAll('input[name="redirect"]').forEach(function(i){var p="/thank-you/";try{p=new URL(i.value,location.origin).pathname}catch(e){}i.value=location.origin+p;});document.addEventListener("submit",function(){try{sessionStorage.setItem("hca_lang",document.documentElement.lang)}catch(e){}},true);})();
