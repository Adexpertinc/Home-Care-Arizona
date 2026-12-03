/* Phones only (under 900px): every section's content starts 60px below its top and ends 60px above its bottom,
   and every stacked item inside a section sits exactly 30px from the next one. Cards count as one item;
   an eyebrow label stays attached to the heading under it. Desktop is never touched. */
(function () {
  var SEL = '[class*="-media"],[class*="-pic"],[class*="photo"],button,[class*="ctrl"],a[class],h1,h2,h3,h4,p,ul,ol,figure,img,video,iframe,form,details,table,blockquote,.btn,[class*="tabs"],[class*="btn-row"],[class*="actions"]';
  var touched = [];
  function box(el) { var t = 0, n = el; while (n) { t += n.offsetTop; n = n.offsetParent; } return { top: t, bottom: t + el.offsetHeight, width: el.offsetWidth, height: el.offsetHeight }; }

  function reset() { touched.forEach(function (t) { t.el.style.removeProperty(t.prop); }); touched = []; }
  function set(el, prop, px) { el.style.setProperty(prop, px + 'px', 'important'); touched.push({ el: el, prop: prop }); }
  function isCard(el, sec) {
    if (el === sec) return false;
    var c = getComputedStyle(el), bg = c.backgroundColor;
    var boxed = (bg !== 'rgba(0, 0, 0, 0)' && bg !== c.color && bg !== getComputedStyle(sec).backgroundColor) || c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0;
    return boxed && !el.querySelector('h1,h2');
  }
  function isBoxed(el, sec) {
    if (el === sec || !el.parentElement) return false;
    var c = getComputedStyle(el), bg = c.backgroundColor;
    return (bg !== 'rgba(0, 0, 0, 0)' && bg !== getComputedStyle(sec).backgroundColor) || c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderBottomWidth) > 0;
  }
  /* highest boxed ancestor of el (below sec) that does not also hold other */
  function boxAnc(el, other, sec) { var r = null, p = el.parentElement; while (p && p !== sec) { if (!p.contains(other) && isBoxed(p, sec)) r = p; p = p.parentElement; } return r; }
  /* every padded box with text gets the same padding on all four sides, and nothing inside touches its edge */
  function padBoxes(sec) {
    [].slice.call(sec.querySelectorAll('*')).forEach(function (el) {
      if (/^(A|BUTTON|INPUT|SELECT|TEXTAREA|LABEL|IMG|PICTURE|FIGURE|SVG|SUMMARY|LI|SPAN|STRONG|EM|B|I|TIME|SMALL|IFRAME|VIDEO|TR|TD|TH|TABLE|THEAD|TBODY)$/.test(el.tagName)) return;
      if (el.offsetWidth < 200 || el.offsetHeight < 80 || !isBoxed(el, sec)) return;
      var c = getComputedStyle(el); if (c.position === 'absolute' || c.position === 'fixed') return;
      var pl = parseFloat(c.paddingLeft) || 0, pr = parseFloat(c.paddingRight) || 0;
      if (pl < 8 && pr < 8) return;                        /* flush designs (photo cards) keep their own layout */
      if (!el.querySelector('h2,h3,h4,p,ul,ol')) return;
      var P = Math.max(pl, pr, 22);
      set(el, 'padding-left', P); set(el, 'padding-right', P); set(el, 'padding-top', P); set(el, 'padding-bottom', P);
      var kids = [].slice.call(el.children).filter(function (k) { var kc = getComputedStyle(k); return kc.display !== 'none' && kc.position !== 'absolute' && kc.position !== 'fixed' && k.offsetHeight > 0; });
      if (kids.length) {
        var f = kids[0], l = kids[kids.length - 1];
        if ((parseFloat(getComputedStyle(f).marginTop) || 0) !== 0) set(f, 'margin-top', 0);
        if ((parseFloat(getComputedStyle(l).marginBottom) || 0) !== 0) set(l, 'margin-bottom', 0);
      }
    });
  }
  function outer(el, sec) { var card = null, p = el.parentElement; while (p && p !== sec) { if (isCard(p, sec)) card = p; p = p.parentElement; } return card || el; }
  function blocks(sec) {
    var list = [].slice.call(sec.querySelectorAll(SEL)).filter(function (e) {
      var cd = e.closest('details:not([open])'); if (cd && cd !== e && !e.closest('summary')) return false;
      if (e.tagName === 'A' && !/block|flex|grid/.test(getComputedStyle(e).display)) return false;
      var c = getComputedStyle(e); if (c.position === 'absolute' || c.position === 'fixed' || c.display === 'none' || c.visibility === 'hidden') return false;
      return e.offsetHeight > 4 && e.offsetWidth > 0;
    }).map(function (e) { return outer(e, sec); });
    list = list.filter(function (e, i) { return list.indexOf(e) === i; });
    list = list.filter(function (e) { return !list.some(function (o) { return o !== e && o.contains(e); }); });
    return list.sort(function (a, b) { return box(a).top - box(b).top; });
  }
  function fixSection(sec) {
    if (sec.classList && sec.classList.contains('faq-hub')) return;
    padBoxes(sec);
    for (var pass = 0; pass < 4; pass++) {
      var bl = blocks(sec); if (!bl.length) return;
      for (var i = 1; i < bl.length; i++) {
        var a = box(bl[i - 1]), b = box(bl[i]);
        if (b.top < a.bottom - 2) continue;                                   /* side by side, not stacked */
        if (/eyebrow|kicker|label/.test(bl[i - 1].className) && /^H[1-4]$/.test(bl[i].tagName)) continue;
        var gap = b.top - a.bottom; if (Math.abs(gap - 30) < 1) continue;
        var A = bl[i - 1], B = bl[i];
        var X = boxAnc(B, A, sec), Y = boxAnc(A, B, sec);
        if (X) B = X; if (Y) A = Y;
        if (X || Y) { a = box(A); b = box(B); if (b.top < a.bottom - 2) continue; gap = b.top - a.bottom; if (Math.abs(gap - 30) < 1) continue; }
        var up = A; while (up.parentElement && up.parentElement !== sec && !up.parentElement.contains(B) && Math.abs(box(up.parentElement).bottom - box(A).bottom) < 2) { up = up.parentElement; if ((parseFloat(getComputedStyle(up).marginBottom) || 0) !== 0) set(up, 'margin-bottom', 0); }
        a = box(A); b = box(B); gap = b.top - a.bottom; if (Math.abs(gap - 30) < 1) continue;
        if ((parseFloat(getComputedStyle(A).marginBottom) || 0) !== 0) { set(A, 'margin-bottom', 0); a = box(A); b = box(B); gap = b.top - a.bottom; if (Math.abs(gap - 30) < 1) continue; }
        var target = B, anc = B.parentElement;
        while (anc && anc !== sec && !anc.contains(A) && Math.abs(box(anc).top - b.top) < 2) { target = anc; anc = anc.parentElement; }
        if (target !== B) { var q = B; while (q && q !== target) { if ((parseFloat(getComputedStyle(q).marginTop) || 0) !== 0) set(q, 'margin-top', 0); q = q.parentElement; } a = box(A); b = box(B); gap = b.top - a.bottom; if (Math.abs(gap - 30) < 1) continue; }
        var before = box(B).top, mt = parseFloat(getComputedStyle(target).marginTop) || 0;
        var nm = mt + (30 - gap);
        if (nm < 0 && target.parentElement && isBoxed(target.parentElement, sec) && target === target.parentElement.firstElementChild) nm = 0;
        set(target, 'margin-top', nm);
        if (Math.abs(box(B).top - before) < 0.5) set(target, 'margin-top', mt);
      }
    }
    var bl2 = blocks(sec), s = box(sec), cs = getComputedStyle(sec);
    if (!bl2.length) return;
    var top = box(bl2[0]).top - s.top, bottom = s.bottom - Math.max.apply(null, bl2.map(function (e) { return box(e).bottom; }));
    /* when one box (background, border or shadow) holds the whole section, the 60px is measured to the box edge */
    if (!/(^| )cta( |$)/.test(sec.className)) {
      var ob = null, q = bl2[0].parentElement;
      while (q && q !== sec) { if (isBoxed(q, sec) && bl2.every(function (e) { return q.contains(e); })) ob = q; q = q.parentElement; }
      if (ob) { var bb = box(ob); top = bb.top - s.top; bottom = s.bottom - bb.bottom; }
    }
    if (!sec.classList.contains('mob-same')) set(sec, 'padding-top', Math.max(0, parseFloat(cs.paddingTop) + (60 - top)));
    set(sec, 'padding-bottom', Math.max(0, parseFloat(cs.paddingBottom) + (60 - bottom)));
  }
  function run() {
    reset(); if (innerWidth >= 900) return;
    [].slice.call(document.querySelectorAll('main > section')).forEach(function (sec) {
      if (/(^| )(hero|trust|pfc)( |$)|hero-/.test(sec.className)) return;
      try { fixSection(sec); } catch (e) {}
    });
  }
  window.__mob30 = { blocks: blocks, box: box, run: run };
  function go() { setTimeout(run, 60); setTimeout(run, 900); setTimeout(run, 2200); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(run, 50); }); }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
  var w = innerWidth; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(run.t); run.t = setTimeout(run, 200); });
})();
