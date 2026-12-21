## 1.5 Líneas de transmisión cargadas

Hemos resuelto la ecuación de onda en la línea y hemos visto la **equivalencia completa** con la onda plana del bloque 1: la onda que viaja por la línea también es TEM, y eso permite trabajar con tensiones y corrientes en vez de campos.

Pero una línea sirve para llevar la señal a un receptor o interconectar dispositivos: al final siempre hay una **carga** con cierta impedancia. Estudiamos una línea de impedancia característica $Z_0$ cargada con una impedancia genérica $Z_L\neq Z_0$, y veremos que esto obliga a que aparezcan **ondas reflejadas**.

:::key
Es el mismo problema que en el bloque 1. Cargar la línea con un **cortocircuito** ($V=0$ en la carga) equivale a la onda plana que incide sobre un **conductor perfecto** ($E=0$ en la superficie). El coeficiente de reflexión, la onda estacionaria y la ROE son los mismos conceptos.
:::

En todo el apartado trabajamos con líneas **sin pérdidas**.

### 1.5.1 Línea cargada con una impedancia arbitraria

La línea sigue el eje $z$ y en $z=0$ está cargada con $Z_L$ (la L viene de *load*).

[[fig p141_60 sm | <b>Figura 3.</b> Línea de impedancia característica Z₀ y longitud d, cargada en z = 0 con una impedancia genérica Z<sub>L</sub>.]]

Por la línea viaja hacia $+z$ una onda **incidente** o progresiva, $V^+(z)=V_0^+e^{-j\beta z}$ (42), de amplitud constante: lo que varía con la posición es su fase. En toda la línea, el cociente entre tensión y corriente de esta onda es la impedancia característica,

$$ Z_0=\frac{V_0^+}{I_0^+} $$ (43)

Al llegar a la carga ocurre algo inesperado: por la ley de Ohm, en $z=0$ el cociente entre tensión y corriente debe ser la **impedancia de carga**:

$$ Z_L=\frac{V_L}{I_L} $$ (44)

La carga impone una **condición de contorno**. Pero si en todos los puntos $V/I=Z_0$, debería ser $Z_0=Z_L$, y no lo es. ¿Cómo se cumplen las dos condiciones a la vez?

:::def
En la carga se excita una **onda reflejada**, que viaja hacia $-z$, con la amplitud y la fase justas para que (1) a lo largo de la línea el cociente entre tensión y corriente de cada onda (progresiva y regresiva) sea $Z_0$, y (2) en la carga el cociente entre la tensión y la corriente **totales** sea $Z_L$.
:::

No es nada nuevo: es la onda **regresiva** de la solución general (30). La tensión y la corriente totales son la suma de las dos:

$$ V(z)=V_0^+e^{-j\beta z}+V_0^-e^{j\beta z},\qquad I(z)=\frac{V_0^+}{Z_0}e^{-j\beta z}-\frac{V_0^-}{Z_0}e^{j\beta z} $$ (45)

En $z=0$, por la ley de Ohm,

$$ Z_L=\frac{V(0)}{I(0)}=\frac{V_0^++V_0^-}{V_0^+-V_0^-}Z_0\ \Longrightarrow\ V_0^-=V_0^+\frac{Z_L-Z_0}{Z_L+Z_0} $$ (46–47)

El **coeficiente de reflexión** en la carga es el cociente entre la amplitud reflejada y la incidente:

$$! \Gamma=\frac{V_0^-}{V_0^+}=\frac{Z_L-Z_0}{Z_L+Z_0} $$ (48)

Para cargas pasivas su módulo está entre 0 y 1: la onda reflejada nunca es mayor que la incidente,

$$ 0\leq|\Gamma|\leq1 $$ (49)

Con él, la tensión y la corriente en la línea dependen solo de la amplitud incidente y de $\Gamma$:

$$! V(z)=V_0^+\left[e^{-j\beta z}+\Gamma e^{j\beta z}\right],\qquad I(z)=\frac{V_0^+}{Z_0}\left[e^{-j\beta z}-\Gamma e^{j\beta z}\right] $$ (50)

La superposición de la onda incidente y la reflejada es la **onda estacionaria**. Cada una por separado tiene amplitud constante, pero la tensión **total** no: depende de la fase con la que se suman en cada punto y aparecen máximos y mínimos.

:::key
Solo si $\Gamma=0$ no hay onda reflejada y toda la energía incidente se disipa en la carga. Ocurre cuando $Z_L=Z_0$: la **condición de adaptación de impedancias**. Solo entonces la amplitud de la tensión es constante a lo largo de la línea.
:::

### 1.5.2 Onda estacionaria en la línea de transmisión

#### Análisis cualitativo

Con desadaptación ($Z_L\neq Z_0$), la onda progresiva de amplitud constante (a) llega a la carga y genera una onda regresiva (b), también de amplitud constante y menor, porque $|\Gamma|<1$. Su suma (c) es la onda estacionaria, con máximos $V_{max}$ y mínimos $V_{min}$.

[[fig p146_65 | <b>Figura 4.</b> (a) Onda progresiva hacia la carga en z = 0; (b) onda regresiva generada en la carga; (c) su suma, la onda estacionaria, con máximos V<sub>max</sub> y mínimos V<sub>min</sub>.]]

Se llama **estacionaria** porque aparentemente no viaja: los máximos y los mínimos están **fijos** en la línea, porque se deben a condiciones de fase concretas en la suma. Lo que viaja de verdad son la onda progresiva y la regresiva. Uniendo máximos y mínimos se obtiene la **envolvente**.

