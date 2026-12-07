# Portafolio · Arom Sánchez

Landing de portafolio hecha con [Astro](https://astro.build). Es un sitio **100 % estático**: sin servidor, sin base de datos y casi sin JavaScript. **Todo el contenido se edita desde archivos JSON** en `src/data/`, sin tocar componentes.

## Requisitos

- Node.js **22.12 o superior** (hay un `.nvmrc`; con nvm basta `nvm use`).

## Empezar

```bash
npm install
npm run dev        # http://localhost:4321 con recarga en vivo
npm run build      # genera la carpeta dist/ lista para publicar
npm run preview    # sirve dist/ para probar el build
npm run check      # valida tipos de .astro y .ts
```

## Dónde editar el contenido

| Archivo | Qué controla |
| --- | --- |
| `src/data/site.json` | Nombre, rol, título/descripción SEO, menú, texto del inicio, botones, ventana de código `perfil.ts`, títulos de secciones, contacto y textos de interfaz |
| `src/data/projects.json` | Proyectos: tarjeta, ventana de detalle (impacto, arquitectura, tecnologías) y enlaces |
| `src/data/stack.json` | Grupos de tecnologías y metodologías |
| `src/data/trajectory.json` | Trayectoria: etapas por semestre (título, institución, resumen y tecnologías) |
| `src/data/experience.json` | Experiencia laboral |
| `src/data/education.json` | Formación académica y de idiomas |

Guarda el JSON y la página se actualiza sola en `npm run dev`.

### Agregar un proyecto

Copia un bloque de `projects.json` y cámbialo. Cada proyecto necesita un `id` único (sin espacios):

```json
{
  "id": "mi-proyecto",
  "title": "Nombre corto",
  "summary": "Una o dos líneas para la tarjeta.",
  "tags": ["React", "Node.js", "PostgreSQL"],
  "links": { "demo": "https://...", "code": "https://github.com/..." },
  "detail": {
    "eyebrow": "Contexto · año",
    "title": "Título completo",
    "summary": "Qué es y para quién.",
    "impact": ["Resultado 1", "Resultado 2", "Resultado 3"],
    "architecture": {
      "nodes": [
        { "label": "Interfaz", "name": "React" },
        { "label": "API", "name": "Node.js" },
        { "label": "Base de datos", "name": "PostgreSQL" }
      ],
      "note": "Una frase que explique cómo se conectan."
    },
    "tags": ["React", "Node.js", "PostgreSQL"]
  }
}
```

- Proyecto **sin enlaces públicos**: quita `links` y agrega `"private": true` y `"privateNote": "texto del modal"`. Se muestra un candado en lugar de Demo y Código.
- Si omites `demo` o `code`, ese enlace simplemente no aparece.
- Los nodos de arquitectura pueden ser los que necesites (2, 3, 4…).
- Orden de las tarjetas = orden del arreglo.

### Agregar tecnologías al Stack

En `stack.json`, dentro de un grupo, agrega `{ "name": "Azure", "sub": "Nube", "logo": "cloud" }`. El campo `logo` apunta a una clave de `src/components/TechLogo.astro` (por ejemplo `react`, `docker`, `database`, `cloud`, `cycle`). Si la tecnología no tiene logo, usa un icono genérico (`database`, `cloud`, `cycle`, `board`, `check`, `infinity`). También puedes crear grupos nuevos.

### Agregar una etapa a la trayectoria

En `trajectory.json`, agrega un objeto con `period`, `title`, `org`, `summary` y `tags`. Las etapas se muestran de la más reciente a la más antigua; solo las primeras se ven al inicio y el resto queda detrás del botón **Ver más**.

### Agregar experiencia

En `experience.json`, agrega otro objeto con `period`, `role`, `company`, `summary`, `highlights` (lista) y `tags`.

### Agregar formación

En `education.json`, agrega un objeto con `period`, `title`, `institution`, `summary`, `tags` e `icon` (`cap` para estudios o `globe` para idiomas). `location` y `status` (por ejemplo, "Egresado") son opcionales.

## Pendientes antes de publicar

- [ ] **GitHub**: los botones usan `"#"`. Cámbialos en `site.json` (`hero.buttons` y `contact.buttons`).
- [ ] **CV**: copia tu PDF a `public/cv.pdf` y pon `"href": "/cv.pdf"` en el botón "Descargar CV" de `site.json`.
- [ ] **Demo y Código** de cada proyecto en `projects.json` (hoy son `"#"`).
- [ ] Si tienes dominio, descomenta `site` en `astro.config.mjs`.

## "API" local

Al compilar, el contenido también se publica como JSON de solo lectura:

`/api/site.json` · `/api/projects.json` · `/api/stack.json` · `/api/experience.json`

(Ver `src/pages/api/[name].json.ts`). El acceso interno a los datos está centralizado en `src/lib/content.ts` y sus tipos en `src/types.ts`: si cambias la forma de un JSON, actualiza el tipo y TypeScript te avisará dónde falta.

## Estructura

```
src/
├── data/            ← CONTENIDO (JSON)
├── types.ts         ← tipos de los JSON
├── lib/content.ts   ← lectura de los JSON
├── layouts/Base.astro
├── pages/
│   ├── index.astro  ← arma la página con los componentes
│   └── api/[name].json.ts
├── components/      ← Header, Hero, Projects, ProjectCard, ProjectDialog, Stack, Experience, Contact, ...
├── scripts/         ← comportamiento (TypeScript)
│   ├── theme.ts            tema claro/oscuro con transición circular
│   ├── spotlight.ts        linterna de puntos que sigue al mouse
│   ├── scroll-fallback.ts  respaldo para navegadores sin animaciones por scroll
│   └── project-dialog.ts   modal que crece desde la tarjeta
└── styles/          ← CSS por área (tokens, base, componentes, secciones, efectos)
public/              ← favicon, robots.txt y archivos estáticos (cv.pdf)
```

## Personalizar el diseño

- **Colores y modo oscuro**: `src/styles/tokens.css` (es el único lugar con la paleta).
- **Linterna del cursor**: tamaño e intensidad en `src/styles/effects.css` (`.spotlight`); en qué bloques se apaga, en `NO_GLOW` de `src/scripts/spotlight.ts`.
- **Animaciones de aparición**: `@keyframes reveal-in-out` en `effects.css`.
- **Borde orbital de las tarjetas**: `.project-card::after` en `projects.css`.

## Publicar

`npm run build` genera `dist/`. Sirve en cualquier hosting estático:

- **Netlify / Vercel / Cloudflare Pages**: conecta el repositorio, comando `npm run build`, carpeta de salida `dist`.
- **GitHub Pages**: sube el contenido de `dist/` (o usa la acción oficial de Astro).

## Notas

- La tipografía (Manrope) va incluida en el proyecto con `@fontsource-variable/manrope`; no depende de Google Fonts.
- Respeta `prefers-reduced-motion` y `prefers-color-scheme`.
- La ventana de código del inicio se oculta en celular.
