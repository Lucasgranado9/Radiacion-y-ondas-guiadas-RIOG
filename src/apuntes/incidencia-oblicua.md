## 14. Incidencia oblicua sobre la superficie entre dos dieléctricos

La incidencia normal es un caso excepcional: lo habitual es que la onda llegue con un ángulo, con **incidencia oblicua**. En este apartado planteamos la geometría (14.1) y resolvemos el caso de **polarización perpendicular** al plano de incidencia (14.2). En el apartado 15 veremos la **polarización paralela**, los casos especiales (reflexión total y ángulo de Brewster) y, en el 16, la fibra óptica.

### 14.1 Introducción

Dos medios, cada uno con su permitividad y su permeabilidad, separados por la superficie $z=0$. Tres principios de la óptica geométrica definen la geometría:

1. Los rayos viajan a la velocidad de la luz del medio.
2. Los rayos viajan en línea recta y solo cambian de dirección al cambiar el índice de refracción.
3. Cuando un rayo incide sobre la superficie entre dos medios, una parte se **refleja** y otra se **transmite**.

La **normal** es la dirección perpendicular a la superficie (el eje $z$). Los ángulos se miden **respecto a la normal**: $\theta_i$ (incidente), $\theta_r$ (reflejada) y $\theta_t$ (transmitida).

[[fig p094_45 sm | <b>Figura 32.</b> Ondas incidente, reflejada y transmitida en la superficie z = 0, con sus ángulos respecto a la normal.]]

Cualquier situación se puede expresar como combinación lineal de dos **casos canónicos**:

- **Polarización perpendicular** (o TE): el campo eléctrico es perpendicular al plano de incidencia (aquí, según $\hat x$, entrando o saliendo del papel).
- **Polarización paralela** (o TM): el campo eléctrico está contenido en el plano de incidencia (el plano $YZ$).

El método es el mismo que con incidencia normal, con algo de trigonometría previa. Los vectores de propagación se proyectan sobre los ejes:

$$! \vec k_i=k_1(\hat y\sin\theta_i+\hat z\cos\theta_i),\qquad \vec k_r=k_1(\hat y\sin\theta_r-\hat z\cos\theta_r),\qquad \vec k_t=k_2(\hat y\sin\theta_t+\hat z\cos\theta_t) $$ (212)

con $k_1=\omega\sqrt{\mu_1\varepsilon_1}$ y $k_2=\omega\sqrt{\mu_2\varepsilon_2}$. La proyección sobre $z$ es el módulo por el coseno del ángulo y la proyección sobre $y$, por el seno.

[[fig p095_46 sm | <b>Figura 33.</b> Descomposición del vector de propagación: k<sub>y</sub> = k sin θ<sub>i</sub>, k<sub>z</sub> = k cos θ<sub>i</sub>.]]

#### Índice de refracción

Es la forma habitual de caracterizar un dieléctrico: el cociente entre la velocidad de la luz en el vacío y en el medio,

$$! n=\frac{c}{v_p}=\sqrt{\mu_r\varepsilon_r}\ \xrightarrow{\ \mu_r=1\ }\ n=\sqrt{\varepsilon_r} $$ (213–214)

Con él, el número de onda, la impedancia y la longitud de onda del medio se escriben respecto a los del vacío:

$$! k=k_0n,\qquad \eta=\eta_0\sqrt{\frac{\mu_r}{\varepsilon_r}}\ \xrightarrow{\ \mu_r=1\ }\ \frac{\eta_0}{n},\qquad \lambda=\frac{\lambda_0}{n} $$ (215–217)

En un medio no magnético la constante de fase es siempre **mayor** que en el vacío, y la impedancia y la longitud de onda, **menores**.

### 14.2 Polarización lineal perpendicular al plano de incidencia

El campo eléctrico es perpendicular al plano de incidencia $YZ$: está orientado según $\hat x$ (con un aspa, hacia dentro del papel). Fijados el vector de propagación y $\vec E$, el campo magnético queda determinado por la regla de la mano derecha.

[[fig p097_47 | <b>Figura 34.</b> Incidencia oblicua con polarización perpendicular al plano de incidencia: E según x en las tres ondas.]]

Las tres ondas tienen polarización lineal según $+\hat x$, con amplitudes $E_{0i}$, $E_{0r}$ y $E_{0t}$ que todavía no conocemos:

$$ \vec E_i=\hat xE_{0i}e^{-j\vec k_i\cdot\vec r},\qquad \vec E_r=\hat xE_{0r}e^{-j\vec k_r\cdot\vec r},\qquad \vec E_t=\hat xE_{0t}e^{-j\vec k_t\cdot\vec r} $$ (218)

Los campos magnéticos se pueden obtener proyectando sobre los ejes en la figura, pero es más cómodo calcular $\hat h=\hat k\times\hat e$:

$$ \hat h_i=\begin{vmatrix}\hat x&\hat y&\hat z\\0&\sin\theta_i&\cos\theta_i\\1&0&0\end{vmatrix}=\hat y\cos\theta_i-\hat z\sin\theta_i,\qquad \hat h_r=\begin{vmatrix}\hat x&\hat y&\hat z\\0&\sin\theta_r&-\cos\theta_r\\1&0&0\end{vmatrix}=-\hat y\cos\theta_r-\hat z\sin\theta_r $$ (220, 222)

