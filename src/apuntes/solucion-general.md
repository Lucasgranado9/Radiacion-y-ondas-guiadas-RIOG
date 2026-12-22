## 9. Solución general de onda plana

En el apartado 6 resolvimos la ecuación de onda unidimensional y en el 7 vimos el efecto de las pérdidas. Ahora estudiamos la solución para una onda que se propaga **en cualquier dirección del espacio**. En los apartados siguientes veremos que la onda almacena y transporta energía (el **vector de Poynting**, apartado 10) y estudiaremos su **polarización** (apartado 11): ¿por qué son mejores unas gafas de sol polarizadas? ¿por qué se usa un polarizador para fotografiar ciertas escenas?

### 9.1 Solución general de onda plana

En general la onda viaja en una dirección arbitraria y el campo depende de las tres coordenadas. En el espacio libre, la ecuación de Helmholtz para $\vec E$ es

$$ \nabla^2\vec E+\omega^2\mu_0\varepsilon_0\vec E=\frac{\partial^2\vec E}{\partial x^2}+\frac{\partial^2\vec E}{\partial y^2}+\frac{\partial^2\vec E}{\partial z^2}+k_0^2\vec E=0 $$ (110–111)

que, para cada componente rectangular $E_i$ ($i=x,y,z$), es

$$ \frac{\partial^2E_i}{\partial x^2}+\frac{\partial^2E_i}{\partial y^2}+\frac{\partial^2E_i}{\partial z^2}+k_0^2E_i=0 $$ (112)

Se resuelve por **separación de variables**: suponemos que la solución es producto de tres funciones, una por coordenada,

$$ E_x(x,y,z)=f(x)\,g(y)\,h(z) $$ (113)

Sustituyendo y dividiendo por $fgh$:

$$ \frac{f''}{f}+\frac{g''}{g}+\frac{h''}{h}+k_0^2=0 $$ (114)

Cada término depende de una sola variable (solo $f''/f$ depende de $x$), así que **cada uno debe ser una constante**:

$$ \frac{f''}{f}=-k_x^2,\qquad \frac{g''}{g}=-k_y^2,\qquad \frac{h''}{h}=-k_z^2,\qquad k_0^2=k_x^2+k_y^2+k_z^2 $$ (115–116)

La ecuación se ha separado en tres ecuaciones ordinarias, con soluciones del tipo $e^{\mp jk_xx}$ (el signo menos, onda hacia el sentido positivo). Eligiendo ondas que viajan en el sentido positivo:

$$ E_x=Ae^{-j(k_xx+k_yy+k_zz)},\qquad E_y=Be^{-j\vec k\cdot\vec r},\qquad E_z=Ce^{-j\vec k\cdot\vec r} $$ (117–118)

Definimos el **vector de propagación** (o vector de onda), que indica la dirección de propagación, y el vector de posición:

$$! \vec k=k_x\hat x+k_y\hat y+k_z\hat z=(k_x,k_y,k_z),\qquad |\vec k|=k_0=\sqrt{k_x^2+k_y^2+k_z^2}\ [\text{rad/m}],\qquad \vec r=(x,y,z) $$ (119–121)

Su módulo indica cuánto varía la fase de la onda por metro. La **solución general de onda plana** es

$$! \vec E=\vec E_0\,e^{-j\vec k\cdot\vec r}=\vec E_0\,e^{-j(k_xx+k_yy+k_zz)} $$ (122)

La amplitud $\vec E_0=A\hat x+B\hat y+C\hat z$ es un vector constante que no depende de la posición. Se suele escribir $\vec E_0=E_0\hat e$, con $\hat e$ el vector unitario de **orientación** (polarización) del campo y $E_0$ su módulo. La forma es la misma que en el caso unidimensional (64); solo cambia que el vector de propagación afecta a las tres direcciones.

El **vector unitario de propagación** se obtiene dividiendo $\vec k$ por su módulo:

