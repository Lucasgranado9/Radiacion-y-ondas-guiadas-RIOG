## 5. La ecuación de onda y la solución de onda plana unidimensional

En este apartado presentamos el concepto de fenómeno ondulatorio y la **ecuación de ondas unidimensional** para el campo eléctrico y el magnético. Su solución más sencilla es la **onda plana**: de amplitud constante en los planos perpendiculares a la dirección de propagación. Más que una simplificación es una generalización, porque **cualquier onda se puede construir superponiendo ondas planas**.

### 5.1 Fenómenos ondulatorios

El ejemplo más cotidiano es tirar una piedra a un estanque: se forman ondulaciones que viajan hasta la orilla. Pero hay una curiosidad fundamental. Si se nos cae la pelota de tenis al estanque e intentamos acercarla a la orilla dando golpes al agua con la raqueta, la pelota **sube y baja** al pasar la onda, **pero no avanza**. Las ondas transportan **energía**, no materia. Y las electromagnéticas van más allá: ni siquiera **necesitan** materia para propagarse.

:::def
Un **fenómeno ondulatorio** transporta energía de un punto a otro (de un emisor a un receptor) **sin transferencia de materia** entre ambos.
:::

Las ondas se clasifican según varios criterios:

**Por su naturaleza.**

- **Mecánicas**: necesitan un medio (sólido, líquido o gas). Las partículas oscilan alrededor de un punto fijo sin desplazarse con la onda, como el agua del estanque.
- **Electromagnéticas**: se propagan sin necesidad de medio, también en el vacío, porque las producen las oscilaciones de un campo eléctrico y otro magnético asociados. Hasta principios del siglo XX se buscó el «éter» que debía llenar el vacío; en el apartado 5.1.2 veremos que las ecuaciones de Maxwell ya muestran que no hace falta.

**Por la dirección de propagación.**

- **Unidimensionales**: en una sola dirección (muelles, cuerdas).
- **Bidimensionales** o superficiales: en una superficie (el estanque).
- **Tridimensionales** o esféricas: en todas las direcciones (el sonido y las ondas electromagnéticas).

**Por la forma de propagación.**

- **Longitudinales** (de presión): las partículas vibran en la dirección de propagación, como un muelle que se comprime o el sonido.
- **Transversales**: las partículas vibran perpendicularmente a la dirección de propagación, como una cuerda tensa o la pelota que sube y baja. La **onda electromagnética es transversal**.

Para ver la propagación habría que tomar «fotografías» en instantes sucesivos. Cada punto del espacio vibra (el círculo negro de la figura pasa del máximo al mínimo y vuelve, sinusoidalmente), mientras que un **punto de fase fija** (el cuadrado) parece avanzar en la dirección de propagación.

[[fig p036_22 | <b>Figura 11.</b> Una onda transversal sinusoidal en tres instantes consecutivos (línea continua, discontinua y punteada): cada punto vibra en vertical sin desplazarse, y un punto de fase fija avanza con la onda.]]

Los puntos en fase (todos los máximos, por ejemplo) vibran a la vez y están separados una **longitud de onda**: la distancia entre dos puntos idénticos de la onda (dos máximos, dos mínimos o dos cruces por cero). La longitud de onda tiene en el espacio el mismo papel que el **periodo** en el tiempo.

La **velocidad de fase** es la velocidad con la que avanza un punto de fase fija: la distancia recorrida por ese punto dividida por el tiempo que tarda. En el mar, el agua sube y baja, pero la cresta de la ola avanza hacia la orilla: esa es la velocidad de fase, y la distancia entre dos crestas, la longitud de onda.

Dos puntos en distinto estado de vibración están **desfasados**. Si el desfase es $\pi$, están en **oposición de fase**: siempre tienen desplazamientos opuestos ($A$ y $-A$).

### 5.1.1 Ecuación de onda unidimensional

Una onda es una perturbación que se propaga por el espacio y transporta energía. Matemáticamente, una función $\psi(z,t)$ es una onda que se propaga en la dirección $z$ si cumple la **ecuación de ondas**:

$$! \frac{\partial^2\psi(z,t)}{\partial z^2}=\frac{1}{v^2}\frac{\partial^2\psi(z,t)}{\partial t^2} $$ (49)

donde $v$ es la velocidad de propagación. Es la ecuación de onda **escalar** (la función no es un vector) **unidimensional** (solo depende de $z$). No la resolveremos explícitamente, pero hay que saber reconocerla. Su solución general es

