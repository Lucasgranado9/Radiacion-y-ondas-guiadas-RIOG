## 2.2 Modos guiados y modos en corte

La relación de dispersión $\beta_{mn}=\sqrt{k^2-k_c^2}$ da una constante de fase **real** solo si

$$! \omega^2\mu\varepsilon>\left(\frac{m\pi}{a}\right)^2+\left(\frac{n\pi}{b}\right)^2 $$ (52)

lo que ocurre para un número **finito** de valores de $m$ y $n$. Si no se cumple, $\beta$ es imaginaria pura y el término de propagación se convierte en una exponencial real, un término de **atenuación**:

$$ e^{-j\beta z}\ \longrightarrow\ e^{-\alpha z} $$

El modo es **evanescente**: no hay onda que se propague, sino un campo que se amortigua rápidamente en $z$.

:::def
Para cada modo $(m,n)$ hay una frecuencia mínima por debajo de la cual deja de propagarse: la **frecuencia de corte**. Por debajo de ella el modo está **en corte**; por encima es un **modo guiado**.
:::

Igualando en (52):

$$! f_{c,mn}=\frac{1}{2\pi\sqrt{\mu\varepsilon}}\sqrt{\left(\frac{m\pi}{a}\right)^2+\left(\frac{n\pi}{b}\right)^2}=\frac{1}{2\sqrt{\mu\varepsilon}}\sqrt{\left(\frac ma\right)^2+\left(\frac nb\right)^2} $$ (53)

#### Longitud de onda y velocidades en la guía

La **longitud de onda en la guía** es la distancia entre dos planos de fase consecutivos. Los modos son ondas planas **no uniformes**, y su longitud de onda es **mayor** que la de una onda plana en el mismo medio:

$$! \lambda_g=\frac{2\pi}{\beta_{mn}}=\frac{\lambda}{\sqrt{1-\left(f_{c,mn}/f\right)^2}}>\frac{2\pi}{k}=\lambda $$ (54)

La **velocidad de fase** es mayor que la de la luz en el medio, y la **velocidad de grupo** (la de la energía), menor:

$$! v_p=\frac{\omega}{\beta}>\frac{\omega}{k}=\frac{1}{\sqrt{\mu\varepsilon}},\qquad v_g=\frac{d\omega}{d\beta}=\frac{1}{\sqrt{\mu\varepsilon}}\sqrt{1-\left(\frac{\omega_c}{\omega}\right)^2} $$ (55–56)

con $v_pv_g=1/(\mu\varepsilon)$.

#### Modo dominante

El modo con la frecuencia de corte más baja es el **modo dominante**. Con $a>b$ es el **TE$_{10}$** ($m=1$, $n=0$):

$$! f_{c,10}=\frac{1}{2a\sqrt{\mu\varepsilon}}=\frac{c}{2a}\ \ (\text{guía de aire}) $$ (57)

En los TM no existen TM$_{00}$, TM$_{01}$ ni TM$_{10}$: el primero es el **TM$_{11}$**,

$$ f_{c,11}=\frac{1}{2\pi\sqrt{\mu\varepsilon}}\sqrt{\left(\frac\pi a\right)^2+\left(\frac\pi b\right)^2} $$ (58)

La constante de propagación en función de la frecuencia es

$$! \gamma=\sqrt{k_c^2-k^2}=j\beta(\omega)=j\omega\sqrt{\mu\varepsilon}\sqrt{1-\left(\frac{\omega_c}{\omega}\right)^2} $$ (59)

Por debajo del corte $\gamma$ es **real** (no hay propagación); por encima, **imaginaria** (hay propagación).

[[fig p197_98 sm | <b>Figura 3.</b> Constante de fase β frente a la frecuencia para varios modos con cortes ω<sub>c1</sub> < ω<sub>c2</sub> < ω<sub>c3</sub> < ω<sub>c4</sub>. Todas las curvas tienden a la recta de la onda plana, tg θ = 1/√(με).]]

