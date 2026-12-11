/* v3.2: the home work list is pure HTML/CSS cards; no script needed. Kept as a hook for future progressive enhancement. */
/* Archive lightbox (About page). Without JS, each archive item is a plain link to its image. */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lb]'));
  if (!links.length) return;
  /* Each data-lb value is its own gallery: "" = archive, "featured" = featured work. */
  var groups = {};
  links.forEach(function (a) { var g = a.getAttribute('data-lb') || ''; (groups[g] = groups[g] || []).push(a); });
  var all = links.map(function (a) {
    return {
      src: a.getAttribute('href'),
      w: a.getAttribute('data-w'), h: a.getAttribute('data-h'),
      url: a.getAttribute('data-src-url') || '',
      title: (a.querySelector('.a-name') || a).textContent.trim(),
      scope: (a.querySelector('.a-scope') || {}).textContent || ''
    };
  });
  var items = all, n = all.length, idx = 0, opener = null, startX = null, startY = null;

  var lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-labelledby', 'lb-title');
  lb.innerHTML =
    '<div class="lb-top"><p class="lb-count" aria-live="polite"></p>' +
    '<button type="button" class="lb-btn lb-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="lb-stage"><div class="lb-frame"><img class="lb-img" alt=""><a class="lb-ext" target="_blank" rel="noopener">View project<span class="lb-ext-icon" aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></div></div>' +
    '<div class="lb-bottom"><div class="lb-cap"><h2 id="lb-title" class="lb-title"></h2><p class="lb-scope"></p>' +
    '</div>' +
    '<div class="lb-nav"><button type="button" class="lb-btn lb-prev" aria-label="Previous piece"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button type="button" class="lb-btn lb-next" aria-label="Next piece"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('.lb-img'), count = lb.querySelector('.lb-count'),
      title = lb.querySelector('.lb-title'), scope = lb.querySelector('.lb-scope'),
      stage = lb.querySelector('.lb-stage'), closeBtn = lb.querySelector('.lb-close'), ext = lb.querySelector('.lb-ext');

  function show(i) {
    idx = (i + n) % n;
    var it = items[idx];
    img.src = it.src; img.width = it.w; img.height = it.h;
    img.alt = it.title + ', archive piece';
    title.textContent = it.title; scope.textContent = it.scope;
    if (it.url) { ext.href = it.url; ext.hidden = false; } else { ext.removeAttribute('href'); ext.hidden = true; }
    count.textContent = (idx + 1) + ' / ' + n;
    [idx + 1, idx - 1].forEach(function (j) { var p = new Image(); p.src = items[(j + n) % n].src; });
  }
  function open(i, from) {
    opener = from || document.activeElement;
    var sw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.classList.add('lb-lock');
    if (sw > 0) document.body.style.paddingRight = sw + 'px';
    lb.hidden = false; show(i); closeBtn.focus();
  }
  function close() {
    lb.hidden = true; img.removeAttribute('src');
    document.documentElement.classList.remove('lb-lock');
    document.body.style.paddingRight = '';
    if (opener && opener.focus) opener.focus();
  }
  links.forEach(function (a, i) {
    a.addEventListener('click', function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button) return;
      ev.preventDefault();
      var g = groups[a.getAttribute('data-lb') || ''];
      items = g.map(function (x) { return all[links.indexOf(x)]; }); n = items.length;
      open(g.indexOf(a), a);
    });
  });
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  closeBtn.addEventListener('click', close);
  lb.addEventListener('click', function (ev) {
    if (ev.target === lb || ev.target === stage) close();
  });
  lb.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); close(); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); show(idx + 1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); show(idx - 1); }
    else if (ev.key === 'Tab') {
      var f = Array.prototype.slice.call(lb.querySelectorAll('button, a[href]'));
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      else if (!lb.contains(document.activeElement)) { ev.preventDefault(); first.focus(); }
    }
  });
  stage.addEventListener('touchstart', function (ev) {
    if (ev.touches.length !== 1) return;
    startX = ev.touches[0].clientX; startY = ev.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', function (ev) {
    if (startX === null) return;
    var dx = ev.changedTouches[0].clientX - startX, dy = ev.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
  });
})();

/* Close button on archive piece pages (they open in a new tab from the lightbox). */
(function () {
  var btn = document.querySelector('.page-close');
  if (!btn) return;
  function leave() {
    try { window.close(); } catch (e) {}
    setTimeout(function () {
      if (window.closed) return;
      var ref = document.referrer, dest = btn.getAttribute('data-fallback');
      try { if (ref && new URL(ref).origin === location.origin && ref !== location.href) dest = ref; } catch (e) {}
      location.href = dest;
    }, 150);
  }
  btn.addEventListener('click', leave);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !ev.defaultPrevented) { ev.preventDefault(); leave(); }
  });
})();

/* Advertising and Branding split view: collapsible archive groups (left), selected piece or thumbnail index (right).
   Piece content is embedded in <template id="sx-tpl-SLUG">; the URL hash (#SLUG) selects a piece. */
