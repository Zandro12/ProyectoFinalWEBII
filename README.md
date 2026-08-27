# LasDosCaras

Proyecto Integrador Final del curso **Programación en Ambiente Web I (ISW-521)**,
Universidad Técnica Nacional (UTN). Entrega: **27 de agosto de 2026**.

LasDosCaras es una SPA donde cada publicación presenta siempre **dos posturas
enfrentadas** sobre un mismo tema (política, economía, cultura, etc.), cada
una con su propio título, descripción, fuentes y reacciones (like/dislike)
independientes. Los usuarios autenticados pueden publicar, comentar en hilos,
marcar favoritos y reaccionar. Existe un rol superadmin para moderar
usuarios, categorías y publicaciones.

La app consume un **REST API con JWT ya construido** (`doscarasapi`), que no
se modifica desde este repositorio.

## Integrantes

- Alejandro Gómez
- Douglas Ordoñez
- Anthony Campos

## Stack

- React 19 + TypeScript estricto (sin `any` sin justificar)
- Vite 8
- Tailwind CSS v4
- oxlint

## Instalación y ejecución

Este repositorio es solo el frontend. Para que la app funcione de verdad
(login, publicaciones, etc.) también necesitás el backend `doscarasapi`
corriendo con su base de datos — ver las instrucciones de ese repositorio
(`doscarasapi/README.md`), o `docker compose up -d --build` desde esa
carpeta, que levanta el API en `http://localhost:3000`.

Con el backend arriba, para correr el frontend:

```bash
npm install
cp .env.example .env   # ver la sección de Variables de entorno
npm run dev             # http://localhost:5173
```

Otros comandos disponibles:

```bash
npm run build     # compila TypeScript y genera el build de produccion
npm run lint       # corre oxlint
npm run preview   # sirve el build de produccion localmente
```

## Variables de entorno

Definidas en `.env.example` (copiar a `.env`, que no se sube al repositorio):

| Variable | Descripción | Valor por defecto en desarrollo |
|---|---|---|
| `VITE_API_URL` | URL base del API de `doscarasapi`, con el prefijo `/api` incluido | `http://localhost:3000/api` |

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

## Capturas de pantalla

### Tablero

![Tablero](docs/screenshots/tablero.png)

### Detalle de publicación

![Detalle de publicación](docs/screenshots/detalle.png)

### Crear publicación

![Crear publicación](docs/screenshots/crear-publicacion.png)

### Login

![Login](docs/screenshots/login.png)

### Modo oscuro

![Modo oscuro](docs/screenshots/modo-oscuro.png)
