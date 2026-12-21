## 10. Flujo de potencia asociado a la onda electromagnética: vector de Poynting

La luz del Sol nos calienta, nos ilumina y la podemos convertir en energía con placas solares. Lo que nos llega del Sol es, sobre todo, radiación electromagnética: la onda **transporta energía**.

¿Cómo se calcula? El Sol radia en todas las direcciones y a la Tierra solo llega una pequeña parte (menos si estuviera más lejos o fuera más pequeña). Lo que tiene sentido es la energía **por unidad de área**, el **flujo de energía**. Y decir cuánta energía emite tampoco basta: no es lo mismo en un día que en un millón de años. Interesa la energía **por unidad de tiempo**, la **potencia**.

[[fig p066_31 | <b>Figura 20.</b> La potencia de la onda se obtiene integrando la densidad de potencia sobre un área.]]

:::def
El **flujo de potencia** es la energía electromagnética que recibe un área determinada por unidad de tiempo. Muestra la capacidad de los campos de **transportar energía**, y es de enorme importancia en ingeniería.
:::

El flujo de potencia en un instante se llama **densidad de flujo de potencia** y viene dado por el producto vectorial del campo eléctrico y el magnético: el **vector de Poynting**.

$$! \vec{\mathcal P}(\vec r,t)=\vec{\mathcal E}(\vec r,t)\times\vec{\mathcal H}(\vec r,t)\quad[\text{W/m}^2] $$ (142)

Es perpendicular al plano formado por $\vec E$ y $\vec H$ (el plano transversal), así que **apunta en la dirección de propagación**. Sus unidades son (V/m)·(A/m) = W/m²: la energía que atraviesa un área unidad por unidad de tiempo.

[[fig p067_32 sm | <b>Figura 21.</b> El vector de Poynting tiene la dirección de propagación, perpendicular al plano formado por el campo eléctrico y el magnético.]]

#### Densidad de potencia media

La ecuación (142) da el valor en un instante; lo que interesa es el promedio en el tiempo, porque los campos varían (sinusoidalmente). Se calcula la **densidad de flujo de potencia media** en un periodo:

$$ \vec P(\vec r)=\langle\vec{\mathcal P}(\vec r,t)\rangle=\frac1T\int_{-T/2}^{T/2}\vec{\mathcal P}(\vec r,t)\,dt $$ (143)

Con $\vec{\mathcal E}=\mathrm{Re}[\vec Ee^{j\omega t}]$ y $\vec{\mathcal H}=\mathrm{Re}[\vec He^{j\omega t}]$, en notación fasorial queda

$$! \vec P(\vec r)=\frac12\,\mathrm{Re}\left[\vec E\times\vec H^*\right]\quad[\text{W/m}^2] $$ (144)

Usando $\vec H=\frac1\eta\hat k\times\vec E$ (126):

$$ \vec P=\frac12\mathrm{Re}\left[\vec E\times\left(\frac{\hat k\times\vec E}{\eta}\right)^*\right] $$ (145)

y la identidad $\vec A\times(\vec B\times\vec C)=\vec B(\vec A\cdot\vec C)-\vec C(\vec A\cdot\vec B)$ con $\vec E\cdot\hat k=0$:

$$ \vec E\times(\hat k\times\vec E^*)=\hat k(\vec E\cdot\vec E^*)-\vec E^*(\vec E\cdot\hat k)=\hat k\,|\vec E|^2 $$ (146)

$$! \vec P(\vec r)=\frac12\frac{|\vec E|^2}{\eta}\,\hat k=\frac12\,\eta\,|\vec H|^2\,\hat k\quad[\text{W/m}^2] $$ (147)

- El vector de Poynting apunta en la **dirección de propagación**.
- Se parece mucho a la potencia en un circuito: $P_{DC}=VI=I^2R=V^2/R$ (148). El campo magnético hace de corriente y la impedancia $\eta$ de resistencia.
- ¿Y el factor ½? En corriente alterna la potencia va como $\cos^2(\omega t)$ y su media en un periodo es $P_{AC}=\frac12VI=\frac12I^2R=\frac12\frac{V^2}{R}$ (149). Con valores eficaces el ½ desaparece.

:::ex
**Ejemplo 6.** Una onda de 3 GHz se propaga por el vacío en $\hat z$, con el campo eléctrico en $\hat x$ y amplitud $E_0=1$ V/m. Obtén los fasores del campo eléctrico y del magnético y la densidad de potencia.

Partimos de $\vec E=\hat eE_0e^{-j\vec k\cdot\vec r}$ (150), con $\hat e=\hat x$ y $\vec k=k_0\hat z$:

$$ k_0=\frac{2\pi f}{c}=\frac{2\pi\cdot3\cdot10^9}{3\cdot10^8}=20\pi\ \text{rad/m},\qquad \vec E=\hat x\,e^{-j20\pi z}\ \text{V/m} $$ (151–152)

El campo magnético está orientado según $\hat h=\hat k\times\hat e=\hat z\times\hat x=\hat y$:

$$ \vec H=\hat y\,\frac{1}{\eta_0}e^{-j20\pi z}\ \text{A/m} $$ (153)

