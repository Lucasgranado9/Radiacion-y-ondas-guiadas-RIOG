// =====================================================================
// Datos de estudio: a qué apartado pertenece cada pregunta de test oficial,
// retos de los laboratorios, símbolos y constantes.
// =====================================================================
// una entrada por pregunta, en orden
const TESTMAP={
 e2017enet:'guias planares campos-linea cargas-particulares cargada cargada cargada potencia-linea potencia-linea cargada solucion-general polarizacion reflexion-conductor modelo-circuital poynting reflexion-conductor incidencia-oblicua onda-plana solucion-general perdidas'.split(' '),
 e2018eneT:'cargas-particulares potencia-linea potencia-linea cargada potencia-linea potencia-linea solucion-general solucion-general polarizacion incidencia-normal incidencia-normal incidencia-normal incidencia-normal incidencia-normal incidencia-normal incidencia-normal poynting poynting cargas-particulares planares onda-plana polarizacion cargada cargas-particulares guia-rectangular'.split(' '),
 e2021dic:'guias planares campos-linea cargas-particulares cargada cargada cargada potencia-linea cargada modelo-circuital sin-perdidas solucion-general polarizacion polarizacion reflexion-conductor reflexion-conductor onda-plana perdidas solucion-general incidencia-oblicua incidencia-oblicua paralela paralela incidencia-normal perdidas'.split(' '),
 e2026ene:'incidencia-oblicua paralela paralela polarizacion solucion-general'.split(' ')
};
// preguntas que necesitan el enunciado de otra (número de la pregunta base) y las que no se usan sueltas
const TESTCTX={e2017enet:{6:5,9:8},e2018eneT:{2:1,4:1,8:7,9:7},e2021dic:{6:5,22:21},e2026ene:{2:1}};
const TESTNO={e2017enet:[],e2018eneT:[3,5,6,11,12,13,14,15,16,17],e2021dic:[1,2,3,4,7,8,9,10,12,15,16,17,18,23,25],e2026ene:[3]};
// reto de cada laboratorio: [qué hacer, respuesta]
const RETOS={
espectro:['Busca la frecuencia de la luz verde, de 550 nm de longitud de onda.','≈ 545 THz. $f=c/\\lambda=3\\cdot10^8/550\\cdot10^{-9}$.'],
maxwell3d:['En Faraday, anota la f.e.m. máxima y duplica la frecuencia del vaivén. ¿Qué ocurre?','Se duplica: la f.e.m. depende de lo rápido que cambia el flujo, no de su valor.'],
fasores:['Suma un fasor $1\\angle0$ y otro $1\\angle\\pi/2$. ¿Qué amplitud y qué fase tiene la suma?','$\\sqrt2\\angle\\pi/4$: los fasores se suman como vectores, no sumando amplitudes.'],
dielectrico:['¿Qué desfase δ hay entre D y E en el agua destilada a 3 GHz?','$\\delta=\\arctan0.157=8.9°$, casi 400 veces más que en el teflón.'],
contorno:['Un campo llega a 45° desde el aire a un medio con $\\varepsilon_r=4$. Predice el ángulo en el segundo medio y compruébalo.','76°: $\\tan\\theta_2=\\frac{\\varepsilon_2}{\\varepsilon_1}\\tan\\theta_1=4$. El campo se tumba hacia la superficie.'],
ondaplana:['Encuentra la $\\varepsilon_r$ que reduce la longitud de onda a la mitad. ¿Cuánto vale entonces η?','$\\varepsilon_r=4$ y $\\eta=188\\ \\Omega$: λ y η se dividen las dos por $\\sqrt{\\varepsilon_r}$.'],
doppler:['¿Cuántos hercios se desplaza una portadora de 3.5 GHz vista desde un coche a 120 km/h?','≈ 389 Hz: $f_d=v/\\lambda_0=33.3/0.0857$.'],
perdidas:['Compara la profundidad 1/α en agua de mar a 1 MHz y a 1 GHz.','25 cm y 1.3 cm. Por eso los submarinos no pueden usar radio de alta frecuencia.'],
pelicular:['¿A qué frecuencia la profundidad de penetración en cobre baja a 10 µm?','≈ 44 MHz. Desde los 66.7 µm a 1 MHz: $f=(66.7/10)^2$ MHz.'],
direccion:['Abre el ejemplo 5. ¿Qué componente impide que sea una onda plana?','La que tiene $\\vec E$ a lo largo de $\\vec k$: el producto $\\vec k\\cdot\\vec E_0$ no es cero.'],
poynting:['¿Qué amplitud de campo eléctrico corresponde a la luz solar, 1361 W/m²?','≈ 1.01 kV/m: $E_0=\\sqrt{2\\eta_0S}$.'],
polarizacion:['Pon polarización circular y un polarizador. Gíralo: ¿cuánta potencia pasa?','Siempre el 50 %: la onda circular tiene la misma componente en cualquier dirección.'],
conductor:['¿A qué frecuencia los nodos del campo eléctrico están separados 5 cm?','3 GHz: si $\\lambda/2=5$ cm, $\\lambda=10$ cm.'],
normal:['Desde el vacío, ¿qué $\\varepsilon_r$ refleja el 25 % de la potencia?','9: $|\\Gamma|=0.5$ exige $\\eta_2=\\eta_0/3$, es decir, $n=3$.'],
snell:['Pasa del vidrio (1.5) al aire y busca el ángulo en el que desaparece la onda transmitida.','41.8°: $\\theta_c=\\arcsin(1/1.5)$.'],
fresnel:['¿Con qué ángulo conviene usar un filtro polarizador para quitar reflejos del agua ($n=1.33$)?','53.1°: es el ángulo de Brewster, $\\arctan1.33$.'],
fibra:['Elige la fibra de plástico. ¿Hasta qué ángulo acepta luz?','30.7°: $\\text{AN}=\\sqrt{1.492^2-1.402^2}=0.51$.'],
celda:['¿Cuántas celdas por metro hacen falta para que la escalera funcione hasta 2 GHz?','32: la frecuencia de corte es proporcional al número de celdas por metro.'],
propagacion:['En el RG-58, pon G a cero. ¿Qué atenuación queda y a qué se debe?','≈ 0.104 dB/m, solo de los conductores: $\\alpha=R/2Z_0$.'],
cargada:['Conecta una antena de 75 Ω a la línea de 50 Ω. ¿Qué ROE obtienes y cuánta potencia llega?','ROE de 1.5 y el 96 % de la potencia: $\\Gamma=0.2$. Una desadaptación pequeña cuesta poco.'],
zin:['Con carga de 100 Ω y línea de 50 Ω, ¿a qué distancia la impedancia baja a 25 Ω?','A λ/4: $Z_0^2/Z_L=2500/100$.'],
potencia_lt:['¿Qué ROE hace que se pierda el 10 % de la potencia por reflexión?','≈ 1.92, que equivale a unas pérdidas de retorno de 10 dB.'],
cortoabierto:['Diseña una bobina de 10 nH a 1 GHz con un tramo en cortocircuito de 50 Ω.','$d\\approx0.143\\,\\lambda$: hace falta $X=62.8\\ \\Omega$ y $\\tan\\beta d=1.257$.'],
cuartoonda:['Adapta 200 Ω a 50 Ω y mira qué ocurre a $2f_0$.','El tramo de 100 Ω mide entonces λ/2 y deja de adaptar: vuelve la reflexión original.'],
desadaptacion:['Con un generador de $25+j40\\ \\Omega$, ¿qué impedancia de entrada da la máxima potencia?','$25-j40\\ \\Omega$: el conjugado.'],
pulso:['En un cable con $v_p=0.67c$, el eco llega a los 600 ns. ¿Dónde está la avería?','A 60 m: el pulso recorre el camino dos veces, $d=v_pt/2$.'],
geometrias:['Compara $\\varepsilon_e$ con $\\varepsilon_r$ en stripline y en microstrip. ¿Por qué difieren?','En la stripline son iguales. En la microstrip parte del campo va por el aire y $\\varepsilon_e$ es menor.'],
microstrip:['Calcula la anchura de una pista de 50 Ω en FR-4 de 1.6 mm.','≈ 3.06 mm, casi el doble del espesor del sustrato.'],
coaxial:['¿Qué relación b/a da 75 Ω con $\\varepsilon_r=2.25$?','6.52: $\\ln(b/a)=75\\cdot1.5/60=1.875$.'],
ondasguia:['Sube la frecuencia a $2f_c$. ¿Con qué ángulo rebotan las ondas y cuánto vale $v_p$?','30° respecto al eje y $v_p=1.155\\,c$.'],
rectangular:['En una WR-90, ¿a partir de qué frecuencia deja de propagarse solo el TE₁₀?','13.11 GHz, el corte del TE₂₀: justo el doble que el del TE₁₀.'],
dispersion:['¿Por qué interesa que b sea aproximadamente a/2?','Con b mayor el TE₀₁ aparece antes que el TE₂₀ y la banda monomodo se acorta.'],
atenuacion_guia:['Acerca la frecuencia de trabajo al corte. ¿Qué pasa con la atenuación?','Se dispara, porque β tiende a cero. Por eso se trabaja por encima de $1.25f_c$.'],
circular:['¿Qué radio necesita una guía para que el TE₁₁ se propague desde 5 GHz?','17.6 mm: $a=1.841\\,c/(2\\pi f_c)$.'],
smithmorph:['¿Adónde va a parar la carga $z=j$?','Al punto más alto del borde: $\\Gamma=j$. Toda reactancia pura cae en el borde.'],
smithcarta:['Sitúa $100+j50\\ \\Omega$ y lee la ROE donde el círculo corta el eje derecho.','2.62, con $|\\Gamma|=0.447$.'],
smithstub:['Adapta la carga con un stub y cambia después la frecuencia. ¿Sigue adaptada?','No: las longitudes son fijas en metros, no en λ. La adaptación es de banda estrecha.'],
smithfreq:['Duplica el factor de calidad Q de la antena. ¿Qué ocurre con el ancho de banda?','Se reduce aproximadamente a la mitad.'],
smithcapas:['¿Qué índice debe tener la capa antirreflectante de un vidrio de 1.5?','$\\sqrt{1.5}=1.225$, con un espesor de λ/4. El MgF₂ (1.38) es la mejor opción real.']
};
// [símbolo, significado, unidad, parcial (0 = ambos)]
const SIMBOLOS=[
['\\vec E','Campo eléctrico','V/m',0],['\\vec H','Campo magnético','A/m',0],['\\vec D','Desplazamiento eléctrico, $\\varepsilon\\vec E$','C/m²',0],['\\vec B','Inducción magnética, $\\mu\\vec H$','T',0],
['\\varepsilon=\\varepsilon_r\\varepsilon_0','Permitividad','F/m',0],['\\mu=\\mu_r\\mu_0','Permeabilidad','H/m',0],['\\sigma','Conductividad','S/m',0],['\\tan\\delta','Tangente de pérdidas','—',0],
['\\omega=2\\pi f','Pulsación','rad/s',0],['\\lambda','Longitud de onda en el medio','m',0],['\\alpha','Constante de atenuación','Np/m',0],['\\beta','Constante de fase','rad/m',0],['\\gamma=\\alpha+j\\beta','Constante de propagación','1/m',0],
['k=\\omega\\sqrt{\\mu\\varepsilon}','Número de onda','rad/m',0],['\\eta=\\sqrt{\\mu/\\varepsilon}','Impedancia de la onda','Ω',0],['v_p=\\omega/\\beta','Velocidad de fase','m/s',0],['\\Gamma','Coeficiente de reflexión','—',0],
['\\vec k','Vector de onda','rad/m',1],['\\delta','Profundidad de penetración','m',1],['\\rho,\\ \\rho_s','Carga por volumen y por superficie','C/m³, C/m²',1],['\\vec J,\\ \\vec J_s','Corriente por sección y superficial','A/m², A/m',1],['\\vec P','Densidad de potencia (Poynting)','W/m²',1],['T','Coeficiente de transmisión','—',1],['n=\\sqrt{\\varepsilon_r\\mu_r}','Índice de refracción','—',1],['\\theta_c,\\ \\theta_B','Ángulo crítico y de Brewster','°',1],['\\text{AN}','Apertura numérica','—',1],
['Z_0','Impedancia característica','Ω',2],['Z_L,\\ Z_{in}','Impedancia de carga y de entrada','Ω',2],['R,L,G,C','Parámetros por unidad de longitud','Ω/m, H/m, S/m, F/m',2],['S','Relación de onda estacionaria (ROE)','—',2],['RL','Pérdidas de retorno','dB',2],['\\varepsilon_e','Permitividad efectiva','—',2],['R_s','Resistencia superficial','Ω',2],['k_c,\\ f_c','Número de onda y frecuencia de corte','rad/m, Hz',2],['\\lambda_g','Longitud de onda en la guía','m',2],['v_g','Velocidad de grupo','m/s',2]
];
const CONSTANTES=[['c','Velocidad de la luz en el vacío','2.998\\cdot10^8\\ \\text{m/s}\\approx3\\cdot10^8'],['\\varepsilon_0','Permitividad del vacío','8.854\\cdot10^{-12}\\ \\text{F/m}\\approx\\tfrac{10^{-9}}{36\\pi}'],['\\mu_0','Permeabilidad del vacío','4\\pi\\cdot10^{-7}\\ \\text{H/m}'],['\\eta_0','Impedancia del vacío','376.7\\ \\Omega\\approx120\\pi'],['\\sigma_{Cu}','Conductividad del cobre','5.8\\cdot10^7\\ \\text{S/m}'],['1\\ \\text{Np}','Un neper en decibelios','8.686\\ \\text{dB}']];