#### Análisis cuantitativo

En un punto a distancia $d$ de la carga ($z=-d$), sacando factor común $e^{-j\beta z}$:

$$ V(z)=V_0^+e^{-j\beta z}\left[1+\Gamma e^{j2\beta z}\right] $$ (51)

Con $\Gamma=|\Gamma|e^{j\theta}$ (52), el módulo de la tensión es

$$! |V(z)|_{z=-d}=|V_0^+|\,\left|1+|\Gamma|e^{j(\theta-2\beta d)}\right| $$ (53)

que oscila con la posición:

- **Máximo** cuando $e^{j(\theta-2\beta d)}=1$: interferencia **constructiva**, $V_{max}=|V_0^+|(1+|\Gamma|)$ (54).
- **Mínimo** cuando $e^{j(\theta-2\beta d)}=-1$: interferencia **destructiva**, $V_{min}=|V_0^+|(1-|\Gamma|)$ (55).

El efecto se mide con la **relación de onda estacionaria de tensión** (ROE, o VSWR en inglés):

$$! \text{VSWR}=S=\frac{V_{max}}{V_{min}}=\frac{1+|\Gamma|}{1-|\Gamma|},\qquad 1\leq S<\infty $$ (56)

Cuanto más desadaptada está la línea, más se acerca $|\Gamma|$ a 1 y mayor es $S$. **$S=1$ es adaptación**: $V_{max}=V_{min}$, envolvente plana, no hay onda estacionaria.

[[fig p150_68 | <b>Figura 6.</b> Onda estacionaria (a) con la carga en cortocircuito, entre 2|V₀⁺| y 0, y (b) con una carga genérica.]]

- **Cortocircuito** ($|\Gamma|=1$): $V_{max}=2|V_0^+|$ y $V_{min}=0$ (57–58). La onda reflejada es igual a la incidente. En $z=0$ la tensión total es cero (condición de contorno), pero **no** es cero en el resto de la línea: hay una onda de tensión en la línea y, aun así, en el extremo se mide 0 V.
- **Carga genérica** ($0<|\Gamma|<1$): los máximos no llegan al doble de la amplitud incidente ni los mínimos a cero.

Despejando de (56):

$$! |\Gamma|=\frac{S-1}{S+1} $$ (59)

A partir de la ROE conocemos el **módulo** del coeficiente de reflexión, pero **no su fase**.

[[lab cargada | Línea cargada: reflexión y onda estacionaria en 3D]]

### 1.5.3 Coeficiente de reflexión a lo largo de la línea

Hemos definido $\Gamma$ en el plano de la carga ($z=0$). Conviene generalizarlo a cualquier punto: a una distancia $d$ de la carga, el **coeficiente de reflexión de entrada** es el cociente entre la tensión reflejada y la incidente en ese punto:

$$! \Gamma_{in}(z=-d)=\frac{V_0^-e^{j\beta z}}{V_0^+e^{-j\beta z}}\bigg|_{z=-d}=\frac{V_0^-}{V_0^+}e^{-j2\beta d}=\Gamma e^{-j2\beta d} $$ (60)

Es muy útil para **desplazar el coeficiente de reflexión** por la línea.

:::key
A lo largo de una línea sin pérdidas, **el módulo de $\Gamma$ no cambia**: solo gira su fase, $-2\beta d$. Tiene sentido: las amplitudes de la onda progresiva y la regresiva son constantes; solo cambian sus fases. Alejarse de la carga equivale a girar $\Gamma$ en sentido horario en la carta de Smith.
:::

### 1.5.4 Impedancia de entrada en la línea de transmisión

La impedancia característica es constante porque es el cociente entre las amplitudes de una sola onda. Pero con $Z_L\neq Z_0$ la tensión y la corriente **totales** dependen de la posición: la **impedancia vista** cambia a lo largo de la línea. A una distancia $d$ de la carga, con (50) y (60):

$$! Z_{in}(z=-d)=\frac{V(-d)}{I(-d)}=Z_0\frac{e^{j\beta d}+\Gamma e^{-j\beta d}}{e^{j\beta d}-\Gamma e^{-j\beta d}}=Z_0\frac{1+\Gamma_{in}(-d)}{1-\Gamma_{in}(-d)}=Z_0\frac{1+\Gamma e^{-j2\beta d}}{1-\Gamma e^{-j2\beta d}} $$ (61)

Y sustituyendo $\Gamma$ por su valor (48):

$$! Z_{in}(-d)=Z_0\frac{Z_L\cos\beta d+jZ_0\sin\beta d}{Z_0\cos\beta d+jZ_L\sin\beta d}=Z_0\frac{Z_L+jZ_0\tan\beta d}{Z_0+jZ_L\tan\beta d} $$ (62)

La expresión (62) da directamente la impedancia de entrada a una distancia $d$ de cualquier carga. La (61) es más intuitiva y más fácil de recordar, y aporta más información.

[[lab zin | Coeficiente de reflexión e impedancia de entrada]]

:::tip
Procedimiento típico de examen: (1) $\Gamma_L=\frac{Z_L-Z_0}{Z_L+Z_0}$; (2) $S=\frac{1+|\Gamma_L|}{1-|\Gamma_L|}$; (3) para ir a otro punto, gira la fase: $\Gamma_{in}=\Gamma_Le^{-j2\beta d}$; (4) $Z_{in}=Z_0\frac{1+\Gamma_{in}}{1-\Gamma_{in}}$. Recuerda que $\beta d=2\pi d/\lambda$: un tramo de $\lambda/4$ gira $\Gamma$ 180°.
:::
