// Looping prototype: cross-fades through a set of screens, with a dot that presses
// where the next screen is triggered. Used on the landing cards and the ForeFlight hero.
document.addEventListener('DOMContentLoaded', () => {
  const HOLD = 2200;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.loop').forEach((loop) => {
    const frames = Array.from(loop.querySelectorAll('img'));
    const tap = loop.querySelector('.loop-tap');
    if (frames.length < 2 || reduce) return;

    let index = 0;
    let timer = 0;

    const show = (next) => {
      frames.forEach((f) => f.classList.remove('was-on'));
      if (next !== index) frames[index].classList.add('was-on');
      frames[index].classList.remove('is-on');
      frames[next].classList.add('is-on');
      index = next;
    };

    const step = () => {
      const frame = frames[index];
      const hold = Number(frame.dataset.hold) || HOLD;
      timer = setTimeout(() => {
        const go = () => {
          const next = (index + 1) % frames.length;
          // wait for the next screen to finish downloading so the loop never flashes blank
          const ready = frames[next].decode ? frames[next].decode().catch(() => {}) : Promise.resolve();
          ready.then(() => {
            if (!running) return;
            show(next);
            step();
          });
        };
        if (frame.dataset.tap && tap) {
          const [x, y] = frame.dataset.tap.split(',');
          tap.style.setProperty('--tx', `${x}%`);
          tap.style.setProperty('--ty', `${y}%`);
          tap.classList.remove('press');
          void tap.offsetWidth;
          tap.classList.add('press');
          timer = setTimeout(go, 520);
        } else {
          go();
        }
      }, hold);
    };

    let running = false;
    new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      if (visible && !running) {
        running = true;
        step();
      } else if (!visible && running) {
        running = false;
        clearTimeout(timer);
      }
    }, { threshold: 0.05 }).observe(loop);
  });
});
