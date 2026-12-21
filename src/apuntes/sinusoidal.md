## 2. Variación de los campos en régimen permanente sinusoidal

Las ecuaciones de Maxwell forman un sistema de ecuaciones en derivadas parciales acopladas; si las relaciones constitutivas del medio son lineales, también lo son las ecuaciones.

:::key
Si las fuentes (cargas y corrientes) tienen una cierta dependencia temporal, los campos eléctrico y magnético tienen **la misma** dependencia temporal. Si la densidad de carga en un punto varía de forma sinusoidal, el campo que genera también varía de forma sinusoidal.
:::

Que una densidad de carga varíe en el tiempo es lo más habitual: piensa en la corriente alterna, que es sinusoidal; en una zona muy pequeña de un cable, la densidad de carga varía constantemente.

Nos centraremos en el **régimen permanente sinusoidal (RPS)**, aunque las ecuaciones de Maxwell son válidas para cualquier dependencia temporal. El RPS corresponde a variaciones armónicas, que se escriben con un seno o un coseno. No es una pérdida de generalidad: gracias al **análisis de Fourier**, cualquier variación temporal se puede escribir como una suma, finita o infinita, de senos y cosenos.

[[fig p020_11 | <b>Figura 6.</b> Una combinación adecuada de sinusoides de amplitud y frecuencia determinadas construye una señal cuadrada; cuantos más armónicos, más se parece a la ideal.]]

No importa cuántas sinusoides hagan falta ni con qué amplitudes y fases: cualquier variación temporal es una suma de sinusoides, así que **estudiar la variación sinusoidal basta para analizar cualquier otra**. Además, el seno y el coseno simplifican muchísimo los cálculos y permiten introducir la **representación fasorial**.

### 2.1 Caracterización de la variación temporal senoidal

Una variación sinusoidal se describe como

$$ a(t)=A\cos(2\pi f_0t+\phi) $$ (20)

donde $A$ es la **amplitud de pico**, $f_0$ la **frecuencia** y $\phi$ la **fase inicial** en $t=0$.

[[fig p020_12 sm | <b>Figura 7.</b> Representación temporal de una sinusoide de amplitud A y periodo T.]]

En cada ciclo la fase recorre $2\pi$ radianes, y el periodo $T$ es el tiempo de un ciclo, así que la **frecuencia angular** o pulsación (el ángulo recorrido por unidad de tiempo) es

$$! \omega=\frac{2\pi}{T}=2\pi f_0\quad[\text{rad/s}] $$ (21)

Si sabemos que la variación es sinusoidal, basta con su amplitud y su frecuencia (y su fase inicial). Un vector de longitud igual a la amplitud que gira con velocidad angular igual a la frecuencia de la onda contiene toda esa información: es el **fasor**.

:::def
Un **fasor** es un vector cuya longitud es la amplitud de la sinusoide y que gira a una velocidad angular igual a la frecuencia de la onda. Su proyección sobre el eje, a medida que avanza el tiempo, reproduce la sinusoide.
:::

[[fig p022_13 | <b>Figura 8.</b> Representación fasorial: un vector que gira a la frecuencia de la sinusoide; su proyección dibuja la señal en el tiempo.]]

En la práctica se trabaja con frecuencias conocidas y solo interesan la **amplitud** y el **desfase inicial**: la longitud del vector y el ángulo en el que empieza a girar. Matemáticamente, con la relación de Euler:

$$ x(t)=A\cos(\omega t+\phi)=\mathrm{Re}\left[Ae^{j(\omega t+\phi)}\right]=\mathrm{Re}\left[Ae^{j\phi}e^{j\omega t}\right] $$ (22)

La parte $Ae^{j\phi}$ contiene la amplitud y el desfase: una sinusoide en el dominio del tiempo se representa con el fasor $Ae^{j\phi}$.

Un campo eléctrico orientado en $\hat x$ con variación sinusoidal,

$$ \vec{\mathcal E}(t)=\hat x\,A\cos(\omega t+\phi) $$ (23)

tiene como representación fasorial (o función analítica)

$$! \vec E=\hat x\,Ae^{j\phi} $$ (24)

Con la notación fasorial basada en cosenos, se vuelve al dominio del tiempo tomando la parte real del producto del fasor por $e^{j\omega t}$:

$$! \vec{\mathcal E}(t)=\mathrm{Re}\left[\vec E\,e^{j\omega t}\right]=\mathrm{Re}\left[\hat x\,Ae^{j(\omega t+\phi)}\right]=\mathrm{Re}\left[\hat xA\cos(\omega t+\phi)+j\,\hat xA\sin(\omega t+\phi)\right]=\hat xA\cos(\omega t+\phi) $$ (25)

[[lab fasores | Régimen sinusoidal y fasores]]

### 2.2 Leyes de Maxwell en notación fasorial

Si las cargas y las corrientes varían de forma sinusoidal, los campos también. Esto permite reescribir las ecuaciones de Maxwell en el dominio fasorial y **eliminar la dependencia temporal**: con variación $e^{j\omega t}$, basta con sustituir cada derivada temporal por $j\omega$.

$$! \frac{\partial}{\partial t}\ \longrightarrow\ j\omega $$

| Ley | Forma diferencial fasorial | |
|---|---|---|
| Faraday | $\nabla\times\vec E=-j\omega\vec B$ | (26) |
| Ampère–Maxwell | $\nabla\times\vec H=j\omega\vec D+\vec J$ | (27) |
| Gauss (E) | $\nabla\cdot\vec D=\rho$ | (28) |
| Gauss (B) | $\nabla\cdot\vec B=0$ | (29) |
| Conservación de la carga | $\nabla\cdot\vec J=-j\omega\rho$ | (30) |

<p class="note"><b>Tabla 4.</b> Ecuaciones de Maxwell en forma diferencial en el dominio fasorial.</p>

Hemos eliminado las derivadas temporales: la dependencia temporal queda fuera de las ecuaciones porque asumimos que las variaciones son sinusoidales.

:::tip
Para pasar un campo del tiempo a fasor: escribe la amplitud y la fase en $Ae^{j\phi}$ con la referencia en coseno (si te dan un seno, usa $\sin x=\cos(x-\pi/2)$). Para volver: multiplica por $e^{j\omega t}$ y toma la parte real.
:::
