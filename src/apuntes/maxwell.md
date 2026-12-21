## 1. Ecuaciones de Maxwell en forma diferencial e integral

Las señales que queremos transmitir y recibir viajan en forma de **ondas electromagnéticas**, así que su estudio es el objeto de la asignatura. Empezamos presentando formalmente las leyes de Maxwell, que describen los fenómenos eléctricos y magnéticos a nivel macroscópico. Aunque históricamente se obtuvieron de forma deductiva, a partir de ahora las consideramos **el punto de partida**.

Entre dos cargas eléctricas existe una fuerza que depende inversamente de la distancia. En ausencia de una de ellas, permanece el **campo eléctrico**, entendido como la fuerza por unidad de carga. Es un campo **vectorial**: además de su magnitud necesitamos su dirección y su sentido.

Recuerda que las fuentes de los campos son las cargas y las corrientes, y que si varían en el tiempo los campos lo hacen de la misma forma. Para distinguir los campos con variación temporal de los estáticos, los escribimos con letra caligráfica: $\vec{\mathcal E}(\vec r,t)$, $\vec{\mathcal H}(\vec r,t)$.

| Símbolo | Magnitud | Unidades |
|---|---|---|
| $\vec{\mathcal E}$ | Intensidad del campo eléctrico | V/m |
| $\vec{\mathcal D}$ | Densidad de flujo eléctrico | C/m² |
| $\vec{\mathcal H}$ | Intensidad del campo magnético | A/m |
| $\vec{\mathcal B}$ | Densidad de flujo magnético | Wb/m² (tesla) |
| $\mu_0$ | Permeabilidad del vacío | $4\pi\cdot10^{-7}$ H/m |
| $\varepsilon_0$ | Permitividad del vacío | $8.854\cdot10^{-12}$ F/m |

### 1.1 Ley de Gauss para el campo eléctrico

El flujo del campo eléctrico a través de una superficie cerrada $S$ es igual a la carga encerrada en el volumen $V$ que delimita, dividida por $\varepsilon_0$:

$$ \oint_S \vec E\cdot d\vec s=\frac{1}{\varepsilon_0}\int_V\rho\,dV=\frac{Q}{\varepsilon_0} $$ (1)

El sentido del flujo se elige a priori, salvo en superficies cerradas, donde se toma positivo si es **saliente**. La ley de Gauss identifica las **fuentes** del campo eléctrico: en el interior de un volumen solo nacen o mueren líneas de campo si hay cargas dentro.

[[fig p012_5 sm | <b>Ejercicio.</b> Calcula la expresión del campo eléctrico del condensador cilíndrico de la figura (conductor interior de radio a y exterior de radio b).]]

### 1.2 Ley de Gauss para el campo magnético

Los monopolos magnéticos no existen aislados: el número de líneas de flujo que salen de una superficie cerrada es igual al número de líneas que entran. Es el **carácter solenoidal** del campo magnético.

$$ \oint_S \vec B\cdot d\vec s=0 $$ (2)

No existen «cargas magnéticas puntuales».

### 1.3 Ley de Faraday

Si varía el flujo magnético a través de una superficie limitada por un contorno $C$, aparece en ese contorno una **fuerza electromotriz inducida**, es decir, una diferencia de potencial. La corriente inducida se opone a la variación de flujo que la produce (el signo menos).

$$ \oint_C \vec E\cdot d\vec l=-\frac{d}{dt}\int_S\vec B\cdot d\vec s $$ (3)

Si el imán está en reposo, su campo no induce ninguna f.e.m. en el contorno: hace falta la **variación**. (La f.e.m. es una fuerza de origen no electrostático que mueve las cargas y mantiene la corriente en régimen permanente.)

[[fig p013_6 sm | <b>Figura 2.</b> Ley de Faraday: si varía el flujo magnético a través de la espira, por ejemplo al mover un imán, aparece una diferencia de potencial en sus bornes.]]

### 1.4 Ley de Ampère

La circulación del campo magnético a lo largo de un circuito cerrado es proporcional a la corriente que atraviesa cualquier superficie que tenga ese circuito por contorno:

$$ \oint_C \vec B\cdot d\vec l=\mu_0\int_S\vec J\cdot d\vec S $$ (4)

[[fig p013_7 sm | <b>Figura 3.</b> Una corriente que atraviesa una superficie abierta genera un campo magnético que circula por su contorno.]]

### 1.5 Ecuación de continuidad

