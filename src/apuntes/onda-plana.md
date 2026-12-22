## 6. La ecuación de onda

### 6.1 La ecuación de onda y la solución de onda plana

En una región **homogénea, isótropa, lineal y libre de cargas**, las leyes de Maxwell en notación fasorial son

$$ \nabla\times\vec E=-j\omega\mu\vec H,\qquad \nabla\times\vec H=j\omega\varepsilon\vec E $$ (55–56)

Aplicando el rotacional a la primera y usando la segunda, **desacoplamos** el campo eléctrico del magnético:

$$ \nabla\times\nabla\times\vec E=-j\omega\mu\,\nabla\times\vec H=-j\omega\mu\cdot j\omega\varepsilon\vec E=\omega^2\mu\varepsilon\vec E $$ (57)

Con la identidad vectorial, válida para las componentes rectangulares de cualquier vector,

$$ \nabla\times\nabla\times\vec A=\nabla(\nabla\cdot\vec A)-\nabla^2\vec A $$ (58)

y como $\nabla\cdot\vec E=0$ en una región sin cargas, queda la **ecuación de Helmholtz** o ecuación de onda para el campo eléctrico; del mismo modo se obtiene la del magnético:

$$! \nabla^2\vec E+\omega^2\mu\varepsilon\vec E=0,\qquad \nabla^2\vec H+\omega^2\mu\varepsilon\vec H=0 $$ (59–60)

Definimos el **número de onda** o **constante de fase**:

$$! k=\beta=\omega\sqrt{\mu\varepsilon}\quad[\text{rad/m}] $$ (61)

### 6.2 Solución de onda plana para la ecuación de ondas

Para resolver la ecuación tomamos un tipo particular de solución, la **onda plana**: la que **varía solo en la dirección de propagación** y es **uniforme** (constante) en el plano normal a ella. Se puede demostrar que cualquier onda es una superposición de ondas planas, así que, además de una simplificación, es una generalización.

Basta con suponer la propagación en una dirección. Elegimos la dirección $\hat z$, y el campo eléctrico orientado en una única dirección, $\hat x$. Por ser una onda plana, el campo no varía en $x$ ni en $y$, y no tiene componente $y$ por construcción. La constante de fase $k=\beta=\omega\sqrt{\mu\varepsilon}$ (62) indica cuánto cambia la fase de la onda por unidad de longitud. La ecuación de onda (53) queda

$$ \frac{\partial^2\vec E(z)}{\partial z^2}+k^2\vec E(z)=0 $$ (63)

En un medio sin pérdidas, $\varepsilon$ y $\mu$ son reales y el número de onda también. Una solución de (63) es

$$! \vec E(z)=\hat x\,E_x(z),\qquad E_x(z)=E^+e^{-jk_0z} $$ (64)

- $E^+$ es una amplitud constante (en general **compleja**) que no depende de la posición: la onda plana es uniforme en la dirección transversal. El superíndice $+$ indica una **onda progresiva** que viaja hacia $+z$.
- $\hat x$ es la orientación del campo, fijada por construcción.
- La exponencial compleja es el **término de propagación**: al variar $z$ solo cambia la **fase**, no el módulo. El signo menos indica que la fase se **retrasa** al avanzar la onda.

En general tomaremos como solución de onda plana

$$! \vec E(z)=\hat x\,E_x(z),\qquad E_x(z)=E^+e^{-jkz}+E^-e^{jkz} $$ (65)

que añade una **onda regresiva** (superíndice $-$, exponente positivo) que viaja en sentido contrario. Es una conveniencia matemática que usaremos para describir las ondas reflejadas en el cambio de medio (apartado 12).

El campo eléctrico **instantáneo** es la parte real del fasor por $e^{j\omega t}$:

$$ \vec{\mathcal E}(z,t)=\mathrm{Re}\left[\vec E(z)e^{j\omega t}\right] $$ (66)

$$! \vec{\mathcal E}(z,t)=\hat x\,\mathrm{Re}\left[E^+e^{j(\omega t-kz)}+E^-e^{j(\omega t+kz)}\right]=\hat x\left[E^+\cos(\omega t-kz)+E^-\cos(\omega t+kz)\right] $$ (67)

