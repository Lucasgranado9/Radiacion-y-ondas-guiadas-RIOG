## 13. Onda plana en la superficie de cambio entre dieléctricos

Ahora la onda viaja por un dieléctrico sin pérdidas (el vacío) y encuentra un **segundo dieléctrico con pérdidas**, en $z>0$, caracterizado por $\varepsilon$, $\mu$ y una conductividad $\sigma$.

La onda viaja en el plano $XZ$ (sin pérdida de generalidad, porque es uniforme en el plano transversal), hacia $+z$ y con **incidencia normal**. El campo eléctrico tiene polarización lineal según $+\hat x$, así que, para formar una tríada a derechas, el magnético de la onda incidente va según $+\hat y$.

[[fig p088_44 sm | <b>Figura 31.</b> Onda incidente, reflejada y transmitida en el cambio entre el medio 1 (μ₀, ε₀) y el medio 2 (σ, μ, ε).]]

**Onda incidente** ($z<0$), con amplitud arbitraria $E_{0i}$:

$$ \vec E_i(z)=\hat xE_{0i}e^{-jk_0z},\qquad \vec H_i(z)=\hat y\frac{1}{\eta_0}E_{0i}e^{-jk_0z} $$ (183–184)

**Onda reflejada**, la regresiva del medio 1 (fíjate en el signo positivo del exponente):

$$ \vec E_r(z)=\hat xE_{0r}e^{+jk_0z},\qquad \vec H_r(z)=-\hat y\frac{1}{\eta_0}E_{0r}e^{+jk_0z} $$ (185–186)

**Onda transmitida** al medio 2:

$$ \vec E_t(z)=\hat xE_{0t}e^{-\gamma z},\qquad \vec H_t(z)=\hat y\frac{1}{\eta}E_{0t}e^{-\gamma z} $$ (187–188)

donde $\eta$ es la impedancia intrínseca del medio 2 y $\gamma$ su constante de propagación, que incluye las pérdidas por conducción (apartado 7):

$$ \eta=\frac{j\omega\mu}{\gamma},\qquad \gamma=\alpha+j\beta=j\omega\sqrt{\mu\varepsilon}\sqrt{1-j\frac{\sigma}{\omega\varepsilon}} $$ (189–190)

#### Condiciones de contorno en z = 0

Las componentes **tangenciales** de $\vec E$ y $\vec H$ son continuas en la superficie (apartado 4):

$$ \hat n\times(\vec E_i+\vec E_r)=\hat n\times\vec E_t,\qquad \hat n\times(\vec H_i+\vec H_r)=\hat n\times\vec H_t\qquad(z=0) $$ (191–194)

Como todos los campos son tangenciales:

$$ E_{0i}+E_{0r}=E_{0t},\qquad \frac{1}{\eta_0}\left(E_{0i}-E_{0r}\right)=\frac{1}{\eta}E_{0t} $$ (195–196)

Dividiendo por $E_{0i}$ y definiendo los coeficientes de **reflexión** $\Gamma=E_{0r}/E_{0i}$ y de **transmisión** $T=E_{0t}/E_{0i}$:

$$ 1+\Gamma=T,\qquad \frac{1-\Gamma}{\eta_0}=\frac{T}{\eta} $$ (197–198)

Resolviendo el sistema:

$$! \Gamma=\frac{\eta-\eta_0}{\eta+\eta_0},\qquad T=1+\Gamma=\frac{2\eta}{\eta+\eta_0} $$ (199–200)

:::key
La reflexión y la transmisión dependen **solo de las impedancias de los dos medios**. En general, con un medio 1 de impedancia $\eta_1$: $\Gamma=\dfrac{\eta_2-\eta_1}{\eta_2+\eta_1}$ y $T=1+\Gamma$.
:::

El campo total en el medio 1 es la suma de incidente y reflejado:

$$! \vec E_1(z)=\hat xE_{0i}\left(e^{-jk_0z}+\Gamma e^{jk_0z}\right),\qquad \vec H_1(z)=\hat y\frac{E_{0i}}{\eta_0}\left(e^{-jk_0z}-\Gamma e^{jk_0z}\right) $$ (201–202)

