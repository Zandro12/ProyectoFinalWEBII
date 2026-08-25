# LasDosCaras

Proyecto Integrador Final del curso **Programación en Ambiente Web I (ISW-521)**,
Universidad Técnica Nacional (UTN). Entrega: **26 de agosto de 2026**.

LasDosCaras es una SPA donde cada publicación presenta siempre **dos posturas
enfrentadas** sobre un mismo tema (política, economía, cultura, etc.), cada
una con su propio título, descripción, fuentes y reacciones (like/dislike)
independientes. Los usuarios autenticados pueden publicar, comentar en hilos,
marcar favoritos y reaccionar. Existe un rol superadmin para moderar
usuarios, categorías y publicaciones.

La app consume un **REST API con JWT ya construido** (`doscarasapi`), que no
se modifica desde este repositorio.

## Equipo

Alejandro Gómez, Douglas Ordoñez, Anthony Campos. Ver
[docs/PLAN-EQUIPO.md](docs/PLAN-EQUIPO.md) para la repartición de trabajo y
el calendario de bloques.

## Stack

- React 19 + TypeScript estricto (sin `any` sin justificar)
- Vite 8
- Tailwind CSS v4
- oxlint

## Cómo correrlo

```bash
npm install
cp .env.example .env   # y ajustar VITE_API_URL si hace falta
npm run dev
```

Requiere `doscarasapi` corriendo por separado (por defecto en
`http://localhost:3000`).

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción (`tsc -b && vite build`)
- `npm run lint` — oxlint
- `npm run preview` — sirve el build de producción localmente

## Estructura

```
src/
  components/{common,layout,cards,forms}
  pages/
  services/
  models/
  context/
  hooks/
  utils/
  styles/
```

Cada carpeta tiene su propio `README.md` explicando qué va ahí.
