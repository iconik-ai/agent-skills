/* Inlined into every output page: theme toggle, node details on focus and hover
   (with the node's connectors picked out), zoom and drag-to-pan with a hint when
   a diagram is wider than the screen, links from map areas, step highlighting,
   checklist ticks kept in localStorage per page, and an optional main-path
   trace that never runs under reduced motion. */
(function () {
  var root = document.documentElement, store = {};
  try { store = window.localStorage || {}; } catch (e) { store = {}; }
  var get = function (k) { try { return store.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { store.setItem(k, v); } catch (e) {} };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&'); };

  // theme: system -> light -> dark -> system
  var saved = get('ewd-theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  var themeBtn = document.querySelector('[data-theme-toggle]');
  function themeLabel() { if (themeBtn) themeBtn.textContent = 'Theme: ' + (root.dataset.theme || 'system'); }
  themeLabel();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = { '': 'light', light: 'dark', dark: '' }[root.dataset.theme || ''];
    if (next) root.dataset.theme = next; else delete root.dataset.theme;
    set('ewd-theme', next); themeLabel();
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  document.querySelectorAll('figure.diagram').forEach(function (fig) {
    var detail = fig.querySelector('.detail'), hint = fig.querySelector('.hint');
    var minFit = +fig.dataset.minScale || 0.92;
    var views = [].slice.call(fig.querySelectorAll('.pane')).map(function (frame) {
      var svg = frame.querySelector('svg'), stage = frame.querySelector('.stage');
      return { frame: frame, svg: svg, stage: stage, w: +svg.getAttribute('width'), h: +svg.getAttribute('height'), zoom: 1, user: false };
    });
    function shown() { for (var i = 0; i < views.length; i++) if (views[i].frame.offsetParent !== null) return views[i]; return views[0]; }
    function edge(v) {
      var more = v.stage.scrollWidth - v.stage.clientWidth - v.stage.scrollLeft > 4;
      v.frame.classList.toggle('more', more);
      v.frame.classList.toggle('less', v.stage.scrollLeft > 4);
    }
    function apply(v) {
      v.svg.style.width = Math.round(v.w * v.zoom) + 'px'; v.svg.style.height = Math.round(v.h * v.zoom) + 'px';
      if (v === shown() && hint) hint.hidden = !(v.w * v.zoom > v.stage.clientWidth + 2);
      edge(v);
    }
    function fit(v, floor) { v.zoom = Math.min(1, (v.stage.clientWidth - 2) / v.w); if (floor) v.zoom = Math.max(v.zoom, minFit); apply(v); }
    // a diagram wider than the screen opens centred on the start of its main path
    function centre(v) {
      if (v.stage.scrollWidth <= v.stage.clientWidth + 2) return;
      var first = (fig.dataset.main || '').split(' ').filter(Boolean)[1] || (fig.dataset.main || '').split(' ')[0];
      var n = first && v.svg.querySelector('[data-id="' + q(first) + '"]');
      if (!n) return;
      var b = n.getBBox();
      v.stage.scrollLeft = Math.max(0, (b.x + b.width / 2) * v.zoom - v.stage.clientWidth / 2);
      edge(v);
    }
    views.forEach(function (v) {
      fit(v, true); centre(v);
      v.stage.addEventListener('scroll', function () { edge(v); }, { passive: true });
      var drag = null;
      v.stage.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.target.closest('.node')) return; drag = { x: e.clientX, y: e.clientY, l: v.stage.scrollLeft, t: v.stage.scrollTop }; v.stage.classList.add('dragging'); });
      window.addEventListener('pointermove', function (e) { if (!drag) return; v.stage.scrollLeft = drag.l - (e.clientX - drag.x); v.stage.scrollTop = drag.t - (e.clientY - drag.y); });
      window.addEventListener('pointerup', function () { drag = null; v.stage.classList.remove('dragging'); });
    });
    window.addEventListener('resize', function () { views.forEach(function (v) { if (!v.user) fit(v, true); }); });
    fig.querySelectorAll('[data-zoom]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = shown(), z = b.dataset.zoom;
        if (z === 'fit') { v.user = false; fit(v, false); return; }
        v.user = true; v.zoom = Math.max(0.3, Math.min(3, v.zoom * (z === 'in' ? 1.25 : 0.8))); apply(v);
      });
    });

    var empty = detail ? detail.innerHTML : '';
    function show(node) {
      fig.querySelectorAll('.node.is-focus').forEach(function (n) { n.classList.remove('is-focus'); });
      fig.querySelectorAll('.near').forEach(function (n) { n.classList.remove('near'); });
      views.forEach(function (v) { v.svg.classList.remove('linking'); });
      if (!node) { if (detail) detail.innerHTML = empty; return; }
      node.classList.add('is-focus');
      var id = node.getAttribute('data-id'), svg = node.closest('svg');
      var near = svg.querySelectorAll('[data-from="' + q(id) + '"],[data-to="' + q(id) + '"]');
      if (near.length) { svg.classList.add('linking'); near.forEach(function (n) { n.classList.add('near'); }); }
      if (!detail) return;
      var html = '<strong>' + esc(node.getAttribute('aria-label') || '') + '</strong>';
      var src = node.getAttribute('data-src');
      if (src) {
        var list = [];
        try { list = JSON.parse(src); } catch (e) {}
        html += '<ul>' + list.map(function (s) {
          var t = esc(s.path + (s.lines ? ':' + s.lines : ''));
          return '<li>' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + t + '</a>' : '<code>' + t + '</code>') + '</li>';
        }).join('') + '</ul>';
      }
      detail.innerHTML = html;
    }
    function follow(n) { var l = n.getAttribute('data-link'); if (l && l.charAt(0) === '#') { location.hash = l; var t = document.getElementById(l.slice(1)); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } }
    fig.querySelectorAll('.node').forEach(function (n) {
      n.addEventListener('focus', function () { show(n); });
      n.addEventListener('mouseenter', function () { show(n); });
      if (n.hasAttribute('data-link')) {
        n.addEventListener('click', function () { follow(n); });
        n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); follow(n); } });
      }
    });
    views.forEach(function (v) { v.stage.addEventListener('mouseleave', function () { if (!fig.contains(document.activeElement)) show(null); }); });

    // optional trace along the main path
    var tb = fig.querySelector('[data-trace]');
    if (tb && reduce) tb.remove();
    else if (tb) tb.addEventListener('click', function () {
      var ids = (fig.dataset.main || '').split(' ').filter(Boolean), i = 0, svg = shown().svg;
      svg.classList.add('dim');
      (function step() {
        fig.querySelectorAll('.node.is-lit').forEach(function (n) { n.classList.remove('is-lit'); });
        if (i >= ids.length) { svg.classList.remove('dim'); return; }
        var n = svg.querySelector('[data-id="' + q(ids[i++]) + '"]');
        if (n) n.classList.add('is-lit');
        setTimeout(step, 750);
      })();
    });
  });

  // steps light up the diagram node they name, in every drawing of that figure
  document.querySelectorAll('[data-node]').forEach(function (li) {
    var fig = document.getElementById(li.dataset.figure || '');
    if (!fig) return;
    var svgs = fig.querySelectorAll('svg.dg');
    function on() { li.classList.add('is-lit'); svgs.forEach(function (svg) { svg.classList.add('dim'); li.dataset.node.split(' ').forEach(function (id) { var n = svg.querySelector('[data-id="' + q(id) + '"]'); if (n) n.classList.add('is-lit'); }); }); }
    function off() { li.classList.remove('is-lit'); svgs.forEach(function (svg) { svg.classList.remove('dim'); svg.querySelectorAll('.is-lit').forEach(function (n) { n.classList.remove('is-lit'); }); }); }
    li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off);
    li.addEventListener('focusin', on); li.addEventListener('focusout', off);
  });

  // checklist ticks persist per page (the page id carries a hash of the content)
  var page = document.body.dataset.page || location.pathname;
  document.querySelectorAll('ul.checks input[type=checkbox]').forEach(function (box) {
    var key = 'ewd:' + page + ':' + box.id;
    box.checked = get(key) === '1';
    box.addEventListener('change', function () { set(key, box.checked ? '1' : '0'); });
  });
})();
