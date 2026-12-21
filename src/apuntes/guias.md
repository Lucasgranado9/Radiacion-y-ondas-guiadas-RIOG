## 1. Guías de onda de paredes conductoras

:::def
Una **guía de onda** es una estructura destinada a la propagación **orientada y confinada** de la radiación electromagnética. El dieléctrico por el que se propaga la onda está acotado por un **conductor** (RF y microondas) o por **otro dieléctrico** (frecuencias ópticas).
:::

Aunque la línea de transmisión es un tipo de guía, en la práctica se reserva **línea de transmisión** para las estructuras de **dos conductores** que permiten ondas TEM, y **guía de ondas** para las de **un único conductor**. Las más comunes tienen sección **rectangular** o **circular**.

Las guías se analizan en términos de los **modos** de propagación que soportan y, en general, no tienen un modelo circuital inmediato (a diferencia, por ejemplo, del cable bifilar, que se analiza con tensiones y corrientes).

### 1.1 Guías de paredes conductoras

Consideramos una guía limitada en sus dos dimensiones transversales por un conductor (que aproximamos por perfecto), rellena de un dieléctrico $\mu,\varepsilon$, con propagación según $z$.

[[fig p185_96 sm | <b>Figura 1.</b> Guía de ondas de paredes conductoras que encierra un dieléctrico (μ, ε) por el que la onda se propaga en z.]]

Partimos de las ecuaciones de Maxwell en notación fasorial en un medio sin cargas ni fuentes:

$$ \nabla\times\vec E=-j\omega\mu\vec H,\qquad \nabla\times\vec H=j\omega\varepsilon\vec E,\qquad \nabla\cdot\vec E=0,\qquad \nabla\cdot\vec H=0 $$ (1–4)

de las que sale la ecuación de onda (Helmholtz) para los dos campos:

$$ \nabla^2\vec E+\omega^2\mu\varepsilon\vec E=0,\qquad \nabla^2\vec H+\omega^2\mu\varepsilon\vec H=0 $$ (5–6)

Buscamos soluciones que dependan de $z$ **solo a través del término de propagación**, con cualquier variación de la amplitud en las direcciones transversales $x$, $y$:

$$! \vec E(x,y,z)=\vec E(x,y)\,e^{-j\beta z},\qquad \vec H(x,y,z)=\vec H(x,y)\,e^{-j\beta z} $$ (7–8)

:::def
Una solución del tipo (7)–(8) es un **modo de propagación** de la guía: su fase depende linealmente de $z$ y su amplitud no depende de $z$. Cualquier onda que se propague por la guía es una combinación lineal de modos.
:::

Como conocemos la dependencia en $z$ ($\partial^2/\partial z^2\to-\beta^2$), la ecuación de onda se escribe con el **laplaciano transversal** $\nabla_t^2=\frac{\partial^2}{\partial x^2}+\frac{\partial^2}{\partial y^2}$:

$$! \nabla_t^2\vec E+(\omega^2\mu\varepsilon-\beta^2)\vec E=0,\qquad \nabla_t^2\vec H+(\omega^2\mu\varepsilon-\beta^2)\vec H=0 $$ (9–10)

#### Componentes transversales a partir de las longitudinales

Desarrollando los rotacionales de Faraday y de Ampère componente a componente (11)–(18) y usando que $\partial/\partial z=-j\beta$ (19)–(24), las seis ecuaciones se reagrupan en cuatro que dan las **componentes transversales** en función de las **longitudinales** $E_z$ y $H_z$:

$$! H_x=\frac{j}{k_c^2}\left(\omega\varepsilon\frac{\partial E_z}{\partial y}-\beta\frac{\partial H_z}{\partial x}\right),\qquad H_y=\frac{-j}{k_c^2}\left(\omega\varepsilon\frac{\partial E_z}{\partial x}+\beta\frac{\partial H_z}{\partial y}\right) $$ (25–26)

$$! E_x=\frac{-j}{k_c^2}\left(\beta\frac{\partial E_z}{\partial x}+\omega\mu\frac{\partial H_z}{\partial y}\right),\qquad E_y=\frac{j}{k_c^2}\left(-\beta\frac{\partial E_z}{\partial y}+\omega\mu\frac{\partial H_z}{\partial x}\right) $$ (27–28)

con el **número de onda de corte** $k_c^2=k^2-\beta^2$ y $k=\omega\sqrt{\mu\varepsilon}=2\pi/\lambda$.

:::key
En **cualquier** guía, conocidas $E_z$ y $H_z$ se obtienen todas las demás componentes. Las componentes transversales existen gracias a la existencia y la variación de las longitudinales.
:::

#### ¿Y las ondas TEM?

Las ondas TEM no tienen componentes longitudinales ($E_z=H_z=0$). Según (25)–(28) todo sería cero… salvo que **$k_c^2=k^2-\beta^2=0$**. Entonces (9)–(10) se reducen a la **ecuación de Laplace**:

$$ \nabla_t^2\vec E(x,y)=0,\qquad \nabla_t^2\vec H(x,y)=0 $$ (29–30)

Los campos transversales son iguales a los **campos estáticos** entre conductores: el campo eléctrico deriva de un potencial escalar, que también cumple Laplace, y se puede definir una tensión entre conductores:

$$ \vec E(x,y)=-\nabla_t\Phi(x,y),\qquad \nabla_t^2\Phi=0,\qquad V_{12}=\Phi_1-\Phi_2=\int_1^2\vec E\cdot d\vec l $$ (31–33)

Para que haya una diferencia de potencial no nula hace falta **más de un conductor**.

:::key
Una onda **TEM necesita dos o más conductores**. Por eso una guía metálica hueca (un solo conductor) **no puede propagar el modo TEM**, y sí la línea coaxial, la bifilar o la stripline. En un modo TEM, $\beta=k$ y la impedancia de onda es $Z_{TEM}=\dfrac{E_x}{H_y}=-\dfrac{E_y}{H_x}=\dfrac{\omega\mu}{\beta}=\eta$.
:::

#### Modos TE y TM

En el caso general hay dos familias independientes de soluciones que cumplen las condiciones de contorno:

- **Modos TE** (transversal eléctrico): $E_z=0$ en toda la guía y $H_z$ cumple las condiciones de contorno. El campo eléctrico solo tiene componentes transversales.
- **Modos TM** (transversal magnético): $H_z=0$ y $E_z$ cumple las condiciones de contorno.

[[lab ondasguia | Los modos como ondas planas que rebotan]]
