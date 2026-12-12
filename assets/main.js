// Sakib Quraishe - GitHub site interactions (editorial)
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Mobile nav
  var toggle = document.querySelector('.ed-nav-toggle');
  var nav = document.getElementById('ed-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Headline word reveal (staggered)
  document.querySelectorAll('.ed-headline').forEach(function (headline) {
    var words = headline.querySelectorAll('.ed-word');
    words.forEach(function (word, i) {
      word.style.transitionDelay = reduced ? '0ms' : (i * 85) + 'ms';
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { headline.classList.add('in'); });
    });
  });

  // Scroll reveal with gentle stagger
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
          setTimeout(function () { entry.target.style.transitionDelay = '0ms'; }, 1100);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) {
      var siblings = Array.prototype.filter.call(
        el.parentNode ? el.parentNode.children : [],
        function (c) { return c.classList && c.classList.contains('reveal'); });
      var idx = Math.max(siblings.indexOf(el), 0);
      el.style.transitionDelay = Math.min(idx, 8) * 80 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Big-number count-up (HTML carries final values for no-JS/crawlers)
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = target; return; }
    el.textContent = '0';
    var duration = 1600, start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) {
      if (!reduced) el.textContent = '0';
      cio.observe(el);
    });
  } else {
    counters.forEach(countUp);
  }

  // FAQ accordion (one open at a time, clear + / -)
  var faqItems = document.querySelectorAll('.ed-faq-item');
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.ed-faq-q');
    var panel = item.querySelector('.ed-faq-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      faqItems.forEach(function (other) {
        other.classList.remove('open');
        var ob = other.querySelector('.ed-faq-q');
        var op = other.querySelector('.ed-faq-a');
        if (ob) ob.setAttribute('aria-expanded', 'false');
        if (op) op.style.maxHeight = '0px';
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // Active nav link by current page
  var here = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.ed-nav a:not(.ed-btn)').forEach(function (a) {
    var match = a.getAttribute('href') === here;
    a.classList.toggle('active', match);
    if (match) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  // Crimson scroll progress, header shadow, back-to-top, portrait parallax
  var progress = document.querySelector('.ed-progress');
  var header = document.querySelector('.ed-header');
  var toTop = document.querySelector('.ed-to-top');
  var portraitImg = document.querySelector('.ed-portrait-frame img');
  var ticking = false;
  function onScrollFx() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
    if (portraitImg && !reduced) {
      var rect = portraitImg.getBoundingClientRect();
      var offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.045;
      offset = Math.max(-16, Math.min(16, offset));
      portraitImg.style.transform = 'translateY(' + offset.toFixed(1) + 'px) scale(1.07)';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFx); }
  }, { passive: true });
  onScrollFx();
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  // Magnetic crimson buttons (fine pointers only)
  if (finePointer && !reduced) {
    document.querySelectorAll('.ed-btn-crimson').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.26;
        btn.style.transition = 'transform .18s ease-out, box-shadow .25s ease, background .25s ease';
        btn.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform .55s cubic-bezier(.2,1.6,.4,1), box-shadow .25s ease, background .25s ease';
        btn.style.transform = '';
      });
    });
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