(function () {
  var root = document.querySelector('.sx');
  if (!root) return;
  var view = document.getElementById('sx-view'), index = document.getElementById('sx-index');
  var toggles = Array.prototype.slice.call(root.querySelectorAll('.sx-toggle'));
  var links = Array.prototype.slice.call(root.querySelectorAll('.sx-link'));
  var baseTitle = document.title;
  function setGroup(btn, open) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
  }
  toggles.forEach(function (b) {
    setGroup(b, false);
    b.addEventListener('click', function () { setGroup(b, b.getAttribute('aria-expanded') !== 'true'); });
  });
  function tpl(slug) { return slug && /^[a-z0-9-]+$/.test(slug) ? document.getElementById('sx-tpl-' + slug) : null; }
  function toTop() {
    var y = root.getBoundingClientRect().top + window.pageYOffset - 16;
    if (window.pageYOffset > y || root.getBoundingClientRect().top > window.innerHeight * 0.6) window.scrollTo(0, Math.max(0, y));
  }
  function render(scroll) {
    var slug = decodeURIComponent(location.hash.slice(1)), t = tpl(slug);
    links.forEach(function (a) { if (a.getAttribute('data-slug') === slug && t) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (!t) {
      view.hidden = true; view.innerHTML = ''; index.hidden = false; document.title = baseTitle;
      return;
    }
    view.innerHTML = ''; view.appendChild(document.importNode(t.content, true));
    index.hidden = true; view.hidden = false;
    document.title = t.getAttribute('data-title') + ' · Advertising and Branding · Najla Ghazal';
    var g = toggles[+t.getAttribute('data-group')]; if (g) setGroup(g, true);
    var act = root.querySelector('.sx-link[aria-current="true"]');
    if (act && act.scrollIntoView) { var nav = root.querySelector('.sx-nav'); if (nav.scrollHeight > nav.clientHeight) { var r = act.getBoundingClientRect(), nr = nav.getBoundingClientRect(); if (r.top < nr.top || r.bottom > nr.bottom) nav.scrollTop += r.top - nr.top - 40; } }
    if (scroll) toTop();
    var h = view.querySelector('#pv-title'); if (h && scroll) { try { h.focus({ preventScroll: true }); } catch (e) { } }
  }
  /* Intercept links to archive pieces (list, thumbnails, and cross-links inside a piece) and switch in place. */
  root.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button) return;
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    /* Netlify's pretty URLs rewrite these hrefs to /work/archive/SLUG, so match with or without .html. */
    var m = /(?:^|\/)archive\/([a-z0-9-]+)(?:\.html)?\/?(?:[?#].*)?$/.exec(a.getAttribute('href'));
    var slug = a.getAttribute('data-slug') || (m && m[1]);
    if (!slug || !tpl(slug)) return;
    ev.preventDefault();
    if (location.hash.slice(1) === slug) { toTop(); return; }
    location.hash = slug;
  });
  window.addEventListener('hashchange', function () { render(true); });
  render(!!tpl(location.hash.slice(1)));
})();
/* Collapsible left panel on every page with a left column. Built here, so pages without JS keep the plain expanded layout.
   Default is expanded; a page can opt into collapsed with <body data-rail-default="collapsed"> (JPMC permissions).
   The choice is remembered per page (keyed by path) for the tab session. Wide screens only (the column stacks below 961px). */
(function () {
  var body = document.body;
  var left = document.querySelector('.page-grid > .page-left, .home-grid > .home-left');
  if (!left) return;
  var wide = window.matchMedia('(min-width: 961px)');
  var KEY = 'rail:' + location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var panel = document.createElement('div');
  panel.className = 'rail-panel'; panel.id = 'rail-panel';
  while (left.firstChild) panel.appendChild(left.firstChild);
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'rail-toggle';
  btn.setAttribute('aria-controls', 'rail-panel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="sr-only rail-toggle-text"></span>';
  var lab = document.createElement('span');
  lab.className = 'rail-label'; lab.setAttribute('aria-hidden', 'true'); lab.textContent = 'Main menu';
  left.appendChild(btn); left.appendChild(lab); left.appendChild(panel);
  body.classList.add('rail-on');
  var text = btn.querySelector('.rail-toggle-text');
  var forced = body.getAttribute('data-rail-default') === 'collapsed';
  var want = forced;
  /* Pages that default to collapsed always open collapsed; only other pages restore the remembered choice. */
  if (!forced) { try { var s = sessionStorage.getItem(KEY); if (s === '1') want = true; else if (s === '0') want = false; } catch (e) {} }
  function render() {
    var collapsed = want && wide.matches;
    body.classList.toggle('rail-collapsed', collapsed);
    btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    var label = collapsed ? 'Expand main menu' : 'Collapse main menu';
    btn.setAttribute('aria-label', label); btn.title = label; text.textContent = label;
  }
  btn.addEventListener('click', function () {
    want = !body.classList.contains('rail-collapsed');
    if (!forced) { try { sessionStorage.setItem(KEY, want ? '1' : '0'); } catch (e) {} }
    render();
  });
  /* Back/forward cache restores the page as it was left; reset collapsed-default pages on every entry. */
  window.addEventListener('pageshow', function (ev) { if (ev.persisted && forced) { want = true; render(); } });
  if (wide.addEventListener) wide.addEventListener('change', render); else if (wide.addListener) wide.addListener(render);
  render();
})();
