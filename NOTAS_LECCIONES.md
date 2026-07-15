# Notas - Web Mayotropic (Lecciones Aprendidas)

## Stack que funciono
- HTML/CSS/JS puro + GSAP + ScrollTrigger + Lenis (CDN, sin build)
- Maxima portabilidad, abrir con doble clic o servidor estatico

## Scroll horizontal con snap por panel
- ScrollTrigger con `pin: true`, `scrub: 1`, `containerAnimation` (tween del track)
- Track de N paneles x 100vw, altura del marco = (N-1) x 100vh
- Snap: tras 90ms sin scroll, `lenis.scrollTo()` al panel mas cercano
- Mapeo: 1 tick de scroll = 1 panel completo (no scrub libre)

## Video por producto: que funciono y que NO
### NO usar: secuencia de frames JPG
- 240 frames x 1920x1080 = ~65MB por producto, 394MB total
- Decodificar 30 JPGs/segundo en JS = ATASCOS en algunos paneles
- Doble buffer con opacity no resolvio el problema fundamental
- `setInterval` se atasca; `requestAnimationFrame` mejoro pero no suficiente
- **Conclusion: secuencias de imagenes SOLO para scrub frame-a-frame (estilo apple.com airpods) donde el usuario controla el frame exacto. NO para reproduccion automatica.**

### SI usar: `<video>.play()` directo
- `<video muted playsinline preload="auto" src="producto.mp4">`
- Al activar el panel (llega al centro): `video.currentTime = 0; video.play()`
- Al salir: `video.pause()`
- Decodificacion por HARDWARE del navegador (H.264) = sin atascos
- Calidad nativa del video, 0 MB extra en disco
- ScrollTrigger con `start: 'center 60%'`, `end: 'center 40%'`, `onEnter/onEnterBack` = play, `onLeave/onLeaveBack` = pause

## Trampas y soluciones

### Cache del navegador
- **Problema**: cambios en imagenes/videos no se reflejan al refrescar
- **Solucion**: meta tags anti-cache + `?v=N` en todos los `src`/`href`
- Reiniciar el servidor python tras cambios grandes
- Usuario debe hacer Ctrl+Shift+R (hard reload)

### Imagenes con marca de agua (Gemini AI)
- **Problema**: imagenes generadas por Gemini tienen watermark en esquina inferior derecha
- **Solucion correcta**: usar la version SIN marca de agua que el usuario proporciona
- **Solucion incorrecta**: recortar la imagen (el usuario no quiere perder contenido)
- SIEMPRE preguntar si hay una version limpia antes de recortar

### Optimizacion de imagenes
- PNG originales de 6MB -> WebP con ffmpeg: `ffmpeg -i img.png -vf "scale=1920:-1" -quality 85 img.webp`
- Logo: extraer paleta con ffmpeg -> PPM -> muestrear pixeles visibles (ignorar alpha=0)

### Videos de duracion inconsistente
- 5 videos de 10s + 1 de 3s (Tomate38)
- Para el corto: dejar que se reproduzca una vez y se detenga (NO forzar loop si el usuario no lo quiere)
- `v.loop = true` solo si el usuario lo pide explicitamente

## Estructura de carpetas que funciono
```
Pagina/
├── index.html
├── css/{styles,scroll,panels}.css
├── js/{main,scroll,panel-reveal}.js
├── assets/
│   ├── videos/          # .mp4 originales (sin marca de agua)
│   ├── imagenes/        # PNG + WebP optimizados
│   └── logo/           # LogoMayotropic.png
└── README.md
```

## Flujo de trabajo recomendado para futuras webs similares
1. Explorar recursos del usuario (videos, imagenes, logos) con ffprobe/ffmpeg
2. Preguntar preferencias clave: stack, cantidad de secciones, estilo, textos
3. Presentar PLAN completo antes de escribir codigo
4. Copiar recursos a assets/ (no mover originales)
5. Optimizar imagenes a WebP
6. Usar `<video>` directo (NO secuencias de frames) para reproduccion automatica
7. Añadir cache-busting desde el inicio (`?v=1` en todos los recursos)
8. Probar en navegador con servidor local (`python -m http.server 8000`)
9. Pedir feedback al usuario y iterar

## GSAP ScrollTrigger - patrones utiles
```js
// Scroll horizontal principal
const mainTween = gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: 'none',
});
ScrollTrigger.create({
  trigger: frame, start: 'top top', end: '+=7000',
  pin: true, scrub: 1, animation: mainTween,
});

// Trigger por panel con containerAnimation
ScrollTrigger.create({
  trigger: panel,
  containerAnimation: mainTween,  // <-- clave: el tween, no el ScrollTrigger
  start: 'center 60%', end: 'center 40%',
  onEnter: () => playVideo(panel),
  onLeave: () => pauseVideo(panel),
});
```

### Bug comun: containerAnimation
- `containerAnimation` debe recibir el **tween** (gsap.to), NO el ScrollTrigger
- Exponer `window.__PROJECT.containerAnimation = mainTween` para que otros modulos lo usen

## Responsive
- Desktop: pin + scrub + snap
- Mobile (<768px): `overflow-x:auto` + `scroll-snap-type: x mandatory` + `<video autoplay loop>`
- `prefers-reduced-motion`: layout vertical sin animaciones
