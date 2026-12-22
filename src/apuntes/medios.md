## 3. Campos en medios materiales

Hasta ahora hemos planteado los campos en el vacío. Pero la naturaleza está hecha de medios materiales y el análisis estaría incompleto sin ver cómo se comportan los campos dentro de ellos y en la superficie que separa dos medios. De hecho, el vacío es un caso particular de medio material.

¿Un medio material modifica la propagación? Sí. La materia está formada por átomos que, de forma muy simplificada, son un núcleo positivo rodeado de una nube de electrones en movimiento, es decir, pequeñas corrientes. Un campo electromagnético **separa** las cargas positivas y negativas y **modifica** esas corrientes; y la nueva disposición de cargas modifica a su vez los campos iniciales.

Aquí repasamos solo lo imprescindible para entender la propagación de ondas en la materia: primero los conductores, luego los dieléctricos y, en el apartado siguiente, qué pasa en la superficie de separación entre dos medios.

### 3.1 Materiales conductores

Los conductores se caracterizan por tener **electrones libres** o de conducción: los aporta cada átomo al conjunto del material, no tienen una ubicación fija y forman una nube. Como son cargas libres, responden a los campos externos. Llamamos **corriente de conducción** al flujo de electrones debido a un campo eléctrico exterior.

La **conductividad** $\sigma$ mide la capacidad de moverse de los electrones: la densidad de corriente de conducción es proporcional al campo eléctrico (ley de Ohm puntual):

$$! \vec J=\sigma\vec E $$ (31)

Se mide en S/m $=(\Omega\cdot\text{m})^{-1}$ y en general depende de la frecuencia. La **resistividad** es su inversa y se mide en Ω·m.

| Material | Conductividad (S/m) | Tipo |
|---|---|---|
| Cobre (Cu) | $5.7\cdot10^{7}$ | Conductor |
| Oro (Au) | $4.1\cdot10^{7}$ | Conductor |
| Aluminio (Al) | $3.5\cdot10^{7}$ | Conductor |
| Grafito | $3\cdot10^{4}$ | Conductor |
| Agua de mar | $4$ | Semiconductor |
| Arseniuro de galio | $8\cdot10^{-3}$ | Semiconductor |
| Silicio | $3.9\cdot10^{-4}$ | Semiconductor |
| Agua destilada | $10^{-4}$ | Aislante |
| Porcelana | $10^{-14}$ | Aislante |

<p class="note"><b>Tabla 5.</b> Conductividad de diversos materiales.</p>

Distinguimos entre **buenos conductores** (conductividad elevada) y **conductores perfectos** ($\sigma\to\infty$). Conductividad infinita equivale a que no hay colisiones entre electrones y átomos.

Se puede demostrar que, para evitar un campo magnético infinito, el campo eléctrico debe ser **nulo** en el interior de un buen conductor. Esa es la propiedad principal del conductor perfecto, y de ella se deducen otras:

- Por la ley de Faraday (13), si $\vec E=0$ dentro, el campo magnético no puede variar en el tiempo: en el interior de un conductor perfecto solo pueden existir **campos magnetostáticos**.
- No puede haber densidad de carga neta en el interior; si hay carga, está en la **superficie** como densidad superficial $\rho_s$.
- Un campo eléctrico exterior induce una distribución superficial de carga que **anula** el campo en el interior.

### 3.2 Materiales dieléctricos

Los dieléctricos son materiales eléctricamente neutros con los electrones **ligados** a sus átomos o moléculas: no pueden trasladarse libremente ni crear corrientes de conducción. Son **aislantes**. Microscópicamente se describen como un continuo de dipolos.

En equilibrio, los dieléctricos pueden ser:

- **No polares**: las cargas están perfectamente compensadas y no producen campo exterior.
- **Polares**: tienen un momento dipolar no nulo ($\vec p\neq0$) y producen un campo exterior.

[[fig p026_16 | <b>Figura 9.</b> Orientación de las moléculas polares, en ausencia (izquierda) y en presencia (derecha) de un campo eléctrico exterior.]]

Un campo eléctrico exterior desplaza las cargas de su posición original: es la **polarización**. El campo total es la suma del exterior y del creado por los dipolos, $\vec E=\vec E_{ext}+\vec E_{dip}$. El campo de los dipolos es microscópico y no se conoce, pero sí podemos medir la **polarización**, una magnitud macroscópica proporcional al campo total:

