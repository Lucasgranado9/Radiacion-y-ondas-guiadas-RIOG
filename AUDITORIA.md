# Auditoría y rediseño del portal RiOG

Diciembre de 2026. Compara la web anterior (rama `main`) con la versión 2.0 de esta rama.

## 1. Qué había

La web anterior era un único `index.html` de 2,36 MB con 39 laboratorios interactivos, 22 problemas resueltos, 27 exámenes resueltos (2016–2026), un formulario y unas notas de teoría.

### Contenido

| | PDF de la asignatura | Web anterior |
|---|---|---|
| Bloque de Radiación (teoría) | ≈ 35 500 palabras, 108 páginas | ≈ 5 400 palabras repartidas entre 5 notas y la intro de 17 laboratorios |
| Líneas de transmisión y guías | ≈ 23 500 palabras, 84 páginas | ≈ 6 700 palabras (incluida la carta de Smith, que no está en el PDF) |
| Figuras del PDF | más de 70 diagramas y gráficas | ninguna (solo figuras de exámenes) |

Las notas eran un resumen muy condensado: faltaban la mayoría de deducciones (Helmholtz, solución general por separación de variables, teorema de Poynting completo, coeficientes de Fresnel paso a paso, campos de la guía a partir de E<sub>z</sub> y H<sub>z</sub>, pérdidas del TE₁₀…), los ejemplos numerados del PDF y todas las tablas.

### Estructura y navegación

- Tres «bloques» (Radiación, Líneas, Guías + Smith) que no coincidían con los **dos parciales** de la asignatura.
- Teoría y laboratorios mezclados en una misma lista de «apartados»; para estudiar un tema había que saltar entre notas, laboratorios y exámenes sin un orden claro.
- Los ejercicios no estaban asociados al tema que se estudia: solo había una lista de exámenes por fecha.
- Menú superior con 8 entradas y desplegables, y sin navegación inferior en el móvil.

### Diseño visual

