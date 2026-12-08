/**
 * CVVFR fixed background slideshow with random Ken Burns zoom + video support
 */
(function () {
  // First item can be video ({ type:'video', src }) or image string
  const SLIDE_ITEMS = [
    { type: 'video', src: 'images/slide-pawnee.mp4' },
    { type: 'video', src: 'images/slide-duo.mp4' },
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

  function normalize(item) {
    if (typeof item === 'string') return { type: 'image', src: item };
    return item;
  }

  function init() {
    const container = ensureContainer();
    container.innerHTML = '';

    const slides = SLIDE_ITEMS.map(function (raw, i) {
      const item = normalize(raw);
      const el = document.createElement('div');
      el.className = 'bg-slide' + (i === 0 ? ' active' : '');
      el.dataset.type = item.type;

      if (item.type === 'video') {
        const video = document.createElement('video');
        video.src = item.src;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        video.setAttribute('muted', '');
        video.preload = 'auto';
        video.loop = false;
        el.appendChild(video);
        el._video = video;
      } else {
        el.style.backgroundImage = "url('" + item.src + "')";
        if (i === 0) el.classList.add(randomZoomClass());
      }

      container.appendChild(el);
      return el;
    });

    let current = 0;
    let timer;

    // Freeze the video on its LAST frame (used as the cross-fade source
    // towards the next picture). Rewinding happens only after the fade.
    function freezeOnLastFrame(slide) {
      if (slide && slide._video) {
        const v = slide._video;
        try {
          v.pause();
          if (!v.ended && v.duration && isFinite(v.duration)) {
            v.currentTime = Math.max(0, v.duration - 0.04);
          }
        } catch (e) {}
      }
    }

    function rewindVideo(slide) {
      if (slide && slide._video) {
        try {
          slide._video.pause();
          slide._video.currentTime = 0;
        } catch (e) {}
      }
    }

    function playVideo(slide) {
      if (slide && slide._video) {
        const v = slide._video;
        v.currentTime = 0;
        const p = v.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    }

    function goTo(index) {
      const prev = slides[current];
      prev.classList.remove('active');
      freezeOnLastFrame(prev);
      setTimeout(function () {
        rewindVideo(prev);
        prev.className = 'bg-slide';
        if (prev.dataset.type) prev.dataset.type = prev.dataset.type;
      }, FADE_MS);

      current = index;
      const nextSlide = slides[current];
      if (nextSlide.dataset.type === 'video') {
        nextSlide.className = 'bg-slide active';
        playVideo(nextSlide);
      } else {
        nextSlide.className = 'bg-slide active ' + randomZoomClass();
      }
    }

    function next() {
      goTo((current + 1) % slides.length);
    }

    function scheduleNext(delay) {
      clearTimeout(timer);
      timer = setTimeout(function () {
        next();
        const active = slides[current];
        if (active.dataset.type === 'video' && active._video) {
          const v = active._video;
          const remaining = Math.max(500, (v.duration || 4) * 1000 - v.currentTime * 1000);
          scheduleNext(remaining);
        } else {
          scheduleNext(INTERVAL_MS);
        }
      }, delay);
    }

    const first = slides[0];
    if (first.dataset.type === 'video') {
      playVideo(first);
      const v = first._video;
      const startCycle = function () {
        const dur = (v.duration && isFinite(v.duration) ? v.duration : 4) * 1000;
        scheduleNext(Math.max(1500, dur));
      };
      if (v.readyState >= 1) startCycle();
      else v.addEventListener('loadedmetadata', startCycle, { once: true });
    } else {
      scheduleNext(INTERVAL_MS);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        clearTimeout(timer);
        if (slides[current]._video) slides[current]._video.pause();
      } else {
        const active = slides[current];
        if (active.dataset.type === 'video') {
          playVideo(active);
          const v = active._video;
          const remaining = Math.max(500, ((v.duration || 4) - v.currentTime) * 1000);
          scheduleNext(remaining);
        } else {
          scheduleNext(INTERVAL_MS);
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
