# Mayotropic — Web de productos (scroll horizontal)

Web one-page con scroll **vertical convertido en movimiento horizontal** mostrando los productos de Mayotropic (mayonesa y salsas) uno a uno, estilo los videos guía `document_4992267983968536637.mp4` y `document_5012927661425559547.mp4`.

## Cómo abrir
Doble clic en `index.html` o servir con cualquier servidor estático:

```
# con python
python -m http.server 8000

# con node (live-server)
npx live-server
```

Navega a `http://localhost:8000`.

## Estructura
```
Pagina/
├── index.html              # 8 paneles (intro + 6 productos + cierre)
├── css/
│   ├── styles.css          # variables de color, reset, header
│   ├── scroll.css          # marco horizontal, track, scroll-snap mobile
│   └── panels.css          # estilos por tipo de panel
├── js/
│   ├── main.js             # Lenis + registro ScrollTrigger
│   ├── scroll.js           # pinning + animación x del track
│   └── panel-reveal.js     # timeline por panel (entrada/salida producto)
├── assets/
│   ├── videos/             # 6 videos originales (referencia, no incrustados)
│   ├── imagenes/           # PNG originales + versiones .webp optimizadas
│   └── logo/               # LogoMayotropic.png
└── README.md
```

## Decisiones de diseño
- **Stack**: HTML/CSS/JS puro + GSAP + ScrollTrigger + Lenis (CDN). Sin build.
- **Scroll horizontal**: GSAP ScrollTrigger con `pin: true` y `scrub: 1`. El track de 800vw se desplaza con el scroll vertical.
- **Animación por producto**: cada panel entra desde arriba-derecha (`scale 0.85→1`, `opacity 0→1`) y sale hacia abajo-izquierda. El nombre usa clip-path reveal y el peso un slide-up. Enganchado al scrub, así puedes ir y volver viendo el producto entrar/salir en tiempo real.
- **Fondo**: `FondoVacio.png` estático con `brightness(0.45)` para profundidad; los productos hacen parallax encima.
- **Paleta**: extraída del logo (`#91BBAC` promedio visible) → ajustada a `--c-primary: #5FA890` + `--c-accent: #E8C84A` (ámbar mayonesa).
- **Responsive**: en <768px se reemplaza el pinning por `scroll-snap-type: x mandatory` (carrusel nativo).
- **Accesibilidad**: `prefers-reduced-motion` → layout vertical de respaldo sin scrubbing.

## Personaliza
- **Colores**: edita las CSS vars en `css/styles.css` (`:root`).
- **CTA del cierre**: cambia el `<a class="outro-cta" href="#">` en `index.html`.
- **Textos por panel**: cada `<h2 class="product-name">` y `<span class="product-weight">` es editable.
- **Añadir/quitar productos**: añade un `<section class="panel panel-product">` más y aumenta el ancho del track en `css/scroll.css` (`800vw` → `N*100vw`).

## Créditos
Recursos originales en `C:\Users\User\Desktop\GLM PAGINA\`. Imágenes optimizadas con `ffmpeg` a WebP (q=80, max 1920px).
