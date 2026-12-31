# ArchTac C3 · Angular

## Desarrollo

Con PostgreSQL y la API de archtac_backend en marcha, ejecuta `npm ci` y `npm start`. El servidor de desarrollo utiliza `proxy.conf.json` para enviar las peticiones de /api a 127.0.0.1:3000. La cartografía y la búsqueda de lugares requieren conexión a Internet.

## Organización de src/app

- `features/admin` permite a administradores gestionar cuentas. Todos los operadores registrados pueden crear, editar y eliminar unidades.
- `features/auth` contiene acceso y registro.
- `features/activity` muestra el historial de cambios.
- `features/map/map-view` coordina selección, filtros y edición. Sus componentes son map-canvas (Leaflet), map-search, unit-list, unit-detail y unit-editor. Cada uno tiene su plantilla y estilos.
- `layout` contiene navegación y sesión.
- `services` incluye autenticación, operaciones de la API y geocodificación.
- `shared/components` contiene el logotipo y unit-symbol.

## Estilos

Las plantillas usan utilidades de Tailwind CSS 4. En `src/styles.css`, `@theme` define la paleta, las fuentes y las medidas comunes. Usa `@layer components` para patrones compartidos como `.panel`, `.primary` y `.editor`. Los selectores específicos de Leaflet se mantienen globales porque la biblioteca crea esos elementos fuera de las plantillas de Angular.

## Simbología

Ejecuta `npm run symbols` para regenerar los SVG de public/symbols con milsymbol. El generador usa APP-6 y genera unidades terrestres aliadas y enemigas. El estado operativo se indica por separado. Para añadir un tipo, registra su código en scripts/generate-symbols.mjs y su nombre en shared/components/unit-symbol/unit-symbol.ts. Guarda los SVG generados junto al cambio.

## Verificación

Ejecuta `npm test -- --watch=false` y `npm run build`.