(con amplitudes reales). El primer término viaja hacia $+z$: para mantener $\omega t-kz=\text{cte}$ al aumentar el tiempo hay que avanzar en $z$. El segundo viaja hacia $-z$.

#### El campo magnético e impedancia de onda

Para tener la especificación completa de la onda falta el campo magnético. Conocido uno, el otro sale de las ecuaciones de Maxwell; con la ley de Faraday (26) y el campo orientado en $\hat x$:

$$ \vec H(z)=\hat y\,\frac{j}{\omega\mu}\frac{\partial E_x}{\partial z} $$ (68)

No es la forma habitual de hacerlo. Igual que la tensión y la corriente se relacionan con la resistencia, **el cociente entre el campo eléctrico y el magnético es una constante**: la **impedancia de onda**. El campo magnético está orientado en $\hat y$:

$$! H_y(z)=\frac{1}{\eta}\left[E^+e^{-jkz}-E^-e^{jkz}\right],\qquad \eta=\frac{\omega\mu}{k}=\sqrt{\frac{\mu}{\varepsilon}}\ [\Omega] $$ (69)

Fíjate en el **signo menos** de la onda regresiva: para ella el cociente $E/H$ es $-\eta$.

En ondas planas, $\eta$ es también la **impedancia intrínseca del medio**. En el espacio libre:

$$! \eta_0=\sqrt{\frac{\mu_0}{\varepsilon_0}}\approx120\pi\approx377\ \Omega $$

[[fig p045_26 | <b>Figura 15.</b> Campo eléctrico $\vec{\mathcal E}(z,t)=\hat xE_0\cos(\omega t-kz)$ y magnético $\vec{\mathcal H}(z,t)=\hat y\frac{E_0}{\eta}\cos(\omega t-kz)$ en dos instantes de tiempo. Solo se dibuja la onda progresiva.]]

El campo eléctrico y el magnético son **ortogonales entre sí y a la dirección de propagación**: es una onda **TEM** (transversal eléctrica y magnética).

### 6.2.1 Parámetros de la onda plana

**Velocidad de fase.** Es la velocidad de un punto fijo de la onda. Como la onda es un coseno, un punto fijo cumple $\omega t-kz=\text{cte}$; despejando $z$ y derivando respecto al tiempo:

$$! v_p=\frac{dz}{dt}=\frac{d}{dt}\left(\frac{\omega t-\text{cte}}{k}\right)=\frac{\omega}{k}=\frac{1}{\sqrt{\mu\varepsilon}} $$ (70)

Como en las olas del mar: la cresta avanza a la velocidad de fase, pero un corcho que flota no se desplaza. En el espacio libre, $v_p=c=1/\sqrt{\mu_0\varepsilon_0}=2.998\cdot10^8$ m/s, la velocidad de la luz.

**Longitud de onda.** Es la distancia entre dos máximos o mínimos consecutivos o, lo que es lo mismo, lo que debe recorrer la onda para que su fase cambie $2\pi$:

$$! e^{-jk\lambda}=e^{-j2\pi}\ \Rightarrow\ k\lambda=2\pi\ \Rightarrow\ \lambda=\frac{2\pi}{k}=\frac{2\pi v_p}{\omega}=\frac{v_p}{f} $$ (71)

La longitud de onda tiene en el espacio el mismo papel que el periodo en el tiempo.

:::ex
**Ejemplo 1.** Una onda plana de 1 GHz se propaga en un medio infinito con $\varepsilon_r=9$ y $\mu_r=4$. Calcula la longitud de onda, la velocidad de fase y la impedancia de onda.

$$ v_p=\frac{1}{\sqrt{\mu\varepsilon}}=\frac{c}{\sqrt{\mu_r\varepsilon_r}}=\frac{3\cdot10^8}{\sqrt{9\cdot4}}=0.5\cdot10^8\ \text{m/s} $$ (72)

seis veces menor que la velocidad de la luz en el vacío.

$$ \lambda=\frac{v_p}{f}=\frac{c}{\sqrt{\varepsilon_r\mu_r}\,f}=\frac{3\cdot10^8}{6\cdot10^9}=0.05\ \text{m} $$ (73)

$$ \eta=\sqrt{\frac{\mu_0\mu_r}{\varepsilon_0\varepsilon_r}}=\eta_0\sqrt{\frac{\mu_r}{\varepsilon_r}}=\eta_0\sqrt{\frac49}=251.3\ \Omega $$ (74)
:::

