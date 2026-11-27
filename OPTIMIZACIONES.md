# Optimizaciones de bundle — IOT Huerta (frontend)

Fecha: 2026-09-18
Stack: Next.js 14.2.11 · Tailwind CSS 3.4.11 · shadcn/ui

Mediciones tomadas con `next build` y `node medir.js` (ver `sizes.json`), sobre
builds limpios (`rm -rf .next`) del estado anterior y del posterior, con el
mismo instrumento en ambos casos.

---

## Resumen

| Concepto | Antes | Después | Δ |
|---|---:|---:|---:|
| CSS total (sin comprimir) | 1.235.680 B | 26.565 B | **−97,9 %** |
| CSS total (gzip) | 223.747 B | 6.388 B | −97,1 % |
| CSS total (brotli) | 70.762 B | 5.592 B | −92,1 % |
| Imagen de fondo (archivo) | 2.719.045 B | 228.098 B | **−91,6 %** |
| Imagen de fondo (entregada) | 2.719.045 B | 144.512 B | −94,7 % |
| JS total (sin comprimir) | 787.691 B | 801.374 B | +1,7 % |
| **Total JS+CSS (sin comprimir)** | **2.023.371 B** | **827.939 B** | **−59,1 %** |

El JS sube 13.683 B por el componente cliente de `next/image` (T2). Es el costo
de la optimización automática de imagen y queda largamente compensado.

---

## T1 — El CSS no estaba purgando

### Causa

**El purge de Tailwind funcionaba correctamente.** La configuración estaba bien:
`content` apuntaba sólo a `pages/`, `components/` y `app/`, sin `safelist`, sin
globs a `node_modules`, y el build corría en modo producción.

El build generaba **tres** archivos CSS, no uno:

| Archivo | Tamaño | Contenido |
|---|---:|---|
| `2a0abd9fff8f697e.css` | 23.537 B | Tailwind — ya estaba en rango |
| `27b4d6b789fddb24.css` | 956 B | `next/font` (Geist) |
| `91ff3917a4e4ac54.css` | **1.211.187 B** | **100 % Flaticon UIcons** |

El archivo de 1,18 MB no contenía ni una regla de Tailwind. Provenía de
`app/globals.css:4`:

```css
@import "~@flaticon/flaticon-uicons/css/all/all";
```

Ese bundle `all.css` incluye **las 9 familias de fuentes completas**
(bold/regular/solid/thin × rounded/straight, más brands) con **28.387 selectores
de icono**. Tailwind no lo purga porque su tree-shaking sólo alcanza las
utilidades que él mismo genera: las reglas que entran por un `@import` de
terceros pasan intactas al bundle final.

El proyecto usa **20 iconos únicos** de sólo **2 de esas 9 familias** (`fi-rr-`
regular-rounded y `fi-sr-` solid-rounded), en 22 lugares, todos como literales
de string — no hay ninguna clase construida por concatenación.

Agravante: la pantalla de login no usa ningún icono Flaticon, pero cargaba los
1,18 MB igual, porque `app/auth/layout.tsx` importa `globals.css`.

### Cambio aplicado

1. Nuevo `scripts/flaticon-subset.mjs`: escanea `app/`, `components/` y `lib/`
   en busca de clases `fi-*`, y genera un CSS con **sólo** los `@font-face` y
   las reglas de icono efectivamente usadas. Falla con error si encuentra una
   clase `fi-*` que no existe en el paquete.
2. Nuevo `app/flaticon-subset.css` (2.370 B, generado): 2 `@font-face`, 2 reglas
   base y 20 reglas `content`.
3. `app/globals.css`: el `@import` del bundle `all` pasa a `./flaticon-subset.css`.

> Al agregar o quitar iconos `fi-*` hay que regenerar el subset con
> `node scripts/flaticon-subset.mjs`.

### Resultado

| | Antes | Después |
|---|---:|---:|
| Archivos CSS | 3 | 2 |
| Sin comprimir | 1.235.680 B | **26.565 B** |
| gzip | 223.747 B | 6.388 B |
| brotli | 70.762 B | 5.592 B |
| Selectores `.fi-` | 28.387 | 20 |

