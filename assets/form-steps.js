var HC_ES=document.documentElement.lang==="es";
/* Care form steps: every tab keeps the same height.
   Step 1 = contact fields (+ services). Then at most two questions (or one extra row) per step.
   Last step has Back + Send. Fields, names and form-name unchanged; without JS the full form shows. */
(function () {
  document.querySelectorAll('.crf-panel form').forEach(function (form) {
    var kids = [].slice.call(form.children).filter(function (el) {
      return !(el.tagName === 'INPUT' && el.type === 'hidden') && !el.classList.contains('hp');
    });
    var rows = kids.filter(function (el) { return el.classList.contains('row2'); });
    var checks = kids.filter(function (el) { return el.classList.contains('crf-checks'); })[0];
    var submit = kids.filter(function (el) { return el.classList.contains('crf-submit'); })[0];
    var small = kids.filter(function (el) { return el.classList.contains('small'); })[0];

    var groups = [rows.slice(0, 2).concat(checks ? [checks] : [])];
    var rest = [];
    kids.forEach(function (el) {
      if (groups[0].indexOf(el) >= 0 || el === submit || el === small) return;
      if (el.classList.contains('crf-yn')) {
        [].slice.call(el.querySelectorAll('fieldset.yn')).forEach(function (fs) { rest.push(fs); });
        el.remove();
      } else rest.push(el);
    });
    for (var i = 0; i < rest.length; i += 2) groups.push(rest.slice(i, i + 2));
    if (groups.length < 2) return;

    var steps = groups.map(function (items, n) {
      var st = document.createElement('div');
      st.className = 'crf-step crf-step-' + (n === 0 ? 'first' : 'more');
      if (n) st.hidden = true;
      var holder = st;
      if (n && items.every(function (x) { return x.tagName === 'FIELDSET'; })) {
        holder = document.createElement('div'); holder.className = 'crf-qs'; st.appendChild(holder);
      }
      items.forEach(function (x) { holder.appendChild(x); });
      var bar = document.createElement('div'); bar.className = 'crf-actions';
      if (n) {
        var back = document.createElement('button'); back.type = 'button'; back.className = 'crf-back'; back.textContent = HC_ES?'Atrás':'Back';
        back.addEventListener('click', function () { show(n - 1); }); bar.appendChild(back);
      }
      if (n < groups.length - 1) {
        var next = document.createElement('button'); next.type = 'button'; next.className = 'crf-next'; next.textContent = HC_ES?'Siguiente':'Next';
        next.addEventListener('click', function () { if (valid(st)) show(n + 1); }); bar.appendChild(next);
      } else if (submit) bar.appendChild(submit);
      st.appendChild(bar);
      form.insertBefore(st, small || null);
      return st;
    });
    var dots = document.createElement('div'); dots.className = 'crf-dots'; dots.setAttribute('aria-hidden', 'true');
    steps.forEach(function (_, i) { var s = document.createElement('span'); if (!i) s.className = 'on'; dots.appendChild(s); });
    form.insertBefore(dots, steps[0]);
    form.classList.add('has-steps');

    function fields(st) { return [].slice.call(st.querySelectorAll('input, select, textarea')); }
    function valid(st) {
      var bad = fields(st).filter(function (f) { return !f.checkValidity(); })[0];
      if (bad) { bad.reportValidity(); return false; } return true;
    }
    function show(n) {
      steps.forEach(function (s, i) { s.hidden = i !== n; dots.children[i].className = i <= n ? 'on' : ''; });
      var f = fields(steps[n])[0]; if (f) f.focus({ preventScroll: true });
    }
    if (submit) submit.addEventListener('click', function (e) {
      for (var i = 0; i < steps.length - 1; i++) {
        if (!fields(steps[i]).every(function (f) { return f.checkValidity(); })) { e.preventDefault(); show(i); valid(steps[i]); return; }
      }
    });
  });
})();

(function(){document.querySelectorAll('input[name="redirect"]').forEach(function(i){var p="/thank-you/";try{p=new URL(i.value,location.origin).pathname}catch(e){}i.value=location.origin+p;});document.addEventListener("submit",function(){try{sessionStorage.setItem("hca_lang",document.documentElement.lang)}catch(e){}},true);})();
