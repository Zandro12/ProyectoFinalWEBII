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

## Stack

- React 19 + TypeScript estricto (sin `any` sin justificar)
- Vite 8
- Tailwind CSS v4
- oxlint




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
