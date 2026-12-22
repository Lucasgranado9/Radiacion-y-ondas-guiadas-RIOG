## 7. Ondas planas en medios materiales

Hasta ahora hemos resuelto la ecuación de ondas en un medio **sin pérdidas**, con $\varepsilon$ y $\mu$ reales (en particular, el vacío). En este apartado tratamos el caso más habitual: la onda que se propaga por un **medio con pérdidas**. Veremos cómo se modifica la solución de onda plana y qué efecto tienen las pérdidas. En el apartado 8 veremos qué pasa dentro de un conductor.

### 7.1 Ondas planas en medios dieléctricos con pérdidas

Un dieléctrico ideal es aislante. Aquí consideramos que conduce «un poco» (nunca tanto como un conductor): lo que en un conductor es deseable, en un dieléctrico son **pérdidas**. El material se caracteriza con una conductividad $\sigma$ finita, y las pérdidas se introducen en la ecuación de ondas mediante la **permitividad compleja**:

$$! \tilde\varepsilon=\varepsilon\left(1-j\frac{\sigma}{\omega\varepsilon}\right) $$ (87)

Con un campo en $\hat x$ que solo varía en $z$, la ecuación de onda (53) con pérdidas es

$$ \frac{\partial^2\vec E(z)}{\partial z^2}+\omega^2\mu\varepsilon\left(1-j\frac{\sigma}{\omega\varepsilon}\right)\vec E(z)=0 $$ (88)

Basta con sustituir $\varepsilon$ por la permitividad compleja; con $\sigma=0$ se recupera el caso sin pérdidas. Definimos la **constante de fase compleja** $\tilde\beta$:

$$ \tilde\beta^2=\omega^2\mu\varepsilon\left(1-j\frac{\sigma}{\omega\varepsilon}\right)\ \Longrightarrow\ \tilde\beta=\omega\sqrt{\mu\varepsilon}\sqrt{1-j\frac{\sigma}{\omega\varepsilon}} $$ (89)

$$ \frac{\partial^2\vec E(z)}{\partial z^2}+\tilde\beta^2\vec E(z)=0 $$ (90)

El significado físico es el mismo que el del número de onda, pero ahora es un número complejo.

#### Aproximación de bajas pérdidas

Lo habitual son materiales con **pocas pérdidas**, en los que $\sigma/\omega\varepsilon\ll1$. Entonces se puede usar el desarrollo de Taylor

$$ \sqrt{1-x}\ \xrightarrow{x\to0}\ 1-\frac{x}{2},\qquad x=j\frac{\sigma}{\omega\varepsilon} $$ (91–92)

$$ \tilde\beta=\omega\sqrt{\mu\varepsilon}\sqrt{1-j\frac{\sigma}{\omega\varepsilon}}\simeq\omega\sqrt{\mu\varepsilon}\left(1-j\frac{\sigma}{2\omega\varepsilon}\right)=\beta-j\frac{\sigma}{2}\sqrt{\frac{\mu}{\varepsilon}} $$ (93)

y definimos la **constante de propagación compleja** $\gamma$:

$$! \gamma=j\tilde\beta=\underbrace{\frac{\sigma}{2}\sqrt{\frac{\mu}{\varepsilon}}}_{\alpha}+j\beta=\alpha+j\beta $$ (94)

$\alpha$ es la parte real de $\gamma$ y $\beta$ la imaginaria. Ese término real $\alpha$ modela las pérdidas: es la **constante de atenuación** de la onda.

La solución general de (90) para una onda plana que se propaga en $z$ es $E_x(z)=E^+e^{-j\tilde\beta z}+E^-e^{j\tilde\beta z}$ (95). Tomando solo la onda progresiva:

$$! E_x(z)=E^+e^{-j\tilde\beta z}=E^+e^{-\gamma z}=E^+e^{-\alpha z}e^{-j\beta z} $$ (96)

- La exponencial **real** contempla las **pérdidas**.
- La exponencial **imaginaria** es el término de propagación, igual que sin pérdidas.

En el dominio del tiempo:

$$! \vec{\mathcal E}(z,t)=\hat x\,\mathrm{Re}\left[E^+e^{-\alpha z}e^{-j\beta z}e^{j\omega t}\right]=\hat x\,E^+e^{-\frac{\sigma}{2}\sqrt{\frac{\mu}{\varepsilon}}\,z}\cos(\omega t-\beta z) $$ (97)