$$! \hat k=\frac{\vec k}{|\vec k|}=\frac{\vec k}{\sqrt{k_x^2+k_y^2+k_z^2}}=\frac{\vec k}{k_0} $$ (123)

#### Transversalidad: la tríada E, H, k

Para que se cumpla la ley de Gauss en un medio sin cargas, $\nabla\cdot\vec E=0$, basta con que el campo sea **perpendicular** a la dirección de propagación:

$$ \nabla\cdot\vec E=\nabla\cdot\left(\vec E_0e^{-j\vec k\cdot\vec r}\right)=-j\vec k\cdot\vec E_0\,e^{-j\vec k\cdot\vec r}=0\ \Longrightarrow\ \vec k\cdot\vec E=0 $$

Del mismo modo, Gauss para el campo magnético da $\vec k\cdot\vec H=0$. Y con la ley de Faraday, como $\nabla\times\left(\vec E_0e^{-j\vec k\cdot\vec r}\right)=-j\vec k\times\vec E_0e^{-j\vec k\cdot\vec r}$:

$$! \nabla\times\vec E=-j\omega\mu_0\vec H\ \Longrightarrow\ \vec H=\frac{k_0}{\omega\mu_0}\hat k\times\vec E_0e^{-j\vec k\cdot\vec r}=\frac{1}{\eta_0}\,\hat k\times\vec E $$ (124, 126)

Los tres vectores $\vec E$, $\vec H$ y $\vec k$ son **perpendiculares dos a dos**, lo que se comprueba con los productos escalares:

$$ \vec E\cdot\vec H=0,\qquad \vec E\cdot\vec k=0,\qquad \vec H\cdot\vec k=0 $$ (125)

:::key
En una onda plana, la onda solo varía en la dirección de propagación y $\vec E$, $\vec H$ y $\vec k$ son perpendiculares entre sí y forman una **tríada a derechas**: $\vec H=\frac{1}{\eta}\hat k\times\vec E$ y $|\vec H|=|\vec E|/\eta$.
:::

**Regla de la mano derecha.** En (126): el dedo índice en la dirección de propagación $\hat k$, el dedo corazón en la de $\vec E$, y el pulgar apunta en la de $\vec H$. O bien: si giras $\vec E$ hacia $\vec H$ como si apretaras un tornillo, el tornillo avanza en la dirección de $\hat k$.

[[fig p061_29 sm | <b>Figura 18.</b> Regla de la mano derecha: dirección de propagación, campo E y campo H.]]

[[fig p062_30 sm | <b>Figura 19.</b> El campo eléctrico, el magnético y el vector de propagación son perpendiculares entre sí; $\hat e_1$ y $\hat e_2$ forman la base del plano transversal.]]

Girando $\hat k$ sobre $\hat e$ se obtiene $\hat h$, y girando $\hat h$ sobre $\hat k$ se obtiene $\hat e$. Basta con trabajar con los vectores unitarios, sin las exponenciales:

$$! \hat k=\hat e\times\hat h,\qquad \hat h=\hat k\times\hat e,\qquad \hat e=\hat h\times\hat k $$ (127)

Dados dos de los tres vectores, el tercero sale con la regla de la mano derecha o con (127). El producto vectorial en cartesianas es el determinante

$$ \vec a\times\vec b=\begin{vmatrix}\hat x&\hat y&\hat z\\a_x&a_y&a_z\\b_x&b_y&b_z\end{vmatrix} $$ (128)

[[lab direccion | Onda plana en una dirección cualquiera]]

#### Ejemplos

:::ex
**Ejemplo 3.** Dos ondas planas se propagan en $\hat z$:

$$ \vec E_1=\hat yE_0e^{j\pi/4}e^{-jkz},\qquad \vec E_2=(\hat x-\hat y)E_0e^{-j\pi/4}e^{-jkz} $$ (129)

Demuestra que su suma es una nueva onda plana. Sumando componente a componente:

