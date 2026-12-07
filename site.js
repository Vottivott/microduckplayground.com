(function () {
  var d = document, root = d.documentElement, reduce = false, seen = {};
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function track(name, props) { try { if (window.posthog && window.posthog.capture) window.posthog.capture(name, props); } catch (e) {} }
  function played(b, input) { var k = b.getAttribute('data-play'); if (seen[k]) return; seen[k] = 1; track('photo_played', { photo: k, input: input }); }
  function setOn(b, on) { b.classList.toggle('on', on); if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  var photos = d.querySelectorAll('[data-play]');
  photos.forEach(function (b) {
    if (b.tagName === 'A') b.addEventListener('click', function () { track('photo_opened', { photo: b.getAttribute('data-play'), to: b.getAttribute('href') }); });
    else b.addEventListener('click', function () {                   // (a photo that is a link opens its page; one that is a button plays on a tap)
      var on = !b.classList.contains('on');
      photos.forEach(function (o) { setOn(o, false); });
      if (on) { setOn(b, true); played(b, 'tap'); }
    });
    var t = 0;                                                       // (a hover counts once it has watched ~half a loop, not a scroll past a resting mouse)
    b.addEventListener('mouseenter', function () { clearTimeout(t); t = setTimeout(function () { played(b, 'hover'); }, 700); });
    b.addEventListener('mouseleave', function () { clearTimeout(t); });
  });
  function mq(q) { return window.matchMedia ? window.matchMedia(q) : null; }
  var narrow = mq('(max-width: 640px)'), touch = mq('(hover: none)');   // (the photos in view play by themselves: on phones any photo, one at a
  if (!reduce && 'IntersectionObserver' in window) {                     //  time; on wider touch screens any photo, with the rest of its row; with
    var col = [].slice.call(photos), solo = col.map(function (b) { return !b.closest('.row'); }), ratio = [], held = [], auto = [], at = 0, steps = [];   //  a mouse, the ones alone in their row)
    for (var s = 0; s <= 20; s++) steps.push(s / 20);
    function pick() {                                                // (the most-centred photo that is at least 60% on screen)
      var best = -1, bd = 1e9, mid = window.innerHeight / 2, one = !!(narrow && narrow.matches), all = one || !!(touch && touch.matches);
      col.forEach(function (b, i) {
        if (!(all || solo[i]) || !(ratio[i] >= 0.6) || held[i]) return;
        var r = b.getBoundingClientRect(), dd = Math.abs(r.top + r.height / 2 - mid); if (dd < bd) { bd = dd; best = i; }
      });
      var row = best < 0 || one ? null : col[best].closest('.row'), want = [];
      col.forEach(function (b, i) { if (i === best || (row && row.contains(b) && ratio[i] >= 0.6 && !held[i])) want.push(i); });
      if (want.join() === auto.join()) return;
      auto.forEach(function (i) { if (want.indexOf(i) < 0) setOn(col[i], false); });
      auto = want; clearTimeout(at);
      if (want.length) {
        col.forEach(function (b, i) { setOn(b, want.indexOf(i) >= 0); });
        at = setTimeout(function () { if (auto === want) want.forEach(function (i) { played(col[i], 'scroll'); }); }, 700);
      }
    }
    var watch = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var i = col.indexOf(e.target); ratio[i] = e.intersectionRatio; if (!e.isIntersecting) held[i] = 0; });
      pick();
    }, { threshold: steps });
    col.forEach(function (b, i) {
      watch.observe(b);
      if (b.tagName === 'BUTTON') b.addEventListener('click', function () {   // (a tap still wins: tapping the playing photo stops it until it has left the screen)
        if (b.classList.contains('on')) { auto = [i]; held[i] = 0; } else { held[i] = 1; auto = auto.filter(function (j) { return j !== i; }); }
      });
    });
    [narrow, touch].forEach(function (m) { if (m && m.addEventListener) m.addEventListener('change', pick); else if (m && m.addListener) m.addListener(pick); });
  }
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
