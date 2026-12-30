# Portafolio de Leonardo Orellana

Sitio en Angular 21 con dos modos (profesional e informal), un listado de proyectos y una página de detalle por proyecto.

## Ver el sitio

```bash
npm install --legacy-peer-deps
npm start
```

Se abre en `http://localhost:4200`. Con npm 10.9.9, `npm install` sin esa opción falla con el error `edgesOut`.

| Comando         | Qué hace                                             |
| --------------- | ---------------------------------------------------- |
| `npm test`      | Corre los tests                                      |
| `npm run build` | Genera la versión de producción en `dist/portafolio` |

Los estilos se publican sin comprimir (`styles.minify` en `angular.json`): comprimidos, Angular 21.2 no reconoce el nombre de las animaciones que están dentro de dos reglas (`@supports` y `@media`) y esas animaciones no corren en producción.

## Animaciones del Segador

`src/app/reaper` reproduce las hojas de dibujos `public/soulsito/reaper-*.webp`: reposo y saludo en la portada, guadañazo al pasar al modo informal, rockero al elegir una playlist y asomado en Contacto. Las medidas, filas, columnas y duración de cada hoja están en `CLIPS`, en `reaper-clip.ts`. Con movimiento reducido se muestra un solo dibujo y no hay guadañazo.

## Publicarlo

Vercel lo publica con cada push a `main`, como sitio estático, según `vercel.json`: las páginas se generan en el build y `404.html` atiende las direcciones que no existen.

Para publicarlo con su servidor de Node, agrega el dominio a `allowedHosts` en `angular.json`. Hoy solo está `localhost`.

## Agregar un proyecto

1. Copia las capturas en `public/projects/<slug>/`.
2. Agrega un objeto al arreglo de `public/data/projects.json`. No hace falta tocar código.

```json
{
  "slug": "mi-proyecto",
  "title": "Mi proyecto",
  "summary": "Una frase que diga qué es.",
  "kind": "App web",
  "year": 2026,
  "color": "#1C6E7D",
  "featured": true,
  "stack": ["Angular", "Java"],
  "cover": {
    "src": "/projects/mi-proyecto/home.jpg",
    "alt": "Pantalla de inicio",
    "width": 1440,
    "height": 900
  },
  "links": [{ "label": "Abrir el sitio", "url": "https://ejemplo.com", "type": "site" }],
  "sections": [{ "heading": "La idea", "paragraphs": ["Un párrafo."] }],
  "gallery": []
}
```

- El orden del archivo es el orden del listado, que muestra cinco por página (`MAX_SHOWN`, en `src/app/projects/project-queries.ts`).
- `featured` pone el proyecto en la pared de pantallas de la página de inicio (y en las viñetas del modo informal). Se muestran cinco como máximo, los primeros del archivo.
- `color` es la luz de su pantalla en el modo profesional, y pinta su viñeta del listado y el encabezado en el informal. El color del texto se calcula solo, salvo que el proyecto traiga el de su marca en `ink`.
- El `type` de cada enlace elige su icono: `site` abre el proyecto (botón relleno), `code` va a GitHub, `design` a Figma y `docs` a la documentación de la API. El `label` es el texto del botón.
- Sin `cover`, se muestra un afiche con el título. Si la portada es un logo sobre un color liso, ese color va en `cover.background` y la imagen se muestra entera, sin recortes.
- `page` es opcional: una captura del sitio entero, de arriba a abajo (1440 px de ancho), con la dirección (`url`) de donde se tomó. En modo profesional aparece debajo de la portada, en el inicio y en el listado, y se recorre dentro de una ventana en la página del proyecto. Sin `page`, la ventana muestra la primera captura horizontal de `gallery` y, si no hay, la portada.
- El tipo completo, con los campos opcionales, está en `src/app/projects/project.ts`.

## Pasar a un backend

La lista se lee desde la dirección que da `PROJECTS_URL`, en `src/app/projects/projects.service.ts`. Para usar una API que devuelva el mismo formato, cambia el valor en `src/app/app.config.ts`:

```ts
{ provide: PROJECTS_URL, useValue: 'https://mi-api.com/projects' }
```

Las páginas se generan al compilar, con los proyectos que haya en ese momento. Para que la página de inicio y el listado muestren lo que se agregue después en la API, hay dos caminos: volver a compilar, o cambiar `RenderMode.Prerender` por `RenderMode.Server` en `src/app/app.routes.server.ts` y publicar el sitio con su servidor de Node.

## Diseño y animación

Cada modo tiene su propio estilo, y ninguno hereda del otro.

- **Profesional:** una sala oscura, iluminada por las pantallas de los proyectos. Las pantallas se ven de costado, giran hasta quedar de frente y la portada se levanta para mostrar el sitio real. Letras Red Hat Display y Red Hat Text.
- **Informal:** una página de manga. Letras Anybody, una fuente variable cuyo ancho se puede animar, e Instrument Sans. Los tiempos de la entrada vienen del estudio de movimiento en [Figma](https://www.figma.com/design/N8y36bopZGSSy309oBGTua).

Las animaciones que siguen al scroll están hechas en CSS (`animation-timeline`). Todo se queda quieto si el visitante pidió menos movimiento en su sistema o si el navegador no las admite: la pared del inicio pasa a ser una tira que se desliza.

| Qué                                    | Dónde                                      |
| -------------------------------------- | ------------------------------------------ |
| Base común y estilo informal           | `src/styles.css`                           |
| Colores y letras, profesional          | `src/formal.css`                           |
| Inicio, profesional                    | `src/app/home/formal-home.ts`              |
| Pared de pantallas del inicio          | `src/app/projects/project-wall.ts`         |
| Pantalla con la portada que se levanta | `src/app/projects/project-screen.ts`       |
| Listado, profesional                   | `src/app/projects/list/project-gallery.ts` |
| Proyecto, profesional                  | `src/app/projects/detail/project-case.ts`  |
| Portada del modo informal              | `src/app/home/manga-cover.ts`              |
| Proyecto, informal                     | `src/app/projects/detail/project-manga.ts` |
| Listado, informal                      | `src/app/projects/list/project-strips.ts`  |
| "Sobre mí", informal                   | `src/app/home/day-and-night.ts`            |
| Tiro al aro                            | `src/app/home/hoop.ts`                     |
| Direcciones que no existen             | `src/app/layout/dead-end.ts`               |
| Cambio de modo                         | `src/app/mode/mode.service.ts`             |

## Datos personales

Están en `public/data/profile.json`. Lo que está en `null` no se muestra en el sitio: hoy son la foto y el CV.

`casualAbout` son los tres textos de "Sobre mí" en el modo informal: de día (`day`), de noche (`night`) y lo que une a los dos (`likes`). Si hay foto, ocupa la viñeta del día.

En `strengths`, las tecnologías que usa algún proyecto llevan solas al listado filtrado.

En `favourites`, cada título lleva `images` (una escena y un afiche, en ese orden) o `video` (un enlace de YouTube), y siempre `credit` con el origen. Las imágenes de anime vienen de [TVmaze](https://www.tvmaze.com/api), que pide citarlo con un enlace.

Para sumar una playlist al modo informal, agrega su nombre y su enlace de Spotify en `music.playlists`:

```json
{ "name": "Para programar", "url": "https://open.spotify.com/playlist/..." }
```

Cada una aparece en la lista y se escucha en la misma página. Mientras la lista esté vacía, solo se ve el botón al perfil.
