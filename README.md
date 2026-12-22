# RiOG · Radiación y Ondas Guiadas

Portal de estudio de la asignatura: apuntes completos de los dos parciales, laboratorios interactivos, problemas y exámenes resueltos.

Se publica tal cual con GitHub Pages: `index.html` + la carpeta `img/`.

## Estructura

```
index.html            ← generado, no editar a mano
img/fig/              figuras de los apuntes (recortadas del PDF)
img/ex/               figuras de los exámenes
src/
  index.tpl.html      plantilla
  style.css           sistema de diseño (tokens, componentes, claro/oscuro)
  app.js              portal: rutas, portada, parciales, temas, practicar, buscador, ajustes
  temas.js            temario: qué tema va en cada parcial, sus laboratorios y sus páginas del PDF
  engine.js           motor de los laboratorios, problemas y exámenes
  katex.js, katex.css KaTeX incrustado (fórmulas sin conexión)
  apuntes/*.md        los apuntes, un archivo por tema
build.py              construye index.html
AUDITORIA.md          auditoría y cambios de la versión 2.0
DESIGN.md             decisiones de diseño
```

## Editar los apuntes

```bash
python3 build.py        # requiere Python 3 y el paquete markdown (pip install markdown)
```

Los archivos de `src/apuntes/` son Markdown con estas extensiones:

| Escribe | Para |
|---|---|
| `$x$` | fórmula en línea |
| `$$ … $$ (12)` | ecuación destacada con el número del PDF |
| `$$! … $$` | ecuación clave (resaltada) |
| `[[fig p045_26 \| Pie de figura]]` | figura de `img/fig/` |
| `[[lab ondaplana \| Texto]]` | botón que abre ese laboratorio |
| `:::key` / `:::tip` / `:::warn` / `:::ex` / `:::def` … `:::` | cajas de idea clave, examen, errata, ejercicio y definición |

Para añadir un tema, crea `src/apuntes/<id>.md` y añádelo a `TEMAS` y a su grupo en `BLOQUES` (`src/temas.js`).


## Versión 3: estudiar y comprobar

- **Laboratorios** (`src/escena3d.js`): motor 3D propio en WebGL2, sin dependencias, con luz, metales, medios translúcidos y sombras. Sin WebGL2 dibuja lo mismo en 2D.
- **Herramientas de estudio** (`src/estudio.js`): tests, repaso espaciado, simulacros, tarjetas, formulario, progreso y ajustes.
- **Preguntas propias** (`src/preguntas/*.txt`): `#` apartado, `>` objetivo, `?` pregunta, `*` correcta, `-` incorrecta, `=` explicación. `build.py` comprueba que cada una tenga cuatro opciones distintas y explicación.
- **Datos** (`src/datos.js`): apartado de cada pregunta oficial, retos de los laboratorios, símbolos y constantes.
- **Sin conexión**: `build.py` genera `sw.js` a partir de `src/sw.js`; hay que subir también `manifest.webmanifest`.

Después de cambiar cualquier archivo de `src/`, ejecuta `python3 build.py`.