$$ \vec E=E_0\left[\hat ye^{j\pi/4}+(\hat x-\hat y)e^{-j\pi/4}\right]e^{-jkz}=E_0\left[\hat xe^{-j\pi/4}+\hat y\left(e^{j\pi/4}-e^{-j\pi/4}\right)\right]e^{-jkz} $$ (130)

Con Euler, $e^{-j\pi/4}=\frac{\sqrt2}{2}-j\frac{\sqrt2}{2}$ y $e^{j\pi/4}-e^{-j\pi/4}=2j\sin\frac{\pi}{4}=j\sqrt2$ (131):

$$ \vec E=E_0\left[\frac{1}{\sqrt2}(1-j)\,\hat x+j\sqrt2\,\hat y\right]e^{-jkz} $$ (132)

El campo sigue siendo perpendicular a $\hat z$ (su producto escalar con $\hat k$ es cero): es una onda plana.
:::

:::ex
**Ejemplo 4.** Una onda plana uniforme tiene $\vec E=E_0(\hat x-j\hat y+j\hat z)\,e^{-j\sqrt8\pi(y+z)}$. Obtén el vector de propagación, el número de onda, la longitud de onda, el campo magnético y el campo instantáneo.

Comparando con $\vec E=\vec E_0e^{-j\vec k\cdot\vec r}$ (133): $\vec E_0=E_0(\hat x-j\hat y+j\hat z)$ (134), uniforme, y

$$ \vec k=\sqrt8\pi(0,1,1),\qquad k_0=|\vec k|=\sqrt{8\pi^2(1+1)}=\sqrt{16\pi^2}=4\pi\ \text{rad/m},\qquad \hat k=\left(0,\tfrac{1}{\sqrt2},\tfrac{1}{\sqrt2}\right) $$ (135–137)

$$ \lambda=\frac{2\pi}{k_0}=\frac{2\pi}{4\pi}=0.5\ \text{m} $$ (138)

El campo magnético, con (126):

$$ \hat k\times\vec E_0=\begin{vmatrix}\hat x&\hat y&\hat z\\0&\frac{1}{\sqrt2}&\frac{1}{\sqrt2}\\1&-j&j\end{vmatrix}=j\sqrt2\,\hat x+\frac{1}{\sqrt2}\hat y-\frac{1}{\sqrt2}\hat z $$

$$ \vec H=\frac{E_0}{\eta_0}\left(j\sqrt2\,\hat x+\frac{1}{\sqrt2}(\hat y-\hat z)\right)e^{-j\sqrt8\pi(y+z)} $$ (139–140)

Y el campo instantáneo, llamando $\varphi=\sqrt8\pi(y+z)$ y usando $\mathrm{Re}[-je^{j\theta}]=\sin\theta$:

$$ \vec{\mathcal E}=\mathrm{Re}\left[E_0(\hat x-j\hat y+j\hat z)e^{-j\varphi}e^{j\omega t}\right]=E_0\left[\hat x\cos(\omega t-\varphi)+\hat y\sin(\omega t-\varphi)-\hat z\sin(\omega t-\varphi)\right] $$ (141)
:::

:::ex
**Ejemplo 5.** ¿Es una solución de onda plana $\vec E=E_0\left((\sqrt2-j)\hat x+(\sqrt2-j)\hat y+\sqrt2\,\hat z\right)e^{-j\pi(x-y+z)}$?

Aunque lo parezca, hay que comprobar la perpendicularidad entre $\vec k$ y $\vec E$:

$$ \vec k\cdot\vec E\propto(1,-1,1)\cdot\left(\sqrt2-j,\ \sqrt2-j,\ \sqrt2\right)=\sqrt2\neq0 $$

No es una onda plana.
:::

:::tip
Receta para cualquier problema de onda plana: (1) lee $\vec k$ del exponente, (2) calcula $k_0=|\vec k|$, $\lambda=2\pi/k_0$ y $f=ck_0/2\pi$, (3) **comprueba** $\vec k\cdot\vec E_0=0$, (4) obtén $\vec H=\frac{1}{\eta}\hat k\times\vec E$.
:::