CSS de la ruta `/auth/signin`: **1.235.680 B → 26.565 B**, dentro del rango
ideal de 10–30 kB planteado como objetivo.

### Verificación de no regresión

Diff clase por clase entre el CSS de Tailwind anterior y el nuevo:

- Utilidades antes: **259** · después: **257**
- Quitadas (4): `.bg-login-image`, `.bg-cover`, `.bg-no-repeat`, `.md:flex`
- Agregadas (2): `.object-cover`, `.md:block`

Las 6 corresponden exactamente al cambio de T2. **Ninguna otra utilidad cambió**:
el resto del CSS de Tailwind es byte a byte idéntico.

Además se comprobó en el navegador, sobre el build de producción, que los 20
iconos renderizan: ambas fuentes en estado `loaded`, y para cada elemento `fi-*`
el `::before` tiene `content` no vacío, `font-family` de uicons y caja con ancho
mayor a 0. **0 fallas** en `/panel` (11 iconos), `/panel/usuarios` (12 iconos) y
`/panel/huertas` (11 iconos).

---

## T2 — La imagen de fondo del login

### Situación previa

`public/images/background.png`, 1324×1080 px, RGBA, **2.719.045 B**, servida como
`background-image` de CSS mediante la utilidad `bg-login-image` definida en
`tailwind.config.ts`.

No se redimensionó: el contenedor es la columna `auto` de un grid
`md:grid-cols-[auto_500px]`, o sea ~1420 px en una pantalla de 1920. A 1324 px de
ancho la resolución no sobra, así que sólo se recomprimió.

### Cambio aplicado

1. `public/images/background.webp` — misma foto, misma resolución (1324×1080),
   WebP calidad 86, generado con `sharp`. Fidelidad medida contra el PNG
   original: **PSNR 37,79 dB, MAE 2,27** (visualmente sin pérdida).
2. `app/auth/layout.tsx`: el `<div>` con `background-image` pasa a `next/image`
   con `fill` y `priority` (es el LCP de la página), dentro de un contenedor
   `relative`, con `sizes="(min-width: 768px) calc(100vw - 500px), 0px"`.
3. `tailwind.config.ts`: se elimina la entrada `backgroundImage.login-image`, que
   quedó sin uso.
4. Se agregó `sharp` a `dependencies` — `next/image` lo requiere en producción
   en Next 14.

`background.png` se conserva en el repositorio como original sin tocar.

### Corrección de encuadre (detectada en la verificación visual)

La primera versión del cambio desplazaba la foto **124 px hacia arriba** respecto
del original. Causa: `bg-cover` fija `background-size: cover` pero deja
`background-position` en su valor inicial `0% 0%` (arriba-izquierda), mientras
que `object-cover` viene con `object-position: 50% 50%` (centrado).

Con contenedor 1420×911 y foto 1324×1080, la escala `cover` es 1,0725 → la imagen
se renderiza a 1420×1158 y sobran 247 px verticales. El original los recortaba
**todos abajo**; `object-cover` centrado recortaba 124 px arriba y 124 px abajo.

Se corrigió agregando `object-left-top`, que reproduce exactamente el
`background-position: 0% 0%` original.

### Resultado

| | Antes | Después |
|---|---:|---:|
| Archivo en `public/` | 2.719.045 B (PNG) | **228.098 B (WebP)** |
| Entregado a ancho completo | 2.719.045 B | **144.512 B (WebP)** |
| Formato | PNG | WebP (AVIF/WebP negociado por `next/image`) |
| Resolución | 1324×1080 | 1324×1080 (sin cambios) |

---

## Tabla de rutas del build final

```
Route (app)                              Size     First Load JS
┌ ○ /_not-found                          871 B            88 kB
├ ○ /auth/signin                         1.67 kB         103 kB
├ ○ /auth/signup                         1.67 kB         103 kB
├ ○ /panel                               149 B          87.3 kB
├ ○ /panel/huertas                       9.01 kB         129 kB
├ ○ /panel/huertas/[slug].tsx            149 B          87.3 kB
├ ○ /panel/metricas                      149 B          87.3 kB
├ ○ /panel/roles                         149 B          87.3 kB
└ ○ /panel/usuarios                      12 kB           126 kB
+ First Load JS shared by all            87.1 kB
  ├ chunks/23-071c98862d908b25.js        31.6 kB
  ├ chunks/fd9d1056-51face16839d2cb0.js  53.6 kB
  └ other shared chunks (total)          1.92 kB

ƒ Middleware                             27.2 kB

○  (Static)  prerendered as static content
```