$$ \psi(z,t)=f_1(z-vt)+f_2(z+vt) $$

con $f$ funciones arbitrarias que representan la forma de onda excitada por la fuente (en general no es un seno: es audio, vídeo…).

- $f_1(z-vt)$ viaja en el sentido **positivo** de $z$: la **onda progresiva**. Para un punto de fase fija, $z-vt=\text{cte}$: si $t$ aumenta, $z$ también.
- $f_2(z+vt)$ viaja en el sentido **negativo**: la **onda regresiva** ($z+vt=\text{cte}$).

En la onda electromagnética, las funciones que cumplen la ecuación de ondas son el **campo eléctrico y el magnético**. Asociado al campo eléctrico hay un campo magnético perpendicular, y **los dos son perpendiculares a la dirección de propagación**.

[[fig p038_23 sm | <b>Figura 12.</b> Onda que viaja en +z con el campo eléctrico en x, $\vec{\mathcal E}=f(z-vt)\hat x$, y el magnético en y, $\vec{\mathcal H}=\frac{1}{\eta}f(z-vt)\hat y$.]]

### 5.1.2 Por qué la onda electromagnética se propaga en el espacio libre

Ya sabemos que hay un campo eléctrico y otro magnético asociados, pero ¿cómo pueden propagarse en el vacío? Encadenando las leyes de Maxwell:

1. **Ampère (14).** Una corriente en un hilo genera un campo magnético no nulo.
2. **Gauss para B (16).** El flujo que entra en cualquier superficie es igual al que sale: el campo magnético es **rotatorio** (líneas cerradas).
3. **Ampère–Maxwell (14).** La rotación del campo $\vec H$ produce un **flujo eléctrico variable** con el tiempo.
4. **Gauss para E (15).** Sin cargas, las líneas del vector desplazamiento son cerradas: aparece un **campo eléctrico rotatorio**.
5. **Faraday (13).** Un campo eléctrico rotatorio crea un **flujo magnético variable**, también rotatorio por el carácter solenoidal de $\vec B$… y volvemos al punto 2.

[[fig p039_24 | <b>Figura 13.</b> Un campo magnético variable genera un campo eléctrico variable y viceversa: es el mecanismo de la propagación de la onda electromagnética.]]

Los dos campos se regeneran mutuamente y la perturbación avanza sin necesidad de medio material. El campo eléctrico, el magnético y la dirección de propagación forman una **tríada a derechas**: girando $\vec E$ hacia $\vec H$ como si apretáramos un tornillo, el tornillo avanza en la dirección de propagación.

[[fig p040_25 | <b>Figura 14.</b> Onda transversal electromagnética: E(z,t) en x, H(z,t) en y, propagándose en z.]]

**La ecuación de onda para el campo eléctrico.** En un gran volumen de espacio vacío no hay fuentes ($\vec J=0$, $\rho=0$), y los campos cumplen la ecuación de onda en el dominio del tiempo:

$$ \frac{\partial^2\vec{\mathcal E}(z,t)}{\partial z^2}-\mu_0\varepsilon_0\frac{\partial^2\vec{\mathcal E}(z,t)}{\partial t^2}=0 $$ (50)

Comparando con la forma general (49) se obtiene la velocidad de fase en el vacío:

$$! v_p=c=\frac{1}{\sqrt{\mu_0\varepsilon_0}} $$ (51)

Este resultado vale para cualquier medio: la velocidad depende de la permeabilidad y la permitividad del medio,

$$! v_p=\frac{1}{\sqrt{\mu\varepsilon}} $$ (52)

En régimen permanente sinusoidal sustituimos las derivadas temporales por $j\omega$ (al ser una derivada segunda, por $(j\omega)^2=-\omega^2$) y obtenemos las ecuaciones de onda en notación fasorial:

$$! \frac{\partial^2\vec E(z)}{\partial z^2}+\omega^2\mu\varepsilon\,\vec E(z)=0,\qquad \frac{\partial^2\vec H(z)}{\partial z^2}+\omega^2\mu\varepsilon\,\vec H(z)=0 $$ (53–54)

:::key
La onda electromagnética existe porque Faraday y Ampère–Maxwell acoplan los campos: un campo variable genera el otro. Su velocidad la fija el medio, $v_p=1/\sqrt{\mu\varepsilon}$; en el vacío, $c=1/\sqrt{\mu_0\varepsilon_0}\approx3\cdot10^8$ m/s.
:::

[[lab ondaplana | La onda plana: E, H y k en 3D]]
