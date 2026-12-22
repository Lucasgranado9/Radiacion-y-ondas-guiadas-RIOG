## 11. Polarización de ondas planas

Los campos eléctrico y magnético «vibran» en la dirección perpendicular al vector de propagación: en cada instante y en cada punto están en el plano perpendicular a $\vec k$.

Haz este ejercicio: dibuja $\vec k$ y su plano perpendicular, y luego $\vec E$ y $\vec H$ perpendiculares entre sí y a $\vec k$. Puedes dibujar **infinitos** pares que cumplan la condición: si giras $\vec E$ y $\vec H$ el mismo ángulo dentro de su plano, siguen siendo perpendiculares a $\vec k$. ¿Falta alguna restricción en la teoría? ¿Qué hace la naturaleza?

[[fig p062_30 sm | <b>Figura 22.</b> El campo eléctrico, el magnético y la dirección de propagación son perpendiculares; girando E y H en su plano la condición se sigue cumpliendo.]]

La teoría es correcta: **en la naturaleza se dan todas las opciones**. Dada una dirección de propagación, existen todos los pares de campos perpendiculares en el plano transversal. El plano que forman $\vec E$ y $\vec k$ se llama **plano de vibración**, y puede haber infinitos.

Pero no siempre es así: a veces se privilegia uno o algunos planos de vibración. Cuando la onda no vibra en todos los planos posibles decimos que está **polarizada**.

Un **polarizador** que deja pasar la componente horizontal del campo bloquea las componentes que no están alineadas con ella:

[[fig p073_34 | <b>Figura 23.</b> Un polarizador horizontal deja pasar la componente horizontal del campo eléctrico y bloquea la vertical.]]

El fenómeno también es natural. La luz sale del Sol vibrando en todos los planos, pero en la atmósfera se polariza parcialmente. En fotografía se usa el polarizador al revés: se orienta para **absorber** el plano en el que vibra la luz reflejada y eliminar brillos. Y las **gafas de sol polarizadas** dejan pasar un único plano de vibración, por lo que bloquean más luz que un simple cristal oscuro.

:::def
La **polarización** de una onda plana es la **orientación del vector campo eléctrico**, que puede ser fija o variar con el tiempo.
:::

En ingeniería la polarización tiene un gran interés práctico. Al captar energía de una onda de radiofrecuencia, la polarización condiciona la eficacia de la antena: una antena se puede diseñar para captar una polarización y no otra (**polarizaciones ortogonales**). Esto permite **reutilizar el espectro**: dos señales a la misma frecuencia no se interfieren si usan polarizaciones distintas. Es lo que hacen los satélites de televisión, que transmiten canales distintos en la misma frecuencia con polarizaciones diferentes.

### 11.1 Análisis de la polarización de una onda plana

En el apartado 9 pusimos $\vec E$, $\vec H$ y $\vec k$ sobre los ejes cartesianos, sin pérdida de generalidad: las propiedades físicas no dependen del sistema de coordenadas. Pero si la onda está polarizada en otra dirección, escribirla en cartesianas es muy engorroso. Es mucho más sencillo trabajar en una **base ortogonal** formada por $\hat k$ y dos vectores unitarios perpendiculares a él, $\hat e_1$ y $\hat e_2$, que siempre cumplen

$$! \hat k=\hat e_1\times\hat e_2 $$ (162)

[[fig p075_35 sm | <b>Figura 24.</b> Con $\hat k$ saliendo del papel (un punto en el círculo), la base se puede elegir de muchas formas (a, b): fijado $\hat e_1$, $\hat e_2$ queda determinado por ser perpendicular a $\hat e_1$ y a $\hat k$.]]

$\hat e_1$ y $\hat e_2$ son unitarios y ortogonales, y definen el plano perpendicular a $\hat k$ (un subespacio de dimensión 2 de $\mathbb R^3$). Los campos están en ese plano, así que siempre se escriben como **combinación lineal** de $\hat e_1$ y $\hat e_2$:

