## 2.4 Guía de sección circular

Un tubo metálico de sección circular de radio $a$ también soporta modos TE y TM. El análisis es análogo al de la guía rectangular, pero en **coordenadas cilíndricas** $(\rho,\phi,z)$, que se adaptan a la geometría.

[[fig p203_103 sm | <b>Figura 5.</b> Guía de ondas de paredes metálicas con sección circular de radio a.]]

Las componentes transversales en función de las longitudinales son ahora

$$! H_\rho=\frac{j}{k_c^2}\left(\frac{\omega\varepsilon}{\rho}\frac{\partial E_z}{\partial\phi}-\beta\frac{\partial H_z}{\partial\rho}\right),\qquad H_\phi=\frac{-j}{k_c^2}\left(\omega\varepsilon\frac{\partial E_z}{\partial\rho}+\frac{\beta}{\rho}\frac{\partial H_z}{\partial\phi}\right) $$ (69–70)

$$! E_\rho=\frac{-j}{k_c^2}\left(\beta\frac{\partial E_z}{\partial\rho}+\frac{\omega\mu}{\rho}\frac{\partial H_z}{\partial\phi}\right),\qquad E_\phi=\frac{-j}{k_c^2}\left(\frac{\beta}{\rho}\frac{\partial E_z}{\partial\phi}-\omega\mu\frac{\partial H_z}{\partial\rho}\right) $$ (71–72)

con $k_c^2=k^2-\beta^2$ (73).

### 2.4.1 Modos TE de la guía circular

Para los modos TE, $E_z=0$ y $H_z$ cumple la ecuación de onda $\nabla^2H_z+k^2H_z=0$ (74). Con $H_z(\rho,\phi,z)=h_z(\rho,\phi)e^{-j\beta z}$, en cilíndricas:

$$ \left(\frac{\partial^2}{\partial\rho^2}+\frac1\rho\frac{\partial}{\partial\rho}+\frac{1}{\rho^2}\frac{\partial^2}{\partial\phi^2}+k_c^2\right)h_z(\rho,\phi)=0 $$ (75)

Por separación de variables, $h_z=R(\rho)F(\phi)$ (76):

$$ \frac{\rho^2}{R}\frac{d^2R}{d\rho^2}+\frac{\rho}{R}\frac{dR}{d\rho}+\rho^2k_c^2=-\frac{1}{F}\frac{d^2F}{d\phi^2} $$ (77)

La parte izquierda solo depende de $\rho$ y la derecha solo de $\phi$: las dos son iguales a una constante $k_\phi^2$:

$$ \frac{d^2F}{d\phi^2}+k_\phi^2F=0,\qquad \rho^2\frac{d^2R}{d\rho^2}+\rho\frac{dR}{d\rho}+(\rho^2k_c^2-k_\phi^2)R=0 $$ (78–79)

La solución en $\phi$ es $F(\phi)=A\sin(k_\phi\phi)+B\cos(k_\phi\phi)$ (80), y como debe ser **periódica** en $\phi$, $k_\phi=n$ es **entero**. La ecuación en $\rho$ es la **ecuación de Bessel**:

$$ \rho^2\frac{d^2R}{d\rho^2}+\rho\frac{dR}{d\rho}+(\rho^2k_c^2-n^2)R=0\ \Longrightarrow\ R(\rho)=CJ_n(k_c\rho)+DY_n(k_c\rho) $$ (81–82)

con $J_n$ y $Y_n$ las funciones de Bessel de primera y segunda especie. $Y_n$ tiende a infinito en $\rho=0$, algo físicamente inaceptable, así que $D=0$:

$$! h_z(\rho,\phi)=\left(A\sin n\phi+B\cos n\phi\right)J_n(k_c\rho) $$ (83)

(la constante $C$ se absorbe en $A$ y $B$). Para hallar $k_c$ imponemos que el **campo eléctrico tangencial** se anule en la pared, $\rho=a$:

$$ E_\phi(\rho,\phi,z)=\frac{j\omega\mu}{k_c}\left(A\sin n\phi+B\cos n\phi\right)J_n'(k_c\rho)\,e^{-j\beta z}\ \Longrightarrow\ J_n'(k_ca)=0 $$ (84)

$$! k_{c,nm}=\frac{p'_{nm}}{a} $$ (85)

donde $p'_{nm}$ es la **m‑ésima raíz de la derivada** de la función de Bessel $J_n'$:

| $n$ | $p'_{n1}$ | $p'_{n2}$ | $p'_{n3}$ |
|---|---|---|---|
| 0 | 3.832 | 7.016 | 10.174 |
| 1 | **1.841** | 5.331 | 8.536 |
| 2 | 3.054 | 6.706 | 9.970 |

<p class="note"><b>Tabla 2.</b> Valores de p′<sub>nm</sub> para los modos TE de una guía circular.</p>

Para el modo TE$_{nm}$:

$$! \beta_{nm}=\sqrt{k^2-\left(\frac{p'_{nm}}{a}\right)^2},\qquad f_{c,nm}=\frac{k_c}{2\pi\sqrt{\mu\varepsilon}}=\frac{p'_{nm}}{2\pi a\sqrt{\mu\varepsilon}} $$ (86–87)

El valor más pequeño es $p'_{11}=1.841$: el **modo dominante** de la guía circular es el **TE$_{11}$**.

### 2.4.2 Modos TM de la guía circular

Para los modos TM, $H_z=0$ y la solución para $E_z$ es la misma:

$$ e_z(\rho,\phi)=\left(A\sin n\phi+B\cos n\phi\right)J_n(k_c\rho) $$ (88)

Pero ahora la condición de contorno se aplica **directamente**, porque $E_z$ es tangencial a la pared:

$$ E_z(\rho,\phi)\big|_{\rho=a}=0\ \Longrightarrow\ J_n(k_ca)=0\ \Longrightarrow\ k_c=\frac{p_{nm}}{a} $$ (89–90)

donde $p_{nm}$ es la **m‑ésima raíz** de $J_n$:

| $n$ | $p_{n1}$ | $p_{n2}$ | $p_{n3}$ |
|---|---|---|---|
| 0 | **2.405** | 5.520 | 8.654 |
| 1 | 3.832 | 7.016 | 10.174 |
| 2 | 5.135 | 8.417 | 11.620 |

<p class="note"><b>Tabla 3.</b> Valores de p<sub>nm</sub> para los modos TM de una guía circular.</p>

$$! \beta_{nm}=\sqrt{k^2-\left(\frac{p_{nm}}{a}\right)^2},\qquad f_{c,nm}=\frac{p_{nm}}{2\pi a\sqrt{\mu\varepsilon}} $$ (91–92)

El primer modo TM es el **TM$_{01}$** ($p_{01}=2.405$), con una frecuencia de corte **superior** a la del modo dominante TE$_{11}$.

[[fig p207_106 | <b>Figura 6.</b> Líneas de campo de los primeros modos de la guía circular.]]

[[lab circular | Guía circular: modos de Bessel en 3D]]

:::key
Orden de los primeros modos de la guía circular: **TE$_{11}$** (1.841) → TM$_{01}$ (2.405) → TE$_{21}$ (3.054) → TE$_{01}$ y TM$_{11}$ (3.832, degenerados). La banda monomodo va de $f_{c,TE11}$ a $f_{c,TM01}$, es decir, una relación de frecuencias de solo $2.405/1.841\approx1.31$.
:::

:::tip
¡No confundas las tablas! **TE usa las raíces de la derivada** ($p'_{nm}$, porque la condición está en $E_\phi\propto J_n'$) y **TM usa las raíces de la función** ($p_{nm}$, porque la condición está en $E_z\propto J_n$). Para una guía de aire de radio $a$: $f_{c,TE11}=\dfrac{1.841\,c}{2\pi a}$.
:::
