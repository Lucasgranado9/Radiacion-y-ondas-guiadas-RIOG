## 16. Aplicación: funcionamiento de la fibra óptica

La fibra óptica es un medio de transmisión cada vez más extendido. Está en los grandes sistemas de telecomunicación por sus **pérdidas extremadamente bajas** y su **enorme capacidad** de datos, pero también en sistemas pequeños: en automoción, porque aísla las comunicaciones de las interferencias, y en audio de alta fidelidad, por su baja distorsión.

La propagación de la luz en una fibra se explica con la óptica geométrica (la teoría de rayos): se basa en las leyes de **reflexión y refracción** que hemos visto.

Una fibra está formada por dos cilindros concéntricos de dieléctrico: el **núcleo**, de índice $n_n$, y la **cubierta**, de índice $n_c<n_n$. Un rayo que entra en el núcleo viaja en línea recta hasta la cubierta; allí, si el ángulo es suficiente, se produce **reflexión total**, y así sucesivamente: la onda avanza por **reflexiones sucesivas** en la frontera entre núcleo y cubierta.

[[fig p109_53 | <b>Figura 40.</b> Sección longitudinal de una fibra óptica: el rayo entra desde el aire con un ángulo θ<sub>a</sub>, se refracta con un ángulo α respecto al eje y llega a la cubierta con un ángulo θ<sub>ic</sub> respecto a la normal.]]

#### Apertura numérica

La **apertura numérica** indica el **máximo ángulo de aceptación** de la fibra: el ángulo de entrada para el que el rayo llega a la frontera entre núcleo y cubierta justo con el ángulo crítico.

En la entrada (aire, $n_a=1$, a núcleo), la ley de Snell relaciona el ángulo de aceptación con el ángulo refractado $\alpha$:

$$ n_a\sin\theta_a=n_n\sin\alpha $$ (251)

En la frontera entre núcleo y cubierta, el ángulo máximo de incidencia es el crítico, el que da un rayo transmitido a $\pi/2$; no se puede superar o el rayo se escapa por la cubierta:

$$ n_n\sin\theta_{ic}=n_c\sin\theta_r\big|_{\theta_r=\pi/2}=n_c $$ (252)

Como $\alpha$ y $\theta_{ic}$ son complementarios (figura 40), $\cos\alpha=\sin\theta_{ic}=n_c/n_n$, y la apertura numérica, el seno del máximo ángulo de aceptación, solo depende de los índices:

$$! \text{AN}=\sin\theta_a=n_n\sin\alpha=n_n\sqrt{1-\cos^2\alpha}=n_n\sqrt{1-\left(\frac{n_c}{n_n}\right)^2}=\sqrt{n_n^2-n_c^2} $$ (253)

Es fundamental para acoplar luz a la fibra: **cuanto mayor es la apertura numérica, más luz entra**, pero también es mayor la diferencia entre los tiempos de propagación de los distintos rayos.

### 16.1.1 Dispersión modal en las fibras ópticas

Según cómo varía el índice de refracción con el radio, hay dos tipos de fibras:

1. **De índice escalonado**: el índice del núcleo es constante y algo mayor que el de la cubierta, también constante. La transición es abrupta: el perfil es un escalón. La luz se guía por **reflexión**.
2. **De índice gradual**: el índice disminuye al alejarse del eje. La luz se guía por **refracción continua**.

[[fig p111_54 | <b>Figura 41a.</b> Fibra de índice escalonado: el rayo avanza por reflexiones en la frontera entre núcleo y cubierta.]]

[[fig p111_55 | <b>Figura 41b.</b> Fibra de índice gradual: el rayo sigue una trayectoria ondulada por refracción continua.]]

Los **modos** describen los posibles caminos de propagación dentro de la fibra. A los rayos con menor inclinación respecto al eje se les asigna un modo de **orden menor**; recorren mucha menos distancia y sufren menos reflexiones que los de mayor inclinación.

Un pulso de luz recorre longitudes distintas según la trayectoria, así que al final de la fibra llega con contribuciones retrasadas: el pulso se **ensancha** en el tiempo. Es la **dispersión intermodal**, que **limita la velocidad máxima de transmisión**.

Soluciones:

- **Fibras monomodo**: el diámetro del núcleo es tan pequeño que solo hay una trayectoria posible. Son las que se usan en banda ancha.
- **Fibras de índice gradual** (perfil parabólico): los rayos más ondulados recorren más distancia, pero lo hacen por zonas de menor índice, donde la velocidad de fase es mayor. El tiempo total se **compensa** y la dispersión es mínima.

Como materiales se han impuesto el **vidrio de cuarzo** y el **plástico**. Las fibras de PMMA (polimetacrilato de metilo) con cubierta de polímero, de índice escalonado, son sencillas, robustas y útiles en aplicaciones industriales de corto y medio alcance (hasta unos 100 m). Las redes de comunicaciones usan fibras de índice gradual o, sobre todo, **monomodo de vidrio de cuarzo**, por su bajísima atenuación y su baja dispersión.

[[lab fibra | La fibra óptica: apertura numérica y dispersión modal]]

:::key
La fibra guía la luz por **reflexión total** en la frontera núcleo–cubierta, lo que exige $n_n>n_c$. Solo entra la luz dentro del cono de aceptación: $\text{AN}=\sin\theta_a=\sqrt{n_n^2-n_c^2}$. La dispersión modal ensancha los pulsos y se evita con fibras monomodo o de índice gradual.
:::
