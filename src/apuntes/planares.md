## 2. Geometrías de la línea de transmisión

La teoría de la línea vale para cualquier estructura de dos conductores. En la práctica, la mayoría de circuitos de RF y microondas usan **líneas planares**, fabricadas por fotolitografía sobre un sustrato dieléctrico. Veremos la stripline y la microstrip, con expresiones cerradas para **analizarlas** (de la geometría a $Z_0$) y **diseñarlas** (de $Z_0$ a la geometría).

### 2.1 Línea de transmisión planar: stripline

Una **stripline** es una pista metálica de anchura $W$ situada entre **dos planos de masa** separados una distancia $b$, con toda la región entre ellos rellena de un dieléctrico de permitividad $\varepsilon_r$. Se fabrica imprimiendo la pista sobre un sustrato de grosor $b/2$ y cerrándola con otro sustrato igual.

[[fig p164_77 | <b>Figura 11.</b> Geometría de la stripline y líneas de campo en su sección transversal.]]

Tiene dos conductores y un dieléctrico **homogéneo**, así que soporta propagación **TEM pura**, que es su modo normal de operación. Conocida la velocidad de fase del modo TEM:

$$! v_p=\frac{1}{\sqrt{\mu_0\varepsilon_0\varepsilon_r}}=\frac{c}{\sqrt{\varepsilon_r}},\qquad \beta=\sqrt{\varepsilon_r}\,k_0,\qquad Z_0=\sqrt{\frac LC}=\frac{1}{v_pC} $$ (90–91)

El análisis exacto es complicado, pero hay buenas aproximaciones. **Análisis** (de la geometría a $Z_0$):

$$! Z_0=\frac{30\pi}{\sqrt{\varepsilon_r}}\,\frac{b}{W_e+0.441\,b},\qquad \frac{W_e}{b}=\frac Wb-\begin{cases}0 & W/b>0.35\\(0.35-W/b)^2 & W/b<0.35\end{cases} $$ (92)

La impedancia **aumenta** cuando $W$ disminuye: una pista más estrecha reduce la capacidad con los planos de masa (piensa en un condensador de placas paralelas), y si $C$ baja, $Z_0=1/(v_pC)$ sube.

**Diseño** (de $Z_0$ a la geometría):

$$! \frac Wb=\begin{cases}x & \sqrt{\varepsilon_r}Z_0<120\\0.85-\sqrt{0.6-x} & \sqrt{\varepsilon_r}Z_0>120\end{cases},\qquad x=\frac{30\pi}{\sqrt{\varepsilon_r}Z_0}-0.441 $$ (93)

[[fig p165_78 | <b>Figura 12.</b> Impedancia característica de la stripline frente a la relación de aspecto W/b, para distintos ε<sub>r</sub>.]]

Para una relación de aspecto dada, $Z_0$ **disminuye** al aumentar $\varepsilon_r$; y para un $\varepsilon_r$ dado, disminuye al aumentar $W/b$ (más capacidad de placas paralelas).

#### Pérdidas y factor de calidad

Hay dos contribuciones: el dieléctrico y los conductores. A alta frecuencia la corriente circula por la superficie del conductor, con profundidad $\delta_s=\sqrt{2/\omega\mu\sigma}$ y **resistencia superficial**

$$ R_s=\frac{1}{\sigma\delta_s}=\sqrt{\frac{\omega\mu}{2\sigma}} $$

$$! \alpha=\alpha_c+\alpha_d,\qquad \alpha_d=\frac12\beta\tan\delta=\frac12k_0\sqrt{\varepsilon_r}\tan\delta\ \ [\text{Np/m}],\qquad \alpha_c\propto\frac{R_s}{Z_0}\left(\frac1b+\frac1W\right) $$ (94)

La expresión de $\alpha_d$ vale para **cualquier modo TEM**. El factor de calidad de una línea no dispersiva y su contribución del dieléctrico son

