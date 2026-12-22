## 1. Línea de transmisión

### 1.1 Introducción a la línea de transmisión

:::def
Una **línea de transmisión** es una estructura destinada al **guiado controlado y acotado** de la onda electromagnética.
:::

Está formada por:

- un **dieléctrico**, por donde se propaga la onda;
- el material que actúa como **límite** para la onda: un conductor o un dieléctrico distinto. En radiofrecuencia (RF) y microondas se suele usar un **conductor**; en frecuencias ópticas, un **dieléctrico** (la fibra óptica del bloque 1).

Aunque una línea de transmisión es un tipo de guía de ondas, en la práctica se reserva el nombre de **línea de transmisión** para las estructuras con **dos o más conductores**, que permiten la propagación de una onda **TEM** (transversal electromagnética).

Así, una primera clasificación distingue:

- las estructuras que soportan un modo de propagación **TEM o quasi‑TEM** (coaxial, bifilar, stripline, microstrip), que se analizan con la **teoría de la línea de transmisión**: un puente entre el análisis de campos y la teoría de circuitos;
- las que **no** lo soportan (las guías de onda metálicas huecas), que se analizan en términos de **modos** (cuaderno de Guías).

La propagación en medios guiados se puede entender tanto como una especialización de la teoría electromagnética como una extensión de la teoría de circuitos.

### 1.2 La celda elemental

Para analizar la línea planteamos un **modelo circuital equivalente**, formado por elementos concentrados pero con un comportamiento global **distribuido**.

:::key
Hay que tener en cuenta la longitud de una línea cuando la **longitud de onda** de la señal es **del orden de la longitud de la línea**: entonces aparecen efectos de propagación. Si la línea es mucho más corta que λ, basta con la teoría de circuitos de siempre.
:::

Dividimos la línea en intervalos de longitud infinitesimal $\Delta z$, las **celdas elementales**, y a cada una le asociamos resistencias, bobinas y condensadores. La concatenación de celdas es el modelo de la línea de longitud finita.

[[fig p128_58 | <b>Figura 1.</b> Modelo de la línea de transmisión como concatenación de celdas elementales de elementos concentrados.]]

Cada celda tiene una **resistencia $R$ en serie con una bobina $L$**, y una **conductancia $G$ en paralelo con un condensador $C$**, ambos en derivación. Una línea ideal (sin pérdidas) solo necesita $L$ y $C$; con pérdidas se añaden $R$ y $G$. Estos cuatro **parámetros distribuidos** o **parámetros primarios** son valores por unidad de longitud:

| Parámetro | Modela | Unidades |
|---|---|---|
| $L$ | Autoinducción: energía almacenada en el **campo magnético** alrededor de los conductores | H/m |
| $C$ | Capacidad: energía almacenada en el **campo eléctrico** del dieléctrico entre conductores | F/m |
| $R$ | Pérdidas **óhmicas** por la conductividad finita de los conductores | Ω/m |
| $G$ | Pérdidas en el **dieléctrico** (conductividad equivalente no nula) | S/m |

La línea se puede dividir en 2, 3 o 400 celdas: si usáramos valores absolutos de $R$, $L$, $C$ y $G$, dependerían del tamaño elegido. Por eso se usan valores **por unidad de longitud** multiplicados por la longitud de la celda: $R\Delta z$, $L\Delta z$, $C\Delta z$ y $G\Delta z$.

[[fig p130_59 | <b>Figura 2.</b> Celda elemental de la línea de transmisión, entre los puntos E1 (posición z, tensión v(z,t)) y E2 (posición z+Δz, tensión v(z+Δz,t)).]]

Hemos sustituido la línea por un circuito RLC: el **modelo circuital de la celda elemental**. Su gran ventaja es que permite usar las herramientas de circuitos, como las **leyes de Kirchhoff**. Funciona porque, al hacer el tramo infinitesimal, su longitud es mucho menor que la longitud de onda y dentro de él **no hay efectos de propagación**.

[[lab celda | De la cadena de celdas LC a la línea continua]]
