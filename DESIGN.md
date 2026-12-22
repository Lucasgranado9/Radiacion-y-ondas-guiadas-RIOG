# Diseño de RiOG

**Modo:** lectura y estudio (Read), con laboratorios (Operate). La interfaz se aparta para que manden los apuntes, las fórmulas y las figuras.

**Referencia:** herramientas de Apple: fuente del sistema, superficies claras, materiales translúcidos, un solo acento, movimiento breve y sin rebotes.

## Tokens

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | #f5f5f7 | #000 | fondo |
| `--panel` | #fff | #1c1c1e | tarjetas, ecuaciones |
| `--ink` / `--muted` | #1d1d1f / #5e5e63 | #f5f5f7 / #aeaeb2 | texto |
| `--acc` / `--accb` | #0071e3 | #2997ff / #0071e3 | enlaces, botones |
| `--b1` | #0066cc | #2997ff | Parcial 1 · Radiación |
| `--b2` | #0b7f75 | #2dd4bf | Parcial 2 · Ondas guiadas |
| `--re` / `--im` / `--hl` | azul / naranja / turquesa | | series de las gráficas de los laboratorios |

No hay rojo en ningún sitio. Los estados «malos» de los laboratorios usan violeta (`--bad`).

## Tipografía

Fuente del sistema (`-apple-system`, SF Pro). Texto de lectura a 17 px con interlineado 1,7 y 72 caracteres por línea; titulares de 600–700 con tracking negativo. Todo en `rem`, de modo que el selector de tamaño (A, A+, A++) escala la página entera.

## Componentes

- Cabecera translúcida (`backdrop-filter`) y barra de pestañas inferior en pantallas < 900 px.
- Control segmentado para Apuntes / Laboratorio / Practicar (pestañas ARIA con flechas).
- Listas agrupadas tipo Ajustes para el temario, con número de tema y marca de estudiado.
- Ecuaciones en tarjeta, con el número del PDF a la derecha; las clave, con un halo del color del parcial.
- Cajas: Idea clave (color del parcial), Para el examen (gris), Ojo (ámbar), Ejercicio (blanca).
- Figuras sobre papel blanco también en modo oscuro, para respetar los originales.

## Movimiento

Transiciones de 0,2–0,45 s con `cubic-bezier(.22,.8,.2,1)`, escala 0,97 al pulsar. Con `prefers-reduced-motion` todo pasa a estático y la onda de la portada se congela.


## Versión 3

Un solo acento azul. El verde indica acierto y el ámbar, fallo; no se usa rojo. En los laboratorios: azul = campo E o tensión, naranja = campo H o corriente, turquesa = construcción auxiliar. La barra de pestañas del apartado queda fija al bajar.
