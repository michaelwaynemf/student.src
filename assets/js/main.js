/* =============================================
   SRC Sports Academy — main.js
   Vanilla JS (no jQuery required)
   ============================================= */

(function () {
  'use strict';

  /* ── UTILITIES ── */

  /** Show a toast message */
  function showToast(msg, duration = 3500) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

  /** Build a simple math CAPTCHA inside an element */
  function makeCaptcha(el) {
    if (!el) return null;
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    el.innerHTML =
      `<label>What is ${a} + ${b}?&nbsp;
        <input type="number" aria-label="CAPTCHA answer" required
               data-answer="${a + b}" min="0" max="18" style="width:70px">
      </label>`;
    return a + b;
  }

  /** Validate email format */
  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  /* ── NAV TOGGLE ── */
  const navToggle = document.getElementById('nav-toggle');
  const mainNav   = document.getElementById('main-nav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mainNav.classList.toggle('open', !expanded);
    });

    // Close nav when a link is clicked (mobile)
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('open');
      });
    });

    // Close nav on outside click
    document.addEventListener('click', e => {
      if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) {
        navToggle.setAttribute('aria-expanded', 'false');
        mainNav.classList.remove('open');
      }
    });
  }

  /* ── ACTIVE NAV LINK ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) link.classList.add('active');
    else link.classList.remove('active');
  });

  /* ── SCROLL-REVEAL ── */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Stagger each card slightly
            setTimeout(() => entry.target.classList.add('visible'), i * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach(el => observer.observe(el));
  } else {
    // Fallback: show all immediately
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ── SEARCH ── */
  const searchInput   = document.getElementById('site-search');
  const searchResults = document.getElementById('search-results');

  if (searchInput && searchResults) {
    let debounceTimer;

    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const q = searchInput.value.trim().toLowerCase();
        searchResults.innerHTML = '';

        if (!q) return; // Don't show everything on empty query

        const cards   = document.querySelectorAll('.card');
        const matches = [];

        cards.forEach(card => {
          if (card.textContent.toLowerCase().includes(q)) {
            matches.push(card.cloneNode(true));
          }
        });

        if (matches.length === 0) {
          searchResults.innerHTML = '<p style="color:var(--clr-text-muted)">No results found.</p>';
        } else {
          matches.forEach(el => {
            el.classList.add('visible'); // Ensure cloned reveals are visible
            searchResults.appendChild(el);
          });
        }
      }, 220); // debounce
    });
  }

  /* ── VISITOR COUNTER ── */
  const counterEl = document.getElementById('visitor-count');
  if (counterEl) {
    try {
      const key   = 'srcVisitorCount';
      let count   = parseInt(localStorage.getItem(key) || '0', 10);
      count      += 1;
      localStorage.setItem(key, String(count));
      counterEl.textContent = count.toLocaleString();
    } catch (_) {
      counterEl.textContent = '—'; // localStorage may be blocked
    }
  }

  /* ── CAPTCHA SETUP ── */
  makeCaptcha(document.getElementById('newsletter-captcha'));
  makeCaptcha(document.getElementById('register-captcha'));
  makeCaptcha(document.getElementById('booking-captcha'));

  /* ── GENERIC FORM HANDLER ── */
  function handleForm(form) {
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();

      // CAPTCHA check
      const captchaInput = form.querySelector('input[data-answer]');
      if (captchaInput) {
        const expected = Number(captchaInput.dataset.answer);
        if (Number(captchaInput.value) !== expected) {
          showToast('❌ CAPTCHA answer is incorrect. Please try again.');
          return;
        }
      }

      // Email validation
      const emailInput = form.querySelector('input[type="email"]');
      if (emailInput && emailInput.value && !isValidEmail(emailInput.value)) {
        showToast('❌ Please enter a valid email address.');
        emailInput.focus();
        return;
      }

      showToast('✅ Thanks! Your submission has been received.');
      form.reset();

      // Re-generate CAPTCHA after submit
      const captchaEl = form.querySelector('.captcha');
      if (captchaEl) makeCaptcha(captchaEl);
    });
  }

  handleForm(document.getElementById('newsletter-form'));
  handleForm(document.getElementById('register-form'));
  handleForm(document.getElementById('booking-form'));
    handleForm(document.getElementById('footer-newsletter-form'));

  /* ── SPORTS TICKER SETUP ── */
  (function initSportsTicker() {
    const track = document.querySelector('.sports-ticker .ticker-track');
    if (!track) return;

    // Duplicate content for seamless looping
    track.innerHTML = track.innerHTML + track.innerHTML;

    function setupTicker() {
      const trackWidth = track.scrollWidth;
      const pxPerSecond = 80; // speed (higher = faster)
      const duration = Math.max(10, Math.round(trackWidth / pxPerSecond));
      track.style.animationDuration = duration + 's';
    }

    // Wait for images to load before measuring
    const imgs = Array.from(track.querySelectorAll('img'));
    if (imgs.length === 0) {
      setupTicker();
    } else {
      let remaining = imgs.length;
      imgs.forEach(img => {
        if (img.complete) {
          remaining -= 1;
          if (remaining === 0) setupTicker();
        } else {
          img.addEventListener('load', () => {
            remaining -= 1; if (remaining === 0) setupTicker();
          });
          img.addEventListener('error', () => {
            remaining -= 1; if (remaining === 0) setupTicker();
          });
        }
      });
    }

    // Respect reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      track.style.animationPlayState = 'paused';
    }
  })();

  /* ── FOOTER YEAR ── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();