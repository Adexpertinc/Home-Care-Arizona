var HC_ES=document.documentElement.lang==="es";
/* Care request form enhancements (design only; field names, values, required rules and form-name unchanged).
   1. Animated blue-to-teal gradient for the tab icons.
   2. Each Yes/No question becomes a compact dropdown (same name, same Yes/No values, still required).
   Without JavaScript the original Yes/No buttons show as before. */
(function () {
  var forms = document.querySelectorAll('.crf-panel form');
  if (!forms.length) return;

  /* 1. Shared gradient for the tab icons: Primary Blue #2460A7 -> Teal Accent #0E7C72 */
  var NS = 'http://www.w3.org/2000/svg';
  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0');
  defs.setAttribute('aria-hidden', 'true'); defs.setAttribute('focusable', 'false');
  defs.style.position = 'absolute';
  defs.innerHTML =
    '<defs><linearGradient id="crfIconGrad" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">' +
    '<stop offset="0" stop-color="#2460A7"/><stop offset=".5" stop-color="#0E7C72"/><stop offset="1" stop-color="#2460A7"/>' +
    '<animateTransform attributeName="gradientTransform" type="rotate" from="0 12 12" to="360 12 12" dur="6s" repeatCount="indefinite"/>' +
    '</linearGradient></defs>';
  document.body.appendChild(defs);
  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function motion() { try { (rm && rm.matches) ? defs.pauseAnimations() : defs.unpauseAnimations(); } catch (e) {} }
  motion(); if (rm && rm.addEventListener) rm.addEventListener('change', motion);

  /* 2. Yes/No buttons -> dropdowns */
  var n = 0;
  forms.forEach(function (form) {
    form.querySelectorAll('fieldset.yn').forEach(function (fs) {
      var radios = [].slice.call(fs.querySelectorAll('input[type=radio]'));
      var legend = fs.querySelector('legend');
      if (!radios.length || !legend) return;
      var id = 'yn-' + (++n);
      var wrap = document.createElement('div'); wrap.className = 'yn-select';
      var label = document.createElement('label'); label.setAttribute('for', id);
      label.textContent = legend.textContent.trim();
      var sel = document.createElement('select');
      sel.id = id; sel.name = radios[0].name;
      if (radios.some(function (r) { return r.required; })) sel.required = true;
      var ph = document.createElement('option'); ph.value = ''; ph.textContent = HC_ES?'Elija':'Select'; ph.disabled = true; ph.selected = true;
      sel.appendChild(ph);
      radios.forEach(function (r) {
        var o = document.createElement('option'); o.value = r.value;
        var t = r.parentNode.querySelector('span'); o.textContent = t ? t.textContent.trim() : r.value;
        if (r.checked) { o.selected = true; ph.selected = false; }
        sel.appendChild(o);
      });
      wrap.appendChild(label); wrap.appendChild(sel);
      fs.parentNode.replaceChild(wrap, fs);
    });
    form.classList.add('yn-dropdowns');
  });
})();