$$ Q=\frac{\beta}{2\alpha},\qquad Q_d=\frac{\beta}{2\alpha_d}=\frac{1}{\tan\delta} $$ (95–96)

La stripline está **blindada**: no tiene pérdidas por radiación.

### 2.2 Línea planar microstrip

La **microstrip** es la línea planar más popular, por su facilidad de fabricación y de integración con dispositivos activos y pasivos. Es «media stripline»: una pista de anchura $W$ impresa sobre una placa de dieléctrico de grosor $d$ y permitividad $\varepsilon_r$, con un plano de masa en la cara inferior. Tiene pérdidas por radiación, que se reducen con dieléctricos de alta permitividad.

[[fig p167_79 | <b>Figura 13.</b> Geometría de la microstrip y distribución de los campos en su sección transversal.]]

El campo eléctrico va de la pista a masa, con el **desbordamiento** (*fringing*) típico en los bordes, que se reduce con dieléctricos de $\varepsilon_r$ alta. El campo magnético forma círculos alrededor de la pista, perpendicular al eléctrico.

En una aproximación sencilla de placas paralelas, los parámetros primarios son:

| | Expresión | |
|---|---|---|
| $L$ | $\dfrac{\mu d}{W}$ | (97) |
| $C$ | $\dfrac{\varepsilon W}{d}$ | (98) |
| $R$ | $\dfrac{2R_s}{W}$ | (99) |
| $G$ | $\dfrac{\omega\varepsilon''W}{d}$ | (100) |

<p class="note"><b>Tabla 1.</b> Elementos del modelo de la microstrip (aproximación de placas paralelas).</p>

La capacidad (98) es la de un condensador de placas paralelas por unidad de longitud (aparece $W$ en lugar del área): si $W$ aumenta, $C$ aumenta y $L$ disminuye; si el sustrato es más grueso, $C$ disminuye.

#### Medio inhomogéneo: permitividad efectiva

El dieléctrico **no rellena** la región por encima del sustrato: parte del campo viaja por el dieléctrico y parte por el **aire**. La microstrip **no puede soportar TEM puro**, porque la velocidad de fase en el dieléctrico ($c/\sqrt{\varepsilon_r}$) y en el aire ($c$) son distintas y no hay forma de que la onda mantenga la fase. Se habla de modo **quasi‑TEM**.

Como el sustrato es muy delgado ($d\ll\lambda$), los campos se aproximan por sus soluciones estáticas: toda la estructura se sustituye por un medio homogéneo de **permitividad relativa efectiva** $\varepsilon_e$, con $1<\varepsilon_e<\varepsilon_r$. Es la **aproximación cuasiestática**:

$$! v_p=\frac{c}{\sqrt{\varepsilon_e}},\qquad \beta=\sqrt{\varepsilon_e}\,k_0,\qquad \lambda_g=\frac{\lambda_0}{\sqrt{\varepsilon_e}} $$ (101)

$$! \varepsilon_e=\frac{C}{C_0}=\frac{\varepsilon_r+1}{2}+\frac{\varepsilon_r-1}{2}\,\frac{1}{\sqrt{1+12d/W}} $$ (102)

donde $C$ es la capacidad con el dieléctrico real y $C_0$ la que tendría en el vacío.

#### Análisis y diseño

Las expresiones (103) y (104) relacionan la geometría con la impedancia característica. **No hay que memorizarlas, pero sí saber usarlas**: las pistas de un circuito de alta frecuencia deben cumplir estas relaciones de aspecto. Son aproximaciones con precisión suficiente.

**Análisis** (de $W/d$ a $Z_0$):

$$! Z_0=\begin{cases}\dfrac{60}{\sqrt{\varepsilon_e}}\ln\left(\dfrac{8d}{W}+\dfrac{W}{4d}\right) & W/d\leq1\\[10pt]\dfrac{120\pi}{\sqrt{\varepsilon_e}\left[W/d+1.393+0.667\ln(W/d+1.444)\right]} & W/d\geq1\end{cases} $$ (103)

