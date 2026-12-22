## 1.4 Línea de transmisión sin pérdidas

En el apartado anterior obtuvimos las ecuaciones del telegrafista y su solución general, que contiene las pérdidas: por eso $Z_0$ y $\gamma$ son en general complejos. Ahora particularizamos al caso **sin pérdidas**. Es una idealización, pero muy útil cuando solo interesa el efecto de la propagación, y las líneas se fabrican con materiales de bajas pérdidas.

Sin pérdidas, $R=G=0$ (recuerda: $R$ modela las pérdidas en los conductores y $G$ las del dieléctrico). La constante de propagación queda

$$ \gamma=\sqrt{(0+j\omega L)(0+j\omega C)}=j\omega\sqrt{LC} $$ (27)

$$! \alpha=0,\qquad \beta=\omega\sqrt{LC} $$ (28)

Lógico: $\alpha$ representa las pérdidas, así que sin pérdidas es cero y la constante de propagación es **imaginaria pura**. La impedancia característica es **real**:

$$! Z_0=\sqrt{\frac{L}{C}} $$ (29)

y las ondas de tensión y corriente

$$! V(z)=V_0^+e^{-j\beta z}+V_0^-e^{j\beta z},\qquad I(z)=\frac{V_0^+}{Z_0}e^{-j\beta z}-\frac{V_0^-}{Z_0}e^{j\beta z} $$ (30)

con un factor de propagación imaginario puro. La velocidad de fase y la longitud de onda dependen solo de $L$ y $C$:

$$! v_p=\frac{\omega}{\beta}=\frac{1}{\sqrt{LC}}=\frac{1}{Z_0C},\qquad \lambda=\frac{2\pi}{\beta}=\frac{2\pi}{\omega\sqrt{LC}} $$ (31–32)

La longitud de onda de una señal **cambia al propagarse por una línea**, según la frecuencia y según la propia línea.

:::ex
Un coaxial tiene $L=288.67$ nH/m y $C=115.47$ pF/m (los datos del examen de enero de 2016). Entonces $Z_0=\sqrt{L/C}=\sqrt{2500}=50\ \Omega$ y $v_p=1/\sqrt{LC}=1/\sqrt{3.333\cdot10^{-17}}=1.73\cdot10^8$ m/s, es decir, $v_p=c/\sqrt3$: su dieléctrico tiene $\varepsilon_r=3$.
:::

### 1.4.1 Líneas de transmisión de bajas pérdidas

En la mayoría de casos las líneas **no son ideales**: los conductores tienen conductividad finita y los dieléctricos, pérdidas. Pero como al construirlas se busca precisamente que no las haya, las pérdidas suelen ser **pequeñas**: $R$ y $G$ pequeñas, pero no despreciables.

Reordenamos (13) sacando factor común $j\omega L\cdot j\omega C$:

$$ \gamma=\sqrt{j\omega L\,j\omega C\left(1+\frac{R}{j\omega L}\right)\left(1+\frac{G}{j\omega C}\right)}=j\omega\sqrt{LC}\sqrt{1-j\left(\frac{R}{\omega L}+\frac{G}{\omega C}\right)-\frac{RG}{\omega^2LC}} $$ (33)

Bajas pérdidas significa

$$ R\ll\omega L,\qquad G\ll\omega C\ \Longrightarrow\ RG\ll\omega^2LC $$ (34–36)

así que el término $\frac{RG}{\omega^2LC}$ es despreciable frente a los otros dos (37):

$$ \gamma\simeq j\omega\sqrt{LC}\sqrt{1-j\left(\frac{R}{\omega L}+\frac{G}{\omega C}\right)} $$ (38)

El término imaginario de la raíz es pequeño, así que usamos de nuevo Taylor, $\sqrt{1-x}\simeq1-\frac x2$:

$$ \gamma\simeq j\omega\sqrt{LC}\left[1-\frac j2\left(\frac{R}{\omega L}+\frac{G}{\omega C}\right)\right]=\frac12\left(R\sqrt{\frac CL}+G\sqrt{\frac LC}\right)+j\omega\sqrt{LC} $$ (39)

La constante de fase es la misma que sin pérdidas y la atenuación, en función de $Z_0$:

$$! \beta=\mathrm{Im}[\gamma]\simeq\omega\sqrt{LC},\qquad \alpha=\frac12\left(R\sqrt{\frac CL}+G\sqrt{\frac LC}\right)=\frac12\left(\frac{R}{Z_0}+GZ_0\right)\ \text{Np/m} $$ (40–41)

La atenuación depende solo de los parámetros que modelan las pérdidas. Hay un **compromiso**: si aumenta $Z_0$, disminuyen las pérdidas de los conductores ($R/Z_0$) pero aumentan las del dieléctrico ($GZ_0$). Por ejemplo, si aumentamos el diámetro exterior de un coaxial, su capacidad disminuye y su impedancia aumenta, lo que magnifica las pérdidas del dieléctrico.

[[lab propagacion | Propagación en la línea: γ, Z₀ y pérdidas]]

:::tip
Para pasar de Np a dB: $\alpha[\text{dB/m}]=8.686\,\alpha[\text{Np/m}]$. La potencia decae como $e^{-2\alpha z}$, de modo que tras una longitud $\ell$ la atenuación es $8.686\,\alpha\ell$ dB.
:::