:::ex
**Ejemplo 2.** Obtén la expresión del campo eléctrico de una onda que viaja por el vacío en $+\hat z$, con el campo orientado en $\hat y$, amplitud $E_0$ y frecuencia 600 MHz, y su valor instantáneo.

$$ \lambda=\frac{c}{f}=\frac{3\cdot10^8}{6\cdot10^8}=0.5\ \text{m},\qquad k_0=\frac{2\pi}{\lambda}=4\pi\ \text{rad/m} $$ (75–76)

$$ \vec E(z)=\hat yE_0e^{-jk_0z}=\hat yE_0e^{-j4\pi z} $$ (77)

$$ \vec{\mathcal E}(z,t)=\mathrm{Re}\left[\hat yE_0e^{j(\omega t-4\pi z)}\right]=\mathrm{Re}\left[\hat yE_0\left(\cos(\omega t-4\pi z)+j\sin(\omega t-4\pi z)\right)\right]=\hat yE_0\cos(\omega t-4\pi z) $$ (78)

usando la relación de Euler $e^{j\theta}=\cos\theta+j\sin\theta$.
:::

[[lab ondaplana | La onda plana: E, H y k en 3D]]

### 6.2.2 Aplicación: el efecto Doppler

Un terminal móvil en reposo, a una distancia $d$ de su estación base según el eje $z$, recibe una onda plana con el campo en $\hat x$ que se propaga en $\hat z$:

[[fig p048_27 | <b>Figura 16.</b> Estación base y terminal móvil. Si el móvil está en reposo la distancia es fija; si se mueve, la distancia varía con el tiempo.]]

$$ \vec E(z)=\hat xE_0e^{-jk_0z},\qquad \vec{\mathcal E}(z,t)=\mathrm{Re}\left[\hat xE_0e^{-jk_0z}e^{j\omega_0t}\right]=\hat xE_0\cos(\omega_0t-k_0z)=\hat xE_0\cos\Theta(t) $$ (79–80)

donde $\Theta(t)=\omega_0t-k_0z$ es la **fase instantánea**. La **frecuencia instantánea** es su derivada:

$$! f_i(t)=\frac{1}{2\pi}\frac{d\Theta(t)}{dt}=\frac{1}{2\pi}\left(\omega_0-k_0\frac{dz}{dt}\right) $$ (81–82)

con $\omega_0$ y $k_0$ constantes.

**Emisor y receptor en reposo.** La distancia no cambia, $dz/dt=0$ (83), y el receptor ve la misma frecuencia que se emite:

$$ f_i(t)=\frac{\omega_0}{2\pi}=f_0 $$ (84)

**Receptor en movimiento.** La distancia varía con la velocidad del receptor: $dz/dt=+v$ si se aleja de la estación y $dz/dt=-v$ si se acerca (85). Entonces

$$! f_i=\frac{\omega_0\mp k_0v}{2\pi}=f_0\mp\frac{v}{\lambda_0}\qquad\begin{cases}-:\ \text{se aleja}\ (\text{frecuencia menor})\\+:\ \text{se acerca}\ (\text{frecuencia mayor})\end{cases} $$ (86)

El receptor ve una frecuencia desplazada $v/\lambda_0$: es la **frecuencia Doppler**. El problema es simétrico entre emisor y receptor: solo importan la **velocidad relativa** y si se acercan o se alejan.

:::warn
En el texto del PDF los dos casos aparecen intercambiados («si se acercan, la frecuencia es inferior»). Con $dz/dt=-v$ al acercarse, la ecuación (82) da $f_0+v/\lambda_0$: **al acercarse la frecuencia aumenta** y al alejarse disminuye, como en la sirena de una ambulancia.
:::

[[lab doppler | Efecto Doppler: frentes de onda en movimiento]]

:::key
Una onda plana en un medio sin pérdidas queda definida por $k=\omega\sqrt{\mu\varepsilon}$, $v_p=\omega/k=1/\sqrt{\mu\varepsilon}$, $\lambda=2\pi/k=v_p/f$ y $\eta=\sqrt{\mu/\varepsilon}$, con $H=E/\eta$ perpendicular a $E$ y a la dirección de propagación.
:::