$$! \vec E(\vec r)=\left(\hat e_1E_{01}e^{j\phi_1}+\hat e_2E_{02}e^{j\phi_2}\right)e^{-j\vec k\cdot\vec r} $$ (163)

donde $E_{0i}$ y $\phi_i$ son el módulo y la fase de cada componente. La polarización se estudia solo para el campo eléctrico.

Usamos una propiedad básica: **dos ondas planas que viajan en la misma dirección forman una única onda plana**, cuyo campo es la suma vectorial de los dos:

$$ \left.\begin{aligned}\vec E_1&=\hat e_1E_{01}e^{j\phi_1}e^{-j\vec k\cdot\vec r}\\\vec E_2&=\hat e_2E_{02}e^{j\phi_2}e^{-j\vec k\cdot\vec r}\end{aligned}\right\}\ \Longrightarrow\ \vec E=\left(\hat e_1E_{01}e^{j\phi_1}+\hat e_2E_{02}e^{j\phi_2}\right)e^{-j\vec k\cdot\vec r} $$ (164)

y en el tiempo, $\vec{\mathcal E}(\vec r,t)=\hat e_1\mathcal E_{01}(\vec r,t)+\hat e_2\mathcal E_{02}(\vec r,t)$ (165). El tipo de polarización depende de la **diferencia de fase** y de las **amplitudes** de las dos componentes.

### 11.1.1 Polarización lineal

La polarización es **lineal** cuando las dos componentes están en fase o en contrafase:

$$! \phi_1-\phi_2=0,\ \pi $$ (166)

El campo eléctrico se mueve siempre sobre una **línea**.

- Si $E_{02}=0$ (o $E_{01}=0$), el campo está orientado según $\hat e_1$ (o $\hat e_2$).
- Si las dos amplitudes son distintas de cero, sigue siendo lineal pero **inclinada** un ángulo

$$ \varphi=\arctan\frac{E_{02}}{E_{01}} $$

respecto a $\hat e_1$.

[[fig p078_37 | <b>Figura 26.</b> En un plano fijo, el vector campo eléctrico oscila a lo largo de su eje de orientación: polarización lineal según un eje.]]

[[fig p078_38 | Con dos componentes en fase, el vector suma oscila sobre una recta inclinada: polarización lineal inclinada.]]

:::ex
**Ejemplo 7.** Analiza la polarización de $\vec E=\hat xE_0e^{-jkz}$ y de $\vec E=(\hat x+\hat y)E_0e^{-jkz}$.

- $\vec E=\hat xE_0e^{-jkz}$ es una única onda con **polarización lineal según $\hat x$**.
- $\vec E=(\hat x+\hat y)E_0e^{-jkz}$ es la suma de dos ondas orientadas en $\hat x$ y $\hat y$. Tomamos la base $\hat e_1=\hat x$, $\hat e_2=\hat y$ y comprobamos que $\hat e_1\times\hat e_2=\hat z=\hat k$. La diferencia de fase es 0: **polarización lineal**, inclinada $\varphi=\arctan(1/1)=45^\circ$.
:::

### 11.1.2 Polarización circular

La polarización es **circular** cuando las dos componentes tienen **la misma amplitud** y están desfasadas 90°:

$$! \phi_1-\phi_2=\pm\frac{\pi}{2},\qquad E_{01}=E_{02} $$ (167)

Con un desfase de $\pi/2$ la onda se escribe

$$ \vec E=E_0e^{j\phi_1}\left(\hat e_1+\hat e_2e^{\pm j\pi/2}\right)e^{-j\vec k\cdot\vec r}=E_0e^{j\phi_1}\left(\hat e_1\pm j\hat e_2\right)e^{-j\vec k\cdot\vec r} $$ (168)

En un plano fijo, al avanzar el tiempo el campo eléctrico **describe un círculo**:

[[fig p080_39 | <b>Figura 27.</b> En un plano fijo, la suma de dos componentes de igual amplitud desfasadas 90° gira describiendo un círculo.]]