Si la fuente excita la frecuencia de la línea discontinua, se propagan los modos 1, 2 y 3 pero no el 4. La energía se reparte entre tres modos que viajan con **velocidades de fase distintas** (el medio es dispersivo): la señal se **distorsiona**. Por eso las guías se usan en la banda en la que **solo se propaga el modo dominante**.

#### Ejemplo: guía WR‑90

Una guía rectangular de aire con $a=2.286$ cm y $b=1.016$ cm (la WR‑90 de la banda X) tiene estas frecuencias de corte:

| Modo | $f_c$ (GHz) |
|---|---|
| TE$_{10}$ | 6.562 |
| TE$_{20}$ | 13.123 |
| TE$_{01}$ | 14.764 |
| TE$_{11}$, TM$_{11}$ | 16.156 |
| TE$_{21}$, TM$_{21}$ | 19.756 |
| TE$_{12}$, TM$_{12}$ | 30.248 |

<p class="note"><b>Tabla 1.</b> Frecuencias de corte de los primeros modos. (En el PDF el valor de b aparece como 1.1016 cm y la última fila como TE₂₁/TM₂₁; los valores de la tabla corresponden a b = 1.016 cm y la última fila es TE₁₂/TM₁₂.)</p>

Así, entre 6.56 y 13.12 GHz solo se propaga el TE$_{10}$: la guía es **monomodo**. Las dimensiones de las guías están normalizadas para trabajar con el TE$_{10}$:

| WR | WG | Banda (GHz) | Dimensiones internas (pulgadas) |
|---|---|---|---|
| WR340 | WG9A | 2.20–3.30 | 3.400 × 1.700 |
| WR284 | WG10 | 2.60–3.95 | 2.840 × 1.340 |
| WR229 | WG11A | 3.30–4.90 | 2.290 × 1.150 |
| WR187 | WG12 | 3.95–5.85 | 1.872 × 0.872 |
| WR159 | WG13 | 4.90–7.05 | 1.590 × 0.795 |
| WR137 | WG14 | 5.85–8.20 | 1.372 × 0.622 |
| WR112 | WG15 | 7.05–10.00 | 1.122 × 0.497 |
| WR90 | WG16 | 8.2–12.4 | 0.900 × 0.400 |
| WR75 | WG17 | 10.0–15.0 | 0.750 × 0.375 |
| WR62 | WG18 | 12.4–18.0 | 0.622 × 0.311 |
| WR51 | WG19 | 15.0–22.0 | 0.510 × 0.255 |
| WR42 | WG20 | 18.0–26.5 | 0.420 × 0.170 |
| WR28 | WG22 | 26.5–40.0 | 0.280 × 0.140 |
| WR22 | WG23 | 33–50 | 0.224 × 0.112 |
| WR19 | WG24 | 40–60 | 0.188 × 0.094 |
| WR15 | WG25 | 50–75 | 0.148 × 0.074 |

<p class="note"><b>Tabla 2.</b> Guías rectangulares normalizadas. La banda de uso empieza algo por encima del corte del TE₁₀ y acaba antes del corte del siguiente modo.</p>

[[fig p199_102 | <b>Figura 4.</b> Líneas de campo de los primeros modos de la guía rectangular.]]

[[lab dispersion | Modos guiados, modos en corte y dispersión]]

:::tip
Recetario de la guía rectangular: $f_c=\frac{c}{2}\sqrt{(m/a)^2+(n/b)^2}$ (con aire), $\beta=k\sqrt{1-(f_c/f)^2}$, $\lambda_g=\lambda/\sqrt{1-(f_c/f)^2}$, $Z_{TE}=\eta\,\lambda_g/\lambda$. Si te piden la banda monomodo, es $[f_{c,10},\ \min(f_{c,20},f_{c,01})]$.
:::