$$ \vec P=\frac12\frac{E_0^2}{\eta_0}\hat z=\frac{1}{2\cdot120\pi}\hat z=\frac{1}{240\pi}\hat z=0.001326\ \hat z\ \text{W/m}^2 $$
:::

[[lab poynting | Vector de Poynting: la potencia que transporta la onda]]

### 10.1 Energía y potencia

Una fuente de energía electromagnética crea campos que **almacenan** energía eléctrica y magnética y **transportan** potencia, que puede transmitirse o disiparse en pérdidas. En régimen permanente sinusoidal, la energía eléctrica media almacenada en un volumen $V$ es

$$ W_e=\frac14\mathrm{Re}\int_V\vec E\cdot\vec D^*\,dv\ \xrightarrow{\text{homogéneo, sin pérdidas, isótropo}}\ W_e=\frac{\varepsilon}{4}\int_V\vec E\cdot\vec E^*\,dv $$ (154)

y la magnética

$$ W_m=\frac14\mathrm{Re}\int_V\vec H\cdot\vec B^*\,dv\ \xrightarrow{\text{homogéneo, sin pérdidas, isótropo}}\ W_m=\frac{\mu}{4}\int_V\vec H\cdot\vec H^*\,dv $$ (155)

#### Teorema de Poynting

Es el **principio de conservación de la energía** para las fuentes y los campos. Supongamos una fuente de corriente $\vec J_s$ más la corriente de conducción $\sigma\vec E$, de modo que $\vec J=\vec J_s+\sigma\vec E$ (añadimos, por completitud, una corriente magnética ficticia $\vec M_s$). Partimos de Maxwell en el dominio fasorial:

$$ \nabla\times\vec E=-j\omega\mu\vec H-\vec M_s,\qquad \nabla\times\vec H=j\omega\varepsilon\vec E+\vec J $$

Multiplicamos la primera por $\vec H^*$ y la conjugada de la segunda por $\vec E$:

$$ \vec H^*\cdot(\nabla\times\vec E)=-j\omega\mu|\vec H|^2-\vec H^*\cdot\vec M_s,\qquad \vec E\cdot(\nabla\times\vec H^*)=-j\omega\varepsilon^*|\vec E|^2+\vec E\cdot\vec J^* $$

y con $\nabla\cdot(\vec E\times\vec H^*)=\vec H^*\cdot(\nabla\times\vec E)-\vec E\cdot(\nabla\times\vec H^*)$:

$$ \nabla\cdot(\vec E\times\vec H^*)=-\sigma|\vec E|^2+j\omega\left(\varepsilon^*|\vec E|^2-\mu|\vec H|^2\right)-\left(\vec E\cdot\vec J_s^*+\vec H^*\cdot\vec M_s\right) $$

Integramos en un volumen arbitrario y aplicamos el teorema de la divergencia ($S$ es la superficie que lo envuelve). Reordenando, con $\varepsilon=\varepsilon'-j\varepsilon''$ y $\mu=\mu'-j\mu''$:

$$! -\int_V\left(\vec E\cdot\vec J_s^*+\vec H^*\cdot\vec M_s\right)dV=\oint_S\vec E\times\vec H^*\cdot d\vec S+\sigma\int_V|\vec E|^2dV+\omega\int_V\left(\varepsilon''|\vec E|^2+\mu''|\vec H|^2\right)dV+j\omega\int_V\left(\mu'|\vec H|^2-\varepsilon'|\vec E|^2\right)dV $$ (156)

Es el **teorema de Poynting**: la ecuación del **balance de potencia**. Dividiendo por 2, cada término tiene un significado:

- **Potencia entregada por las fuentes** dentro de $S$:

$$ P_s=-\frac12\int_V\left(\vec E\cdot\vec J_s^*+\vec H^*\cdot\vec M_s\right)dV $$ (157)

- **Potencia que sale** a través de $S$: el flujo del vector de Poynting complejo $\vec S=\vec E\times\vec H^*$ (158),

$$ P_o=\frac12\oint_S\vec E\times\vec H^*\cdot d\vec s $$ (159)

- **Potencia disipada** en el volumen por la conductividad finita y por las pérdidas dieléctricas y magnéticas:

$$ P_{loss}=\frac{\sigma}{2}\int_V|\vec E|^2dV+\frac{\omega}{2}\int_V\left(\varepsilon''|\vec E|^2+\mu''|\vec H|^2\right)dV $$ (160)

- **Energía reactiva almacenada** (eléctrica y magnética):

$$ P_{stored}=j2\omega\,(W_m-W_e) $$ (161)

:::key
La potencia que entregan las fuentes es igual a la que **sale** por la superficie, más la que se **disipa** en calor dentro del volumen, más la potencia **reactiva** asociada a la energía almacenada: $P_s=P_o+P_{loss}+j2\omega(W_m-W_e)$.
:::

:::tip
Para una onda plana: $\vec P=\frac12\frac{|\vec E|^2}{\eta}\hat k$. La potencia que atraviesa un área $A$ perpendicular a $\hat k$ es $P=|\vec P|\,A$. Si el área está inclinada, proyecta: $P=\vec P\cdot\hat n\,A$.
:::
