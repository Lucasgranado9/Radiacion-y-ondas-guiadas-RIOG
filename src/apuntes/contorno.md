## 4. Condiciones de contorno en la superficie de separación entre dos medios

Cuando un campo llega a la superficie que separa dos medios, se puede descomponer en una componente **tangencial** (paralela a la superficie) y otra **normal** (perpendicular). Es una descomposición puramente matemática, pero muy útil, porque la superficie de separación afecta de forma distinta a cada componente.

[[fig p029_18 sm | <b>Figura 10.</b> Cualquier vector se descompone en una componente paralela (tangencial) y otra perpendicular (normal) al plano de separación entre dos medios.]]

La superficie se describe con su **vector normal** $\hat n$, perpendicular a ella (apunta del medio 1 al medio 2). Con él se extraen las dos componentes:

- El **producto vectorial** de dos vectores paralelos es cero, así que $\hat n\times\vec A$ anula la componente normal y conserva (girada 90°) la **tangencial**.
- El **producto escalar** de dos vectores perpendiculares es cero, así que $\hat n\cdot\vec A$ anula la componente tangencial y da la **normal**.

$$! \vec A_{\parallel}\ \leftrightarrow\ \hat n\times\vec A,\qquad A_{\perp}=\hat n\cdot\vec A $$

:::warn
En el PDF, el párrafo que introduce $\hat n\cdot\vec A$ lo llama «componente tangencial». Es la **normal**: el producto escalar con $\hat n$ se queda con la parte paralela a $\hat n$, que es perpendicular a la superficie.
:::

### 4.1 Campos en la interfaz entre medios generales

Las ecuaciones de Maxwell en forma integral permiten ver qué les pasa a las componentes normales y tangenciales.

**Componentes normales (Gauss).** Tomamos un pequeño cilindro («pastillero») que atraviesa la superficie, con tapas de área $\Delta S$ y altura $h\to0$, de modo que la superficie lateral no contribuye:

[[fig p030_19 sm | Superficie gaussiana cilíndrica a ambos lados de la interfaz entre el medio 1 y el medio 2.]]

$$ \oint_S\vec B\cdot d\vec s=\int_{\text{tapa 2}}\vec B_2\cdot d\vec s-\int_{\text{tapa 1}}\vec B_1\cdot d\vec s=\Delta S\,(B_{n2}-B_{n1})=0\ \xrightarrow{h\to0}\ \hat n\cdot(\vec B_2-\vec B_1)=0 $$ (41)

Las componentes normales de $\vec B$ son iguales a ambos lados. Del mismo modo, para $\vec D$ (la carga encerrada es la superficial):

$$ \oint_S\vec D\cdot d\vec s=\int_V\rho\,dV\ \xrightarrow{h\to0}\ \hat n\cdot(\vec D_2-\vec D_1)=\rho_s $$ (42)

**Componentes tangenciales (Faraday y Ampère).** Tomamos un pequeño contorno rectangular de longitud $\Delta l$ y altura $h\to0$; los tramos verticales no contribuyen y el flujo encerrado se anula:

[[fig p031_21 sm | Contorno rectangular C de longitud Δl y altura h a ambos lados de la interfaz.]]

$$ \oint_C\vec E\cdot d\vec l=-j\omega\int_S\vec B\cdot d\vec s\ \xrightarrow{h\to0}\ (E_{t2}-E_{t1})\,\Delta l=0\ \Longrightarrow\ \hat n\times(\vec E_2-\vec E_1)=0 $$ (43)

$$ \oint_C\vec H\cdot d\vec l=\int_S\vec J\cdot d\vec s\ \xrightarrow{h\to0}\ \hat n\times(\vec H_2-\vec H_1)=\vec J_s $$ (44)

[[fig p030_20 | Densidad superficial de carga ρs y de corriente Js en la interfaz, con las componentes de D, E, H y B a cada lado.]]

### 4.2 Entre dos medios dieléctricos

En la superficie entre dos dieléctricos **sin cargas ni corrientes superficiales** ($\rho_s=0$, $\vec J_s=0$), las componentes tangenciales de $\vec E$ y $\vec H$ son iguales a ambos lados: la superficie no las afecta, son **continuas**.

$$! \hat n\times\vec E_2=\hat n\times\vec E_1,\qquad \hat n\times\vec H_2=\hat n\times\vec H_1 $$ (45)

Y las componentes normales de $\vec D$ y $\vec B$ también son continuas:

$$! \hat n\cdot\vec D_2=\hat n\cdot\vec D_1,\qquad \hat n\cdot\vec B_2=\hat n\cdot\vec B_1 $$ (46)

El flujo eléctrico y el magnético que atraviesan la superficie son continuos: ninguna componente puede ser mayor a un lado que al otro.

:::warn
Lo que es continuo es la normal de $\vec D=\varepsilon\vec E$, no la de $\vec E$: como $\varepsilon_1\neq\varepsilon_2$, la componente normal de $\vec E$ **sí salta**, $\varepsilon_1E_{n1}=\varepsilon_2E_{n2}$.
:::

### 4.3 Entre un dieléctrico y un conductor

En la superficie entre un dieléctrico (medio 2) y un buen conductor (medio 1, con campos nulos en su interior):

- la componente **tangencial del campo eléctrico se anula**;
- la componente **tangencial del campo magnético es igual a la densidad superficial de corriente**.

$$! \hat n\times\vec E_2=0,\qquad \hat n\times\vec H_2=\vec J_s $$ (47)

¿Tiene sentido? Dentro de un conductor en equilibrio el campo eléctrico es nulo. Si su componente tangencial en la superficie no lo fuese, desplazaría cargas y el campo interior dejaría de ser cero. Por otro lado, las corrientes superficiales del conductor generan campo magnético; por eso la tangencial de $\vec H$ se relaciona con $\vec J_s$. Estas corrientes son justo las que hacen que el campo eléctrico total dentro del conductor sea cero.

Para las componentes normales:

$$! \hat n\cdot\vec D_2=\rho_s,\qquad \hat n\cdot\vec B_2=0 $$ (48)

También es intuitivo: una esfera conductora muy pequeña con densidad superficial $\rho_s$ crea el mismo campo que una carga, con líneas que salen normales a la superficie; por eso la normal de $\vec D$ es la densidad de carga. Y si la normal de $\vec B$ no fuese cero estaríamos admitiendo «polos magnéticos», que no existen.

[[lab contorno | Condiciones de contorno entre dos medios]]

:::tip
Resumen para el examen. **Entre dieléctricos:** $E_t$, $H_t$, $D_n$ y $B_n$ continuos. **Sobre un conductor perfecto:** $E_t=0$, $B_n=0$, $H_t=J_s$ y $D_n=\rho_s$. Estas cuatro condiciones son las que usarás para calcular los coeficientes de reflexión de los temas 12 a 15.
:::
