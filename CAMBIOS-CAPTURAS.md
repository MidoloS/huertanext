# Cambios para las capturas

Limpieza puntual del frontend previa a las capturas de pantalla para la tesis y
la encuesta de percepción de UX. Sin rediseño: no se tocó paleta, tipografía,
espaciado ni estructura de componentes.

## T0 — Reconocimiento

Sin cambios. Relevamiento de rutas, menú, datos mockeados y estado de
build/lint. Resultados en el reporte de la conversación.

## T1 — Acentos en texto visible

- `components/Navigation/Sidenav.tsx` — ítem del menú "Metricas" → "Métricas" y
  pie del menú "Cerrar Sesion" → "Cerrar Sesión". El `pathname`
  `/panel/metricas` quedó intacto.
- `components/Navigation/Header.tsx` — título de página "Metricas" → "Métricas"
  en `PATHNAME_TO_TITLE`. Solo el valor: las claves son rutas y no se tocaron.
- `app/panel/huertas/page.tsx` — badge de ubicación "Lanus" → "Lanús" en las dos
  huertas. Es solo etiqueta: no se compara contra nada ni alimenta ninguna query.
- `app/auth/signup/page.tsx` — enlace "Iniciar Sesion" → "Iniciar Sesión".

## T2 — Tabla de usuarios

- `app/panel/usuarios/page.tsx` — el array `users` tenía cuatro registros
  idénticos (mismo nombre, mismo correo real, todos `ADMIN`). Se reemplazó por
  cuatro usuarios distintos con correos `@ejemplo.com` y tres roles: `ADMIN`,
  `EDITOR` y `USUARIO` (×2). Los roles salen del modelo que ya contempla el
  diálogo de alta de usuario. El `Badge` quedó con `variant="outline"`: el
  componente no tiene variantes por rol y no se agregaron.

## T3 — Cards del panel

- `components/widgets/index.tsx` — el componente `Widget` calculaba el badge
  como `monthlyGrowth * 100` y tenía el texto "Respecto al mes pasado" fijo.
  Ahora recibe `change` (string) e `isPositive` (booleano, verde/rojo), y el
  texto al lado es "respecto al mes pasado". Layout y clases sin cambios.
- `components/widgets/GardenCount.tsx` — "Cantidad de Cultivos" 154 → "Huertas
  activas" 2, badge "Sin cambios" (verde), ícono `fi-rr-bag-seedling`.
- `components/widgets/SunHours.tsx` — "Horas de Sol" 312 → "Sectores
  monitoreados" 5, badge "+2", ícono `fi-rr-grid`.
- `components/widgets/UserCount.tsx` — "Cantidad de Usuarios" 214 → "Humedad del
  sustrato" 62%, badge "+4.1%", ícono `fi-rr-humidity`.
- `components/widgets/WellBeign.tsx` — "Estado general" 81% → "Temperatura
  ambiente" 21 °C, badge "-1.3 °C" (rojo), ícono `fi-rr-thermometer-half`.

Los nombres de archivo y de componente se mantuvieron: renombrarlos era un
refactor y arrastraba a `app/panel/page.tsx`.

## T4 — Ítems de menú sin pantalla

Decisión del autor: opción (b), dejarlos visibles y marcarlos como no
disponibles.

- `components/Navigation/Sidenav.tsx` — los ítems de `ITEMS` llevan ahora un
  flag `proximamente`. Roles, Métricas y Huertas Compartidas están en `true`:
  se renderizan como `div` en vez de `Link` (no navegan), en `text-zinc-400`
  sin hover y con un `Badge variant="secondary"` que dice "Próximamente".
  Cuando la pantalla exista, alcanza con poner el flag en `false`.
  Se reutilizó el `Badge` que ya tiene el proyecto: no se agregaron estilos
  ni variantes nuevas.

## T5 — Script de mediciones de Lighthouse

- `scripts/medir.mjs` (nuevo) — 5 corridas de Lighthouse sobre la URL que se
  pasa por argumento. Modo Navigation, Desktop, categorías Performance y
  Accessibility, perfil de Chrome limpio en cada corrida. Extrae FCP, LCP, TBT,
  Speed Index y ambos scores, e imprime una tabla Markdown por corrida y otra
  con mediana, mínimo y máximo. No se ejecutó.
- `package.json` / `package-lock.json` — `lighthouse` como devDependency (única
  excepción a la regla de no agregar dependencias).
- `README.md` — sección con el procedimiento de ejecución.

## Extra — Alta de usuarios y baja de huertas

Pedido posterior al plan de capturas. Sin backend: el estado vive en memoria con
`useState` y se reinicia al recargar o al navegar entre pantallas.

- `components/dialogs/create/user.tsx` — el diálogo pasó a ser controlado
  (`"use client"`): los tres campos tienen estado, el botón "Agregar" queda
  deshabilitado hasta que estén completos, y al confirmar emite el usuario por
  `onCreate`, cierra el modal y limpia el formulario. Los `value` del
  desplegable de rol eran `"apple"`, `"banana"` y `"blueberry"` (restos de la
  plantilla de shadcn) y ahora son `ADMIN`, `EDITOR` y `USUARIO`, que es lo que
  la tabla espera. El `Label` del rol apuntaba a `htmlFor="username"`, el id del
  campo de email; ahora apunta a `role`.
- `app/panel/usuarios/page.tsx` — pasó a client component. El array mockeado es
  ahora el estado inicial (`USUARIOS_INICIALES`) y los usuarios nuevos se
  agregan al final de la tabla con un id calculado sobre el mayor existente.
- `app/panel/huertas/page.tsx` — pasó a client component. El botón de tres
  puntos de cada card abre un `DropdownMenu` con una opción "Eliminar" que saca
  la huerta de la lista. Si no queda ninguna, la pantalla muestra un texto en
  lugar de quedar en blanco.

El botón de tacho de la tabla de usuarios sigue sin hacer nada: no estaba en el
pedido.
