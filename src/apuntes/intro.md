## Introducción

Las leyes de Maxwell describen los fenómenos eléctricos y magnéticos a nivel macroscópico. Históricamente se obtuvieron de forma deductiva, pero aquí partiremos de ellas de forma **axiomática**: las tomamos como punto de partida y deducimos todo lo demás.

El recorrido del bloque es este:

1. Definimos el **espectro electromagnético** y su subconjunto, el **espectro radioeléctrico**.
2. Revisamos las **ecuaciones de Maxwell** en el vacío y en presencia de medios materiales. Como casi todo el bloque trabaja con campos que varían de forma sinusoidal, las formulamos en el **dominio fasorial**, lo que simplifica mucho el trabajo.
3. Estudiamos el fenómeno de la **onda electromagnética**: justificamos su propagación a partir de las leyes de Maxwell y presentamos la ecuación de ondas unidimensional para el campo eléctrico.
4. La **onda plana**, solución más simple de la ecuación de ondas, ilustra un gran número de propiedades de la propagación.
5. Por casos, vemos cómo afectan los **medios materiales**: dieléctricos con y sin pérdidas, y la evanescencia de la onda dentro de un conductor.
6. Generalizamos la solución a **cualquier dirección de propagación** e introducimos la energía almacenada por la onda, que da pie a los parámetros fundamentales de antenas.
7. Estudiamos la **onda reflejada y transmitida** cuando la onda pasa de un medio A a un medio B (dieléctricos con o sin pérdidas, o conductores), primero con incidencia perpendicular y después oblicua.
8. Formulamos las **leyes de Snell** a partir de las condiciones de contorno y, como aplicación, la propagación de la luz en la **fibra óptica**.

## Ingeniería electromagnética

En este apartado introducimos la importancia de la onda electromagnética, el espectro y los organismos que lo gestionan. Conviene recordar desde el principio dos ideas:

:::key
Las **fuentes** de los campos son las **cargas** y las **corrientes**. Si las fuentes varían en el tiempo, los campos que crean varían de la misma forma.
:::

Asumiremos que todas las variaciones temporales son sinusoidales: trabajamos en **régimen permanente sinusoidal**. Así podremos independizar los campos del tiempo pasando al dominio fasorial. Cerraremos la parte de fundamentos con los medios materiales y las condiciones de contorno entre dos medios, que fijan cómo hay que tratar los campos antes de estudiar la onda.

### Introducción al electromagnetismo

En 1873 James Clerk Maxwell formuló las bases de la teoría electromagnética moderna: sus ecuaciones describen a nivel macroscópico los fenómenos eléctricos y magnéticos y consolidaron la ciencia electromagnética de su época. A partir de consideraciones teóricas, Maxwell estableció el fenómeno de la **corriente de desplazamiento**. Su trabajo se basaba en los experimentos de Gauss, Ampère, Faraday y otros. Después, Hertz y Marconi llegaron a la propagación de la onda electromagnética.

En este curso veremos cómo se predice la existencia de distribuciones espaciales de campo que **se propagan**: las ondas electromagnéticas. La verificación experimental de Hertz en 1888 completó la confirmación de las ecuaciones de Maxwell.

Las ondas electromagnéticas tienen un papel fundamental en la naturaleza (la luz y el calor del Sol lo son) y en la ingeniería, sobre todo en electrónica y telecomunicaciones. Gracias a su capacidad para almacenar energía, la potencia que llevan asociada se usa como **vehículo para transmitir información** a distancia: la radio, la televisión, las comunicaciones por satélite o la telefonía móvil.

No solo sirven cuando no hay un medio material entre dos puntos:

- en las líneas telefónicas suficientemente largas hay que tener en cuenta los fenómenos ondulatorios;
- en las grandes instalaciones de comunicaciones por satélite, **guías de onda** conductoras huecas llevan la energía desde los equipos de emisión hasta la antena;
- el **cable coaxial** de la antena del televisor es también una guía de onda que lleva la señal de la azotea al receptor;
- los sistemas terrestres modernos conducen las ondas por **fibras ópticas**.

## Espectro electromagnético

Todos los sistemas de telecomunicación usan señales eléctricas para transportar la información. Una señal se describe por la variación en el tiempo de su tensión y su corriente, pero también en el **dominio de la frecuencia**: su **espectro**. Ambas descripciones están relacionadas por la transformada de Fourier.

El dominio de la frecuencia es más cotidiano de lo que parece: cuando sintonizas una emisora en el dial, seleccionas una parte del espectro de la señal de radiodifusión. Todos los locutores hablan a la vez y aun así puedes escuchar uno sin oír a los demás.

Se llama **espectro electromagnético** al conjunto de las ondas electromagnéticas, ordenado según su frecuencia o su longitud de onda:

$$! \lambda=\frac{c}{f} $$

Va desde las longitudes de onda más cortas (rayos cósmicos, rayos gamma y rayos X), pasando por el ultravioleta, la luz visible y el infrarrojo, hasta las más largas, las ondas de radio. Todas son ondas de variación del campo electromagnético.

[[fig p008_0 | <b>Figura 1.</b> Clasificación del espectro electromagnético en términos de la frecuencia o, de forma equivalente, de la longitud de onda.]]

