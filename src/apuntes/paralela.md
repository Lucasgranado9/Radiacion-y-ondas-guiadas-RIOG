## 15. Polarización lineal paralela al plano de incidencia

Ahora el campo eléctrico está **contenido en el plano de incidencia** ($YZ$), y es el campo **magnético** el que es perpendicular a él. Fijados la dirección de propagación y la orientación de $\vec H$, el campo eléctrico queda determinado por la regla de la mano derecha.

[[fig p102_49 | <b>Figura 36.</b> Incidencia oblicua con polarización paralela al plano de incidencia: H es perpendicular al plano (según x) y E está contenido en él.]]

Los campos magnéticos de las tres ondas, con polarización lineal según $\hat x$ (la incidente y la transmitida en sentido negativo y la reflejada en positivo):

$$! \vec H_i=-\hat x\frac{E_{0i}}{\eta_1}e^{-j\vec k_i\cdot\vec r},\qquad \vec H_r=\hat x\frac{E_{0r}}{\eta_1}e^{-j\vec k_r\cdot\vec r},\qquad \vec H_t=-\hat x\frac{E_{0t}}{\eta_2}e^{-j\vec k_t\cdot\vec r} $$ (241)

La orientación elegida para $\vec H$ es arbitraria: si eligiéramos otro sentido, las condiciones de contorno lo corregirían con el signo de los coeficientes. Los campos eléctricos se obtienen con $\hat e=\hat h\times\hat k$ (haz el producto vectorial como ejercicio):

$$! \vec E_i=E_{0i}(\hat y\cos\theta_i-\hat z\sin\theta_i)e^{-j\vec k_i\cdot\vec r},\quad \vec E_r=E_{0r}(\hat y\cos\theta_r+\hat z\sin\theta_r)e^{-j\vec k_r\cdot\vec r},\quad \vec E_t=E_{0t}(\hat y\cos\theta_t-\hat z\sin\theta_t)e^{-j\vec k_t\cdot\vec r} $$ (242)

En $z=0$ imponemos la continuidad de las componentes tangenciales. Solo la componente $\hat y$ del campo eléctrico es tangencial (la $\hat z$ es normal), y el campo magnético es todo tangencial:

$$ (E_{0i}+E_{0r})\cos\theta_i=E_{0t}\cos\theta_t,\qquad -\frac{E_{0i}}{\eta_1}+\frac{E_{0r}}{\eta_1}=-\frac{E_{0t}}{\eta_2} $$ (243)

(usando ya $\theta_r=\theta_i$). Con los coeficientes $\rho_\parallel=E_{0r}/E_{0i}$ y $\tau_\parallel=E_{0t}/E_{0i}$ y las impedancias en función de los índices ($\eta=\eta_0/n$):

$$ (1+\rho_\parallel)\cos\theta_i=\tau_\parallel\cos\theta_t,\qquad \frac{n_1}{\eta_0}(1-\rho_\parallel)=\frac{n_2}{\eta_0}\tau_\parallel $$ (244)

y resolviendo, las **relaciones de Fresnel** para la polarización paralela:

$$! \rho_\parallel=\frac{n_1\cos\theta_t-n_2\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i},\qquad \tau_\parallel=\frac{2n_1\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i} $$ (245–246)

[[fig p104_50 | <b>Figura 37.</b> |ρ∥| frente al ángulo de incidencia, del vacío a un dieléctrico con ε<sub>r</sub> = 2.55. A diferencia de la polarización perpendicular, existe un ángulo en el que la reflexión se anula.]]

### 15.1 Casos especiales

Estudiamos dos situaciones de especial interés: cuándo la reflexión es **total** (no hay onda transmitida) y cuándo es **nula** (toda la onda pasa al medio 2).

### 15.2 Reflexión total

Por la ley de Snell, $n_1\sin\theta_i=n_2\sin\theta_t$. Si la onda va de un medio **más denso a uno menos denso** ($n_1>n_2$), el ángulo de la transmitida es **mayor** que el de incidencia. A partir de cierto ángulo de incidencia, el de la transmitida llegaría a $\pi/2$: la onda no puede pasar al medio 2 y se refleja por completo.

:::def
El **ángulo crítico** es el ángulo de incidencia a partir del cual no hay onda transmitida al medio 2: toda la onda se refleja en el medio 1. Corresponde a $\theta_t=\pi/2$ en la ley de Snell.
:::

$$! \theta_c=\arcsin\left(\frac{n_2}{n_1}\sin\theta_t\right)\Big|_{\theta_t=\pi/2}=\arcsin\frac{n_2}{n_1} $$ (247)

