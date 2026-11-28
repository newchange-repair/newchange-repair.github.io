/* 뉴체인지 아이폰수리 별내 — interactions
   1) nav 상태   2) 스크롤 등장   3) 수리 사진 라이트박스   4) FAQ 한 번에 하나 열기 */

(function () {
  'use strict';

  /* ---------- 1. nav ---------- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (window.scrollY > 12) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 3. lightbox ---------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbSub = document.getElementById('lb-sub');
  var lbCount = document.getElementById('lb-count');
  var current = -1;
  var lastFocused = null;

  function render(i) {
    if (!shots.length) return;
    current = (i + shots.length) % shots.length;
    var btn = shots[current];
    var img = btn.querySelector('img');
    lbImg.src = btn.getAttribute('data-src');
    lbImg.alt = img ? img.alt : '';
    lbCap.textContent = btn.getAttribute('data-cap') || '';
    lbSub.textContent = btn.getAttribute('data-sub') || '';
    lbCount.textContent = (current + 1) + ' / ' + shots.length;
  }

  function open(i) {
    lastFocused = document.activeElement;
    render(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    document.getElementById('lb-close').focus();
  }

  function close() {
    lb.classList.remove('is-open');
    var done = function () {
      lb.hidden = true;
      lbImg.removeAttribute('src');
      document.body.style.overflow = '';
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else setTimeout(done, 220);
  }

  shots.forEach(function (btn, i) {
    btn.addEventListener('click', function () { open(i); });
  });

  document.getElementById('lb-close').addEventListener('click', close);
  document.getElementById('lb-prev').addEventListener('click', function () { render(current - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { render(current + 1); });

  lb.addEventListener('click', function (e) {
    if (e.target === lb) close();
  });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowRight') { render(current + 1); return; }
    if (e.key === 'ArrowLeft') { render(current - 1); }
  });

  /* swipe on touch devices */
  var startX = null;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) startX = e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = (e.changedTouches[0].clientX - startX);
    if (Math.abs(dx) > 55) render(current + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  /* ---------- 4. FAQ: one open at a time ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.faq-list details'));
  items.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      items.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });
})();