y en el medio 2, el transmitido:

$$ \vec E_2(z)=\hat xTE_{0i}e^{-\gamma z},\qquad \vec H_2(z)=\hat y\frac{T}{\eta}E_{0i}e^{-\gamma z} $$ (203–204)

Si el medio 2 tiene pérdidas, la onda transmitida **se atenúa** con la distancia: el término real de $\gamma$ produce la evanescencia que vimos en el apartado 7.

### 13.1.1 Medio dieléctrico sin pérdidas

Si el medio 2 es un dieléctrico sin pérdidas ($\sigma=0$, $\mu$ y $\varepsilon$ reales), la constante de propagación es imaginaria pura:

$$ \gamma=j\beta=j\omega\sqrt{\mu\varepsilon}=jk_0\sqrt{\mu_r\varepsilon_r} $$ (205)

con $k_0=\omega\sqrt{\mu_0\varepsilon_0}$ el número de onda del vacío. En el dieléctrico la longitud de onda es **más corta** y la velocidad de fase **menor** que en el vacío:

$$! \lambda=\frac{2\pi}{\beta}=\frac{\lambda_0}{\sqrt{\mu_r\varepsilon_r}},\qquad v_p=\frac{\omega}{\beta}=\frac{c}{\sqrt{\mu_r\varepsilon_r}},\qquad \eta=\sqrt{\frac{\mu}{\varepsilon}}=\eta_0\sqrt{\frac{\mu_r}{\varepsilon_r}} $$ (206–208)

La impedancia puede ser mayor o menor que la del vacío según el medio. Como es **real**, $\Gamma$ y $T$ también lo son: los campos incidente, reflejado y transmitido están **en fase** (o en contrafase si $\Gamma<0$).

:::ex
**Ejemplo 9.** Una onda plana viaja por el vacío e incide perpendicularmente sobre un dieléctrico con $\varepsilon_r=2.56$. Calcula los coeficientes de reflexión y transmisión, y las amplitudes reflejada y transmitida si la incidente es de 10 V/m.

$$ \eta=\frac{\eta_0}{\sqrt{\varepsilon_r}}=\frac{\eta_0}{1.6}=0.625\,\eta_0 $$ (209)

$$ \Gamma=\frac{\eta-\eta_0}{\eta+\eta_0}=\frac{0.625-1}{0.625+1}=-0.231,\qquad T=1+\Gamma=\frac{2\cdot0.625}{1.625}=0.769 $$ (210–211)

$$ E_{0r}=\Gamma E_{0i}=-2.31\ \text{V/m},\qquad E_{0t}=TE_{0i}=7.69\ \text{V/m} $$
:::

#### Onda estacionaria y potencia

Con $|\Gamma|<1$, en el medio 1 se superponen una onda progresiva y otra reflejada más débil: el resultado es una **onda parcialmente estacionaria**. Su amplitud oscila entre $|E|_{max}=E_{0i}(1+|\Gamma|)$ y $|E|_{min}=E_{0i}(1-|\Gamma|)$, y su **relación de onda estacionaria** es

$$! \text{ROE}=\frac{|E|_{max}}{|E|_{min}}=\frac{1+|\Gamma|}{1-|\Gamma|} $$

Con medios sin pérdidas, la potencia se conserva: la fracción reflejada es $|\Gamma|^2$ y la transmitida $1-|\Gamma|^2=\frac{\eta_0}{\eta}|T|^2$. En el ejemplo 9 se refleja el $5.3\,\%$ de la potencia.

[[lab normal | Incidencia normal entre dos dieléctricos]]

:::warn
$T=1+\Gamma$ puede ser **mayor que 1** (cuando $\eta>\eta_0$) sin violar la conservación de la energía: $T$ relaciona amplitudes de campo eléctrico, no potencias. La potencia transmitida es $|T|^2\,\eta_0/\eta$ veces la incidente, que nunca supera 1.
:::
