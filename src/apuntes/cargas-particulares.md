## 1.7 Líneas de transmisión con cargas particulares

Estudiamos algunas cargas concretas con un interés especial, porque ilustran la teoría o porque modelan muchísimas situaciones prácticas. Antes, una idea que conecta con el apartado anterior:

:::key
Con el coeficiente de reflexión se analiza cuánto aprovecha un dispositivo la potencia que recibe. Una **antena**, vista como carga, radia la potencia que «disipa»: es más eficiente cuanto menos refleja (cuanto menor es $|\Gamma|$) y menos eficiente cuanto más se acerca $|\Gamma|$ a 1.
:::

### 1.7.1 Línea en cortocircuito

Una línea sin pérdidas de impedancia $Z_0$ y longitud $d$ terminada en $z=0$ con un **cortocircuito**, $Z_L=0$, es decir, con la condición $V=0$ en la carga.

[[fig p155_70 sm | <b>Figura 7.</b> Línea de impedancia característica Z₀ terminada en cortocircuito.]]

$$! \Gamma=\frac{Z_L-Z_0}{Z_L+Z_0}\bigg|_{Z_L=0}=-1,\qquad S\to\infty $$ (69)

La condición $V=0$ solo se cumple si se crea una onda regresiva **igual** a la progresiva **con el signo cambiado**, para que su suma en la carga sea cero.

#### Tensión y corriente

Sustituyendo $\Gamma=-1$ en (50):

$$! V(z)=V_0^+\left[e^{-j\beta z}-e^{j\beta z}\right]=-2jV_0^+\sin(\beta z),\qquad I(z)=\frac{V_0^+}{Z_0}\left[e^{-j\beta z}+e^{j\beta z}\right]=\frac{2V_0^+}{Z_0}\cos(\beta z) $$ (70–72)

En la carga ($z=0$) la tensión es cero, porque $V_0^-=\Gamma V_0^+=-V_0^+$ (73), y la corriente es **máxima**, $I(0)=2V_0^+/Z_0$.

[[fig p156_71 | <b>Figura 8.</b> Línea en cortocircuito: ondas estacionarias de tensión y corriente normalizadas (izquierda) y reactancia de entrada X<sub>in</sub>/Z₀ (derecha), frente a z/λ.]]

Hay **nulos de tensión** en $z=0$ y a cada múltiplo de $\lambda/2$. Con un cortocircuito físico en la carga, aparecen puntos de tensión cero cada media longitud de onda **sin ninguna conexión a masa**. Es muy útil para localizar averías en líneas y para crear **cortocircuitos virtuales** en alta frecuencia sin poner a masa una parte del circuito.

#### Impedancia

Con $Z_L=0$ en (62):

$$! Z_{in}=Z_0\frac{Z_L+jZ_0\tan\beta d}{Z_0+jZ_L\tan\beta d}\bigg|_{Z_L=0}=jZ_0\tan(\beta d) $$ (74)

- Es **imaginaria pura** para cualquier longitud: toma todos los valores entre $-j\infty$ y $+j\infty$.
- En $d=0$ vale 0; en $d=\lambda/4$ la **longitud eléctrica** es $\theta=\beta d=\pi/2$ y la impedancia tiende a **infinito**: un circuito abierto.
- Es periódica cada $\lambda/2$, y tiende a infinito en cada número impar de $\lambda/4$.
- La reactancia puede ser positiva o negativa: según la longitud, la línea se comporta como una **bobina** ($0<\beta d<\pi/2$) o como un **condensador** ($\pi/2<\beta d<\pi$).

### 1.7.2 Línea en circuito abierto

Ahora la línea termina en un **circuito abierto**, $Z_L\to\infty$, es decir, con la condición $I=0$ en la carga.

[[fig p158_73 sm | <b>Figura 9.</b> Línea de impedancia característica Z₀ terminada en circuito abierto.]]

$$! \Gamma=\lim_{Z_L\to\infty}\frac{Z_L-Z_0}{Z_L+Z_0}=1,\qquad S\to\infty $$ (75)

#### Tensión y corriente

$$! V(z)=V_0^+\left[e^{-j\beta z}+e^{j\beta z}\right]=2V_0^+\cos(\beta z),\qquad I(z)=\frac{V_0^+}{Z_0}\left[e^{-j\beta z}-e^{j\beta z}\right]=-\frac{2jV_0^+}{Z_0}\sin(\beta z) $$ (76–78)

