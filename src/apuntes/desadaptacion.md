## 1.8 Desadaptación de carga y generador

Hasta ahora suponíamos un generador **adaptado**, sin reflexiones en él. Consideramos ahora el caso general: un generador de tensión $V_g$ e impedancia interna $Z_g$ y una carga $Z_L$, ambas en general **complejas**, unidas por una línea de impedancia $Z_0$, constante de fase $\beta$ y longitud $l$.

[[fig p162_76 sm | Generador (V<sub>g</sub>, Z<sub>g</sub>), línea (Z₀, β) y carga Z<sub>L</sub>. En la entrada se ve la impedancia Z<sub>in</sub> y el coeficiente Γ<sub>in</sub>; en la carga, Γ<sub>L</sub>.]]

La onda de tensión en la línea es

$$ V(z)=V_0^+\left[e^{-j\beta z}+\Gamma_Le^{j\beta z}\right] $$ (82)

En la entrada ($z=-l$) la tensión tiene que coincidir con el **divisor de tensión** entre $Z_g$ y $Z_{in}$:

$$! V(-l)=V_g\frac{Z_{in}}{Z_g+Z_{in}}=V_0^+\left(e^{j\beta l}+\Gamma_Le^{-j\beta l}\right)=V_0^+e^{j\beta l}\left(1+\Gamma_{in}\right) $$ (83)

lo que da la amplitud de la onda progresiva en función del generador.

#### Potencia entregada a la carga

En una línea sin pérdidas, la potencia que entra en la línea es la que llega a la carga:

$$! P_{carga}=\frac12\mathrm{Re}\left[|I_{in}|^2Z_{in}\right]=\frac12\frac{|V_g|^2}{|Z_{in}+Z_g|^2}\mathrm{Re}[Z_{in}] $$ (84)

Con impedancias del tipo $Z=R+jX$:

$$ P_{carga}=\frac12|V_g|^2\frac{R_{in}}{(R_{in}+R_g)^2+(X_{in}+X_g)^2} $$ (85)

Tres casos:

**Carga adaptada** ($Z_L=Z_0$, luego $Z_{in}=Z_0$):

$$ P_{carga}=\frac12|V_g|^2\frac{Z_0}{(Z_0+R_g)^2+X_g^2} $$ (86)

**Fuente adaptada** (se eligen la longitud y $Z_0$ para que $Z_{in}=Z_g$):

$$ P_{carga}=\frac12|V_g|^2\frac{R_g}{4\left(R_g^2+X_g^2\right)} $$ (87)

No hay reflexión en el generador, pero puede haber onda estacionaria en la línea, creada en la carga.

**Adaptación conjugada.** Con $Z_g$ fija, ¿qué $Z_{in}$ maximiza la potencia? Derivando (85) respecto a $R_{in}$ y $X_{in}$ se obtiene la condición de **adaptación conjugada**:

$$! Z_{in}=Z_g^*\ \Longleftrightarrow\ R_{in}=R_g,\quad X_{in}=-X_g $$ (88)

que da la **máxima transferencia de potencia**, la potencia disponible del generador:

$$! P_{max}=\frac12\frac{|V_g|^2}{4R_g}=\frac{|V_g|^2}{8R_g} $$ (89)

Físicamente, las reflexiones múltiples en la línea pueden sumarse en fase de forma que llegue a la carga **más potencia** que si no hubiera reflexiones. Si el generador es real ($X_g=0$), la adaptación conjugada se consigue adaptando el generador a la línea.

:::key
Ni diseñar para reflexión cero en la carga ($Z_L=Z_0$) ni la adaptación conjugada ($Z_{in}=Z_g^*$) dan necesariamente la mejor **eficiencia**. Con todo adaptado ($Z_g=Z_L=Z_0$) se entrega la potencia máxima, pero **solo la mitad** de la potencia del generador llega a la carga: la otra mitad se disipa en $Z_g$.
:::

[[lab desadaptacion | Desadaptación de carga y generador]]

:::ex
Un generador de $V_g=12$ V (tensión en circuito abierto) y $Z_g=50\ \Omega$ alimenta una carga adaptada a través de una línea de 50 Ω. La potencia en la carga es la máxima: $P=\frac{|V_g|^2}{8R_g}=\frac{144}{400}=0.36$ W.
:::

#### Complemento: reflexiones de un pulso en el tiempo

Lo visto en régimen sinusoidal tiene su versión en el dominio del tiempo. Un escalón o un pulso que viaja por la línea se refleja en cada discontinuidad con el coeficiente $\Gamma_L$ en la carga y $\Gamma_g=\frac{Z_g-Z_0}{Z_g+Z_0}$ en el generador, y las reflexiones van y vuelven con un retardo de $l/v_p$ por trayecto. Es el principio del **reflectómetro en el dominio del tiempo (TDR)**, que localiza averías en un cable midiendo cuándo vuelve el eco.

[[lab pulso | Reflexiones de un pulso en el tiempo (TDR)]]
