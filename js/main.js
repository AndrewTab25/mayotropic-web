/* ============================================================
   main.js  — bootstrap: Lenis smooth + registro ScrollTrigger
   ============================================================ */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  // GSAP setup
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Lenis smooth scroll (solo desktop, no reduced-motion)
  let lenis = null;
  if (!reduceMotion && !isMobile && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      smoothTouch: false,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    // Sincroniza Lenis con ScrollTrigger
    lenis.on('scroll', () => {
      if (window.ScrollTrigger) ScrollTrigger.update();
    });

    // RAF loop
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Recalcular en resize
    window.addEventListener('resize', () => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  }

  // Exponer a otros modulos
  window.__MAYOTROPIC = {
    reduceMotion,
    isMobile,
    lenis,
    gsap: typeof gsap !== 'undefined' ? gsap : null,
    ScrollTrigger: typeof ScrollTrigger !== 'undefined' ? ScrollTrigger : null,
  };
})();