La tabla es prácticamente idéntica a la anterior: `Size` y `First Load JS` sólo
contabilizan JavaScript, así que la caída del CSS no se refleja acá. Es
justamente por eso que el problema del CSS no era visible en esta tabla y hace
falta `sizes.json` para dimensionarlo.

---

## Verificación visual

Se compararon capturas del build de producción antes y después, a 1920×911, en
`/auth/signin`, `/auth/signup`, `/panel`, `/panel/usuarios` y `/panel/huertas`.

Comparación por píxel del login contra la captura original:

| Zona | PSNR | Subpíxeles con diferencia > 12 |
|---|---:|---:|
| Panel derecho (formulario, logo, botones) | **idéntico** | 0,00 % |
| Franja de la foto | 33,87 dB | 4,18 % |
| Página completa | 35,17 dB | 3,09 % |

El panel derecho es **byte a byte idéntico**. La diferencia en la franja de la
foto es exclusivamente ruido de recompresión PNG → WebP (q86) más el reencodeo
de `next/image` (q75); no hay ningún cambio de geometría, posición ni color de
la interfaz.

Las páginas del panel no cambiaron: mismo layout, mismos iconos, mismos colores.

---

## T4 — Accesibilidad (hallazgos de Lighthouse)

Dos hallazgos reportados por Lighthouse, más uno del mismo tipo detectado al
revisarlos.

### Contraste insuficiente

| Elemento | Antes | Después | Mínimo AA |
|---|---:|---:|---:|
| Ítem activo del menú lateral | 2,41:1 ❌ | **5,21:1** ✅ | 4,5:1 |
| Botones primarios (`--primary`) | 2,48:1 ❌ | **4,80:1** ✅ | 4,5:1 |

- `components/Navigation/Sidenav.tsx:79` — `bg-emerald-500` → `bg-emerald-700`
  (`#10b981` → `#047857`), manteniendo `text-emerald-50`.
- `app/globals.css:31` — `--primary: 160 84% 39%` → `160 84% 27%`
  (`#10b77f` → `#0b7f58`), manteniendo `--primary-foreground: 0 0% 98%`.

El valor más claro que aún pasa AA es `28%` (4,56:1); se usó `27%` (4,80:1)
para no quedar al borde del umbral.

**Esto cambia la apariencia:** el ítem activo del menú y los botones «Acceder»
y «Agregar usuario» quedan en un verde más oscuro. No hay forma de subir de
2,41:1 sin modificar el color. Las capturas del panel y del login del TFG hay
que rehacerlas.

El cuadrado del logo (`components/Logo/index.tsx:2`) conserva `bg-emerald-500`:
es una marca gráfica, no texto, y no está sujeta al criterio de contraste de
texto.

### Orden de encabezados

El orden en el DOM del panel era `h3` (nombre de usuario, en el menú lateral) →
`h1` (título de la página) → `h3` (títulos de los widgets). El salto de `h1` a
`h3` es el que fallaba: `axe` exime al primer encabezado del documento y admite
bajar de nivel, pero no saltear niveles al subir.

- `components/widgets/index.tsx:24` — `<h3>` → `<h2>`.

Sin efecto visual: Tailwind, en su capa *preflight*, iguala `h1`–`h6` a
`font-size: inherit` y `font-weight: inherit`, con `margin: 0`.

### Verificación

Medido en el navegador sobre el build de producción, con los valores
computados por el motor de renderizado:

| Página | Contraste | Saltos de nivel |
|---|---|---|
| `/panel` | ítem activo 5,21:1 ✅ | ninguno |
| `/panel/usuarios` | botón 4,80:1 ✅ | ninguno |
| `/panel/huertas` | — | ninguno |
| `/auth/signin` | botón 4,80:1 ✅ | ninguno |

Los 20 iconos del subset de T1 siguen renderizando sin fallas y ambas fuentes
uicons siguen en estado `loaded`.

---

## Otros hallazgos (no corregidos)

