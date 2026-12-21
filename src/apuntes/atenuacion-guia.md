## 2.3 Atenuación en la guía de ondas

La señal se atenúa por las pérdidas del **dieléctrico** que rellena la guía y por las de los **conductores**.

- Las pérdidas de los **conductores** dependen de la distribución de los campos, así que hay que calcularlas **para cada modo**.
- Si la guía está completamente rellena de dieléctrico, las del **dieléctrico** se obtienen directamente de la constante de propagación.

#### Pérdidas en el dieléctrico

Incluimos la permitividad compleja $\varepsilon=\varepsilon_0\varepsilon_r(1-j\tan\delta)$ en la constante de propagación y, para $\tan\delta\ll1$, aproximamos con Taylor:

$$ \gamma=\sqrt{k_c^2-k^2}=\sqrt{k_c^2-\omega^2\mu_0\varepsilon_0\varepsilon_r(1-j\tan\delta)}=\sqrt{k_c^2-k^2+jk^2\tan\delta}\simeq\sqrt{k_c^2-k^2}+\frac{jk^2\tan\delta}{2\sqrt{k_c^2-k^2}}=\frac{k^2\tan\delta}{2\beta}+j\beta $$ (60)

usando $\sqrt{k_c^2-k^2}=j\beta$. La atenuación por el dieléctrico, para cualquier modo TE o TM, es

$$! \alpha_d=\frac{k^2\tan\delta}{2\beta}\ \ [\text{Np/m}] $$ (61)

Es coherente con el caso TEM: allí $\beta=k$ y se recupera la expresión de las líneas,

$$ \alpha_{d,TEM}=\frac{k\tan\delta}{2} $$ (62)

Como en la guía $\beta<k$, **el mismo dieléctrico atenúa más en una guía que en un modo TEM**, sobre todo cerca del corte (donde $\beta\to0$).

#### Pérdidas en los conductores: modo TE₁₀

Las calculamos para el modo dominante con el **método de la perturbación** (el mismo que en el coaxial). Sin reflexiones, la potencia decae como

$$ P(z)=P_0e^{-2\alpha z}\ \Longrightarrow\ P_{loss}=-\frac{\partial P}{\partial z}=2\alpha P(z)\ \Longrightarrow\ \alpha=\frac{P_{loss}}{2P_0} $$ (63–64)

Los campos del TE$_{10}$, con $k_c=\pi/a$ y $\beta=\sqrt{k^2-(\pi/a)^2}$:

$$! H_z=A_{10}\cos\frac{\pi x}{a}\,e^{-j\beta z},\qquad E_y=\frac{-j\omega\mu a}{\pi}A_{10}\sin\frac{\pi x}{a}\,e^{-j\beta z},\qquad H_x=\frac{j\beta a}{\pi}A_{10}\sin\frac{\pi x}{a}\,e^{-j\beta z},\qquad E_x=E_z=H_y=0 $$ (65)

El campo eléctrico solo tiene componente $y$ y es máximo en el centro de la guía ($x=a/2$).

**Potencia transportada** por el TE$_{10}$, integrando el vector de Poynting en la sección:

$$ P_0=\frac12\mathrm{Re}\int_0^a\!\!\int_0^b\vec E\times\vec H^*\cdot\hat z\,dy\,dx=\frac12\mathrm{Re}\int_0^a\!\!\int_0^b(-E_yH_x^*)\,dy\,dx=\frac{\omega\mu a^2}{2\pi^2}\mathrm{Re}(\beta)|A_{10}|^2\int_0^a\!\!\int_0^b\sin^2\frac{\pi x}{a}\,dy\,dx=\frac{\omega\mu a^3b}{4\pi^2}\mathrm{Re}(\beta)|A_{10}|^2 $$ (66)

**Pérdidas en las paredes** por metro de guía, con la resistencia superficial $R_s$ y el campo magnético tangencial en las paredes (por simetría, el doble de una pared lateral y de una horizontal):

$$ P_{lc}=\frac{R_s}{2}\oint|\vec H_t|^2dl=R_s\left[\int_0^b|H_z(x=0)|^2dy+\int_0^a\left(|H_x(y=0)|^2+|H_z(y=0)|^2\right)dx\right]=R_s|A_{10}|^2\left(b+\frac a2+\frac{\beta^2a^3}{2\pi^2}\right) $$ (67)

y la atenuación por los conductores:

$$! \alpha_c=\frac{P_{lc}}{2P_0}=\frac{R_s}{a^3b\,\beta k\eta}\left(2b\pi^2+a^3k^2\right)\ \ [\text{Np/m}] $$ (68)

[[lab atenuacion_guia | Atenuación en la guía frente al coaxial]]

:::key
La atenuación por los conductores **se dispara cerca del corte** (porque $\beta\to0$) y tiene un mínimo a una frecuencia algo superior a la de la banda de uso. Aun así, una guía rectangular tiene **mucha menos atenuación** que un coaxial a la misma frecuencia: por eso se usa para potencias altas y frecuencias de microondas.
:::