Maxwell observó que la ley de Ampère necesitaba una modificación para respetar la **conservación de la carga**: tal como está escrita, falla con campos variables en el tiempo. La carga total ni se crea ni se destruye; si en una región varía es porque sale de ella, es decir, porque hay corrientes:

$$! I=\oint_S\vec J\cdot d\vec s=\int_V\nabla\cdot\vec J\,dV=-\frac{dQ}{dt}=-\frac{d}{dt}\int_V\rho(\vec r)\,dV\ \Longrightarrow\ \nabla\cdot\vec J=-\frac{\partial\rho(\vec r,t)}{\partial t} $$ (5)

### 1.6 Teorema de la divergencia

El operador **divergencia** se define como

$$ \operatorname{div}\vec A=\nabla\cdot\vec A=\frac{\partial A_x}{\partial x}+\frac{\partial A_y}{\partial y}+\frac{\partial A_z}{\partial z} $$ (6)

y se puede demostrar que el flujo de un campo a través de una superficie cerrada es igual a la integral de su divergencia en el volumen encerrado:

$$! \oint_S\vec A\cdot d\vec s=\int_V\nabla\cdot\vec A\,dV $$ (7)

Despejando,

$$ \operatorname{div}\vec A=\lim_{\Delta V\to0}\frac{\oint_S\vec A\cdot d\vec s}{\Delta V} $$ (8)

La divergencia es el flujo que sale de una superficie cerrada dividido por el volumen: una **densidad de flujo**. Al hacer el volumen cada vez más pequeño obtenemos el flujo que surge de un único punto, es decir, si en ese punto hay una fuente del campo (si nacen o mueren líneas de campo).

**Aplicación: ley de Gauss en forma diferencial.**

$$ \oint_S\vec E\cdot d\vec s=\int_V\nabla\cdot\vec E\,dV=\frac{1}{\varepsilon_0}\int_V\rho\,dV\ \Longrightarrow\ \nabla\cdot\vec E=\frac{\rho}{\varepsilon_0} $$ (9)

### 1.7 Teorema de Stokes

Relaciona la circulación a lo largo de un contorno cerrado con el flujo del rotacional a través de una superficie abierta que tenga ese contorno:

$$! \oint_C\vec A\cdot d\vec l=\int_S\left(\nabla\times\vec A\right)\cdot d\vec S $$ (10)

El sentido de la circulación y el del diferencial de superficie están ligados por la **regla del sacacorchos**. Despejando el rotacional,

$$ \left(\nabla\times\vec A\right)\cdot\hat n=\lim_{\Delta s\to0}\frac{\oint_C\vec A\cdot d\vec l}{\Delta s} $$ (11)

es una **densidad de circulación**: en el límite, la cantidad de campo que gira alrededor de un punto.

**Interpretación.** En un canal, la velocidad del fluido es máxima en el centro y disminuye cerca de las paredes por el rozamiento. Si colocamos una pequeña rueda con aspas en el centro, no gira: la velocidad es la misma a ambos lados. En cualquier otro punto la velocidad es mayor en un lado que en el otro y la rueda gira. El campo de velocidades tiene rotacional no nulo fuera del centro. La causa del rotacional es la **no uniformidad del campo en alguna dirección transversal** a él: si el campo fuese constante, o solo variase en su propia dirección, la rueda no giraría.

[[fig p015_8 sm | <b>Figura 4.</b> Una rueda de aspas en un canal: la diferencia de velocidad del fluido a ambos lados la hace girar, salvo en el centro.]]

Si dividimos la superficie $S$ en pequeños elementos de rotación, las circulaciones de los elementos vecinos se cancelan en las zonas de contacto y solo contribuyen los tramos expuestos al contorno $C$. Integrando sobre la superficie queda la circulación en el contorno: eso es el teorema de Stokes.

[[fig p016_9 sm | <b>Figura 5.</b> Las circulaciones infinitesimales se cancelan con las vecinas y solo queda la del contorno.]]

En coordenadas cartesianas el rotacional se calcula como

$$ \operatorname{rot}\vec A=\nabla\times\vec A=\begin{vmatrix}\hat x&\hat y&\hat z\\[2pt]\dfrac{\partial}{\partial x}&\dfrac{\partial}{\partial y}&\dfrac{\partial}{\partial z}\\[6pt]A_x&A_y&A_z\end{vmatrix} $$ (12)