Es una onda que viaja hacia $+z$ con velocidad de fase $v_p=\omega/\beta$ y longitud de onda $\lambda=2\pi/\beta$, pero con un **decaimiento exponencial** con la distancia, fijado por $\alpha$, debido a la conductividad del medio. Si el material es suficientemente grueso, la onda «desaparece» en su interior.

[[fig p053_28 sm | <b>Figura 17.</b> La amplitud de la onda disminuye exponencialmente al propagarse por un dieléctrico con pérdidas.]]

[[lab perdidas | Ondas planas en medios con pérdidas]]

#### Pérdidas por conducción y por polarización

Recuerda los dos mecanismos de pérdidas de un dieléctrico:

1. el dieléctrico es ligeramente **conductor** (el caso anterior);
2. el dieléctrico disipa energía al **polarizarse**: incluso con $\sigma=0$, los dipolos rozan al seguir al campo sinusoidal. Son las pérdidas por **corrientes de desplazamiento**.

En los dos casos la energía se convierte en calor. Las segundas se tratan con $\varepsilon=\varepsilon'-j\varepsilon''$, con $\varepsilon'=\varepsilon_r\varepsilon_0$, y juntando ambas:

$$! \tilde\varepsilon=\varepsilon'-j\varepsilon''-j\frac{\sigma}{\omega}=\varepsilon'\left(1-j\frac{\sigma+\omega\varepsilon''}{\omega\varepsilon'}\right) $$ (98)

Las dos contribuciones son indistinguibles y aparecen juntas en la parte imaginaria. Según el medio se simplifica: si es poco conductor o la frecuencia es alta, dominan las de desplazamiento; si es muy conductor o la frecuencia es baja, $\sigma+\omega\varepsilon''\simeq\sigma$.

$$ \tilde\beta=\omega\sqrt{\mu\tilde\varepsilon}=\omega\sqrt{\mu\varepsilon'}\sqrt{1-j\frac{\sigma+\omega\varepsilon''}{\omega\varepsilon'}} $$ (99)

Con la **tangente de pérdidas** se escribe de forma compacta, y en bajas pérdidas:

$$! \tilde\beta=\omega\sqrt{\mu\varepsilon'(1-j\tan\delta)}\simeq\beta\left(1-\frac{j}{2}\tan\delta\right)\ \Longrightarrow\ \alpha\simeq\frac{\beta\tan\delta}{2} $$ (100)

#### El campo magnético y la impedancia

El campo magnético sale de la ley de Faraday (26), derivando el campo eléctrico respecto a $z$:

$$ H_y=\frac{j}{\omega\mu}\frac{\partial E_x}{\partial z}=\frac{\tilde\beta}{\omega\mu}\left(E^+e^{-j\tilde\beta z}-E^-e^{j\tilde\beta z}\right) $$ (101)

y la impedancia de onda, que ahora es **compleja**:

$$! \eta=\frac{j\omega\mu}{\gamma}=\frac{\omega\mu}{\tilde\beta}=\sqrt{\frac{\mu}{\tilde\varepsilon}} $$ (102)

Depende de la frecuencia además del medio. En un mismo medio con pérdidas por corrientes de desplazamiento, **una onda de alta frecuencia se atenúa más** que una de baja frecuencia. Por eso la conductividad del agua de mar impide las comunicaciones submarinas con ondas electromagnéticas de alta frecuencia, y los submarinos usan **sonar** en vez de radar.

:::key
En la práctica **todos** los medios tienen pérdidas y las ondas se atenúan al propagarse: $E\propto e^{-\alpha z}$. El medio sin pérdidas es una idealización útil solo para el vacío. Con $\gamma=\alpha+j\beta$ puedes analizar la atenuación en la nieve, en el agua de mar o en cualquier medio.
:::

:::tip
**Bajas pérdidas** ($\sigma/\omega\varepsilon\ll1$ o $\tan\delta\ll1$): $\beta\simeq\omega\sqrt{\mu\varepsilon}$, $\alpha\simeq\frac{\sigma}{2}\sqrt{\mu/\varepsilon}=\frac{\beta\tan\delta}{2}$ y $\eta\simeq\sqrt{\mu/\varepsilon}$. La atenuación en dB es $8.686\,\alpha z$.
:::