El **espectro radioeléctrico** es el subconjunto de frecuencias comprendidas entre **3 kHz y 3000 GHz**. Cada medio de transmisión tiene su propio espectro radioeléctrico; si el medio es el espacio libre, puede ocurrir que se propaguen tantas señales que se llegue a ocupar todo el espectro.

Como el espectro radioeléctrico es un bien **limitado** y sin posibilidad de crecer, varias señales a la misma frecuencia o muy cercanas pueden superponerse y producir **interferencias** que impidan cualquier comunicación. Por eso el espectro es un **bien de dominio público**: su control corresponde a las administraciones, que establecen el reglamento de uso y asignan frecuencias y potencias de emisión a las estaciones y servicios.

La tabla 1 ordena el espectro desde el ultravioleta hasta la radiofrecuencia.

| Radiación | Frecuencia | Longitud de onda |
|---|---|---|
| Ultravioleta | 750–3000 THz | 100–400 nm |
| Visible | 385–750 THz | 780–400 nm |
| Infrarroja (IR) | 0,3–385 THz | 1000–0,78 µm |
| Microondas | 0,3–300 GHz | 1000–1 mm |
| Radiofrecuencia | 0,1–300 MHz | 3000–1 m |

<p class="note"><b>Tabla 1.</b> Ordenación del espectro en función de la frecuencia. El visible se subdivide en violeta (400–424 nm), azul (424–491,2 nm), verde (491,2–575 nm), amarillo (575–585 nm), naranja (585–647 nm) y rojo (647–780 nm); el infrarrojo, en IR‑A (780–1400 nm), IR‑B (1400–3000 nm) e IR‑C (3–1000 µm).</p>

Para radiofrecuencia y microondas se usa normalmente la **frecuencia**; para el visible y el ultravioleta, la **longitud de onda**. Los rangos se dividen a su vez en **sub-bandas**, que son las que usan de forma masiva los servicios de telecomunicación:

| Sub-banda | Frecuencias | Longitudes de onda |
|---|---|---|
| EHF · Extremadamente alta frecuencia | 30–300 GHz | 10–1 mm |
| SHF · Super alta frecuencia | 3–30 GHz | 10–1 cm |
| UHF · Ultra alta frecuencia | 300 MHz–3 GHz | 100–10 cm |
| VHF · Muy alta frecuencia | 30–300 MHz | 10–1 m |
| HF · Alta frecuencia | 3–30 MHz | 100–10 m |
| MF · Frecuencia media | 300 kHz–3 MHz | 1 km–100 m |
| LF · Baja frecuencia | 30–300 kHz | 10–1 km |
| VLF · Muy baja frecuencia | 3–30 kHz | 100–10 km |

<p class="note"><b>Tabla 2.</b> Sub-bandas de radiofrecuencia y microondas, las más usadas en telecomunicaciones. Cada década de frecuencia corresponde a una década de longitud de onda.</p>

:::tip
Pasa de frecuencia a longitud de onda con $\lambda=c/f$ y $c\approx3\cdot10^8$ m/s: 300 MHz son 1 m, 3 GHz son 10 cm y 30 GHz son 1 cm. Con estas tres referencias se ubica cualquier banda de la tabla.
:::

[[lab espectro | Espectro electromagnético: bandas, sub-bandas y servicios]]

## Organismos internacionales reguladores

El espectro radioeléctrico está completamente legislado por las administraciones porque es un bien de uso común. La asignación de frecuencias a los servicios tiene en cuenta las características de las señales y también los problemas propios de la propagación radioeléctrica.

La **Unión Internacional de Telecomunicaciones (UIT)** es una agencia de la ONU (los apuntes indican 168 países miembros) en la que gobiernos y sector privado coordinan el establecimiento y la operación de redes y servicios de telecomunicación. Se encarga de la reglamentación, la estandarización, la coordinación y el desarrollo de las telecomunicaciones internacionales, y de armonizar los reglamentos nacionales.

Sus normas se recogen en el **Convenio Internacional de Telecomunicaciones**; los países que lo ratifican se comprometen a cumplirlas. Uno de sus reglamentos es el de **radiocomunicaciones**, que divide el mundo en tres regiones:

- **Región I**, entre los meridianos −20° y +20° (según los apuntes): África, Europa y la parte asiática de la CEI.
- **Región II**, entre −20° y −160°: América y Groenlandia.
- **Región III**, entre +20° y +180°: Asia y Australia.

La UIT organiza las Regulaciones Internacionales de Radio. El soporte técnico lo da la **Oficina de Desarrollo de las Telecomunicaciones (BDT)**, y la **Oficina Internacional del Registro de Frecuencias (IFRB)** anota las frecuencias que cada país propone para sus servicios y vigila que se ajusten a la normativa. En España la relación completa está en el **CNAF** (Cuadro Nacional de Atribución de Frecuencias).

El **CCIR** (International Radio Consultative Committee) y el **CCITT** (International Telegraph and Telephone Consultative Committee) elaboran las recomendaciones que siguen los ingenieros al diseñar sistemas nuevos. Hoy se llaman **UIT‑R** (radiocomunicaciones) y **UIT‑T** (telecomunicaciones) y, una vez aprobadas, tienen carácter de tratado internacional.