**Diseño** (de $Z_0$ a $W/d$):

$$! \frac Wd=\begin{cases}\dfrac{8e^A}{e^{2A}-2} & W/d<2\\[10pt]\dfrac2\pi\left[B-1-\ln(2B-1)+\dfrac{\varepsilon_r-1}{2\varepsilon_r}\left(\ln(B-1)+0.39-\dfrac{0.61}{\varepsilon_r}\right)\right] & W/d>2\end{cases} $$ (104)

$$ A=\frac{Z_0}{60}\sqrt{\frac{\varepsilon_r+1}{2}}+\frac{\varepsilon_r-1}{\varepsilon_r+1}\left(0.23+\frac{0.11}{\varepsilon_r}\right),\qquad B=\frac{377\pi}{2Z_0\sqrt{\varepsilon_r}} $$

[[fig p170_81 | <b>Figura 14.</b> Impedancia característica de la microstrip frente a W/d, para distintos ε<sub>r</sub>.]]

:::tip
Para diseñar: calcula $W/d$ con la fórmula de $W/d<2$; si sale menor que 2, ya está; si no, usa la de $W/d>2$. Después calcula $\varepsilon_e$ con (102) y la longitud física de un tramo con $\lambda_g=\lambda_0/\sqrt{\varepsilon_e}$. Una línea de 50 Ω en FR4 ($\varepsilon_r\approx4.4$) tiene $W/d\approx1.9$.
:::

[[lab microstrip | Diseño de microstrip y stripline]]

#### Pérdidas en la microstrip

Las pérdidas vienen del dieléctrico y de los conductores; en la mayoría de sustratos comerciales **dominan las de los conductores**:

$$ \alpha=\alpha_d+\alpha_c $$ (105)

$$ \alpha_d=\frac{\pi\varepsilon_r}{\lambda_g\varepsilon_{re}}\,q\tan\delta\ \ [\text{Np/m}],\qquad q=\frac{\varepsilon_{re}-1}{\varepsilon_r-1},\qquad \alpha_c=\frac{R_s}{Z_0W}\ \ [\text{Np/m}] $$

donde $q$ es el **factor de relleno**, que tiene en cuenta que parte del campo va por el aire, y $R_s=\sqrt{\omega\mu_0/2\sigma}$ es la resistencia superficial del conductor.

#### Factor de calidad de un resonador microstrip

En resonadores conviene ver el factor de calidad como la relación entre la energía almacenada y la que se pierde, incluida la que se **radia**. El factor de calidad total combina el de los conductores, el del dieléctrico y el de radiación:

$$! \frac{1}{Q_t}=\frac{1}{Q_c}+\frac{1}{Q_d}+\frac{1}{Q_r} $$ (106)

Para $\varepsilon_r$ grande, con $(\varepsilon_r-1)/\varepsilon_r\approx1$:

$$ Q_r=\frac{3\varepsilon_{eff}Z_0\lambda_0^2}{32\eta_0h^2} $$ (107)

con $h$ el grosor del sustrato. Hay compromisos de diseño:

- **Sustrato más grueso**: aumenta el factor de calidad intrínseco $Q_0$ pero disminuye el de radiación $Q_r$. En sustratos delgados manda $Q_0$; en gruesos, $Q_r$.
- **Pista más ancha** (impedancia más baja): $Q_r$ disminuye y $Q_0$ aumenta. Con pistas anchas manda la radiación; con pistas estrechas (impedancias altas), el factor intrínseco.

[[fig p172_82 | <b>Figura 15.</b> Geometrías planares y sus campos: (a) microstrip, (c) línea de ranura (slot).]]

[[fig p172_83 | (b) stripline, (d) línea coplanar.]]

[[lab geometrias | Geometrías de línea: campos en la sección]]
