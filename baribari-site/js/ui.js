/* Page behaviour: logo pieces, preloader, nav, scroll stage, story words, photo slots. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };

  // Fill every logo svg with the traced letters and give each a scatter direction
  var L = window.BARI_LOGO, NS = 'http://www.w3.org/2000/svg';
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  var vec = L.paths.map(function () { return [rnd() * 2.4 * L.w, -0.6 * L.h - Math.abs(rnd()) * 1.6 * L.h, rnd() * 140]; });
  $$('[data-logo]').forEach(function (svg) {
    L.paths.forEach(function (dpath, i) {
      var p = d.createElementNS(NS, 'path'); p.setAttribute('d', dpath);
      p.style.setProperty('--i', i); p.style.setProperty('--d', (rnd() * 100).toFixed(0)); p.style.setProperty('--dx', vec[i][0].toFixed(0));
      p.style.setProperty('--dy', vec[i][1].toFixed(0)); p.style.setProperty('--r', vec[i][2].toFixed(0));
      svg.appendChild(p);
    });
    svg.style.setProperty('--s', svg.matches('.pagehead__logo,.sprinkle,.drawer__logo') ? .3 : 0);
  });
  function assemble(svg, after) {
    svg.classList.add('is-assembling'); svg.style.setProperty('--s', 0);
    setTimeout(function () { svg.classList.remove('is-assembling'); if (after) after(); }, 2200);
  }

  // Preloader: outline draws, letters fill like a poured cup, curtain lifts. Hero then pops in on its own.
  var loader = $('#loader'), heroLogo = $('.hero__logo'), scrollScatter = false, seen = false;
  try { seen = sessionStorage.getItem('bb-seen') === '1'; sessionStorage.setItem('bb-seen', '1'); } catch (e) {}
  var soup = $('#soupPieces'), parts = [], COL = ['#e6a98f', '#cfe3a5', '#d9b66a', '#f6f9dc', '#c5cdf0'];
  if (soup) L.paths.forEach(function (dp, i) {
    var p = d.createElementNS(NS, 'path'); p.setAttribute('d', dp); p.setAttribute('class', 'piece'); p.style.setProperty('--c', COL[i % COL.length]);
    soup.appendChild(p); parts.push({ el: p });
  });
  function ready() {
    body.classList.remove('is-loading'); root.classList.add('is-ready'); body.classList.add('is-ready');
    if (loader) loader.classList.add('is-done');
    if (heroLogo) { heroLogo.classList.add('is-popped'); setTimeout(function () { scrollScatter = true; }, 2400); }
  }
  function runLoader() {
    var BX = L.w / 2, BY = 748, t0 = performance.now(), last = t0, phase = 0, finished = 0, spoon = $('#spoon'), scene = $('.loader__scene'), rising = false;
    parts.forEach(function (o, i) {
      var bb = o.el.getBBox(); o.cx = bb.x + bb.width / 2; o.cy = bb.y + bb.height / 2;
      o.a = i * 2.4; o.r = .5 + ((i * 37) % 10) / 20; o.start = 1.1 + i * .04;
    });
    (function tick(now) {
      var t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000), ramp = clamp(t / .9); last = now;
      phase += dt * (1.2 + ramp * 4.5);
      var zt = clamp((t - .9) / 1.6), ze = zt < .5 ? 2 * zt * zt : 1 - Math.pow(-2 * zt + 2, 2) / 2, z = .78 + .22 * ze, vw = L.w * z, vh = 900 * z;
      scene.setAttribute('viewBox', (L.w / 2 - vw / 2).toFixed(1) + ' ' + (BY - (.56 + .27 * ze) * vh).toFixed(1) + ' ' + vw.toFixed(1) + ' ' + vh.toFixed(1));
      if (spoon) spoon.setAttribute('transform', 'translate(' + (BX + Math.cos(phase) * 34).toFixed(1) + ' ' + (BY + Math.sin(phase) * 8).toFixed(1) + ') rotate(' + (Math.sin(phase) * 9).toFixed(1) + ')');
      if (t > 1.1 && !rising) { rising = true; loader.classList.add('is-rising'); }
      parts.forEach(function (o) {
        if (o.done) return;
        var a = o.a + phase, x = BX + Math.cos(a) * 165 * o.r, y = BY + Math.sin(a) * 24 * o.r - Math.abs(Math.sin(a * 2)) * 8 * ramp;
        var tx = x - o.cx, ty = y - o.cy, rot = a * 57 + o.a * 20, s = .38;
        if (t >= o.start) {
          if (!o.from) o.from = { x: tx, y: ty, r: rot % 360, s: s };
          var u = clamp((t - o.start) / .8), e = 1 - Math.pow(1 - u, 3), k = 1.4, bk = 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
          if (u >= 1) { o.el.style.transform = 'none'; o.done = true; finished++; return; }
          tx = o.from.x * (1 - e); ty = o.from.y * (1 - e) - Math.sin(Math.PI * u) * 170; rot = o.from.r * (1 - e); s = o.from.s + (1 - o.from.s) * bk;
        }
        o.el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) rotate(' + rot.toFixed(0) + 'deg) scale(' + s.toFixed(3) + ')';
      });
      if (finished < parts.length) requestAnimationFrame(tick);
      else {
        loader.classList.add('is-set');
        setTimeout(function () { loader.classList.add('is-leaving'); }, 650);
        setTimeout(ready, 1600);
      }
    })(t0);
  }
  if (!loader) setTimeout(ready, 60); else if (seen || reduce) setTimeout(ready, 80); else runLoader();

  // Hero letters drift with the pointer, each at its own depth
  if (heroLogo && matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
    addEventListener('pointermove', function (e) {
      if (scrollY > innerHeight) return;
      heroLogo.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
      heroLogo.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
    });
  }

  $('#year').textContent = new Date().getFullYear();

  // Nav, scroll progress and side drawer
  var nav = $('#nav'), burger = $('#burger'), drawer = $('#overlay'), scrim = $('#scrim'), bar = $('#progress'), lastY = 0;
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open); drawer.classList.toggle('is-open', open); scrim.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', !open); if (open) drawer.removeAttribute('inert'); else drawer.setAttribute('inert', '');
    body.style.overflow = open ? 'hidden' : '';
    if (open) $('.drawer__close').focus(); else if (drawer.contains(d.activeElement)) burger.focus();
  }
  burger.addEventListener('click', function () { setMenu(true); });
  $('.drawer__close').addEventListener('click', function () { setMenu(false); });
  scrim.addEventListener('click', function () { setMenu(false); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  var tx = null;
  drawer.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  drawer.addEventListener('touchend', function (e) { if (tx !== null && e.changedTouches[0].clientX - tx > 70) setMenu(false); tx = null; });
  matchMedia('(min-width:1000px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  // Story text split into words
  var story = $('#story'), st = $('#storyText'), words = [], stage = $('#stage') || d.createElement('div');
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
    words = $$('span', st);
  }

  function onScroll() {
    var vh = innerHeight;
    var y = scrollY; nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 240 && !drawer.classList.contains('is-open')); lastY = y;
    bar.style.transform = 'scaleX(' + (y / Math.max(1, d.documentElement.scrollHeight - vh)).toFixed(4) + ')';
    if (scrollScatter && heroLogo) heroLogo.style.setProperty('--s', (clamp(scrollY / (vh * 0.8)) * 0.55).toFixed(3));
    if (!reduce && stage && story) {
      var r = stage.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - vh) / 0.65), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      stage.style.setProperty('--p', e.toFixed(4));
      var s = st.getBoundingClientRect(), q = clamp((vh * .9 - s.top) / (s.height + vh * .3));
      var lit = q * (words.length + 3);
      words.forEach(function (w, i) { w.classList.toggle('is-lit', i < lit); });
    }
  }
  var tick = false;
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { onScroll(); tick = false; }); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

  // Headings fade in once
  var items = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }); }, { threshold: .3 });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('is-in'); });

  // Credit line: handle letters tumble in like the logo, and shuffle again on hover
  var cn = $('.credit__name'), cr = $('.credit');
  if (cn) {
    cn.innerHTML = '@zyrac__'.split('').map(function (c, i) {
      var v = [rnd() * 90, -30 - Math.abs(rnd()) * 60, rnd() * 120, rnd() * 10, rnd() * 14, rnd() * 24];
      return '<span style="--i:' + i + ';--dx:' + v[0].toFixed(0) + ';--dy:' + v[1].toFixed(0) + ';--r:' + v[2].toFixed(0) + ';--hx:' + v[3].toFixed(1) + ';--hy:' + v[4].toFixed(1) + ';--hr:' + v[5].toFixed(0) + '">' + c + '</span>';
    }).join('');
    if ('IntersectionObserver' in window && !reduce) {
      var cio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { cr.classList.add('is-in'); cio.disconnect(); } }, { threshold: .6 });
      cio.observe(cr);
    } else cr.classList.add('is-in');
  }

  // Sketch boil: the pencil displacement re-rolls a few times a second
  var seedEl = $('#roughSeed');
  if (seedEl && !reduce) { var sd = 1; setInterval(function () { sd = sd % 6 + 1; seedEl.setAttribute('seed', sd); }, 170); }

  // Menu cards on the table can be picked up and moved (mouse only)
  var topZ = 10;
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.card').forEach(function (c) {
    var ox = 0, oy = 0, x = 0, y = 0;
    c.addEventListener('pointerdown', function (e) { c.setPointerCapture(e.pointerId); ox = e.clientX - x; oy = e.clientY - y; c.classList.add('is-drag'); c.style.zIndex = ++topZ; });
    c.addEventListener('pointermove', function (e) {
      if (!c.classList.contains('is-drag')) return;
      x = e.clientX - ox; y = e.clientY - oy; c.style.setProperty('--tx', x + 'px'); c.style.setProperty('--ty', y + 'px');
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { c.addEventListener(t, function () { c.classList.remove('is-drag'); }); });
  });

  // Contact: copy the address
  var copyBtn = $('#copyAddr');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var t = 'FF01, Setu Eventi, Umashankar Joshi Marg, Chimanlal Girdharlal Rd, Ahmedabad, Gujarat 380009';
    function ok() { copyBtn.textContent = 'Copied'; setTimeout(function () { copyBtn.textContent = 'Copy address'; }, 1800); }
    function fallback() {
      var ta = d.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; body.appendChild(ta); ta.select();
      try { d.execCommand('copy'); ok(); } catch (e) {} body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
  });

  // Photo slots: if a file exists at data-img it replaces the placeholder
  $$('.ph[data-img]').forEach(function (ph) {
    var im = new Image(); im.alt = ph.dataset.alt || ''; im.loading = 'lazy'; im.decoding = 'async';
    im.onload = function () { ph.appendChild(im); ph.classList.add('has-img'); ph.dispatchEvent(new Event('photo')); };
    im.src = ph.dataset.img;
  });
})();
