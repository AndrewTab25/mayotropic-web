/* ============================================================
   panel-reveal.js  — reproduccion con <video>.play()
   Enfoque simple y robusto:
   - Al llegar un panel al centro del viewport: video.currentTime=0 + play()
   - Al salir del centro: pause()
   - El video se reproduce COMPLETO siempre (decodificacion por hardware)
   - Tomate38 (3s) hace loop para no quedarse en negro
   ============================================================ */
(function () {
  'use strict';

  const { reduceMotion, isMobile, gsap, ScrollTrigger, panels, containerAnimation } = window.__MAYOTROPIC || {};
  if (!gsap || !ScrollTrigger || !panels) return;

  // ---------- Reduced motion: mostrar frame final ----------
  if (reduceMotion) {
    panels.forEach(p => {
      if (!p.classList.contains('panel-product')) return;
      const v = p.querySelector('.seq-video');
      if (v) { v.currentTime = v.duration || 0; }
      const name = p.querySelector('.product-name');
      const weight = p.querySelector('.product-weight');
      if (name)   gsap.set(name,   { clearProps: 'all' });
      if (weight) gsap.set(weight, { clearProps: 'all' });
    });
    return;
  }

  // ---------- Mobile: autoplay loop en todos ----------
  if (isMobile) {
    panels.forEach(p => {
      if (!p.classList.contains('panel-product')) return;
      const v = p.querySelector('.seq-video');
      if (!v) return;
      v.autoplay = true; v.loop = true; v.muted = true;
      v.play().catch(() => {});
      const name = p.querySelector('.product-name');
      const weight = p.querySelector('.product-weight');
      if (name)   gsap.set(name,   { clipPath: 'inset(0 0% 0 0)' });
      if (weight) gsap.set(weight, { y: 0, opacity: 1 });
    });
    return;
  }

  // ---------- Desktop: play completo al activar panel ----------

  function playVideo(panel) {
    const v = panel.querySelector('.seq-video');
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});

    // Reveal del texto
    const name = panel.querySelector('.product-name');
    const weight = panel.querySelector('.product-weight');
    if (name)   gsap.fromTo(name, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.out' });
    if (weight) gsap.fromTo(weight, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)', delay: 0.3 });
  }

  function pauseVideo(panel) {
    const v = panel.querySelector('.seq-video');
    if (!v) return;
    v.pause();
  }

  // Overlay de transicion premium
  const transitionOverlay = document.querySelector('.transition-overlay');
  function flashTransition() {
    if (!transitionOverlay) return;
    transitionOverlay.classList.add('active');
    setTimeout(() => transitionOverlay.classList.remove('active'), 400);
  }

  // Para cada panel: precargar el video
  panels.forEach((panel) => {
    if (!panel.classList.contains('panel-product')) return;
    const v = panel.querySelector('.seq-video');
    if (!v) return;
    v.load();
  });

  // Trigger: reproducir cuando el panel llega al centro + efecto premium
  panels.forEach((panel) => {
    if (!panel.classList.contains('panel-product')) return;

    ScrollTrigger.create({
      trigger: panel,
      containerAnimation: containerAnimation,
      start: 'center 60%',
      end: 'center 40%',
      onEnter: () => { flashTransition(); playVideo(panel); },
      onEnterBack: () => { flashTransition(); playVideo(panel); },
      onLeave: () => pauseVideo(panel),
      onLeaveBack: () => pauseVideo(panel),
    });
  });

  // ----- Intro: fade-in + salida suave -----
  const introInner = document.querySelector('.panel-intro .intro-inner');
  if (introInner) {
    gsap.from(introInner.children, {
      y: 40, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', delay: 0.25,
    });
    const intro = document.querySelector('.panel-intro');
    ScrollTrigger.create({
      trigger: intro,
      containerAnimation: containerAnimation,
      start: 'left left',
      end: 'right left',
      scrub: true,
      animation: gsap.to(introInner, { opacity: 0, scale: 0.92, x: -120, ease: 'none' }),
    });
  }

  // ----- Outro: entrada -----
  const outroInner = document.querySelector('.panel-outro .outro-inner');
  if (outroInner) {
    gsap.set(outroInner.children, { y: 50, opacity: 0 });
    const outro = document.querySelector('.panel-outro');
    ScrollTrigger.create({
      trigger: outro,
      containerAnimation: containerAnimation,
      start: 'left 80%',
      end: 'left 20%',
      scrub: 1,
      animation: gsap.to(outroInner.children, { y: 0, opacity: 1, stagger: 0.15, ease: 'power2.out' }),
    });
  }

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
})();
