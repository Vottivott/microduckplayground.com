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
  var buy = d.querySelector('[data-buy]');                           // the MicroDock page's buyer's guide: the visitor's country
  if (buy) {                                                         //  (the time zone, then a language's region; a pick is remembered)
    var sel = buy.querySelector('[data-buy-cc]'), blocks = buy.querySelectorAll('[data-cc]'), have = {};
    blocks.forEach(function (b) { have[b.getAttribute('data-cc')] = 1; });
    var EUC = /^(AT|BE|LU|IE|PT|PL|CZ|SK|HU|SI|HR|GR|BG|RO|LT|LV|EE|MT|CY)$/;
    function guess() {
      var tz = '', langs = [];
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      var Z = {'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Arctic/Longyearbyen': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI',
               'Europe/Mariehamn': 'FI', 'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE', 'Europe/Paris': 'FR', 'Europe/Amsterdam': 'NL',
               'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/London': 'GB',
               'Asia/Tokyo': 'JP', 'Pacific/Honolulu': 'US'};
      if (Z[tz]) return Z[tz];
      if (/^Australia\//.test(tz)) return 'AU';
      if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Swift_Current|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Iqaluit|Rankin_Inlet|Resolute|Cambridge_Bay|Inuvik|Atikokan|Blanc-Sablon|Montreal|Thunder_Bay|Nipigon|Rainy_River|Yellowknife)$/.test(tz)) return 'CA';
      if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Juneau|Sitka|Nome|Yakutat|Metlakatla|Adak|Boise|Detroit|Menominee|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)$/.test(tz)) return 'US';
      if (/^Europe\/(Vienna|Brussels|Luxembourg|Dublin|Lisbon|Warsaw|Prague|Bratislava|Budapest|Ljubljana|Zagreb|Athens|Sofia|Bucharest|Vilnius|Riga|Tallinn|Malta|Nicosia)$/.test(tz) ||
          /^(Atlantic\/(Madeira|Azores)|Asia\/(Nicosia|Famagusta))$/.test(tz)) return 'EU';
      try { langs = navigator.languages || [navigator.language]; } catch (e) {}
      if (!tz || /^(UTC|Etc\/)/.test(tz)) for (var i = 0; i < langs.length; i++) {      // (no usable time zone: a language's region, not en-US's)
        var m = /-([A-Za-z]{2})$/.exec(langs[i] || ''), r = m ? m[1].toUpperCase() : '';
        if (r === 'UK') r = 'GB';
        if (r && r !== 'US' && have[r]) return r;
        if (EUC.test(r)) return 'EU';
      }
      return 'XX';
    }
    function show(cc) { blocks.forEach(function (b) { b.hidden = b.getAttribute('data-cc') !== cc; }); sel.value = cc; buy.setAttribute('data-shown', cc); }
    var cc0 = null;
    try { cc0 = localStorage.getItem('mp_cc'); } catch (e) {}
    show(cc0 && have[cc0] ? cc0 : guess());
    sel.addEventListener('change', function () {
      show(sel.value); try { localStorage.setItem('mp_cc', sel.value); } catch (e) {}
      track('buy_country', { country: sel.value });
    });
  }
  d.querySelectorAll('form[data-notify], form[data-newsletter]').forEach(function (f) {   // "email me when it's verified", the newsletter: straight to MailerLite (no double opt-in)
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = f.querySelector('button'), nl = f.querySelector('input[type=checkbox][name="groups[]"]'), hp = f.querySelector('input[name="website"]');
      function sent() { f.querySelectorAll('input[type=email],button,.nl').forEach(function (x) { x.hidden = true; }); var ok = f.querySelector('.done'); if (ok) ok.hidden = false; }
      if (hp && hp.value) return sent();                             // (the bot trap is filled: look sent, send nothing)
      if (b) b.disabled = true;
      var data = new FormData(f); data.delete('website');
      fetch(f.action, { method: 'POST', mode: 'no-cors', body: data }).then(function () {
        sent();
        if (f.hasAttribute('data-newsletter')) track('newsletter_signup', { page: location.pathname });
        else track('notify_signup', { country: (f.querySelector('input[name="fields[country]"]') || {}).value, newsletter: !!(nl && nl.checked) });
      }).catch(function () { if (b) b.disabled = false; });
    });
  });
  d.addEventListener('click', function (e) {                         // where visitors go: the channel, the repo, the models, the shops
    var l = e.target.closest ? e.target.closest('a[href^="http"]') : null; if (!l) return;
    var h = l.hostname.replace(/^www\./, ''), to = /youtube\./.test(h) ? 'youtube' : /github\./.test(h) ? 'github' : /huggingface\./.test(h) ? 'huggingface' : /(^|\.)x\.com$/.test(h) ? 'x' : h;
    var p = { to: to, link: (l.getAttribute('data-label') || l.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60), href: l.href }, blk = l.closest('[data-cc]');
    if (blk) p.country = blk.getAttribute('data-cc');                  // (a shop in the buyer's guide: for which country)
    track('link_out', p);
  });
  if ('IntersectionObserver' in window) {                            // how far they read: each section once, when its top reaches 60% of the screen
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); track('section_viewed', { section: e.target.getAttribute('data-section') }); }); }, { rootMargin: '0px 0px -40% 0px' });
    d.querySelectorAll('[data-section]').forEach(function (el) { io.observe(el); });
  }
  if (d.body.hasAttribute('data-404')) track('page_not_found', { path: location.pathname, referrer: d.referrer });
  var REPO = 'Vottivott/microduck-playground', stars = 245;   // the repo's stars on its main links (the header's, the home page's button; not
  var gh = [].slice.call(d.querySelectorAll('a[href="https://github.com/' + REPO + '"]')).filter(function (a) { return !a.closest('footer'); });   //  the footer's): the count
  function fmt(n) { return n < 1000 ? String(n) : (n < 10000 ? Math.floor(n / 100) / 10 : Math.floor(n / 1000)) + 'k'; }   //  from the build, then GitHub's (kept an hour)
  function star(n) {
    if (!(n > 0)) return;                                            // (no count: the plain link)
    gh.forEach(function (a) {
      var s = a.querySelector('.gh-stars');
      if (!s) {
        a.setAttribute('data-label', (a.textContent || '').trim()); a.style.whiteSpace = 'nowrap';
        s = d.createElement('span'); s.className = 'gh-stars'; s.setAttribute('aria-hidden', 'true');
        s.style.cssText = 'margin-left:.5em;opacity:.75;font-variant-numeric:tabular-nums'; a.appendChild(s);
      }
      s.textContent = '\u2605 ' + fmt(n); a.setAttribute('aria-label', a.getAttribute('data-label') + ', ' + n + ' stars on GitHub');
    });
  }
  if (gh.length) {
    var kept = null;
    try { kept = JSON.parse(localStorage.getItem('mp_stars') || 'null'); } catch (e) {}
    star(kept && kept.n > 0 ? kept.n : stars);                      // (no call from automated browsers, the checks and bots: GitHub answers 60
    if (!(kept && Date.now() - kept.t < 36e5) && window.fetch && !navigator.webdriver)   //  an hour per address, and the checks' fresh browsers use them up)
      fetch('https://api.github.com/repos/' + REPO)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { var n = j && j.stargazers_count; if (!(n > 0)) return; star(n); try { localStorage.setItem('mp_stars', JSON.stringify({ n: n, t: Date.now() })); } catch (e) {} })
      .catch(function () {});
  }
  function ready() { root.classList.add('ready'); }
  if (d.readyState === 'complete') ready(); else window.addEventListener('load', ready);
})();
