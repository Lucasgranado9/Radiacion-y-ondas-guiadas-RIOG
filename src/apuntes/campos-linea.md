## 2.3 Análisis de los campos en la línea de transmisión

Con el modelo de elementos concentrados hemos visto cómo se comporta la onda en la línea. Falta una pregunta: **¿cómo se obtienen los parámetros primarios** $L$, $C$, $R$ y $G$? Partimos de los **campos estáticos** en la sección transversal de la línea.

### 2.3.1 Elementos circuitales de la línea

Consideramos 1 m de línea de sección uniforme, con $S$ la superficie transversal y $C_1$, $C_2$ los contornos de los dos conductores.

[[fig p173_84 sm | <b>Figura 16.</b> Distribución genérica del campo eléctrico (continuo) y magnético (discontinuo) en la sección transversal de una línea de dos conductores.]]

Lo que conocemos dentro de la línea son los campos; hay que expresar $L$, $C$, $R$ y $G$ en función de ellos **igualando energías y potencias** con las de la teoría de circuitos.

### 2.3.2 Inductancia y capacidad

**Inductancia.** La energía magnética media por unidad de longitud es la integral del campo magnético en la sección; en circuitos, la de una bobina recorrida por una corriente $I_0$:

$$ W_m=\frac{\mu}{4}\int_S\vec H\cdot\vec H^*\,ds,\qquad W_m=\frac14L|I_0|^2 $$ (108–109)

$$! L=\frac{\mu}{|I_0|^2}\int_S\vec H\cdot\vec H^*\,ds\quad[\text{H/m}] $$ (110)

**Capacidad.** Igual con la energía eléctrica y un condensador con tensión $V_0$:

$$ W_e=\frac{\varepsilon}{4}\int_S\vec E\cdot\vec E^*\,ds,\qquad W_e=\frac14C|V_0|^2 $$ (111–112)

$$! C=\frac{\varepsilon}{|V_0|^2}\int_S\vec E\cdot\vec E^*\,ds\quad[\text{F/m}] $$ (113)

Integrando los campos estáticos de cada geometría se obtienen la capacidad y la inductancia distribuidas.

### 2.3.3 Resistencia y conductancia

La **resistencia** por unidad de longitud sale de las pérdidas en los conductores, con la circulación del campo magnético por sus contornos ($R_s$ es la resistencia superficial):

$$! R=\frac{R_s}{|I_0|^2}\oint_{C_1+C_2}\vec H\cdot\vec H^*\,dl\quad[\Omega/\text{m}] $$ (114)

Y la **conductancia**, de las pérdidas en el dieléctrico, con la integral del campo eléctrico en la sección ($\varepsilon''$ es la parte imaginaria de la permitividad):

$$! G=\frac{\omega\varepsilon''}{|V_0|^2}\int_S\vec E\cdot\vec E^*\,ds\quad[\text{S/m}] $$ (115)

## 2.4 Elementos circuitales de la línea coaxial

Aplicamos estas fórmulas a la línea **coaxial**. Como todas las líneas TEM, tiene la misma sección a lo largo del eje y **dos conductores**, imprescindibles para la propagación TEM.

### 2.4.1 Parámetros de la línea coaxial

El coaxial tiene dos conductores concéntricos: el **interior** (el «vivo», a potencial $V_0$), rodeado por un dieléctrico, y el **exterior** a potencial cero (normalmente una malla, que le da flexibilidad). Al estar **apantallado** evita las interferencias; se usa en redes, antenas colectivas y la última milla. Además, permite obtener expresiones cerradas de sus parámetros.

[[fig p177_94 | <b>Figura 17.</b> (a) Coaxial de radios a (interior) y b (exterior). (b) El campo eléctrico es radial, del conductor interior al exterior; el magnético forma círculos concéntricos. Los dos viajan por el dieléctrico entre conductores.]]

Con una corriente $I_0$ por el conductor interior, el campo magnético es

$$ \vec H(r<a)=0,\qquad \vec H(a<r<b)=\frac{I_0}{2\pi r}\hat\phi,\qquad \vec H(r>b)=0 $$ (116)

No depende de la permeabilidad, así que vale también con dieléctrico ($\vec B=\mu\vec H$ sí depende). En la zona intermedia, el campo eléctrico correspondiente es radial:

$$ \vec E(r)=\frac{V_0}{r\ln(b/a)}\hat r $$ (117)

Integrando (110), (113), (114) y (115):

