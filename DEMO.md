# Demo — Golden path

Todo corre en el navegador: los datos se guardan en `localStorage` y la sesión en
`sessionStorage` (es por pestaña). No hay backend.

```bash
npm run build && npm run start     # http://localhost:3000
```

Cuentas: **admin@huerta.com / admin123** · **gestor@huerta.com / gestor123**
Para volver al estado inicial: link **"Restablecer datos de la demo"** al pie del login.

## 1. Sesión y roles (≈1 min)
1. Abrí `http://localhost:3000/panel` sin loguearte → redirige al login. *(Restricción de páginas)*
2. Probá una contraseña mala → "Email o contraseña incorrectos". *(Iniciar sesión)*
3. Entrá con **admin@huerta.com / admin123**. El menú muestra Usuarios, Roles y Tipos de métrica.

## 2. Admin (≈2 min)
4. **Usuarios**: tabla con 6 usuarios, paginada de a 5 → pasá a la página 2.
5. **Agregar usuario**: `Prueba Demo`, `prueba@huerta.com`, `demo123`, rol *Gestor de huertas* → Agregar.
   Probá repetir el email → error "Ya existe un usuario con ese email".
6. Lápiz sobre el usuario nuevo → cambiale el rol a *Administrador* → Guardar. *(Editar / asignar rol)*
7. Tacho sobre ese usuario → diálogo de confirmación → Eliminar. Tu propio usuario tiene el tacho deshabilitado.
8. **Roles**: lápiz sobre "Gestor de huertas" → renombrar a `Gestor` → Guardar. Se ve reflejado en la tabla de usuarios.
9. **Tipos de métrica**: listado de los 5 tipos con su unidad.
10. Escribí `/panel/huertas` en la barra → **Acceso denegado** (el admin no gestiona huertas).
11. **Cerrar Sesión** → vuelve al login.

## 3. Gestor: rangos (≈1 min)
12. Entrá con **gestor@huerta.com / gestor123**. Escribí `/panel/usuarios` → **Acceso denegado**.
13. **Rangos de métrica**: 7 rangos, paginados de a 5 (nombre, valores, tipo, fecha).
14. **Nuevo rango**: `pH ácido`, tipo *pH del suelo*, 5 a 6 → Crear. Probá antes inicial 8 / final 6 → error de validación.
15. Lápiz sobre `pH ácido` → cambiá el final a `6.2` → Guardar.
16. Tacho sobre `pH ácido` → confirmar.

## 4. Gestor: huertas (≈1 min)
17. **Mis Huertas**: 7 huertas propias en tarjetas, paginadas de a 6 (la huerta de otro gestor no aparece).
18. **Nueva huerta**: `Huerta Demo`, descripción, `Lanús` → Crear (aparece primera).
19. Menú ⋯ de la tarjeta → **Editar** → cambiar ubicación → Guardar.
20. Menú ⋯ de otra huerta (p. ej. *Balcón Centro*) → **Eliminar** → confirmar.

## 5. Sectores y huerta en vivo (≈3 min)
21. Abrí **Huerta Escuela Lanús** ("Ver en vivo →"). Arriba: nombre, ubicación, descripción.
22. Cada sector muestra un medidor por métrica: **verde** dentro del rango, **rojo** fuera.
    Pasá el mouse por un medidor → tooltip con valor inicial y final del rango.
23. A la derecha, **historial de lecturas** (tipo, valor, fecha). Esperá 5 s: se agregan lecturas nuevas
    y los medidores se mueven (indicador "En vivo", hora de la última actualización).
24. **Ocultar sectores** → se colapsan todos; **Mostrar sectores** → vuelven.
25. **Agregar sector (2/3)**: `Sector C — Lechugas`, cultivos `Lechuga, Rúcula`, clave `CTR-LAN-003` → Agregar.
    El botón pasa a **3/3** y queda deshabilitado (máximo 3). Probá antes la clave `CTR-LAN-001` → error (ya vinculada).
26. En el Sector C → **Asignar rangos**: marcá *Temperatura tomate* **y** *Temperatura hojas verdes* → Guardar
    → error: no puede haber dos rangos del mismo tipo. Desmarcá uno, sumá *Suelo hortalizas* → Guardar.
    En ≤5 s aparecen sus medidores e historial.
27. Tacho del Sector C → confirmar → el botón vuelve a 2/3.

Los datos persisten al recargar (F5). El dispositivo IoT está simulado en el navegador:
mientras haya un gestor logueado en el panel (en cualquier pantalla), cada sector con
rangos asignados genera una lectura por métrica cada 5 s. Por eso en el **Panel** el
widget "Lecturas registradas" sube solo (+9 por tanda con los datos iniciales).
