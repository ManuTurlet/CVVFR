/**
 * CVVFR fixed background slideshow with random Ken Burns zoom
 */
(function () {
  const SLIDE_IMAGES = [
    'images/slide-formation.jpg',
    'images/slide-formation-close.jpg',
    'images/slide-smile-canopy.jpg',
    'images/slide-fields-wing.jpg',
    'images/slide-fleet-field.jpg',
    'images/slide-pilot-cockpit.jpg',
    'images/slide-cockpit-redhat.jpg',
    'images/slide-wing-sky.jpg',
    'images/slide-balloons.jpg',
    'images/slide-pilot-thumbs.jpg',
    'images/slide-husky-sunset.jpg',
    'images/slide-pilot-ask21.jpg',
    'images/slide-cockpit-smile.jpg',
    'images/slide-cockpit-view.jpg',
    'images/slide-wing-landscape.jpg',
    'images/hero-bg.jpg'
  ];

  const INTERVAL_MS = 5500;
  const FADE_MS = 1400;

  function ensureContainer() {
    let slides = document.getElementById('bgSlides');
    if (slides) return slides;

    slides = document.createElement('div');
    slides.id = 'bgSlides';
    slides.className = 'bg-slides';
    slides.setAttribute('aria-hidden', 'true');

    const overlay = document.createElement('div');
    overlay.className = 'bg-slides-overlay';

    document.body.prepend(overlay);
    document.body.prepend(slides);
    return slides;
  }

  function randomZoomClass() {
    const zooms = [
      'zoom-in-center',
      'zoom-in-tl',
      'zoom-in-tr',
      'zoom-in-bl',
      'zoom-in-br',
      'zoom-out-center',
      'zoom-out-tl',
      'zoom-out-tr'
    ];
    return zooms[Math.floor(Math.random() * zooms.length)];
  }

  function init() {
    const container = ensureContainer();
    container.innerHTML = '';

    const slides = SLIDE_IMAGES.map((src, i) => {
      const el = document.createElement('div');
      el.className = 'bg-slide' + (i === 0 ? ' active' : '');
      el.style.backgroundImage = `url('${src}')`;
      if (i === 0) el.classList.add(randomZoomClass());
      container.appendChild(el);
      return el;
    });

    let current = 0;
    let timer;

    function goTo(index) {
      const prev = slides[current];
      prev.classList.remove('active');
      // keep zoom class until fade ends, then clean
      setTimeout(() => {
        prev.className = 'bg-slide';
      }, FADE_MS);

      current = index;
      const next = slides[current];
      next.className = 'bg-slide active ' + randomZoomClass();
    }

    function next() {
      goTo((current + 1) % slides.length);
    }

    function start() {
      clearInterval(timer);
      timer = setInterval(next, INTERVAL_MS);
    }

    start();

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearInterval(timer);
      else start();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
