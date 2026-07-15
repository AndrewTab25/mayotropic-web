/* ============================================================
   scroll.js  — scroll horizontal con SNAP por panel
   - ScrollTrigger pin + scrub 1 (movimiento fluido)
   - Al terminar el scroll, el track se ajusta (snap) al panel mas cercano
   - 1 "tick" de scroll -> avanza 1 panel completo
   ============================================================ */
(function () {
  'use strict';

  const { reduceMotion, isMobile, gsap, ScrollTrigger } = window.__MAYOTROPIC || {};
  if (!gsap || !ScrollTrigger) return;

  const frame = document.querySelector('.horizontal-scroll');
  const track = document.querySelector('.track');
  const progressBar = document.querySelector('.progress-bar');
  if (!frame || !track) return;

  const panels = track.querySelectorAll('.panel');
  const nPanels = panels.length;

  // ---------- Modo fallback (reduced motion o movil): sin pinning ----------
  if (reduceMotion || isMobile) {
    if (reduceMotion) {
      track.style.width = '100vw';
      track.style.flexDirection = 'column';
      panels.forEach(p => {
        p.style.flex = '0 0 auto';
        p.style.width = '100vw';
        p.style.height = 'auto';
        p.style.minHeight = '100vh';
      });
      frame.style.height = 'auto';
    }
    const updateProgress = () => {
      const max = track.scrollWidth - window.innerWidth;
      const pct = max > 0 ? (track.scrollLeft / max) * 100 : 0;
      if (progressBar) progressBar.style.width = pct + '%';
    };
    track.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('scroll', () => {
      if (reduceMotion) {
        const max = document.body.scrollHeight - window.innerHeight;
        if (progressBar) progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
      }
    }, { passive: true });
    return;
  }

  // ---------- Desktop: pin + scrub + SNAP ----------
  function getHeight() {
    return Math.max(1, (nPanels - 1) * window.innerHeight);
  }
  frame.style.height = window.innerHeight + 'px';

  const mainTween = gsap.to(track, {
    x: () => -(track.scrollWidth - window.innerWidth),
    ease: 'none',
    transformOrigin: 'left center',
  });

  const mainST = ScrollTrigger.create({
    trigger: frame,
    start: 'top top',
    end: () => '+=' + getHeight(),
    pin: true,
    scrub: 1,
    animation: mainTween,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (progressBar) progressBar.style.width = (self.progress * 100) + '%';
      track.dataset.progress = self.progress.toFixed(4);
    },
  });

  // ---------- SNAP: al detenerse el scroll, ir al panel mas cercano ----------
  let snapTimeout = null;
  const snapDelay = 90; // ms tras el ultimo evento scroll (mas reactivo)

  function snapToNearest() {
    const progress = mainST.progress; // 0..1
    const idx = Math.round(progress * (nPanels - 1));
    const targetProgress = idx / (nPanels - 1);
    if (Math.abs(targetProgress - progress) < 0.0005) return;

    const startScroll = mainST.start;
    const endScroll = mainST.end;
    const targetScrollY = startScroll + targetProgress * (endScroll - startScroll);

    const { lenis } = window.__MAYOTROPIC;
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(targetScrollY, { duration: 0.7, easing: (t) => 1 - Math.pow(1 - t, 3) });
    } else {
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }
  }

  // Detectar cuando el usuario deja de hacer scroll y aplicar snap
  let lastScrollY = window.scrollY;
  let stillCount = 0;
  window.addEventListener('scroll', () => {
    if (Math.abs(window.scrollY - lastScrollY) < 1) {
      stillCount++;
    } else {
      stillCount = 0;
    }
    lastScrollY = window.scrollY;
    if (snapTimeout) clearTimeout(snapTimeout);
    snapTimeout = setTimeout(() => {
      const progress = mainST.progress;
      if (progress > 0.001 && progress < 0.999) snapToNearest();
    }, snapDelay);
  }, { passive: true });

  // Recalcular en resize
  window.addEventListener('resize', () => {
    ScrollTrigger.refresh();
  });

  // Exponer para panel-reveal
  window.__MAYOTROPIC.containerAnimation = mainTween;
  window.__MAYOTROPIC.mainScrollTrigger = mainST;
  window.__MAYOTROPIC.panels = panels;
  window.__MAYOTROPIC.nPanels = nPanels;
})();
