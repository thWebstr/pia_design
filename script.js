/* ═══════════════════════════════════════
   PIA DESIGN — script.js
═══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Nav scroll state + hide-on-scroll behaviour ──
  const nav = document.getElementById('nav');
  let lastScrollY = window.scrollY;
  let ticking = false;

  // Tunable values
  const HIDE_OFFSET = 120; // only start hiding after this scroll distance
  const DELTA_THRESHOLD = 8; // minimal delta (px) to consider a direction change

  function updateNavOnScroll() {
    const currentY = window.scrollY;

    // add/remove scrolled visual state
    nav.classList.toggle('scrolled', currentY > 60);

    // don't hide if mobile menu is open
    const mobileOpen = document.getElementById('mobileMenu')?.classList.contains('open');
    if (mobileOpen) {
      nav.classList.remove('nav-hidden');
      lastScrollY = currentY;
      return;
    }

    const delta = currentY - lastScrollY;
    if (Math.abs(delta) > DELTA_THRESHOLD) {
      if (currentY > lastScrollY && currentY > HIDE_OFFSET) {
        // scrolling down -> hide nav
        nav.classList.add('nav-hidden');
      } else if (currentY < lastScrollY) {
        // scrolling up -> show nav
        nav.classList.remove('nav-hidden');
      }
      lastScrollY = currentY;
    }
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateNavOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
  updateNavOnScroll();

  // ── Mobile burger ──
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');

  burger.addEventListener('click', () => {
    const isOpen = !mobileMenu.classList.contains('open');
    burger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    // sync ARIA
    burger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  });

  document.querySelectorAll('.mm-link').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
      // sync ARIA
      burger.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    });
  });

  // ── Hero slideshow ──
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  let current = 0;
  let timer = null;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startSlideshow() {
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  function resetSlideshow() {
    clearInterval(timer);
    startSlideshow();
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      // update aria pressed state
      dots.forEach(d => d.setAttribute('aria-pressed', 'false'));
      dot.setAttribute('aria-pressed', 'true');
      goTo(parseInt(dot.dataset.slide));
      resetSlideshow();
    });
  });

  // ensure initial aria state for dots
  dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === current)));

  startSlideshow();

  // ── Scroll reveal ──
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-up');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => observer.observe(el));

  // ── Smooth anchor scrolling with nav offset ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return; // ignore empty hashes
      let target;
      try {
        target = document.querySelector(hash);
      } catch (err) {
        return;
      }
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;
      const top = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ── Form submit (mock) ──
  const form = document.getElementById('enquiryForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> &nbsp;Enquiry received — we\'ll be in touch shortly';
      btn.style.background = 'var(--green-mid)';
      btn.disabled = true;
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
        form.reset();
      }, 4000);
    });
  }

  // ── Badge pause on hover ──
  const badge = document.getElementById('badge');
  if (badge) {
    const svg = badge.querySelector('.badge-svg');
    badge.addEventListener('mouseenter', () => {
      svg.style.animationPlayState = 'paused';
    });
    badge.addEventListener('mouseleave', () => {
      svg.style.animationPlayState = 'running';
    });
  }

  // ── Subtle parallax on hero ──
  const heroSlides = document.getElementById('heroSlides');
  if (heroSlides) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      if (scrolled < window.innerHeight) {
        heroSlides.style.transform = `translateY(${scrolled * 0.28}px)`;
      }
    }, { passive: true });
  }

});