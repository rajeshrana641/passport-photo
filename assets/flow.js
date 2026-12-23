/* VisaPhotoBooth – phone step flow + before/after slider.
   On phones the photo maker becomes three full-width screens: 1 document + photo → 2 position → 3 check & download.
   Internal screen numbers stay 0, 2, 3 (1 was a separate "add photo" screen, merged into the first on 23 Dec 2026).
   It only adds/removes its own "fl-off" class; app.js keeps working exactly as before (and on desktop nothing changes). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function track(p) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: p, title: p, event: true }); } catch (e) {} }

  /* ---------- before / after slider (homepage) ---------- */
  function slider() {
    document.querySelectorAll('.baslide').forEach(function (box) {
      var r = box.querySelector('input[type=range]'), top = box.querySelector('.ba-before');
      if (!r || !top) return;
      var set = function () { var v = Math.max(0, Math.min(100, +r.value)); top.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; box.style.setProperty('--ba', v + '%'); };
      var moved = false;
      r.addEventListener('input', function () { set(); if (!moved) { moved = true; track('ba-slider'); } });
      set();
    });
  }

  /* ---------- phone step flow ---------- */
  function flow() {
    var main = document.querySelector('main.band'), app = main && main.querySelector('.app'), booth = app && app.querySelector('.booth');
    if (!booth || !$('doc') || !$('outs')) return null;
    var mq = window.matchMedia ? matchMedia('(max-width:760px)') : { matches: false };
    var settings = app.querySelector('section[aria-label="Settings"]');
    /* note: in the page markup the rest of the booth sits inside .step1, so screen 1 hides its own parts, never .step1 itself */
    var s1 = [booth.querySelector('label[for="doc"]'), $('doc'), $('spec'), $('docpick'), $('custom')].filter(Boolean);
    var S = [
      { t: 'Which photo do you need?', el: s1.slice() },
      null,
      { t: 'Line up your face', el: [$('stage'), $('hint'), $('make'), $('upl'), $('fladj')] },
      { t: 'Check and download', el: [$('outs'), $('lockmsg')] }
    ];
    var all = s1.concat([$('empty'), booth.querySelector('.howto'), $('upl'), $('camgo'), $('stage'), $('hint'), $('make'), settings, $('outs'), $('lockmsg')]).filter(Boolean);
    var at = 0, on = false;

    /* header: progress + back */
    var head = document.createElement('div'); head.className = 'flhead'; head.id = 'flhead';
    head.innerHTML = '<div class="flmeta"><button type="button" class="flback" id="flback" aria-label="Back">‹ Back</button><span id="flcount"></span></div><div class="flbar"><i id="flfill"></i></div><p class="fltitle" id="fltitle"></p>';
    app.parentNode.insertBefore(head, app);
    /* screen 1: next button */
    var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn pri flnext'; nx.id = 'flnext'; nx.textContent = '📷 Choose or take a photo';
    var pv = document.createElement('p'); pv.className = 'flpriv'; pv.id = 'flpriv'; pv.setAttribute('aria-live', 'polite');
    var PRIV = '🔒 Your photo stays on this phone. It is never uploaded.'; pv.textContent = PRIV;
    ($('custom') || $('spec')).insertAdjacentElement('afterend', nx); nx.insertAdjacentElement('afterend', pv);
    S[0].el.push(nx, pv, booth.querySelector('.howto'), $('camgo')); all.push(nx, pv);
    var css = document.createElement('style');
    css.textContent = '.flpriv{display:none}main.fl .flpriv{display:block;margin:10px 0 0;text-align:center;font-size:15px;font-weight:600}main.fl .flpriv.bad{color:#b3261e}';
    document.head.appendChild(css);
    var hasPhoto = function () { return !$('stage').classList.contains('hide'); };
    var label = function () { nx.disabled = false; nx.textContent = hasPhoto() ? 'Next: line up your face ›' : '📷 Choose or take a photo'; };
    /* screen 3: the adjust panel folds away behind one button */
    var adj = document.createElement('button'); adj.type = 'button'; adj.className = 'btn sec fladj'; adj.id = 'fladj'; adj.setAttribute('aria-expanded', 'false'); adj.textContent = '⚙️ Adjust background, zoom, brightness';
    $('make').parentNode.insertBefore(adj, $('make').nextSibling);
    S[2].el[4] = adj; all.push(adj);
    /* screen 4: way back to the photo */
    var re = document.createElement('div'); re.className = 'flre'; re.id = 'flre';
    re.innerHTML = '<button type="button" class="btn sec" id="flagain">‹ Adjust this photo</button><button type="button" class="btn sec" id="flnew">📷 New photo</button>';
    $('outs').insertBefore(re, $('outs').firstChild);

    function show(i, why) {
      at = Math.max(0, Math.min(3, i)); if (at === 1) at = 0;
      if (!on) return;
      label();
      var want = S[at].el, n = at === 0 ? 1 : at;
      all.forEach(function (e) { e.classList.toggle('fl-off', want.indexOf(e) < 0 && !(e === settings && at === 2 && adj.getAttribute('aria-expanded') === 'true')); });
      app.classList.toggle('fl-s4', at === 3);
      $('flcount').textContent = 'Step ' + n + ' of 3';
      $('flfill').style.width = Math.round(n * 100 / 3) + '%';
      $('fltitle').textContent = S[at].t;
      $('flback').hidden = at === 0;
      if (why) { track('flow-' + (at + 1) + '-' + why); window.scrollTo({ top: Math.max(0, main.getBoundingClientRect().top + window.pageYOffset - 4), behavior: 'smooth' }); }
    }
    function enable() {
      on = mq.matches;
      main.classList.toggle('fl', on);
      if (!on) { all.forEach(function (e) { e.classList.remove('fl-off'); }); return; }
      show(at);
    }
    nx.addEventListener('click', function () { if (hasPhoto()) { show(2, 'next'); return; } track('flow-choose'); $('file').click(); });
    $('flback').addEventListener('click', function () { show(at === 3 ? 2 : 0, 'back'); });
    adj.addEventListener('click', function () {
      var open = adj.getAttribute('aria-expanded') !== 'true';
      adj.setAttribute('aria-expanded', open ? 'true' : 'false');
      adj.textContent = open ? '✕ Hide adjustments' : '⚙️ Adjust background, zoom, brightness';
      settings.classList.toggle('fl-off', !open);
      if (open) { settings.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); track('flow-adjust'); }
    });
    $('flagain').addEventListener('click', function () { show(2, 'again'); });
    $('flnew').addEventListener('click', function () { $('file').value = ''; $('file').click(); });
    /* the app moves the person forward: photo chosen → screen 3; photo made → screen 4 */
    var stageWas = $('stage').classList.contains('hide');
    new MutationObserver(function () { var h = $('stage').classList.contains('hide'); if (stageWas && !h && at < 2) show(2, 'photo'); stageWas = h; }).observe($('stage'), { attributes: true, attributeFilter: ['class'] });
    /* the result image changes on every "Make my photo", and #outs is revealed after it on the first one – watch both */
    /* advance only on a new result: a new image, or the results appearing for the first time (our own class changes don't count) */
    var seen = '', wasHidden = $('outs').classList.contains('hide');
    var made = function () {
      var src = $('dimg').getAttribute('src') || '', hidden = $('outs').classList.contains('hide');
      var fresh = !hidden && src && (src !== seen || wasHidden);
      wasHidden = hidden; if (!hidden && src) seen = src;
      if (fresh && at !== 3) show(3, 'made');
    };
    var mo = new MutationObserver(made);
    mo.observe($('dimg'), { attributes: true, attributeFilter: ['src'] });
    mo.observe($('outs'), { attributes: true, attributeFilter: ['class'] });
    /* a second photo doesn't change #stage (already shown), so move on when a file is picked on screen 2 */
    $('file').addEventListener('change', function () {
      // Leave the current download available when the picker is cancelled.
      if (at === 3 && this.files && this.files.length) show(2, 'new');
      if (at !== 0 || !this.files || !this.files.length) return;
      nx.disabled = true; nx.textContent = 'Opening your photo…';
      /* the app writes load errors into the settings panel, which is hidden on this screen: repeat them here */
      var sg = $('segst'), f = this; sg.textContent = ''; pv.textContent = PRIV; pv.classList.remove('bad');
      var n = 0, t = setInterval(function () { n++; if (at !== 0) { clearInterval(t); return; }
        if (/could not be opened/.test(sg.textContent)) { clearInterval(t); label(); pv.textContent = sg.textContent; pv.classList.add('bad'); f.value = ''; track('flow-open-error'); return; }
        if (!$('stage').classList.contains('hide') || n > 60) { clearInterval(t); if (hasPhoto()) show(2, 'photo'); else label(); } }, 250);
    });
    if (mq.addEventListener) mq.addEventListener('change', enable); else if (mq.addListener) mq.addListener(enable);
    enable();
    return { show: show, at: function () { return at; }, enabled: function () { return on; } };
  }

  function start() { slider(); window.VPBFlow = flow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
