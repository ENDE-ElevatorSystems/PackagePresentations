// Runtime for the service pages (plumbing.html, electrical.html, cleaning.html).
// URL params:
//   lang   = ka | en | ru                  (default: ka)
//   theme  = light | dark | auto           (default: light)
//   expand = 1  → open every accordion section
// The service tabs are plain links; they keep lang, theme and expand.
(function () {
  var q = new URLSearchParams(location.search);
  var themeParam = (q.get('theme') || 'light').toLowerCase();
  var expandAll = /^(1|true|yes)$/i.test(q.get('expand') || '');
  var open = {};
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  // ---------- language ----------
  var LANG = { ka: 'ka', ge: 'ka', geo: 'ka', en: 'en', eng: 'en', ru: 'ru', rus: 'ru' };
  var lang = LANG[(q.get('lang') || '').toLowerCase()] || 'ka';
  function translate() {
    var col = { en: 0, ru: 1 }[lang], dict = window.ED_I18N;
    if (col == null || !dict) return;
    function tr(str, strong) {
      var key = str.trim(), v = key && ((strong && dict['<strong>' + key]) || dict[key]);
      return v ? str.replace(key, v[col]) : str;
    }
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = walk.nextNode())) {
      var t = tr(n.nodeValue, n.parentNode.tagName === 'STRONG');
      if (t !== n.nodeValue) n.nodeValue = t;
    }
    document.querySelectorAll('[alt],[aria-label],[title]').forEach(function (el) {
      ['alt', 'aria-label', 'title'].forEach(function (a) { if (el.hasAttribute(a)) el.setAttribute(a, tr(el.getAttribute(a))); });
    });
    document.title = tr(document.title);
  }
  document.documentElement.setAttribute('lang', lang);
  translate();

  // keep lang / theme / expand when moving between service pages
  var keep = new URLSearchParams();
  ['lang', 'theme', 'expand'].forEach(function (k) { if (q.get(k)) keep.set(k, q.get(k)); });
  if (keep.toString()) {
    document.querySelectorAll('a[data-nav]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('href').split('?')[0] + '?' + keep.toString());
    });
  }

  function isOpen(key) { return key in open ? open[key] : expandAll; }
  function theme() { return themeParam === 'auto' ? (mq && mq.matches ? 'dark' : 'light') : (themeParam === 'dark' ? 'dark' : 'light'); }
  function active() { return document.getElementById('app-' + theme()); }

  function render() {
    var t = theme();
    document.documentElement.setAttribute('data-theme', t);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#0c0c0c' : '#f7f6f3');
    ['light', 'dark'].forEach(function (k) { document.getElementById('app-' + k).hidden = k !== t; });
    var root = active();
    root.querySelectorAll('dc-if[data-if^="o"]').forEach(function (el) {
      el.hidden = !isOpen(el.getAttribute('data-if').slice(1));
    });
    root.querySelectorAll('[data-expanded]').forEach(function (el) {
      el.setAttribute('aria-expanded', isOpen(el.getAttribute('data-expanded')) ? 'true' : 'false');
    });
    root.querySelectorAll('[data-rot]').forEach(function (el) {
      el.style.transform = isOpen(el.getAttribute('data-rot')) ? 'rotate(-90deg)' : 'rotate(90deg)';
    });
  }

  // ---------- motion ----------
  var motion = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && 'IntersectionObserver' in window;
  var io = null;

  function mark(el, type) {
    if (!el || el.hasAttribute('data-rv')) return;
    el.setAttribute('data-rv', type || '');
    el.classList.add('rv');
    if (type) el.classList.add(type);
    io.observe(el);
  }
  // Reset reveal state inside a container that is about to be shown.
  function arm(container) {
    if (!motion) return;
    container.querySelectorAll('[data-rv]').forEach(function (el) {
      el.classList.remove('in');
      el.classList.add('rv');
      var t = el.getAttribute('data-rv'); if (t) el.classList.add(t);
    });
  }
  function markList(box) {
    Array.prototype.forEach.call(box.children, function (c) {
      var st = c.getAttribute('style') || '';
      if (c.children.length >= 3 && /flex-direction:\s*column/.test(st)) {
        Array.prototype.forEach.call(c.children, function (x) { mark(x, 'rv-left'); });
      } else mark(c);
    });
  }

  function setupMotion() {
    io = new IntersectionObserver(function (entries) {
      var vis = entries.filter(function (e) { return e.isIntersecting && e.target.classList.contains('rv') && !e.target.classList.contains('in'); })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
      vis.forEach(function (e, i) {
        var el = e.target, d = Math.min(i * 70, 490);
        el.style.setProperty('--d', d + 'ms');
        el.classList.add('in');
        // drop the reveal classes once done so tap feedback isn't delayed
        clearTimeout(el._rvT);
        el._rvT = setTimeout(function () {
          if (!el.classList.contains('in')) return;
          el.classList.remove('rv', 'in', 'rv-pop', 'rv-left');
          el.style.removeProperty('--d');
        }, d + 900);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

    document.querySelectorAll('main').forEach(function (main) {
      main.querySelectorAll('dc-if[data-if^="is_"] > div:first-child').forEach(function (R) {
        var kids = Array.prototype.slice.call(R.children);
        // header: ornament lines draw in, logo fades in
        var row = kids[0] && kids[0].firstElementChild;
        if (row && row.children.length === 3) {
          row.children[0].classList.add('hd-l');
          row.children[1].classList.add('hd-logo');
          row.children[2].classList.add('hd-r');
        }
        kids.slice(2).forEach(function (k, i) {
          mark(k);
          if (i === 0) { // hero card
            Array.prototype.forEach.call(k.querySelectorAll('h1, h1 ~ p, span[style*="align-self: flex-start"]'), function (x) { mark(x); });
            var badge = k.querySelector('div[aria-hidden="true"]');
            if (badge) badge.classList.add('float');
          }
        });
      });
      // accordion bodies
      main.querySelectorAll('dc-if[data-if^="o"] > div').forEach(markList);
      // numbered badges
      main.querySelectorAll('section span').forEach(function (s) {
        if (!s.children.length && /^0\d$/.test(s.textContent.trim())) s.classList.add('badge-pop');
      });
      // footer
      main.querySelectorAll('footer').forEach(function (f) {
        Array.prototype.forEach.call(f.children, function (c) {
          if (c.children.length >= 3) Array.prototype.forEach.call(c.children, function (x) { mark(x); });
          else mark(c);
        });
      });
      // sticky call-to-action slides up
      main.querySelectorAll('div[style*="position: sticky"]').forEach(function (s) { s.classList.add('cta-in'); });
    });
  }

  var busy = false;
  document.addEventListener('click', function (ev) {
    var root = active();
    var tg = ev.target.closest('[data-toggle]');
    if (!tg) return;
    if (busy) return;
    var k = tg.getAttribute('data-toggle');
    var box = root.querySelector('dc-if[data-if="o' + k + '"]');
    var body = box && box.firstElementChild;
    if (isOpen(k)) {
      if (motion && body && body.animate) {
        busy = true;
        var rot = root.querySelector('[data-rot="' + k + '"]');
        if (rot) rot.style.transform = 'rotate(90deg)';
        body.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 170, easing: 'ease-in' })
          .onfinish = function () { open[k] = false; busy = false; render(); };
      } else { open[k] = false; render(); }
    } else {
      if (box) arm(box);
      open[k] = true; render();
      if (motion && body) { body.classList.remove('acc-open'); body.getBoundingClientRect(); body.classList.add('acc-open'); }
    }
  });
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (themeParam === 'auto') { arm(active()); render(); } });
  if (motion) setupMotion();
  render();
})();