$$ \vec P=\alpha\vec E=\varepsilon_0\chi_e\vec E $$ (32)

donde $\chi_e$ es la **susceptibilidad dieléctrica**, característica del medio. La reordenación de cargas aumenta el vector desplazamiento:

$$! \vec D=\varepsilon_0\vec E+\vec P=\varepsilon_0(1+\chi_e)\vec E=\varepsilon_0\varepsilon_r\vec E=\varepsilon\vec E $$ (33)

La **permitividad relativa** $\varepsilon_r$ es el parámetro que caracteriza el medio: indica cuánto aumenta el dieléctrico el vector desplazamiento.

$$ \varepsilon=\varepsilon_r\varepsilon_0\ [\text{F/m}],\qquad \mu=\mu_r\mu_0 $$ (34–35)

:::key
En un medio lineal, isótropo y homogéneo, los campos se estudian **igual que en el vacío** cambiando $\varepsilon_0$ por $\varepsilon$ (y $\mu_0$ por $\mu$).
:::

#### Pérdidas: permitividad compleja y tangente de pérdidas

La permitividad puede ser **compleja**, $\varepsilon=\varepsilon'-j\varepsilon''$, con $\varepsilon'=\varepsilon_0\varepsilon_r$. La parte real da cuenta de la capacidad de almacenar energía eléctrica; la imaginaria $\varepsilon''$, de las **pérdidas por calentamiento**, debidas al rozamiento de los dipolos al reorientarse cada vez que el campo cambia de signo (y en régimen sinusoidal lo hace continuamente).

Hay un segundo mecanismo de pérdidas: una **conductividad no nula** del dieléctrico, $\vec J=\sigma\vec E$ (36). En los dos casos la energía perdida se convierte en calor. Incluyéndolos en la ley de Ampère–Maxwell:

$$ \nabla\times\vec H=j\omega\vec D+\vec J=j\omega\varepsilon'\vec E+(\omega\varepsilon''+\sigma)\vec E=j\omega\varepsilon'\left(1-j\,\frac{\omega\varepsilon''+\sigma}{\omega\varepsilon'}\right)\vec E $$ (37)

Como las pérdidas del dieléctrico y las de conducción son indistinguibles, se agrupan en la **tangente de pérdidas**:

$$! \tan\delta=\frac{\omega\varepsilon''+\sigma}{\omega\varepsilon'}=\frac{1}{Q}=\frac{\text{energía disipada por ciclo}}{\text{energía almacenada por ciclo}} $$ (38)

Así, un medio queda totalmente definido con su permitividad y su tangente de pérdidas:

$$! \varepsilon=\varepsilon'(1-j\tan\delta) $$ (39)

A frecuencias de microondas dominan las pérdidas por la corriente de desplazamiento sobre las de conducción, y se aproxima

$$ \tan\delta\simeq\frac{\varepsilon''}{\varepsilon'} $$ (40)

Los fabricantes tabulan la permitividad relativa y la tangente de pérdidas a la frecuencia de medida:

| Material | Frecuencia | $\varepsilon_r$ | $\tan\delta$ |
|---|---|---|---|
| Alúmina | 10 GHz | 9.5–10 | 0.0003 |
| Cerámica | 3 GHz | 6.4 | 0.0003 |
| Arseniuro de galio | 10 GHz | 13 | 0.006 |
| Pyrex | 3 GHz | 4.82 | 0.0054 |
| Teflón | 10 GHz | 2.08 | 0.0004 |
| Agua destilada | 3 GHz | 76.7 | 0.157 |

<p class="note"><b>Tabla 6.</b> Permitividad relativa y tangente de pérdidas de algunos dieléctricos.</p>

[[lab dielectrico | Materiales dieléctricos: polarización y pérdidas]]

:::tip
Si te dan $\sigma$ y $\varepsilon_r$, calcula $\sigma/(\omega\varepsilon)$: si es mucho menor que 1 el medio se comporta como un **buen dieléctrico**; si es mucho mayor, como un **buen conductor**. Lo usaremos en los temas 7 y 8.
:::
