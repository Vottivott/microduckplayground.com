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
    b.addEventListener('mouseenter', function () { played(b, 'hover'); });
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
  function ready() { root.classList.add('ready'); }
  if (d.readyState === 'complete') ready(); else window.addEventListener('load', ready);
})();
