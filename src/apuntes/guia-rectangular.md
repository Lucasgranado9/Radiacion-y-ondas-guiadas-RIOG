## 2. Guía de ondas de sección rectangular

Una guía de paredes conductoras con sección rectangular de dimensiones $a\times b$ (normalmente $a>b$).

[[fig p191_97 sm | <b>Figura 2.</b> Guía rectangular de paredes conductoras, de sección a × b, con propagación en z.]]

Buscamos modos del tipo $\vec E=\vec E(x,y)e^{-j\beta z}$, $\vec H=\vec H(x,y)e^{-j\beta z}$ (34–35), que cumplen

$$ \nabla_t^2\vec E+k_c^2\vec E=0,\qquad \nabla_t^2\vec H+k_c^2\vec H=0,\qquad k_c^2=\omega^2\mu\varepsilon-\beta^2 $$ (36–37)

### 2.1.1 Modos TM

En los modos TM, $H_z=0$, y resolvemos para $E_z$ por **separación de variables**:

$$ E_z(x,y)=X(x)\,Y(y)\ \Longrightarrow\ \frac{1}{X}\frac{d^2X}{dx^2}+\frac{1}{Y}\frac{d^2Y}{dy^2}+k_c^2=0 $$ (38–39)

Cada término depende de una sola variable, así que cada uno es una constante:

$$ \frac{1}{X}\frac{d^2X}{dx^2}+k_x^2=0,\qquad \frac{1}{Y}\frac{d^2Y}{dy^2}+k_y^2=0,\qquad k_c^2=k_x^2+k_y^2 $$ (40–41)

con solución general

$$ E_z(x,y)=\left[A\cos(k_xx)+B\sin(k_xx)\right]\left[C\cos(k_yy)+D\sin(k_yy)\right] $$ (42)

**Condiciones de contorno.** $E_z$ es tangencial a las cuatro paredes y debe anularse en ellas (dentro del conductor el campo es nulo):

$$ E_z\big|_{x=0,\,x=a}=0\ \Rightarrow\ A=0,\ k_x=\frac{m\pi}{a};\qquad E_z\big|_{y=0,\,y=b}=0\ \Rightarrow\ C=0,\ k_y=\frac{n\pi}{b} $$ (43)

con $m,n=1,2,\dots$ El modo genérico **TM$_{mn}$** es

$$! E_z(x,y)=A_{mn}\sin\left(\frac{m\pi x}{a}\right)\sin\left(\frac{n\pi y}{b}\right) $$ (44)

y los campos transversales salen de (25)–(28). La **relación de dispersión** de la guía liga la constante de fase de cada modo con la frecuencia:

$$! \beta_{mn}=\sqrt{k^2-k_c^2}=\sqrt{k^2-\left(\frac{m\pi}{a}\right)^2-\left(\frac{n\pi}{b}\right)^2} $$ (45)

y la impedancia de onda de los modos TM es

$$! Z_{TM}=\frac{E_x}{H_y}=-\frac{E_y}{H_x}=\frac{\beta}{k}\,\eta $$

### 2.1.2 Modos TE

En los modos TE, $E_z=0$, y resolvemos para $H_z$ con la misma solución general:

$$ H_z(x,y)=\left[A\cos(k_xx)+B\sin(k_xx)\right]\left[C\cos(k_yy)+D\sin(k_yy)\right] $$ (46)

Ahora no podemos imponer la condición sobre $H_z$ (la continuidad del campo magnético tangencial involucra la corriente superficial). Usamos la del **campo eléctrico tangencial**, que debe anularse en las paredes. Con (27) y (28) y $E_z=0$:

$$ E_x=\frac{-j\omega\mu}{k_c^2}k_y\left[A\cos k_xx+B\sin k_xx\right]\left[-C\sin k_yy+D\cos k_yy\right] $$ (47)

$$ E_y=\frac{-j\omega\mu}{k_c^2}k_x\left[-A\sin k_xx+B\cos k_xx\right]\left[C\cos k_yy+D\sin k_yy\right] $$ (48)

$$ E_x\big|_{y=0,\,y=b}=0\ \Rightarrow\ D=0,\ k_y=\frac{n\pi}{b};\qquad E_y\big|_{x=0,\,x=a}=0\ \Rightarrow\ B=0,\ k_x=\frac{m\pi}{a} $$ (49)

con $m,n=0,1,2,\dots$ (pero no los dos cero). El modo genérico **TE$_{mn}$** es

$$! H_z(x,y)=A_{mn}\cos\left(\frac{m\pi x}{a}\right)\cos\left(\frac{n\pi y}{b}\right) $$ (50)

con la **misma relación de dispersión**,

$$ \beta_{mn}=\sqrt{k^2-\left(\frac{m\pi}{a}\right)^2-\left(\frac{n\pi}{b}\right)^2} $$ (51)

y la impedancia de onda de los modos TE:

$$! Z_{TE}=\frac{E_x}{H_y}=-\frac{E_y}{H_x}=\frac{k}{\beta}\,\eta=\frac{\omega\mu}{\beta} $$

:::key
TE y TM comparten la misma $k_c=\sqrt{(m\pi/a)^2+(n\pi/b)^2}$ y, por tanto, la misma frecuencia de corte para cada par $(m,n)$. La diferencia está en los índices permitidos: en **TM** $m,n\geq1$ (los senos de $E_z$ no pueden anularse); en **TE** pueden ser 0, salvo los dos a la vez. Por eso existe el TE$_{10}$, pero no el TM$_{10}$.
:::

[[lab rectangular | Guía rectangular: modos TE y TM en 3D]]

:::tip
Para escribir los campos de un modo en un examen: parte de $H_z$ (TE) o $E_z$ (TM) con sus cosenos o senos, aplica (25)–(28) y simplifica. Comprueba siempre que el campo eléctrico tangencial se anula en las paredes.
:::
