(function () {
  var d = document, root = d.documentElement, reduce = false, seen = {};
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function track(name, props) { try { if (window.posthog && window.posthog.capture) window.posthog.capture(name, props); } catch (e) {} }
  function played(b, input) { var k = b.getAttribute('data-play'); if (seen[k]) return; seen[k] = 1; track('photo_played', { photo: k, input: input }); }
  var photos = d.querySelectorAll('[data-play]');
  photos.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = !b.classList.contains('on');
      photos.forEach(function (o) { o.classList.remove('on'); o.setAttribute('aria-pressed', 'false'); });
      if (on) { b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); played(b, 'tap'); }
    });
    var t = 0;                                                       // (a hover counts once it has watched ~half a loop, not a scroll past a resting mouse)
    b.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(function () { played(b, 'hover'); }, 700); });
    b.addEventListener('mouseleave', function () { clearTimeout(t); });
  });
  d.querySelectorAll('[data-pause]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.classList.toggle('paused'), i = b.querySelector('.cap i');
      b.setAttribute('aria-pressed', p ? 'true' : 'false'); if (i) i.textContent = p ? 'PLAY' : 'PAUSE';
    });
  });
  d.querySelectorAll('video[data-src]').forEach(function (v) {
    if (reduce) return;
    v.muted = true; v.playsInline = true;
    function go() { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    if (!('IntersectionObserver' in window)) return go();
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else if (v.getAttribute('src')) v.pause(); }); }, { rootMargin: '300px 0px' }).observe(v);
  });
  d.addEventListener('click', function (e) {                         // where visitors go: the channel, the repo, the models
    var l = e.target.closest ? e.target.closest('a[href^="http"]') : null; if (!l) return;
    var h = l.hostname.replace(/^www\./, ''), to = /youtube\./.test(h) ? 'youtube' : /github\./.test(h) ? 'github' : /huggingface\./.test(h) ? 'huggingface' : /(^|\.)x\.com$/.test(h) ? 'x' : h;
    track('link_out', { to: to, link: (l.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60), href: l.href });
  });
  if ('IntersectionObserver' in window) {                            // how far they read: each section once, when its top reaches 60% of the screen
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); track('section_viewed', { section: e.target.getAttribute('data-section') }); }); }, { rootMargin: '0px 0px -40% 0px' });
    d.querySelectorAll('[data-section]').forEach(function (el) { io.observe(el); });
  }
  if (d.body.hasAttribute('data-404')) track('page_not_found', { path: location.pathname, referrer: d.referrer });
  function ready() { root.classList.add('ready'); }
  if (d.readyState === 'complete') ready(); else window.addEventListener('load', ready);
})();
