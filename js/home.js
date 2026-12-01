// Hannah Huang portfolio — landing page scroll choreography.
// As the page scrolls through the first third of a screen, the headline collapses to
// name + role and docks top-left as a sidebar, and
// the work grid slides up beside it.

document.addEventListener('DOMContentLoaded', () => {
  const copy = document.getElementById('heroCopy');
  if (!copy) return;

  const hero = document.getElementById('home');
  const heroLinks = document.getElementById('heroLinks');
  const work = document.getElementById('work');
  const introSlot = document.getElementById('introSlot');
  const headline = copy.querySelector('.l2');
  const cards = document.querySelectorAll('.work-card');

  const DOCKED_FONT_PX = 18; // headline size once it has become the sidebar
  const wide = window.matchMedia('(min-width: 900px)');

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smoothstep = (v) => v * v * (3 - 2 * v);
  const lerp = (a, b, t) => a + (b - a) * t;


  // ---- Cards blur/scale in the first time they enter view ----
  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        cardObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  // let the name and bio arrive first
  setTimeout(() => cards.forEach((card) => cardObserver.observe(card)), 700);

  let geo = null;
  function measure() {
    copy.style.setProperty('--t', 0);
    const heroLeft = parseFloat(getComputedStyle(hero).paddingLeft);
    geo = {
      vh: window.innerHeight,
      heroLeft,
      heroTop: hero.offsetTop,
      dockLeft: parseFloat(getComputedStyle(work).paddingLeft),
      dockTop: parseFloat(getComputedStyle(introSlot).top) || 64,
      dockWidth: introSlot.offsetWidth,
      fullWidth: 0,
      dockScale: DOCKED_FONT_PX / parseFloat(getComputedStyle(headline).fontSize),
    };
    geo.fullWidth = window.innerWidth - heroLeft - geo.dockLeft;
    copy.style.setProperty('--k', geo.dockScale.toFixed(4));
  }

  function update() {
    const y = window.scrollY;
    const { vh } = geo;
    const t = smoothstep(clamp01((y - 0.02 * vh) / (0.3 * vh)));

    // Hero copy: shrink + travel to the sidebar slot (or fade out on narrow screens)
    copy.style.setProperty('--t', t.toFixed(3));
    copy.classList.toggle('landed', t > 0.5);
    if (wide.matches) {
      const scale = lerp(1, geo.dockScale, t);
      const dx = (geo.dockLeft - geo.heroLeft) * t;
      const dy = (geo.dockTop - geo.heroTop) * t;
      copy.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      copy.style.width = `${lerp(geo.fullWidth, geo.dockWidth / geo.dockScale, t).toFixed(1)}px`;
      copy.style.opacity = '';
      copy.style.visibility = '';

      const box = copy.getBoundingClientRect();
      heroLinks.style.left = `${box.left.toFixed(1)}px`;
      heroLinks.style.top = `${(box.bottom + 16).toFixed(1)}px`;
      heroLinks.classList.toggle('is-on', t > 0.97);
    } else {
      copy.style.transform = `translateY(${(-40 * t).toFixed(1)}px)`;
      copy.style.width = '';
      copy.style.opacity = (1 - clamp01(t * 1.6)).toFixed(3);
      copy.style.visibility = t > 0.65 ? 'hidden' : '';
    }

    // The name starts flush right and slides to the left edge of the block as it docks
    const nameSlack = headline.clientWidth - headline.firstElementChild.offsetWidth;
    headline.style.transform = `translateX(${(nameSlack * (1 - t)).toFixed(1)}px)`;
  }

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    measure();
    update();
  });

  measure();
  update();
  // Web fonts change the headline metrics; re-measure once they're in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); update(); });
});
