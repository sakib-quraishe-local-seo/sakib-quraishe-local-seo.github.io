// Sakib Quraishe - GitHub site interactions (dark playful aurora)
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var COLORS = ['#E84393', '#FF5CA8', '#D946EF', '#F59E0B', '#FFC24D'];

  function burst(x, y, count) {
    if (reduced) return;
    count = count || 18;
    for (var i = 0; i < count; i++) {
      var dot = document.createElement('span');
      var angle = Math.random() * Math.PI * 2;
      var distance = 42 + Math.random() * 92;
      dot.className = 'burst-dot';
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      dot.style.color = COLORS[i % COLORS.length];
      dot.style.background = COLORS[i % COLORS.length];
      dot.style.setProperty('--bx', Math.cos(angle) * distance + 'px');
      dot.style.setProperty('--by', Math.sin(angle) * distance - 24 + 'px');
      document.body.appendChild(dot);
      (function (el) { setTimeout(function () { el.remove(); }, 860); })(dot);
    }
  }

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

  // Headline word reveal
  document.querySelectorAll('.ed-headline').forEach(function (headline) {
    headline.querySelectorAll('.ed-word').forEach(function (word, i) {
      word.style.transitionDelay = reduced ? '0ms' : (i * 80) + 'ms';
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { headline.classList.add('in'); });
    });
  });

  // Scroll reveal with stagger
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
    }, { threshold: 0.09, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach(function (el) {
      var siblings = Array.prototype.filter.call(
        el.parentNode ? el.parentNode.children : [],
        function (c) { return c.classList && c.classList.contains('reveal'); });
      el.style.transitionDelay = Math.min(Math.max(siblings.indexOf(el), 0), 8) * 75 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Count-up stats (final values already in HTML)
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    if (reduced) { el.textContent = target; return; }
    el.textContent = '0';
    var duration = 1650, start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { countUp(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { if (!reduced) el.textContent = '0'; cio.observe(el); });
  } else { counters.forEach(countUp); }

  // FAQ accordion
  var faqItems = document.querySelectorAll('.ed-faq-item');
  faqItems.forEach(function (item) {
    var btn = item.querySelector('.ed-faq-q');
    var panel = item.querySelector('.ed-faq-a');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      faqItems.forEach(function (other) {
        other.classList.remove('open');
        var ob = other.querySelector('.ed-faq-q');
        var op = other.querySelector('.ed-faq-a');
        if (ob) ob.setAttribute('aria-expanded', 'false');
        if (op) op.style.maxHeight = '0px';
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // Active nav
  var here = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.ed-nav a:not(.ed-btn)').forEach(function (a) {
    var match = a.getAttribute('href') === here;
    a.classList.toggle('active', match);
    if (match) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  // Progress, header, back-to-top, portrait parallax
  var progress = document.querySelector('.ed-progress');
  var header = document.querySelector('.ed-header');
  var toTop = document.querySelector('.ed-to-top');
  var portraitImg = document.querySelector('.ed-portrait-frame img');
  var scrollTicking = false;
  function onScrollFx() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 600);
    if (portraitImg && !reduced) {
      var rect = portraitImg.getBoundingClientRect();
      var offset = Math.max(-14, Math.min(14, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.04));
      portraitImg.style.transform = 'translateY(' + offset.toFixed(1) + 'px) scale(1.07)';
    }
    scrollTicking = false;
  }
  window.addEventListener('scroll', function () {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onScrollFx); }
  }, { passive: true });
  onScrollFx();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  // Services marquee on Home, built from the existing service index
  var stats = document.querySelector('.ed-stats');
  var serviceLinks = document.querySelectorAll('.ed-index-row h3 a');
  if (stats && serviceLinks.length >= 12) {
    var names = Array.prototype.map.call(serviceLinks, function (a) { return a.textContent.trim(); }).slice(0, 12);
    var marquee = document.createElement('div');
    marquee.className = 'play-marquee';
    marquee.setAttribute('aria-hidden', 'true');
    var track = document.createElement('div');
    track.className = 'play-marquee-track';
    names.concat(names).forEach(function (name) {
      var pill = document.createElement('span');
      pill.textContent = name;
      track.appendChild(pill);
    });
    marquee.appendChild(track);
    stats.parentNode.insertBefore(marquee, stats.nextSibling);
  }

  // Hero particle canvas: drifting linked orbs, mouse repel, click burst
  var hero = document.querySelector('.ed-hero');
  if (hero && !reduced) {
    var canvas = document.createElement('canvas');
    canvas.className = 'hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext('2d');
    var particles = [], bursts = [], mouse = { x: -9999, y: -9999 };
    var W = 0, H = 0, rafId = null, heroVisible = true;
    function resizeCanvas() {
      var rect = hero.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(rect.width, 1); H = Math.max(rect.height, 1);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(175, Math.max(68, W * H / 8500)));
      if (window.innerWidth < 640) count = Math.min(count, 88);
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - .5) * .82, vy: (Math.random() - .5) * .82,
          r: 1.2 + Math.random() * 2.7, color: COLORS[i % COLORS.length]
        });
      }
    }
    function drawParticles() {
      if (!heroVisible) { rafId = null; return; }
      ctx.clearRect(0, 0, W, H);
      particles.forEach(function (p) {
        var dx = p.x - mouse.x, dy = p.y - mouse.y;
        var dist2 = dx * dx + dy * dy;
        if (dist2 < 14400 && dist2 > 0.01) {
          var dist = Math.sqrt(dist2), force = (120 - dist) / 120 * .055;
          p.vx += dx / dist * force; p.vy += dy / dist * force;
        }
        p.vx *= .985; p.vy *= .985;
        if (Math.abs(p.vx) < .17) p.vx += (Math.random() - .5) * .022;
        if (Math.abs(p.vy) < .17) p.vy += (Math.random() - .5) * .022;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -12) p.x = W + 12; if (p.x > W + 12) p.x = -12;
        if (p.y < -12) p.y = H + 12; if (p.y > H + 12) p.y = -12;
      });
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var a = particles[i], b = particles[j];
          var ddx = a.x - b.x, ddy = a.y - b.y, dd = ddx * ddx + ddy * ddy;
          if (dd < 10000) {
            ctx.strokeStyle = 'rgba(255,150,205,' + ((1 - Math.sqrt(dd) / 100) * .16) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      particles.forEach(function (p) {
        ctx.globalAlpha = .82; ctx.fillStyle = p.color;
        ctx.shadowColor = p.color; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      bursts = bursts.filter(function (p) { return p.life > 0; });
      bursts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vx *= .94; p.vy = p.vy * .94 + .035; p.life -= .022;
        ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(drawParticles);
    }
    function startCanvas() { if (!rafId && heroVisible) rafId = requestAnimationFrame(drawParticles); }
    resizeCanvas(); startCanvas();
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer); resizeTimer = setTimeout(resizeCanvas, 180);
    }, { passive: true });
    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; }, { passive: true });
    hero.addEventListener('click', function (e) {
      if (e.target.closest('a, button, .play-chip, .play-orb')) return;
      var rect = hero.getBoundingClientRect();
      var x = e.clientX - rect.left, y = e.clientY - rect.top;
      for (var i = 0; i < 26; i++) {
        var angle = Math.random() * Math.PI * 2, speed = 1 + Math.random() * 3.4;
        bursts.push({ x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - .7,
          r: 1.6 + Math.random() * 3, life: 1, color: COLORS[i % COLORS.length] });
      }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) startCanvas();
      }, { threshold: 0.02 }).observe(hero);
    }
  }

  // Draggable, poppable keyword chips in the hero
  if (hero) {
    var chipLabels = ['Local SEO', 'Google Maps', 'AI Search', 'GBP', 'Reviews', 'Calls'];
    var spots = [[3, 9], [43, 4], [88, 10], [4, 82], [47, 91], [89, 78]];
    if (window.innerWidth < 640) { chipLabels = chipLabels.slice(0, 4); spots = [[3, 4], [68, 3], [4, 90], [66, 91]]; }
    chipLabels.forEach(function (label, index) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'play-chip';
      chip.setAttribute('aria-label', label + ' (drag me, or tap to pop)');
      chip.innerHTML = '<span></span>';
      chip.firstChild.textContent = label;
      chip.style.left = spots[index][0] + '%';
      chip.style.top = spots[index][1] + '%';
      hero.appendChild(chip);

      var startX = 0, startY = 0, originX = 0, originY = 0, moved = 0, dragging = false;
      chip.addEventListener('pointerdown', function (e) {
        dragging = true; moved = 0;
        startX = e.clientX; startY = e.clientY;
        originX = chip.offsetLeft; originY = chip.offsetTop;
        chip.classList.add('dragging');
        chip.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      chip.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX, dy = e.clientY - startY;
        moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        var maxX = hero.clientWidth - chip.offsetWidth - 6;
        var maxY = hero.clientHeight - chip.offsetHeight - 6;
        chip.style.left = Math.max(6, Math.min(maxX, originX + dx)) + 'px';
        chip.style.top = Math.max(6, Math.min(maxY, originY + dy)) + 'px';
      });
      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        chip.classList.remove('dragging');
        if (moved < 7) {
          burst(e.clientX, e.clientY, 22);
          chip.classList.add('popped');
          setTimeout(function () {
            var maxX = Math.max(hero.clientWidth - chip.offsetWidth - 12, 12);
            var maxY = Math.max(hero.clientHeight - chip.offsetHeight - 12, 12);
            chip.style.left = (6 + Math.random() * maxX) + 'px';
            chip.style.top = (6 + Math.random() * maxY) + 'px';
            chip.classList.remove('popped');
          }, reduced ? 80 : 650);
        }
      }
      chip.addEventListener('pointerup', endDrag);
      chip.addEventListener('pointercancel', function () { dragging = false; chip.classList.remove('dragging'); });
    });
  }

  // Floating icon orbs around the portrait
  var portrait = document.querySelector('.ed-portrait');
  if (portrait) {
    var icons = [
      '<path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
      '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
      '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
      '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'
    ];
    icons.forEach(function (path, i) {
      var orb = document.createElement('button');
      orb.type = 'button';
      orb.className = 'play-orb orb-' + (i + 1);
      orb.setAttribute('aria-label', 'Playful orb');
      orb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>';
      orb.addEventListener('click', function (e) { burst(e.clientX, e.clientY, 24); });
      portrait.appendChild(orb);
    });
  }

  // Cursor glow + sparkle trail (desktop)
  if (finePointer && !reduced) {
    var glow = document.querySelector('.cursor-glow');
    var lastSparkle = 0, glowTicking = false, gx = 0, gy = 0;
    window.addEventListener('pointermove', function (e) {
      gx = e.clientX; gy = e.clientY;
      if (glow && !glowTicking) {
        glowTicking = true;
        requestAnimationFrame(function () {
          glow.style.transform = 'translate(' + (gx - 170) + 'px,' + (gy - 170) + 'px)';
          glow.classList.add('on');
          glowTicking = false;
        });
      }
      var now = performance.now();
      if (now - lastSparkle > 95) {
        lastSparkle = now;
        var sparkle = document.createElement('span');
        var color = COLORS[Math.floor(Math.random() * COLORS.length)];
        sparkle.className = 'sparkle';
        sparkle.style.left = gx + 'px'; sparkle.style.top = gy + 'px';
        sparkle.style.color = color; sparkle.style.background = color;
        sparkle.style.setProperty('--dx', (Math.random() * 54 - 27) + 'px');
        sparkle.style.setProperty('--dy', (Math.random() * 54 - 27) + 'px');
        document.body.appendChild(sparkle);
        setTimeout(function () { sparkle.remove(); }, 800);
      }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { if (glow) glow.classList.remove('on'); });
  }

  // Magnetic gradient buttons
  if (finePointer && !reduced) {
    document.querySelectorAll('.ed-btn-crimson, .ed-btn-cream').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - (r.left + r.width / 2)) * .18).toFixed(1) + 'px,' +
          ((e.clientY - (r.top + r.height / 2)) * .26).toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  // Animated layer inside the two hero cards: drifting orbs + shine sweep
  // (CSS), cursor spotlight + gentle tilt/parallax (fine pointers).
  document.querySelectorAll('.ed-hero-copy, .ed-portrait').forEach(function (card) {
    var fx = document.createElement('div');
    fx.className = 'hero-card-fx';
    fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = '<span class="hero-inner-orb orb-a"></span>' +
      '<span class="hero-inner-orb orb-b"></span>' +
      '<span class="hero-inner-orb orb-c"></span>' +
      '<span class="hero-shine"></span>';
    card.insertBefore(fx, card.firstChild);
    if (!finePointer || reduced) return;
    var ticking = false, lastEvent = null;
    card.addEventListener('mousemove', function (e) {
      lastEvent = e;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        if (!lastEvent) return;
        var r = card.getBoundingClientRect();
        var px = (lastEvent.clientX - r.left) / r.width;
        var py = (lastEvent.clientY - r.top) / r.height;
        fx.style.setProperty('--mx', (px * 100) + '%');
        fx.style.setProperty('--my', (py * 100) + '%');
        card.style.transition = 'transform .18s ease-out';
        card.style.transform = 'perspective(1150px) rotateX(' + ((.5 - py) * 3.6).toFixed(2) + 'deg) rotateY(' +
          ((px - .5) * 4.2).toFixed(2) + 'deg) translateY(-2px)';
        if (card.classList.contains('ed-portrait') && portraitImg) {
          portraitImg.style.transform = 'translate(' + ((px - .5) * -11).toFixed(1) + 'px,' +
            ((py - .5) * -9).toFixed(1) + 'px) scale(1.09)';
        }
      });
    }, { passive: true });
    card.addEventListener('mouseleave', function () {
      lastEvent = null;
      card.style.transition = 'transform .6s cubic-bezier(.2,1.4,.35,1)';
      card.style.transform = '';
      if (card.classList.contains('ed-portrait') && portraitImg) {
        portraitImg.style.transform = 'scale(1.07)';
      }
    });
  });

  // 3D tilt + glare on glass cards
  if (finePointer && !reduced) {
    document.querySelectorAll('.ed-principle, .ed-index-row, .ed-case-row, .ed-stat, .ed-ledger-row').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
        card.style.transition = 'transform .16s ease-out';
        card.style.transform = 'perspective(900px) rotateX(' + ((.5 - py) * 6).toFixed(2) + 'deg) rotateY(' +
          ((px - .5) * 7).toFixed(2) + 'deg) translateY(-3px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transition = 'transform .55s cubic-bezier(.2,1.4,.35,1)';
        card.style.transform = '';
      });
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();