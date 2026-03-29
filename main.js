/* ============================================================
   ELEVATE — Scroll-Driven Frame Animation Engine v4
   Uses the exact canvas+scroll logic proven in test.html
   ============================================================ */

(function () {
  var canvas  = document.getElementById('frame-canvas');
  var ctx     = canvas.getContext('2d');
  var section = document.getElementById('scroll-container');
  var overlay = document.querySelector('.hero__overlay');
  var loader  = document.getElementById('loader');
  var loaderBar  = document.getElementById('loader-bar');
  var loaderText = document.getElementById('loader-text');
  var poster  = document.getElementById('poster-fallback');

  var images  = [];
  var total   = 0;
  var loaded  = 0;
  var lastIdx = -1;

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Canvas sizing (same as test.html) ---------- */
  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width  = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (lastIdx >= 0 && images[lastIdx]) draw(images[lastIdx]);
  }

  /* ---------- Draw frame (same as test.html) ---------- */
  function draw(img) {
    var w = canvas.width / (window.devicePixelRatio || 1);
    var h = canvas.height / (window.devicePixelRatio || 1);
    var scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    var sw = w / scale, sh = h / scale;
    var sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  }

  /* ---------- Scroll handler (same as test.html) ---------- */
  function onScroll() {
    requestAnimationFrame(function () {
      var rect = section.getBoundingClientRect();
      var scrolled = -rect.top;
      var range = section.offsetHeight - window.innerHeight;
      if (range <= 0) return;

      var progress = Math.max(0, Math.min(1, scrolled / range));
      var idx = Math.min(Math.floor(progress * total), total - 1);

      // Fade hero text overlay (disappears in first 30% of scroll)
      if (overlay) {
        overlay.style.opacity = String(1 - Math.min(progress / 0.3, 1));
      }

      // Draw new frame if changed
      if (idx !== lastIdx && images[idx]) {
        draw(images[idx]);
        lastIdx = idx;
      }
    });
  }

  /* ---------- Boot ---------- */
  window.addEventListener('DOMContentLoaded', function () {
    initScrollReveal();
    initMobileNav();

    if (reducedMotion) {
      canvas.style.display = 'none';
      poster.hidden = false;
      hideLoader();
      return;
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });

    fetch('frames.json')
      .then(function (r) { return r.json(); })
      .then(function (m) {
        total = m.totalFrames;
        images = new Array(total);
        if (m.frames && m.frames[0]) poster.src = m.frames[0];

        // Load all frames in parallel (same as test.html)
        for (var i = 0; i < total; i++) {
          (function (idx, src) {
            var img = new Image();
            img.onload = function () {
              images[idx] = img;
              loaded++;
              var pct = Math.round((loaded / total) * 100);
              loaderBar.style.width = pct + '%';
              loaderText.textContent = 'Loading… ' + pct + '%';
              if (idx === 0) { draw(img); lastIdx = 0; }
              if (loaded === total) hideLoader();
            };
            img.onerror = function () { loaded++; if (loaded === total) hideLoader(); };
            img.src = src;
          })(i, m.frames[i]);
        }
      })
      .catch(function (err) {
        console.error('[Elevate] Error:', err);
        loaderText.textContent = 'Error. Please refresh.';
      });
  });

  function hideLoader() {
    loaderBar.style.width = '100%';
    loaderText.textContent = 'Ready';
    setTimeout(function () { loader.classList.add('is-hidden'); }, 300);
  }

  /* ---------- Scroll-reveal for content sections ---------- */
  function initScrollReveal() {
    var els = document.querySelectorAll(
      '.section, .value-card, .feature-item, .process-step, .metric-card, .testimonial, .cta-block'
    );
    for (var i = 0; i < els.length; i++) els[i].classList.add('reveal');

    var obs = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) entries[j].target.classList.add('is-visible');
      }
    }, { threshold: 0.1 });

    for (var k = 0; k < els.length; k++) obs.observe(els[k]);
  }

  /* ---------- Mobile nav ---------- */
  function initMobileNav() {
    var btn = document.getElementById('mobile-toggle');
    var links = document.querySelector('.nav__links');
    if (!btn || !links) return;
    btn.addEventListener('click', function () {
      links.classList.toggle('nav__links--open');
    });
  }
})();
