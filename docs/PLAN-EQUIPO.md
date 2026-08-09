# Plan de trabajo del equipo — LasDosCaras

**Equipo:** Alejandro Gómez, Douglas Ordoñez, Anthony Campos.
**Entrega:** 26 de agosto de 2026 (el enunciado dice "jueves 26 de agosto de
2026"; en el calendario real esa fecha cae martes, se deja constancia por si
el profesor quiso decir otro día).

## Reglas de trabajo

- Cada bloque dura **2 días** y rota entre los 3 integrantes en orden fijo:
  Alejandro → Douglas → Anthony → Alejandro → ...
- Cada bloque cierra un **avance concreto y comprobable** (no solo "tocar
  código"), en **commits pequeños** con mensaje convencional (`feat:`,
  `fix:`, `refactor:`, `style:`, `chore:`, `docs:`). Nunca un commit gigante
  con media app adentro.
- **Ramas:** cada bloque se trabaja en su propia rama `feature/<bloque>`
  creada desde `main`. Al cerrar el bloque, se mergea a `main` con
  `--no-ff` (conserva el historial de commits individuales, que es lo que
  revisa el profesor). `main` siempre queda en un estado estable/entregable.
- No se adelanta funcionalidad de un bloque futuro aunque sea fácil hacerlo
  de una vez.
- Cualquiera de los 3 debe poder explicar y modificar en vivo cualquier
  parte del código (defensa oral individual = 40% de la nota).

## Calendario de bloques

| Bloque | Rama | Fechas | Responsable | Avance objetivo |
|---|---|---|---|---|
| 1 | `feature/estructura-inicial` | 8–9 ago | Alejandro | Scaffold Vite + React + TS + Tailwind + oxlint, variables de entorno, estructura de carpetas, README |
| 2 | `feature/modelos-servicios` | 10–11 ago | Douglas | Modelos TypeScript de las entidades del API + capa de servicio (httpClient, manejo de errores HTTP) |
| 3 | `feature/cache-auth` | 12–13 ago | Anthony | CacheService (8 claves de localStorage con TTL) + AuthContext + guards de ruta |
| 4 | `feature/router-auth-screens` | 14–15 ago | Alejandro | Router + Layout/Navbar + pantallas Login, Registro, Activación |
| 5 | `feature/tablero-detalle` | 16–17 ago | Douglas | Tablero de publicaciones + Detalle de publicación |
| 6 | `feature/publicar-categoria-busqueda` | 18–19 ago | Anthony | Crear/Editar publicación + pantalla de Categoría + Búsqueda global |
| 7 | `feature/perfiles-favoritos` | 20–21 ago | Alejandro | Perfil de usuario + Perfil de autor + favoritos/historial |
| 8 | `feature/panel-superadmin` | 22–23 ago | Douglas | 3 paneles de superadmin (usuarios, categorías, moderación de publicaciones) |
| — | — | 24–25 ago | Los 3 | Integración final, responsivo/accesibilidad, pruebas cruzadas, ensayo de defensa oral individual |
| — | — | 26 ago | — | Entrega |

Nota: con 8 bloques entre 3 personas la rotación no cae exacta (Alejandro y
Douglas quedan con 3 bloques individuales, Anthony con 2), pero los 2 días
finales de integración son trabajo conjunto de los 3.

## Reglas de negocio y aclaraciones del profesor

Ver el detalle completo en el prompt maestro del proyecto. Resumen:

- **Activación de cuenta:** no se simula envío de correo ni se modifica el
  API. Tras el registro, pantalla `/activate/:token` con botón "Activar
  cuenta" que llama a `GET /api/auth/activate/:token`.
- **Superadmin:** el registro normal siempre crea usuarios `role="user"`. No
  existe forma de registrarse ni de ascender a superadmin desde la UI. El
  único superadmin es el del seed del API (`SUPERADMIN_EMAIL` /
  `SUPERADMIN_PASSWORD` del `.env` del backend).
- `401` → limpiar sesión y redirigir a `/login`. `403` → nunca redirige a
  login, mostrar acceso denegado.
- Reacciones por postura: parámetro de URL `a` (Postura/side) / `b`
  (Contrapostura/counterpart), independientes entre sí.
- Estado de usuario: `PENDING | ACTIVE | SUSPENDED` (baneado = `SUSPENDED`).
