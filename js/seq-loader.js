/* ============================================================
   seq-loader.js  — doble buffer OPACITY para reproduccion fluida
   Tecnica: 2 imgs apilados. setFrame precarga el frame en un Image(),
   cuando carga, lo inyecta en el <img> "back" (oculto) y luego intercambia
   opacity front/back. La decodificacion ocurre en paralelo sin bloquear el frame actual.
   ============================================================ */
(function () {
  'use strict';

  const SEQ_DIR = 'assets/sequences/';
  const cache = new Map();        // key "seqId|n" -> HTMLImageElement (decoded)
  const lastShown = new Map();    // seqId -> n
  const buffers = new Map();      // seqEl -> { front, back, currentFrontIdx:0|1 }

  function pad3(n) { return String(n).padStart(3, '0'); }
  function urlFor(seqId, n, ext) { return SEQ_DIR + seqId + '/frame_' + pad3(n + 1) + '.' + ext; }

  function ensureLoaded(seqId, n, ext) {
    const key = seqId + '|' + n;
    if (cache.has(key)) {
      const el = cache.get(key);
      return el._loaded ? Promise.resolve(el) : el._promise;
    }
    const img = new Image();
    img._loaded = false;
    img.decoding = 'async';
    img.src = urlFor(seqId, n, ext);
    img._promise = new Promise((res) => {
      img.onload = () => { img._loaded = true; res(img); };
      img.onerror = () => { img._loaded = true; res(img); };
    });
    cache.set(key, img);
    return img._promise;
  }

  // Inicializa el doble buffer dentro del .seq si no existe
  function initBuffers(seqEl) {
    if (buffers.has(seqEl)) return buffers.get(seqEl);
    // Quitar el <img> original y crear 2
    const original = seqEl.querySelector('.seq-frame');
    if (original) original.remove();
    const front = document.createElement('img');
    front.className = 'seq-frame seq-front';
    front.alt = '';
    front.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1;transition:none;';
    const back = document.createElement('img');
    back.className = 'seq-frame seq-back';
    back.alt = '';
    back.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:none;';
    seqEl.appendChild(back);
    seqEl.appendChild(front);   // front arriba
    const buf = { front, back, currentFrontIdx: 1 };
    buffers.set(seqEl, buf);
    return buf;
  }

  function setFrame(seqEl, n) {
    const seqId = seqEl.dataset.seq;
    const total = parseInt(seqEl.dataset.frames, 10) || 240;
    const ext = seqEl.dataset.ext || 'jpg';
    n = Math.max(0, Math.min(total - 1, n));
    if (lastShown.get(seqId) === n) return;

    const buf = initBuffers(seqEl);
    const key = seqId + '|' + n;
    const cached = cache.get(key);

    function apply(loadedImg) {
      if (lastShown.get(seqId) === n) return; // ya se mostro otro
      // Inyecta en el buffer oculto y luego intercambia OPACITY (sin recarga)
      const hidden = (buf.currentFrontIdx === 1) ? buf.back : buf.front;
      const visible = (buf.currentFrontIdx === 1) ? buf.front : buf.back;
      hidden.src = loadedImg.src;
      hidden.onload = () => {
        if (lastShown.get(seqId) === n) return;
        // Swap opacities
        visible.style.opacity = '0';
        hidden.style.opacity = '1';
        buf.currentFrontIdx = (buf.currentFrontIdx === 1) ? 0 : 1;
        lastShown.set(seqId, n);
      };
      // Si ya estaba cargado, onload dispara igual
    }

    if (cached && cached._loaded) {
      apply(cached);
    } else {
      ensureLoaded(seqId, n, ext).then(apply);
    }
  }

  // Precarga en lotes de 12 en paralelo
  function preloadAll(seqEl) {
    const seqId = seqEl.dataset.seq;
    const total = parseInt(seqEl.dataset.frames, 10) || 240;
    const ext = seqEl.dataset.ext || 'jpg';
    setFrame(seqEl, 0);
    let i = 0;
    const BATCH = 12;
    function nextBatch() {
      for (let k = 0; k < BATCH && i < total; k++, i++) ensureLoaded(seqId, i, ext);
      if (i < total) setTimeout(nextBatch, 0);
    }
    nextBatch();
  }

  function preloadInitial(seqEl) { return preloadAll(seqEl); }

  window.__SEQ_LOADER = { setFrame, preloadInitial, ensureLoaded, preloadAll, initBuffers };
})();