En la carga la tensión es **máxima**, $2V_0^+$, y la corriente vale **cero**: es la condición de contorno del circuito abierto (el equivalente a $V=0$ en el cortocircuito). Para cumplirla, la onda de corriente regresiva tiene el mismo módulo que la progresiva y signo contrario.

[[fig p159_74 | <b>Figura 10.</b> Línea en circuito abierto: ondas estacionarias de tensión y corriente normalizadas y reactancia de entrada, frente a z/λ.]]

Ahora los **nulos de corriente** están en $z=0$ y en cada múltiplo de $\lambda/2$, y los **nulos de tensión** en cada número impar de $\lambda/4$.

:::warn
En el PDF se dice que en circuito abierto hay «ceros de tensión en z = 0 y cada número impar de λ/4». En $z=0$ la tensión es **máxima**; lo que es cero en $z=0$ (y cada $\lambda/2$) es la **corriente**. Los ceros de tensión sí están en los múltiplos impares de $\lambda/4$.
:::

#### Impedancia

$$! Z_{in}=Z_0\frac{Z_L+jZ_0\tan\beta d}{Z_0+jZ_L\tan\beta d}\bigg|_{Z_L\to\infty}=-jZ_0\cot(\beta d) $$ (79)

También es imaginaria pura, entre $-j\infty$ y $+j\infty$. En $d=0$ es infinita (circuito abierto) y en $d=\lambda/4$ vale **cero**. Es periódica cada $\lambda/2$, y su reactancia puede ser inductiva o capacitiva según la posición.

:::key
El cortocircuito y el circuito abierto son **casos complementarios**. En corto, la carga impone $V=0$ y la corriente es máxima; en abierto, impone $I=0$ y la tensión es máxima. En los dos $|\Gamma|=1$: la onda reflejada tiene la misma amplitud que la incidente. Un tramo de línea en corto o en abierto (un **stub**) sintetiza cualquier reactancia: es la base de la adaptación con stubs.
:::

[[lab cortoabierto | Líneas en cortocircuito y en circuito abierto]]

### 1.7.3 Periodicidad de la línea de transmisión

¿El comportamiento periódico es exclusivo del corto y del abierto? Calculamos la impedancia de entrada en $d=\lambda/2$ y en $d=\lambda/4$ para una carga **cualquiera**. En la carga, $Z_{in}(0)=Z_L$.

**A media longitud de onda**, $\beta d=\pi$ y $\tan\pi=0$:

$$! Z_{in}(d=\lambda/2)=Z_0\frac{Z_L+jZ_0\tan\pi}{Z_0+jZ_L\tan\pi}=Z_L $$ (80)

Vuelve a valer la impedancia de carga, y lo mismo pasa en cualquier múltiplo $n\lambda/2$. No depende ni de $Z_0$ ni de la carga: la impedancia es periódica porque lo es la tangente. Una línea de $\lambda/2$ es **transparente**.

**A un cuarto de longitud de onda**, $\beta d=\pi/2$ y $\tan\beta d\to\infty$:

$$! Z_{in}(d=\lambda/4)=Z_0\frac{Z_L+jZ_0\tan(\pi/2)}{Z_0+jZ_L\tan(\pi/2)}=\frac{Z_0^2}{Z_L} $$ (81)

Un tramo de $\lambda/4$ (o de cualquier múltiplo impar de $\lambda/4$) es un **inversor de impedancia**: la carga aparece dividiendo. Es el **transformador de cuarto de onda**: para adaptar una carga real $R_L$ a una línea $Z_{0}$, se intercala un tramo de $\lambda/4$ de impedancia

$$! Z_{0,\lambda/4}=\sqrt{Z_0R_L} $$

[[lab cuartoonda | Periodicidad y transformador de λ/4]]

:::tip
Memoriza los cuatro casos de oro: corto → $jZ_0\tan\beta d$; abierto → $-jZ_0\cot\beta d$; $\lambda/2$ → $Z_L$; $\lambda/4$ → $Z_0^2/Z_L$. Con ellos se resuelven a mano la mayoría de apartados de adaptación de los exámenes.
:::