- Paleta dominada por el rojo (#c8102e) en botones, títulos, logotipo, gráficas y fondo con textura de papel.
- Portada con un carrusel de 9 diapositivas que avanza solo y titulares de hasta 124 px.
- Cuatro familias tipográficas de Google Fonts (dependencia externa: sin conexión se perdían las fuentes).
- Texto base de 14 px, pequeño para leer teoría durante horas.

### Accesibilidad y rendimiento

- axe-core (WCAG 2.1 AA) solo detectaba un problema menor (fórmulas desplazables sin foco), pero el tamaño de letra era fijo, no había control de tamaño ni soporte de `prefers-reduced-transparency` ni `prefers-contrast`.
- 1,15 MB de imágenes en base64 dentro del HTML, que se descargaban siempre aunque no se vieran.

## 2. Qué se ha hecho

### Contenido: los apuntes completos del PDF

- **31 temas** con la teoría completa del PDF, reescrita con cuidado y respetando su orden y la numeración de ecuaciones (para poder cruzarlo con el PDF): 17 de Radiación, 9 de líneas de transmisión y 5 de guías de onda. La carta de Smith queda como complemento marcado como tal.
- **70 figuras originales** del PDF recortadas y optimizadas (WebP, carga diferida).
- Todas las **tablas** (espectro, conductividades, dieléctricos, guías normalizadas, raíces de Bessel…) como tablas reales.
- Los **ejemplos numerados** del PDF, en cajas de ejercicio.
- Cajas de **Idea clave**, **Para el examen** y **Ojo**, estas últimas con las erratas del PDF corregidas:
  - Doppler: al acercarse la frecuencia **aumenta** (el PDF lo dice al revés).
  - Componentes normal y tangencial: $\hat n\cdot\vec A$ es la normal.
  - Circuito abierto: en $z=0$ es la **corriente** la que se anula.
  - Fibra: $\text{AN}=\sqrt{n_n^2-n_c^2}$.
  - Guía WR‑90: $b=1{,}016$ cm y la última fila es TE₁₂/TM₁₂.
  - Ejemplo 8 (polarización): el campo magnético de la suma tiene amplitud $2E_0/\eta_0$.
  - Ejemplos 4 y 5 (onda plana): faltaban raíces cuadradas en la extracción.

### Estructura: dos parciales, tres pasos por tema

```
Inicio
├── Parcial 1 · Radiación ─ Fundamentos · La onda plana · Reflexión y transmisión
├── Parcial 2 · Ondas guiadas ─ Líneas · Geometrías · Guías de onda · Carta de Smith
│     └── Tema ─ [Apuntes] [Laboratorio] [Practicar]
├── Practicar ─ filtros por parcial y por tipo (problemas, exámenes, tests)
└── Formulario · Erratas
```

- Cada tema tiene un **control segmentado** con sus apuntes, su laboratorio (o laboratorios) y sus ejercicios (las preguntas de problemas y exámenes que se resuelven con ese tema, con la solución oculta).
- Los apuntes llevan botones **«Pruébalo en el laboratorio»** en el punto exacto en que ayuda verlo.
- **Progreso**: «Marcar como estudiado», anillos de progreso por parcial y «Continúa donde lo dejaste» (guardado en el navegador).
- Índice lateral del parcial y **«En esta página»** con resaltado de la sección actual.
- Todos los enlaces antiguos (`#ondaplana`, `#maxwell`, `#bloque3`…) redirigen a su sitio nuevo.

### Diseño: estilo Apple, sin rojos

- Fuente del sistema (SF Pro en Apple), sin dependencias externas: todo funciona sin conexión salvo las figuras, que van como archivos aparte.
- Paleta neutra con un único acento azul; **azul** para el Parcial 1 y **verde azulado** para el Parcial 2. En las gráficas, el rojo pasa a azul y el azul a naranja (y se han actualizado los textos de los laboratorios que nombraban colores).
- Cabecera translúcida, barra de pestañas inferior en el móvil, tarjetas con sombras suaves, transiciones cortas.
- Modo claro y oscuro (automático o manual) y **tres tamaños de letra**.

### Accesibilidad

- axe-core, WCAG 2.1 AA: **0 incidencias** en las páginas principales, en claro y en oscuro.
- Texto base de 17 px, contraste revisado de todos los grises, objetivos táctiles de 44–48 px.
- Pestañas con `role="tab"` y flechas del teclado, foco visible, enlace «Saltar al contenido», foco al título al cambiar de página.
- Fórmulas anchas desplazables con el teclado.
- `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast` y `forced-colors`.

### Rendimiento

- HTML de 2,36 MB a 1,46 MB; las imágenes (1,9 MB entre figuras y exámenes) se cargan solo al verlas.
- El motor de los laboratorios ya no se detiene si un lienzo todavía no tiene tamaño.

## 3. Cómo se mantiene

El `index.html` se genera con `python3 build.py` a partir de `src/` (ver `README.md`). Los apuntes están en Markdown en `src/apuntes/`.


# Auditoría de diciembre de 2026 (versión 3)

| Qué faltaba | Qué se ha hecho |
|---|---|
| Las 75 preguntas de test oficiales solo se podían leer | Se contestan, se corrigen y están asignadas a su apartado |
| No había forma de saber si se había entendido un apartado | Objetivos al empezar y 4 preguntas propias con explicación en cada uno (128) |
| Los fallos se perdían | Repaso a 1, 3, 7 y 14 días |
| No se podía ensayar el examen | Simulacro con la duración y la penalización de cada convocatoria |
| Modelos 3D de alambre | Modelos con materiales, medidas reales y mapas de campo |
| Parámetros sin valor exacto ni unidades físicas | Valor escribible con unidades y magnitudes reales |
| Títulos de gráficas cortados y ejes en log₁₀ | Ejes en Hz, m y Ω, y lectura bajo el cursor |
| En móvil no había índice | Índice desplegable en cada apartado |
| Solo tema y tamaño de letra | Ajustes de lectura, accesibilidad, exámenes, laboratorios y datos |
