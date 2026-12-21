## 1.6 Flujo de potencia

Ya sabemos cómo se comportan la onda, la impedancia y el coeficiente de reflexión a lo largo de la línea. Falta una pregunta fundamental: **¿qué potencia fluye por la línea?**

La potencia media es la parte real del producto de la tensión por el conjugado de la corriente:

$$! P(z)=\frac12\,\mathrm{Re}\left[V(z)\,I^*(z)\right] $$ (63)

El factor ½ viene de la variación sinusoidal que la notación fasorial no muestra (el valor medio de un $\cos^2$). Sustituyendo la tensión y la corriente de la línea cargada (50):

$$ P(z)=\frac12\frac{|V_0^+|^2}{Z_0}\,\mathrm{Re}\left[1+\Gamma e^{j2\beta z}-\Gamma^*e^{-j2\beta z}-|\Gamma|^2\right] $$ (64)

Como $A-A^*=2j\,\mathrm{Im}(A)$, el término central es imaginario puro:

$$ P(z)=\frac12\frac{|V_0^+|^2}{Z_0}\,\mathrm{Re}\left[1+2j\,\mathrm{Im}\left(\Gamma e^{j2\beta z}\right)-|\Gamma|^2\right] $$ (65)

y la potencia es

$$! P=\frac12\frac{|V_0^+|^2}{Z_0}\left(1-|\Gamma|^2\right)=\underbrace{\frac12\frac{|V_0^+|^2}{Z_0}}_{P^+}-\underbrace{\frac12\frac{|V_0^-|^2}{Z_0}}_{P^-} $$ (66–67)

:::key
La potencia es **constante en cualquier punto** de una línea sin pérdidas, y es la potencia incidente menos la reflejada: $P=P^+(1-|\Gamma|^2)$. La fracción $|\Gamma|^2$ de la potencia incidente vuelve hacia el generador.
:::

Cuando la carga no está adaptada, no toda la potencia disponible llega a la carga. Se habla de **pérdidas de retorno** (*return loss*), que en decibelios son

$$! RL=-20\log_{10}|\Gamma|\ \ [\text{dB}] $$ (68)

Se etiquetan en dB para indicar que se ha aplicado la escala logarítmica a un factor sin unidades.

- **Carga adaptada**: $\Gamma=0$, $RL\to\infty$. La tensión tiene amplitud constante en la línea y toda la potencia incidente se disipa en la carga.
- **Reflexión total** (corto, abierto o carga reactiva pura): $|\Gamma|=1$, $RL=0$ dB y no llega potencia a la carga.

:::ex
Con $|\Gamma|=0.2$: se refleja el $|\Gamma|^2=4\,\%$ de la potencia, $RL=-20\log_{10}0.2=14$ dB y $S=1.2/0.8=1.5$. Con $|\Gamma|=0.5$: se refleja el 25 %, $RL=6$ dB y $S=3$.
:::

Las pérdidas de retorno se relacionan con las **pérdidas por desadaptación** (*mismatch loss*), que miden la potencia que no llega a la carga: $ML=-10\log_{10}(1-|\Gamma|^2)$ dB.

[[lab potencia_lt | Flujo de potencia y pérdidas de retorno]]