$$! L=\frac{\mu}{2\pi}\ln\frac ba\ \ [\text{H/m}],\qquad C=\frac{2\pi\varepsilon'}{\ln(b/a)}\ \ [\text{F/m}] $$ (118–119)

$$! R=\frac{R_s}{2\pi}\left(\frac1a+\frac1b\right)\ \ [\Omega/\text{m}],\qquad G=\frac{2\pi\omega\varepsilon''}{\ln(b/a)}\ \ [\text{S/m}] $$ (120–121)

### 2.4.2 Parámetros secundarios del coaxial

**Impedancia característica:**

$$! Z_0=\sqrt{\frac LC}=\frac{1}{2\pi}\sqrt{\frac{\mu}{\varepsilon'}}\ln\frac ba=\frac{\eta}{2\pi}\ln\frac ba=\frac{\eta_0}{2\pi\sqrt{\varepsilon_r}}\ln\frac ba\simeq\frac{60}{\sqrt{\varepsilon_r}}\ln\frac ba $$ (122)

Se llega a lo mismo con tensión y corriente, usando que el cociente entre $E_r$ y $H_\phi$ es la impedancia de onda del medio:

$$ Z_0=\frac{V_0}{I_0}=\frac{E_r\,r\ln(b/a)}{2\pi rH_\phi}=\eta\,\frac{\ln(b/a)}{2\pi} $$ (123)

**Constante de fase:** la misma que una onda plana en el dieléctrico,

$$! \beta=\omega\sqrt{LC}=\omega\sqrt{\frac{\mu}{2\pi}\ln\frac ba\cdot\frac{2\pi\varepsilon'}{\ln(b/a)}}=\omega\sqrt{\mu\varepsilon'} $$ (124)

**Constante de atenuación**, con la fórmula de bajas pérdidas:

$$ \alpha=\frac12\left(\frac{R}{Z_0}+GZ_0\right)=\alpha_c+\alpha_d $$ (125)

$$! \alpha_c=\frac{R}{2Z_0}=\frac{R_s}{2\eta\ln(b/a)}\left(\frac1a+\frac1b\right),\qquad \alpha_d=\frac{GZ_0}{2}=\frac{\omega\varepsilon''\eta}{2} $$ (126–127)

Con $\varepsilon''=\varepsilon'\tan\delta$ y $\beta=k=k_0\sqrt{\varepsilon_r}$ se llega a una relación muy útil, **válida para cualquier onda TEM**:

$$! \alpha_d=\frac{\omega}{2}\sqrt{\varepsilon\mu}\tan\delta=\frac12\frac{\omega}{v_p}\tan\delta=\frac12k\tan\delta $$ (128)

:::ex
Un coaxial con dieléctrico de $\varepsilon_r=2.25$ (polietileno) y $Z_0=50\ \Omega$ necesita $\ln(b/a)=50\sqrt{2.25}/60=1.25$, es decir, $b/a=e^{1.25}\approx3.49$.
:::

[[lab coaxial | La línea coaxial: de la geometría al circuito]]

### 2.4.3 Método de la perturbación

Es un método muy usado para calcular la atenuación **directamente desde los campos**, sin pasar por los parámetros primarios (y da exactamente el mismo resultado).

Sin reflexiones, la potencia que fluye por la línea se atenúa exponencialmente, $P\propto|E|^2$:

$$ P(z)=P(0)\,e^{-2\alpha z} $$ (129)

Las pérdidas por unidad de longitud son la variación de la potencia con la distancia:

$$! P_{loss}=-\frac{\partial P}{\partial z}=2\alpha P(z)\ \Longrightarrow\ \alpha=\frac{P_{loss}}{2P_0} $$ (130)

Para el coaxial, la potencia transportada es

$$ P_0=\frac12\mathrm{Re}\int_S\vec E\times\vec H^*\cdot d\vec s=\frac{V_0^2}{2Z_0} $$ (131)

como era de esperar por teoría de circuitos. Las pérdidas en los conductores, integrando en 1 m de línea el campo magnético tangencial sobre las superficies de los dos conductores:

$$ P_{lc}=\frac{R_s}{2}\oint|\vec H_t|^2ds=\frac{R_s}{2}\left[\int_0^1\!\!dz\int_0^{2\pi}|H_\phi(a)|^2a\,d\phi+\int_0^1\!\!dz\int_0^{2\pi}|H_\phi(b)|^2b\,d\phi\right]=\frac{R_sV_0^2}{4\pi Z_0^2}\left(\frac1a+\frac1b\right) $$ (132)

y en el dieléctrico, integrando el campo eléctrico en el volumen:

$$ P_{ld}=\frac{\omega\varepsilon''}{2}\int_V|\vec E|^2dv=\frac{\pi\omega\varepsilon''}{\ln(b/a)}V_0^2 $$ (133)

Dividiendo $P_{lc}+P_{ld}$ entre $2P_0$ se obtienen exactamente (126) y (127).

:::key
Dos caminos para la atenuación: **parámetros primarios** ($\alpha=\frac12(R/Z_0+GZ_0)$) o **perturbación** ($\alpha=P_{loss}/2P_0$). Y para cualquier modo TEM, la parte del dieléctrico es simplemente $\alpha_d=\frac12k\tan\delta$.
:::
