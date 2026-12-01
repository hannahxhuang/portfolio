// Hannah Huang portfolio — case study page behavior:
// numbers that count up, and the side-scrolling prototype reel.

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Count-up for stats marked data-count ----
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduceMotion) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          countObserver.unobserve(entry.target);
          const el = entry.target;
          const target = Number(el.dataset.count);
          const startedAt = performance.now();
          const duration = 1200;
          const tick = (now) => {
            const p = Math.min(1, (now - startedAt) / duration);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => {
      el.textContent = '0';
      countObserver.observe(el);
    });
  }

  // ---- Prototype shelf: side-scrolling cards; each card loops its stills while on screen ----
  const reel = document.querySelector('.cs-reel');
  if (reel) {
    const slides = Array.from(reel.children);
    const buttons = document.querySelectorAll('.cs-reel-btn');
    const timers = new Map();

    // Step through a card's frames like a screen recording: hold, tap, cut to the next
    const HOLD_MS = 2200;
    const stopLoop = (slide) => {
      clearTimeout(timers.get(slide));
      timers.delete(slide);
    };
    const playLoop = (slide) => {
      stopLoop(slide);
      const frames = Array.from(slide.querySelectorAll('.cs-loop img'));
      const tap = slide.querySelector('.cs-tap');
      const loop = slide.querySelector('.cs-loop');
      loop.classList.remove('show-labels');
      frames.forEach((frame, i) => { frame.classList.remove('was-on'); frame.classList.toggle('is-on', i === 0); });
      if (frames.length < 2 || reduceMotion) return;
      let index = 0;
      const advance = () => {
        // keep the outgoing frame opaque underneath while the next one fades in over it
        frames.forEach((frame) => frame.classList.remove('was-on'));
        frames[index].classList.replace('is-on', 'was-on');
        index = (index + 1) % frames.length;
        frames[index].classList.add('is-on');
        loop.classList.toggle('show-labels', 'labels' in frames[index].dataset);
        step();
      };
      const step = () => {
        const spot = frames[index].dataset.tap;
        timers.set(slide, setTimeout(() => {
          if (!spot || !tap) return advance();
          const [x, y] = spot.split(',');
          tap.style.setProperty('--tx', `${x}%`);
          tap.style.setProperty('--ty', `${y}%`);
          tap.classList.remove('is-on');
          void tap.offsetWidth; // restart the animation
          tap.classList.add('is-on');
          timers.set(slide, setTimeout(advance, 520));
        }, Number(frames[index].dataset.hold) || HOLD_MS));
      };
      step();
    };

    const visibility = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target.querySelector('video');
          if (entry.isIntersecting) {
            playLoop(entry.target);
            if (video) video.play().catch(() => {});
          } else {
            stopLoop(entry.target);
            if (video) video.pause();
          }
        });
      },
      { root: reel, threshold: 0.6 }
    );
    slides.forEach((slide) => visibility.observe(slide));

    const cardStep = () => slides[0].offsetWidth + (parseFloat(getComputedStyle(reel).columnGap) || 0);
    const syncButtons = () => {
      const max = reel.scrollWidth - reel.clientWidth;
      buttons.forEach((button) => {
        button.disabled = Number(button.dataset.dir) < 0 ? reel.scrollLeft <= 2 : reel.scrollLeft >= max - 2;
      });
    };
    const move = (dir) => reel.scrollBy({ left: dir * cardStep(), behavior: reduceMotion ? 'auto' : 'smooth' });

    let reelTicking = false;
    reel.addEventListener(
      'scroll',
      () => {
        if (reelTicking) return;
        reelTicking = true;
        requestAnimationFrame(() => {
          reelTicking = false;
          syncButtons();
        });
      },
      { passive: true }
    );
    reel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    });
    buttons.forEach((button) => button.addEventListener('click', () => move(Number(button.dataset.dir))));
    window.addEventListener('resize', syncButtons);
    syncButtons();
  }
});
