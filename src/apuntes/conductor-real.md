## 8. Propagación de la onda plana en un conductor de conductividad finita

¿Qué le ocurre a la onda cuando se propaga por un conductor? Veremos que su amplitud **disminuye muy rápidamente**, de forma coherente con que el campo eléctrico en el interior de un conductor debe ser nulo.

El conductor perfecto ($\sigma\to\infty$) es una idealización que no existe, aunque es muy útil. Los conductores reales tienen una conductividad **alta pero finita**. Un **buen conductor** es un caso especial del análisis anterior en el que la corriente de conducción es mucho mayor que la de desplazamiento:

$$! \sigma\gg\omega\varepsilon $$

como ocurre en la mayoría de metales. Con el campo en $\hat x$ que solo varía en $z$, la ecuación de onda (90) y su solución son

$$ \frac{\partial^2\vec E(z)}{\partial z^2}+\tilde\beta^2\vec E(z)=0,\qquad E_x(z)=E^+e^{-j\tilde\beta z}+E^-e^{j\tilde\beta z} $$ (103–104)

La constante de fase compleja sale de la permitividad compleja (89), pero ahora la conductividad es muy alta:

$$ \tilde\beta=\omega\sqrt{\mu\tilde\varepsilon}=\omega\sqrt{\mu\varepsilon}\sqrt{1-j\frac{\sigma}{\omega\varepsilon}}\ \xrightarrow{\ \sigma\gg\omega\varepsilon\ }\ \omega\sqrt{\mu\varepsilon}\sqrt{-j\frac{\sigma}{\omega\varepsilon}} $$ (105)

y con $\sqrt{-j}=e^{-j\pi/4}=(1-j)/\sqrt2$:

$$! \tilde\beta=(1-j)\sqrt{\frac{\omega\mu\sigma}{2}}\ \Longrightarrow\ \alpha=\beta=\sqrt{\frac{\omega\mu\sigma}{2}} $$ (106)

En un buen conductor la constante de atenuación y la de fase son **iguales**. Para la onda progresiva:

$$ \vec E(z)=\hat xE^+e^{-j\tilde\beta z}=\hat xE^+e^{-\sqrt{\frac{\omega\mu\sigma}{2}}\,z}\,e^{-j\sqrt{\frac{\omega\mu\sigma}{2}}\,z} $$ (107)

#### Profundidad de penetración y efecto pelicular

Se define la **profundidad de penetración** (o *skin depth*) $\delta$:

$$! \delta=\frac{1}{\alpha}=\sqrt{\frac{2}{\omega\mu\sigma}} $$ (108)

Es inversamente proporcional a la raíz de la frecuencia: **cuanto mayor es la frecuencia, menos penetra la onda** (el efecto pelicular es más acusado). El campo instantáneo es

$$! \vec{\mathcal E}(z,t)=\hat xE^+e^{-z/\delta}\cos\!\left(\omega t-\frac{z}{\delta}\right) $$ (109)

una onda que avanza hacia $+z$ con un decaimiento exponencial de razón $1/\delta$. Con conductividad infinita ($\delta=0$) la onda no penetra nada.

Que la conductividad sea finita permite que la onda entre en el metal, lo que parece contradecir que el campo sea nulo dentro de un conductor. Pero la amplitud prácticamente se anula a **unas pocas micras** de la superficie:

- en un buen conductor $\alpha$ y $\beta$ son grandes, y la profundidad de penetración y la longitud de onda son muy pequeñas;
- al recorrer una distancia $\delta$, la amplitud cae a $e^{-1}=0.368$, es decir, al **37 %**.

:::ex
Para el oro, la plata, el aluminio y el cobre, a **10 GHz** la profundidad de penetración es del orden de **0.7 µm**. Comprueba el cobre: $\delta=\sqrt{2/(2\pi\cdot10^{10}\cdot4\pi\cdot10^{-7}\cdot5.7\cdot10^{7})}\simeq0.67$ µm.
:::

**Consecuencias prácticas.**

- La corriente en un buen conductor circula por una **finísima capa** junto a la superficie.
- Para que una pieza se comporte como un buen conductor a alta frecuencia basta con recubrirla de una **fina capa** de buen metal; no hace falta que todo el bloque sea de metal de calidad.
- Por la misma razón, la **capa de óxido** del cobre basta para degradar sus prestaciones frente al oro, aunque el cobre tenga mayor conductividad (tabla 5).

[[lab pelicular | Conductores de conductividad finita: efecto pelicular]]

:::tip
Antes de usar estas fórmulas comprueba que el medio es buen conductor ($\sigma/\omega\varepsilon\gg1$). En un buen conductor: $\alpha=\beta=1/\delta$, $\lambda=2\pi\delta$, $v_p=\omega\delta$ y la impedancia es $\eta=(1+j)/(\sigma\delta)$, con fase de 45°.
:::
