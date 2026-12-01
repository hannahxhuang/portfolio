// Hannah Huang portfolio — shared behavior

document.addEventListener('DOMContentLoaded', () => {
  // ---- Case-study scroll-tab sidebar (active section highlight) ----
  const progressLinks = document.querySelectorAll('.case-progress-links a');
  if (progressLinks.length) {
    const sections = Array.from(progressLinks)
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            progressLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
  }

  // ---- Simple fade-in-on-scroll for elements marked data-animate ----
  const animated = document.querySelectorAll('[data-animate]');
  if (animated.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    animated.forEach((el) => revealObserver.observe(el));
  }
});