- Si $n_1<n_2$, el ángulo de la transmitida siempre es menor que el de incidencia y nunca llega a $\pi/2$: **no hay reflexión total**.
- Si $n_1>n_2$, existe ángulo crítico: para $\theta_i\geq\theta_c$ **no hay onda transmitida** (en el medio 2 solo queda una onda evanescente pegada a la superficie que no transporta potencia media).

Es lo que pasa cuando la luz va del vidrio al aire: si iluminas una lámina de vidrio con una linterna, a partir de cierto ángulo la luz que ha entrado no sale por el otro lado, sino que se refleja totalmente dentro. Normalmente no lo vemos porque la lámina tiene que ser suficientemente ancha.

### 15.3 Cancelación de la onda reflejada

Buscamos un ángulo de incidencia para el que **toda la onda se transmita**: basta con ver cuándo se anula el coeficiente de reflexión.

**Polarización perpendicular.** Con $\rho_\perp=0$ en (236) y la ley de Snell:

$$ \left.\begin{aligned}\frac{n_1}{n_2}&=\frac{\cos\theta_t}{\cos\theta_i}\\\frac{n_1}{n_2}&=\frac{\sin\theta_t}{\sin\theta_i}\end{aligned}\right\}\ \Longrightarrow\ \sin\theta_t\cos\theta_i-\cos\theta_t\sin\theta_i=\sin(\theta_t-\theta_i)=0 $$ (248)

Solo se cumple con $\theta_t=\theta_i$, es decir, con dos medios iguales. **Con polarización perpendicular nunca se cancela la onda reflejada.**

**Polarización paralela.** Con $\rho_\parallel=0$ en (245) y la ley de Snell:

$$ \left.\begin{aligned}\frac{n_1}{n_2}&=\frac{\cos\theta_i}{\cos\theta_t}\\\frac{n_1}{n_2}&=\frac{\sin\theta_t}{\sin\theta_i}\end{aligned}\right\}\ \Longrightarrow\ \sin\theta_i\cos\theta_i=\sin\theta_t\cos\theta_t\ \Longrightarrow\ \sin2\theta_i=\sin2\theta_t\ \Longrightarrow\ \theta_{iB}=\frac{\pi}{2}-\theta_t $$ (249)

Sí tiene una solución no trivial: el **ángulo de Brewster**, al que **toda la onda incidente con polarización paralela se transmite** al medio 2. En función de los índices:

$$! \tan\theta_B=\frac{n_2}{n_1} $$ (250)

[[fig p107_51 | <b>Figura 38.</b> |ρ∥| del vacío a un dieléctrico con ε<sub>r</sub> = 2.55: se anula en el ángulo de Brewster.]]

:::key
**Ángulo crítico** ($\sin\theta_c=n_2/n_1$): solo existe si $n_1>n_2$; vale para las dos polarizaciones; por encima, reflexión total. **Ángulo de Brewster** ($\tan\theta_B=n_2/n_1$): existe siempre, pero **solo para la polarización paralela**; en él no hay onda reflejada. Por eso una onda no polarizada que se refleja en el ángulo de Brewster queda **polarizada perpendicular**: es el principio de las gafas polarizadas.
:::

:::ex
**Ejemplo 10.** Una onda pasa de un dieléctrico sin pérdidas con $n_1=2.55$ a otro con $n_2=2$. Calcula el ángulo crítico y el de Brewster.

$$ \theta_c=\arcsin\frac{n_2}{n_1}=\arcsin\frac{2}{2.55}=51.65^\circ,\qquad \theta_B=\arctan\frac{n_2}{n_1}=\arctan\frac{2}{2.55}=38.10^\circ $$

Para $\theta_i=38.10^\circ$ la onda reflejada se cancela (polarización paralela). Por encima de $51.65^\circ$ hay reflexión total: la fórmula de $\rho$ pierde su significado como ángulo real de transmisión ($\sin\theta_t>1$) y $|\rho|=1$.
:::

[[fig p108_52 | <b>Figura 39.</b> |ρ∥| del ejemplo 10: el ángulo de Brewster (38.1°) y el ángulo crítico (51.65°).]]

[[lab fresnel | Coeficientes de Fresnel y ángulo de Brewster]]

:::tip
Comprobación rápida: en incidencia normal ($\theta_i=\theta_t=0$) las dos polarizaciones dan $\rho=\dfrac{n_1-n_2}{n_1+n_2}$, que es el $\Gamma=\dfrac{\eta_2-\eta_1}{\eta_2+\eta_1}$ del apartado 13. Si tu resultado no coincide en $\theta_i=0$, revisa los sentidos de referencia de los campos.
:::
