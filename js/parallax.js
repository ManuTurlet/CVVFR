/**
 * CVVFR parallax + scroll reveal
 */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    document.documentElement.classList.add('no-parallax');
    return;
  }

  // Mark elements for reveal
  function prepare() {
    document.querySelectorAll('.section, .page-header, .content > h2, .content > p, .content > ul, .content > ol, .content > .note, .content > .table-wrapper, .content > .price-grid, .content > .contact-grid, .content > .gallery, .content > .cards').forEach((el) => {
      el.classList.add('reveal');
    });
    document.querySelectorAll('.card, .stat-item, .price-card, .contact-card').forEach((el, i) => {
      el.classList.add('reveal', 'reveal-child');
      el.style.setProperty('--reveal-delay', (i % 6) * 60 + 'ms');
    });
    document.querySelectorAll('.hero-content').forEach((el) => {
      el.classList.add('parallax-hero');
    });
    document.querySelectorAll('.section-title, .page-header h1').forEach((el) => {
      el.classList.add('parallax-soft');
    });
  }

  // Intersection Observer for fade/slide in
  function setupReveal() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // optional: unobserve for one-shot
            // io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  }

  // Scroll-driven parallax (rAF throttled)
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || window.pageYOffset;
      const vh = window.innerHeight;

      // Hero text moves slower than scroll
      document.querySelectorAll('.parallax-hero').forEach((el) => {
        const speed = 0.35;
        el.style.transform = `translate3d(0, ${y * speed}px, 0)`;
        const opacity = Math.max(0, 1 - y / (vh * 0.85));
        el.style.opacity = String(opacity);
      });

      // Soft parallax on titles within viewport
      document.querySelectorAll('.parallax-soft').forEach((el) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const offset = (center - vh / 2) * -0.08;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });

      // Cards: slight depth based on position in viewport
      document.querySelectorAll('.card.is-visible, .stat-item.is-visible, .price-card.is-visible').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const shift = progress * -18;
        el.style.transform = `translate3d(0, ${shift}px, 0)`;
      });

      // Background overlay slightly darkens as you scroll (subtle)
      const overlay = document.querySelector('.bg-slides-overlay');
      if (overlay) {
        const t = Math.min(1, y / (vh * 1.2));
        overlay.style.opacity = String(0.85 + t * 0.15);
      }

      ticking = false;
    });
  }

  function init() {
    prepare();
    setupReveal();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
