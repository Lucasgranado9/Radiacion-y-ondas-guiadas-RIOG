## 12. Reflexión de la onda plana en el cambio de medio

Muchos problemas se resuelven analizando qué le pasa a una onda plana en la superficie entre dos medios dieléctricos (con o sin pérdidas) o entre un dieléctrico y un conductor. Por ejemplo:

- el efecto de una **capa de nieve** sobre una antena parabólica: la onda pasa del aire a un dieléctrico (la nieve) y de ahí a un metal (la parábola);
- el efecto del **radomo** (la cubierta protectora) de un radiotelescopio: la onda atraviesa un dieléctrico de cierto grosor;
- la **reflexión y refracción** que guían la luz por una fibra óptica.

### 12.1 Reflexión de la onda plana en un conductor perfecto

El primer escenario: una onda que viaja por el vacío incide sobre un **conductor perfecto** ($\sigma\to\infty$) que ocupa la región $z>0$. Dentro del conductor el campo eléctrico es nulo.

Distinguimos dos planos:

- el **plano de separación** de medios, la superficie de contacto ($XY$);
- el **plano de incidencia**, por el que se propaga la onda ($YZ$).

Como la onda es plana, es uniforme en el plano transversal ($XY$) y basta con estudiar la incidencia en un único plano.

[[fig p084_41 sm | <b>Figura 28.</b> Geometría del cambio de medio: plano de incidencia y plano de separación de medios.]]

La onda viaja hacia $+z$ con **incidencia normal**, y su campo eléctrico tiene polarización lineal según $+\hat y$. En las figuras, un vector que **entra** en el papel se dibuja con un aspa (×) y uno que **sale**, con un punto (·).

[[fig p085_42 sm | <b>Figura 29.</b> Onda incidente y reflejada frente a un conductor perfecto situado en z > 0 (σ = ∞, E = 0 en su interior).]]

Partimos de la solución general de la ecuación de ondas (65), que ya incluye dos ondas: la **progresiva**, que hará de **onda incidente**, y la **regresiva**, que resultará ser la **onda reflejada**. Por la regla de la mano derecha:

- **incidente**: $\vec E$ en $+\hat y$ y $\hat k=+\hat z$, así que $\vec H$ va en $-\hat x$;
- **reflejada**: $\hat k=-\hat z$, así que con $\vec E$ en $+\hat y$ el campo $\vec H$ va en $+\hat x$.

$$! \vec E_i(z)=\hat yE_{0i}e^{-jk_0z},\qquad \vec H_i(z)=-\hat x\frac{E_{0i}}{\eta_0}e^{-jk_0z} $$ (176)

$$! \vec E_r(z)=\hat yE_{0r}e^{jk_0z},\qquad \vec H_r(z)=\hat x\frac{E_{0r}}{\eta_0}e^{jk_0z} $$ (177)

La reflejada tiene una amplitud $E_{0r}$ desconocida y el signo del exponente cambiado (viaja hacia $-z$). Las dos amplitudes se relacionan con las **condiciones de contorno** (apartado 4): en $z=0$, la componente tangencial del campo eléctrico total debe anularse sobre el conductor. Como $\vec E$ va según $\hat y$, es tangencial:

$$! E_{0i}+E_{0r}=0 $$ (178)

:::key
Si una onda plana incide sobre un conductor, **necesariamente aparece una onda reflejada** (la onda regresiva de la solución general), de igual amplitud y signo contrario, de modo que el campo eléctrico total en la superficie es cero.
:::

Definimos el **coeficiente de reflexión** como el cociente entre la amplitud reflejada y la incidente:

$$! \Gamma=\frac{E_{0r}}{E_{0i}}=-1 $$ (179)

El campo eléctrico total en el vacío es la suma de incidente y reflejado:

$$ \vec E(z)=\vec E_i+\vec E_r=\hat yE_{0i}\left(e^{-jk_0z}-e^{jk_0z}\right) $$ (180)

y con la relación de Euler,

$$! \vec E(z)=-2j\,\hat y\,E_{0i}\sin(k_0z) $$ (181)

Para el campo magnético:

$$! \vec H(z)=-\hat x\frac{E_{0i}}{\eta_0}\left(e^{-jk_0z}+e^{jk_0z}\right)=-2\hat x\frac{E_{0i}}{\eta_0}\cos(k_0z) $$ (182)

Son las soluciones de **onda estacionaria**: la envolvente no viaja, tiene forma sinusoidal y está fija en el espacio.

[[fig p087_43 | <b>Figura 30.</b> Campo eléctrico (traza continua) y magnético (traza discontinua) normalizados frente a la distancia al conductor, z/λ.]]

- Los **máximos** aparecen donde el campo incidente y el reflejado se suman **en fase**, y los **mínimos** donde se suman en contrafase (desfase de 180°).
- El campo eléctrico es **nulo** en $z=0$ y en los múltiplos pares de $\lambda/4$: $z=-2n\frac{\lambda}{4}$.
- Es **máximo** en los múltiplos impares: $z=-(2n+1)\frac{\lambda}{4}$, $n=0,1,2\dots$
- El campo magnético está **desplazado $\lambda/4$**: es máximo en la superficie del conductor, donde $\vec E=0$.

Si tienes que colocar un sensor de campo eléctrico delante de un plano metálico, ponlo a un múltiplo impar de $\lambda/4$, donde el campo es máximo.

[[lab conductor | Reflexión sobre un conductor: la onda estacionaria]]

:::tip
En el tiempo: $\vec{\mathcal E}(z,t)=\mathrm{Re}\left[-2j\hat yE_{0i}\sin(k_0z)e^{j\omega t}\right]=2E_{0i}\sin(k_0z)\sin(\omega t)\,\hat y$. Los ceros del espacio no se mueven y $\vec E$ y $\vec H$ están desfasados 90° en el tiempo: una onda estacionaria pura **no transporta potencia media**.
:::
