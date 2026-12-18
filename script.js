'use strict';

(function () {
  // 1. Mobile Hamburger Navigation (from Instinct)
  var menuBtn = document.querySelector('.menu-toggle');
  var navLinks = document.getElementById('nav-links');

  function setMenu(open) {
    if (!menuBtn || !navLinks) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'اقفل القائمة' : 'افتح القائمة');
    menuBtn.querySelector('.menu-icon').hidden = open;
    menuBtn.querySelector('.close-icon').hidden = !open;
    navLinks.classList.toggle('nav-open', open);
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuBtn.focus();
    }
  });

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      var id = link.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  });

  // 2. Intro Video Custom Cover Overlay (Instinct instant-load UX)
  var introVideo = document.getElementById('introVideo');
  var introPlayOverlay = document.getElementById('introPlayOverlay');

  if (introVideo && introPlayOverlay) {
    introPlayOverlay.addEventListener('click', function () {
      introPlayOverlay.hidden = true;
      introVideo.play().catch(function () {
        introVideo.controls = true;
      });
    });
  }

  // Pause other videos when one starts playing
  var allVideos = document.querySelectorAll('video');
  allVideos.forEach(function (v) {
    v.addEventListener('play', function () {
      if (v === introVideo && introPlayOverlay) {
        introPlayOverlay.hidden = true;
      }
      allVideos.forEach(function (other) {
        if (other !== v && !other.paused) other.pause();
      });
    });
  });

  // 3. Interactive 3D Character Guide + Top Progress Bar (Muse AI)
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[data-guide]'));
  var guide = document.getElementById('guide');
  var guideText = document.getElementById('guideText');
  var guideNext = document.getElementById('guideNext');
  var guideChar = document.getElementById('guideChar');
  var guideClose = document.getElementById('guideClose');
  var dotsBox = document.getElementById('guideDots');
  var progress = document.getElementById('progress');
  var current = 0;
  var minimized = false;

  var dots = sections.map(function (sec, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'انتقل لقسم: ' + (sec.getAttribute('data-label') || ''));
    b.addEventListener('click', function () { goTo(i); });
    dotsBox.appendChild(b);
    return b;
  });

  function goTo(i) {
    if (i < 0) i = 0;
    if (i >= sections.length) i = sections.length - 1;
    sections[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updateDots() {
    dots.forEach(function (d, i) {
      d.classList.toggle('on', i === current);
    });
  }

  function setCurrent(i) {
    if (i === current && guide.classList.contains('show')) {
      updateDots();
      return;
    }
    current = i;
    guideText.classList.add('swap');
    setTimeout(function () {
      guideText.textContent = sections[i].getAttribute('data-guide');
      guideText.classList.remove('swap');
    }, 210);
    guideNext.textContent = (i >= sections.length - 1) ? 'ارجع لفوق ↑' : 'القسم اللي بعده ↓';
    guide.classList.remove('pop');
    void guide.offsetWidth;
    guide.classList.add('pop');
    updateDots();
  }

  updateDots();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var i = sections.indexOf(e.target);
          guide.classList.add('show');
          if (i > 0) {
            if (!minimized) guide.classList.remove('min');
            setCurrent(i);
          } else {
            guide.classList.add('min');
            current = 0;
            guideText.textContent = sections[0].getAttribute('data-guide');
            guideNext.textContent = 'القسم اللي بعده ↓';
            updateDots();
          }
        }
      });
    }, { rootMargin: '-42% 0px -42% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  } else {
    guide.classList.add('show');
  }

  guideNext.addEventListener('click', function () {
    goTo(current >= sections.length - 1 ? 0 : current + 1);
  });

  guideChar.addEventListener('click', function () {
    if (guide.classList.contains('min')) {
      minimized = false;
      guide.classList.remove('min');
    } else {
      goTo(current >= sections.length - 1 ? 0 : current + 1);
    }
  });

  guideClose.addEventListener('click', function () {
    minimized = true;
    guide.classList.add('min');
  });

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 4. Lightbox for Landing Pages, Designs, Logos & Testimonials
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');

  document.querySelectorAll('[data-zoom] img').forEach(function (img) {
    img.parentElement.addEventListener('click', function () {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightboxImg.removeAttribute('src');
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });

  // 5. Scroll Reveal & Stats Counter Animation
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          rio.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { rio.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var start = null;
    var dur = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = prefix + Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          animateCounter(e.target);
          cio.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }
})();