$$ \hat h_t=\hat y\cos\theta_t-\hat z\sin\theta_t $$ (221)

$$! \vec H_i=\frac{E_{0i}}{\eta_1}(\hat y\cos\theta_i-\hat z\sin\theta_i)e^{-j\vec k_i\cdot\vec r},\quad \vec H_r=\frac{E_{0r}}{\eta_1}(-\hat y\cos\theta_r-\hat z\sin\theta_r)e^{-j\vec k_r\cdot\vec r},\quad \vec H_t=\frac{E_{0t}}{\eta_2}(\hat y\cos\theta_t-\hat z\sin\theta_t)e^{-j\vec k_t\cdot\vec r} $$ (219)

La onda transmitida usa la impedancia del **medio 2**.

#### Condiciones de contorno y leyes de Snell

En $z=0$ las componentes tangenciales de $\vec E$ deben ser continuas:

$$ \hat n\times(\vec E_i+\vec E_r)=\hat n\times\vec E_t\ \Longrightarrow\ \hat x\left(E_{0i}e^{-j\vec k_i\cdot\vec r}+E_{0r}e^{-j\vec k_r\cdot\vec r}-E_{0t}e^{-j\vec k_t\cdot\vec r}\right)\Big|_{z=0}=0 $$ (223–225)

Para que se cumpla **en todos los puntos** de la superficie tienen que coincidir tanto los módulos como las **fases**: los argumentos de las exponenciales deben ser iguales en $z=0$,

$$ \vec k_i\cdot\vec r=\vec k_r\cdot\vec r=\vec k_t\cdot\vec r\ \Longrightarrow\ k_1y\sin\theta_i=k_1y\sin\theta_r=k_2y\sin\theta_t $$ (226–227)

De la primera igualdad sale la **segunda ley de Snell** (reflexión) y de la segunda, la **tercera ley de Snell** (refracción):

$$! \theta_r=\theta_i\qquad[\text{2.ª ley de Snell}] $$ (228)

$$! k_1\sin\theta_i=k_2\sin\theta_t\ \Longleftrightarrow\ n_1\sin\theta_i=n_2\sin\theta_t\qquad[\text{3.ª ley de Snell}] $$ (229)

:::key
Las leyes de Snell no son una hipótesis: salen de exigir que las tres ondas tengan **la misma variación de fase a lo largo de la superficie**. Al pasar a un medio más denso ($n_2>n_1$) el rayo se acerca a la normal; al pasar a uno menos denso, se aleja.
:::

Además hay que igualar los módulos. Para $\vec E$ (tangencial según $\hat x$) y para $\vec H$ (la componente tangencial es la $\hat y$):

$$ E_{0i}+E_{0r}=E_{0t},\qquad \frac{1}{\eta_1}(E_{0i}-E_{0r})\cos\theta_i=\frac{E_{0t}}{\eta_2}\cos\theta_t $$ (230–231)

Definimos los coeficientes de reflexión y transmisión para la polarización perpendicular,

$$ \rho_\perp=\frac{E_{0r}}{E_{0i}},\qquad \tau_\perp=\frac{E_{0t}}{E_{0i}} $$ (232–233)

y, con $\eta=\eta_0/n$ (medios no magnéticos), el sistema queda

$$ 1+\rho_\perp=\tau_\perp,\qquad \frac{n_1}{\eta_0}(1-\rho_\perp)\cos\theta_i=\frac{n_2}{\eta_0}\tau_\perp\cos\theta_t $$ (234–235)

Resolviéndolo se obtienen las **relaciones de Fresnel** para la polarización perpendicular:

$$! \rho_\perp=\frac{n_1\cos\theta_i-n_2\cos\theta_t}{n_1\cos\theta_i+n_2\cos\theta_t},\qquad \tau_\perp=\frac{2n_1\cos\theta_i}{n_1\cos\theta_i+n_2\cos\theta_t} $$ (236–237)

:::tip
Los apuntes lo dicen claro: estas expresiones hay que **entenderlas y saber deducirlas**, no memorizarlas. El esquema es siempre el mismo: escribe las tres ondas, impón la continuidad de $E_t$ y $H_t$ en $z=0$ y resuelve el sistema de dos ecuaciones.
:::

#### En función solo del ángulo de incidencia

Con $\cos^2\theta_t+\sin^2\theta_t=1$ y la ley de Snell $n_1\sin\theta_i=n_2\sin\theta_t$:

$$! \cos\theta_t=\sqrt{1-\frac{n_1^2}{n_2^2}\sin^2\theta_i}=\frac{1}{n_2}\sqrt{n_2^2-n_1^2\sin^2\theta_i} $$ (238–240)

Sustituyendo en (236) y (237) se obtienen los coeficientes en función del ángulo de incidencia y de los índices.

[[fig p101_48 | <b>Figura 35.</b> |ρ⊥| frente al ángulo de incidencia, del vacío a un dieléctrico con ε<sub>r</sub> = 2.55. Crece desde el valor de incidencia normal hasta 1 en incidencia rasante.]]

[[lab snell | Incidencia oblicua: leyes de Snell y reflexión total]]
