## 1.3 Modelo circuital para el análisis de la línea de transmisión

Estudiamos la línea con las **leyes de Kirchhoff**, usando la malla y el nodo de la celda elemental: en el punto E1 la tensión y la corriente valen $v(z,t)$ e $i(z,t)$, y en E2, $v(z+\Delta z,t)$ e $i(z+\Delta z,t)$.

[[fig p130_59 | Celda elemental: R Δz y L Δz en serie; G Δz y C Δz en paralelo.]]

**Ley de tensiones** en la malla (la corriente $i(z,t)$ recorre la rama serie):

$$ v(z,t)-R\Delta z\,i(z,t)-L\Delta z\frac{\partial i(z,t)}{\partial t}-v(z+\Delta z,t)=0 $$ (1)

**Ley de corrientes** en el nodo E2, donde se conectan en paralelo el condensador y la conductancia (al mismo potencial):

$$ i(z,t)-G\Delta z\,v(z+\Delta z,t)-C\Delta z\frac{\partial v(z+\Delta z,t)}{\partial t}-i(z+\Delta z,t)=0 $$ (2)

Como $R$, $L$, $C$ y $G$ son valores por unidad de longitud, aparecen multiplicados por $\Delta z$. Dividimos ambas ecuaciones por $\Delta z$:

$$ \frac{v(z,t)-v(z+\Delta z,t)}{\Delta z}=R\,i(z,t)+L\frac{\partial i(z,t)}{\partial t},\qquad \frac{i(z,t)-i(z+\Delta z,t)}{\Delta z}=G\,v(z+\Delta z,t)+C\frac{\partial v(z+\Delta z,t)}{\partial t} $$ (3–4)

Nos interesa la tensión y la corriente en **cada punto** de la línea, así que hacemos el límite $\Delta z\to0$ y usamos la definición de derivada, $\frac{df}{dz}=\lim_{\Delta z\to0}\frac{f(z+\Delta z)-f(z)}{\Delta z}$ (5–7):

$$! \frac{\partial v(z,t)}{\partial z}=-R\,i(z,t)-L\frac{\partial i(z,t)}{\partial t},\qquad \frac{\partial i(z,t)}{\partial z}=-G\,v(z,t)-C\frac{\partial v(z,t)}{\partial t} $$ (8)

Son las **ecuaciones del telegrafista**: rigen el funcionamiento de la línea en el dominio del tiempo. En régimen permanente sinusoidal sustituimos $\partial/\partial t$ por $j\omega$:

$$! \frac{dV(z)}{dz}=-(R+j\omega L)\,I(z),\qquad \frac{dI(z)}{dz}=-(G+j\omega C)\,V(z) $$ (9–10)

### 1.3.1 Propagación de la onda en la línea de transmisión

Las ecuaciones (9) y (10) se resuelven a la vez para obtener la ecuación de onda de la tensión y de la corriente. Despejamos $I(z)$ de (9) y derivamos respecto a $z$:

$$ \frac{dI(z)}{dz}=-\frac{1}{R+j\omega L}\frac{d^2V(z)}{dz^2} $$ (11)

y sustituyendo (10) se obtiene una ecuación diferencial homogénea de segundo orden: la **ecuación de onda para la tensión** en notación fasorial,

$$! \frac{d^2V(z)}{dz^2}-\gamma^2V(z)=0,\qquad \frac{d^2I(z)}{dz^2}-\gamma^2I(z)=0 $$ (12, 14)

donde la **constante de propagación compleja** es

$$! \gamma=\sqrt{(R+j\omega L)(G+j\omega C)}=\alpha+j\beta $$ (13)

- Depende de la frecuencia y en general es **compleja**.
- La parte real, $\alpha$ (**constante de atenuación**), contempla las **pérdidas**: aparece como una exponencial real negativa que atenúa la onda con la distancia.
- La parte imaginaria, $\beta$ (**constante de fase**), describe la variación de la **fase** al propagarse.

La solución general en notación fasorial es

$$! V(z)=V_0^+e^{-\gamma z}+V_0^-e^{\gamma z},\qquad I(z)=I_0^+e^{-\gamma z}+I_0^-e^{\gamma z} $$ (15–16)

- $e^{-\gamma z}$ es la onda **progresiva**, que viaja hacia $+z$; $e^{\gamma z}$ es la **regresiva**, hacia $-z$.
- $V_0^\pm$ e $I_0^\pm$ son las amplitudes de cada onda. Fíjate en que el superíndice tiene el signo contrario al del exponente, porque por convenio la fase se hace más negativa al avanzar la onda.
- Las amplitudes son **constantes**: solo cambia la fase (y la amplitud por la atenuación).

#### Impedancia característica

La tensión y la corriente no son independientes: una se obtiene de la otra con (9) y (10). Sustituyendo (15) en (9):

$$ I(z)=\frac{\gamma}{R+j\omega L}\left(V_0^+e^{-\gamma z}-V_0^-e^{\gamma z}\right) $$ (17)

Comparando con (16):

$$ \frac{V_0^+}{I_0^+}=-\frac{V_0^-}{I_0^-}=\frac{R+j\omega L}{\gamma} $$ (18)

El signo menos tiene en cuenta el sentido negativo de la corriente regresiva. Este cociente es una impedancia: la **impedancia característica** de la línea,

$$! Z_0=\frac{R+j\omega L}{\gamma}=\sqrt{\frac{R+j\omega L}{G+j\omega C}} $$ (19)

$$ Z_0=\frac{V_0^+}{I_0^+}=-\frac{V_0^-}{I_0^-} $$ (20)

Solo depende de los parámetros de la línea y es **constante a lo largo de ella** (las amplitudes lo son). Con ella, las soluciones de tensión y corriente quedan

$$! V(z)=V_0^+e^{-\gamma z}+V_0^-e^{\gamma z},\qquad I(z)=\frac{V_0^+}{Z_0}e^{-\gamma z}-\frac{V_0^-}{Z_0}e^{\gamma z} $$ (21–22)

:::key
La analogía con las ondas planas del bloque 1 es total: la tensión hace el papel del campo eléctrico, la corriente el del campo magnético y $Z_0$ el de la impedancia de onda $\eta$. Incluso el signo menos de la corriente regresiva es el mismo que el de $H$ en la onda reflejada.
:::

#### Velocidad de fase y longitud de onda

Un punto de fase fija cumple $\omega t-\beta z=\text{cte}$ (23). Su velocidad, $v=dz/dt$ (24), es la **velocidad de fase**:

$$! v_p=\frac{dz}{dt}=\frac{\omega}{\beta},\qquad \lambda=\frac{v_p}{f}=\frac{2\pi v_p}{\omega}=\frac{2\pi}{\beta} $$ (25–26)

En el espacio libre, $v_p=c=1/\sqrt{\mu_0\varepsilon_0}=2.998\cdot10^8$ m/s. Tiene sentido: la longitud de onda es la distancia entre dos puntos en el mismo estado de vibración; la fase vuelve a ser la misma al cabo de $2\pi$ radianes, y $\beta$ es cuántos radianes cambia por metro, así que $\lambda=2\pi/\beta$.

[[lab cargada | Ver las ondas de tensión y corriente en una línea]]