El sentido de giro se define **viendo alejarse la onda** (mirando en la dirección de propagación):

$$! \hat e_1+j\hat e_2:\ \text{circular a izquierdas},\qquad \hat e_1-j\hat e_2:\ \text{circular a derechas} $$ (169–170)

con $\hat e_1\times\hat e_2=\hat k$ y la convención temporal $e^{j\omega t}$. Si las amplitudes **no son iguales**, el campo describe una **elipse** (polarización **elíptica**), con las mismas reglas de giro.

[[fig p081_40 | Polarización circular: el extremo del campo recorre un círculo con el tiempo.]]

:::key
**Receta:** escribe el campo en una base $\hat e_1,\hat e_2$ con $\hat e_1\times\hat e_2=\hat k$ y compara las dos componentes. Desfase 0 o $\pi$: **lineal**. Desfase $\pm90^\circ$ e igual amplitud: **circular**. Cualquier otro caso: **elíptica**. El signo de $j$ da el sentido: $\hat e_1+j\hat e_2$ a izquierdas, $\hat e_1-j\hat e_2$ a derechas.
:::

[[lab polarizacion | Polarización lineal, circular y elíptica en 3D]]

:::ex
**Ejemplo 8.** Calcula dos ondas planas de igual frecuencia que se propagan en $+\hat z$, una con polarización circular **a derechas** y otra **a izquierdas**, que cumplen

$$ \vec{\mathcal E}^+(\vec r=0,t=0)=E_0\hat x,\qquad \vec{\mathcal E}^-(\vec r=0,t=0)=-E_0\hat y $$ (171)

**A derechas:** $\vec E^+(z)=E_0(\hat e_1-j\hat e_2)e^{-jkz}$ (172). En el origen y en $t=0$ el campo vale $E_0\hat e_1$, así que $\hat e_1=\hat x$, y

$$ \hat e_2=\hat k\times\hat e_1=\begin{vmatrix}\hat x&\hat y&\hat z\\0&0&1\\1&0&0\end{vmatrix}=\hat y\ \Longrightarrow\ \vec E^+(z)=E_0(\hat x-j\hat y)e^{-jkz} $$

**A izquierdas:** $\vec E^-(z)=E_0(\hat e_1+j\hat e_2)e^{-jkz}$ (173), con $\hat e_1=-\hat y$:

$$ \hat e_2=\hat k\times\hat e_1=\begin{vmatrix}\hat x&\hat y&\hat z\\0&0&1\\0&-1&0\end{vmatrix}=\hat x\ \Longrightarrow\ \vec E^-(z)=E_0(-\hat y+j\hat x)e^{-jkz} $$ (174)

**Suma.** Las dos viajan en la misma dirección, así que forman una única onda plana:

$$ \vec E=E_0(\hat x-j\hat y)e^{-jkz}+E_0(-\hat y+j\hat x)e^{-jkz}=E_0(\hat x-\hat y)(1+j)e^{-jkz}=E_0(\hat x-\hat y)\sqrt2\,e^{j\pi/4}e^{-jkz} $$ (175)

Es una onda con **polarización lineal**, $\hat e=(\hat x-\hat y)/\sqrt2$. La suma de dos circulares de sentidos opuestos e igual amplitud es lineal. Su campo magnético, con (126):

$$ \hat k\times\hat e=\begin{vmatrix}\hat x&\hat y&\hat z\\0&0&1\\\frac{1}{\sqrt2}&-\frac{1}{\sqrt2}&0\end{vmatrix}=\frac{1}{\sqrt2}(\hat x+\hat y),\qquad \vec H=\frac{1}{\eta_0}\,2E_0e^{j\pi/4}\,\frac{\hat x+\hat y}{\sqrt2}\,e^{-jkz} $$
:::

:::tip
Errores típicos: no comprobar que $\hat e_1\times\hat e_2=\hat k$ (si la base está al revés, el sentido de giro sale invertido) y olvidar que con amplitudes distintas la polarización ya no es circular sino **elíptica**, aunque el desfase sea de 90°.
:::