En electrostática el campo eléctrico es **irrotacional**, $\nabla\times\vec E=0$, y por tanto existe un potencial tal que $\vec E(\vec r)=-\nabla\phi$.

#### Resumen: forma integral y forma diferencial

La tabla recoge las ecuaciones de Maxwell en el dominio temporal y la ecuación de continuidad (conservación de la carga).

| Ley | Forma integral | Forma diferencial | |
|---|---|---|---|
| Faraday | $\oint_C\vec{\mathcal E}\cdot d\vec l=-\dfrac{\partial}{\partial t}\int_S\vec{\mathcal B}\cdot d\vec s$ | $\nabla\times\vec{\mathcal E}=-\dfrac{\partial\vec{\mathcal B}}{\partial t}$ | (13) |
| Ampère–Maxwell | $\oint_C\vec{\mathcal H}\cdot d\vec l=\int_S\vec{\mathcal J}\cdot d\vec s+\dfrac{\partial}{\partial t}\int_S\vec{\mathcal D}\cdot d\vec s$ | $\nabla\times\vec{\mathcal H}=\vec{\mathcal J}+\dfrac{\partial\vec{\mathcal D}}{\partial t}$ | (14) |
| Gauss (E) | $\oint_S\vec{\mathcal D}\cdot d\vec s=\int_V\rho\,dV$ | $\nabla\cdot\vec{\mathcal D}=\rho$ | (15) |
| Gauss (B) | $\oint_S\vec{\mathcal B}\cdot d\vec s=0$ | $\nabla\cdot\vec{\mathcal B}=0$ | (16) |
| Conservación de la carga | $\oint_S\vec{\mathcal J}\cdot d\vec s=-\dfrac{\partial}{\partial t}\int_V\rho\,dV$ | $\nabla\cdot\vec{\mathcal J}=-\dfrac{\partial\rho}{\partial t}$ | (17) |

<p class="note"><b>Tabla 3.</b> Formulación integral y diferencial de las ecuaciones de Maxwell en el dominio temporal.</p>

[[lab maxwell3d | Las cuatro leyes de Maxwell en 3D]]

**Faraday (13).** Si varía en el tiempo el flujo de inducción magnética a través de una superficie, aparece una diferencia de potencial en su contorno. El signo menos indica que la corriente inducida intenta compensar esa variación.

**Ampère (14).** Una corriente genera un campo magnético. Pero además, un **campo eléctrico variable en el tiempo** también genera campo magnético (la corriente de desplazamiento). En este sentido Ampère es «simétrica» de Faraday: en Faraday una variación de flujo magnético genera campo eléctrico, y en Ampère una variación de flujo eléctrico genera campo magnético. Juntas unieron dos fuerzas que hasta entonces se consideraban distintas, la electricidad y el magnetismo.

**Gauss para E (15).** El flujo eléctrico a través de una superficie cerrada es igual a la carga encerrada: identifica las fuentes del campo eléctrico.

**Gauss para B (16).** No existen monopolos magnéticos aislados: las líneas de flujo que salen de una superficie cerrada son las mismas que entran, como en un imán, en el campo terrestre o en un solenoide.

**Conservación de la carga (17).** Maxwell necesitó una ley más: si la carga de una región varía, es porque sale de ella; una variación temporal de la densidad de carga provoca una densidad de corriente.

:::key
Las cuatro leyes de Maxwell son la base del electromagnetismo. Faraday y Ampère–Maxwell **acoplan** los campos eléctrico y magnético: uno variable genera el otro. Ese acoplamiento es lo que permite que exista la onda electromagnética.
:::

#### Relaciones constitutivas

Las ecuaciones de Maxwell están acopladas: para conocer el campo eléctrico necesitamos la densidad de flujo magnético y viceversa. Para cerrarlas se usan las **relaciones constitutivas**, que en el espacio libre (medio lineal, isótropo y homogéneo) son:

$$! \vec{\mathcal D}=\varepsilon_0\vec{\mathcal E},\qquad \vec{\mathcal B}=\mu_0\vec{\mathcal H} $$ (18)

Que el medio sea **lineal** equivale a poder aplicar el **principio de superposición**: si cada fuente produce su propio campo de forma independiente, el campo debido a muchas fuentes es la suma de los campos de cada una.

:::tip
Debes saber pasar de la forma integral a la diferencial y al revés: Gauss (E y B) y continuidad con el **teorema de la divergencia**; Faraday y Ampère con el **teorema de Stokes**.
:::