Detectados durante el análisis, fuera del alcance de T1 y T2:

1. **Las fuentes de iconos se siguen cargando enteras.** El CSS ahora declara
   sólo 20 iconos, pero los `@font-face` apuntan a los `.woff2` completos:
   385.636 B (regular-rounded) + 321.276 B (solid-rounded) = ~707 kB para 20
   glifos. Subsetear las fuentes daría unos pocos kB, pero requiere una
   herramienta nueva (por ejemplo `fonttools`/`pyftsubset`).
2. **Se emiten `.eot` y `.woff` además de `.woff2`.** Los `@font-face` del
   paquete incluyen los tres formatos; `.eot` es para IE8–11 y `.woff` para
   navegadores anteriores a 2014. Ningún navegador vigente los descarga, pero
   ocupan lugar en el deploy.
3. **`background.png` (2,72 MB) sigue en `public/`** sin que nada lo referencie.
   Se conservó a propósito como original; si no hace falta en el repositorio,
   sacarlo ahorra ese peso en el deploy.
4. **`lighthouse` (^13.4.1) está en `devDependencies`.** No afecta al bundle del
   cliente, pero infla `node_modules` y el tiempo de `npm ci`.
5. **`<img>` plano en `app/panel/huertas/page.tsx:48`.** El propio build lo
   advierte (`@next/next/no-img-element`); son las fotos de las tarjetas de
   huerta, candidatas al mismo tratamiento que el fondo del login.
6. **`polyfills-78c92fac7aa8fdd8.js` pesa 91.381 B** (31.177 B gzip) y entra en
   todas las rutas. Es el polyfill de legacy de Next; ajustar `browserslist` a
   navegadores modernos lo reduciría.
7. **El middleware tiene la autenticación desactivada.** `middleware.ts:14` hace
   `return NextResponse.next()` antes de la lógica de sesión, con el comentario
   `// comment this when using auth`, así que todo el código de protección de
   rutas que sigue es inalcanzable.
8. **`Sidenav.tsx:96` concatena una `f` de más.** La plantilla es
   `` `f${item.iconClass[...]}` ``, y como el valor ya empieza con `"fi "`, la
   clase resultante es `"ffi fi-sr-apps"`. Funciona por casualidad: `.fi` no
   tiene ninguna regla asociada, y el icono se aplica por el selector
   `[class*=" fi-sr-"]`. Conviene limpiarlo, pero hoy no rompe nada.
9. **`Sidenav.tsx:87` usa `<h3>` para el nombre del usuario.** No es un
   encabezado de sección sino una etiqueta del bloque de perfil. Hoy `axe` lo
   deja pasar por ser el primer encabezado del documento, pero si en algún
   momento aparece otro encabezado antes, va a fallar. Cambiarlo por un `<p>`
   sería más correcto y no tendría efecto visual.
10. **Otros contrastes bajos no reportados por Lighthouse.** Los ítems
    «Próximamente» del menú usan `text-zinc-400` sobre blanco (~2,8:1) y sus
    insignias `text-zinc-500` (~4,0:1). Al estar marcados `aria-disabled`
    quedan exentos del criterio, pero siguen siendo difíciles de leer.

---

## Archivos modificados

| Archivo | Cambio |
|---|---|
| `app/globals.css` | `@import` del bundle `all` → `./flaticon-subset.css` |
| `app/flaticon-subset.css` | **nuevo** (generado) — 20 iconos |
| `scripts/flaticon-subset.mjs` | **nuevo** — generador del subset |
| `app/auth/layout.tsx` | `background-image` → `next/image` con `fill`, `priority`, `object-left-top` |
| `tailwind.config.ts` | se quita `backgroundImage.login-image` |
| `public/images/background.webp` | **nuevo** — misma foto, WebP q86 |
| `package.json` | `+ sharp` en `dependencies` |
| `medir.js`, `sizes.json` | **nuevos** — script de medición y resultados |
| `components/Navigation/Sidenav.tsx` | contraste: `bg-emerald-500` → `bg-emerald-700` (T4) |
| `app/globals.css` | contraste: `--primary` `160 84% 39%` → `160 84% 27%` (T4) |
| `components/widgets/index.tsx` | orden de encabezados: `<h3>` → `<h2>` (T4) |
