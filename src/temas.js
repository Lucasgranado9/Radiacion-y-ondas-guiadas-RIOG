// =====================================================================
// Temario: cada apartado = un capítulo de los apuntes (PDF de la asignatura)
// con sus laboratorios y sus ejercicios. b = bloque (parcial).
// labs: laboratorios interactivos del tema (ids del motor).
// old: páginas antiguas que ahora viven dentro del tema (para redirigir enlaces).
// pdf: páginas del PDF original de las que sale el contenido.
// =====================================================================
const BLOQUES={
  1:{n:1,id:'b1',title:'Radiación',exam:'Parcial 1',cls:'b1c',
     short:'De las ecuaciones de Maxwell a la onda plana: medios materiales, potencia, polarización, reflexión, refracción y la fibra óptica.',
     groups:[['Fundamentos',['intro','maxwell','sinusoidal','medios','contorno']],
             ['La onda plana',['ecuacion-onda','onda-plana','perdidas','conductor-real','solucion-general','poynting','polarizacion']],
             ['Reflexión y transmisión',['reflexion-conductor','incidencia-normal','incidencia-oblicua','paralela','fibra']]]},
  2:{n:2,id:'b2',title:'Ondas guiadas',exam:'Parcial 2',cls:'b2c',
     short:'Líneas de transmisión y guías de onda: propagación, reflexión, onda estacionaria, impedancia, potencia, geometrías planares y modos TE y TM.',
     groups:[['Líneas · 1. Línea de transmisión',['linea','modelo-circuital','sin-perdidas','cargada','potencia-linea','cargas-particulares','desadaptacion']],
             ['Líneas · 2. Geometrías de la línea',['planares','campos-linea']],
             ['Guías · 1. Paredes conductoras',['guias']],
             ['Guías · 2. Sección rectangular y circular',['guia-rectangular','modos-corte','atenuacion-guia','guia-circular']],
             ['Complemento',['smith']]]}
};
const TEMAS=[
 // ---------- BLOQUE 1 · RADIACIÓN ----------
 {id:'intro',b:1,n:'',title:'Ingeniería electromagnética y espectro',short:'Por qué estudiamos la onda electromagnética, el espectro radioeléctrico y quién lo regula.',pdf:[5,10],labs:['espectro'],old:['ingenieria']},
 {id:'maxwell',b:1,n:'1',title:'Ecuaciones de Maxwell',short:'Gauss, Faraday, Ampère–Maxwell y la continuidad en forma integral y diferencial, con los teoremas de la divergencia y de Stokes.',pdf:[11,18],labs:['maxwell3d'],old:['maxwell']},
 {id:'sinusoidal',b:1,n:'2',title:'Régimen permanente sinusoidal',short:'Variación senoidal, fasores y las leyes de Maxwell en notación fasorial.',pdf:[19,23],labs:['fasores']},
 {id:'medios',b:1,n:'3',title:'Campos en medios materiales',short:'Conductores y dieléctricos: conductividad, polarización, permitividad compleja y tangente de pérdidas.',pdf:[24,28],labs:['dielectrico'],old:['medios']},
 {id:'contorno',b:1,n:'4',title:'Condiciones de contorno',short:'Qué componentes de los campos se conservan al cruzar la superficie entre dos medios.',pdf:[29,33],labs:['contorno']},
 {id:'ecuacion-onda',b:1,n:'5',title:'La ecuación de onda',short:'Fenómenos ondulatorios, la ecuación de onda unidimensional y por qué la onda electromagnética se propaga en el espacio libre.',pdf:[34,41],labs:[],old:['ondas']},
 {id:'onda-plana',b:1,n:'6',title:'La onda plana',short:'Solución de onda plana, sus parámetros (k, λ, vp, η) y una aplicación: el efecto Doppler.',pdf:[42,49],labs:['ondaplana','doppler']},
 {id:'perdidas',b:1,n:'7',title:'Ondas planas en medios con pérdidas',short:'Constante de propagación compleja, atenuación, impedancia y casos de bajas y altas pérdidas.',pdf:[50,55],labs:['perdidas']},
 {id:'conductor-real',b:1,n:'8',title:'Propagación en un conductor real',short:'La onda dentro de un conductor de conductividad finita: profundidad de penetración y efecto pelicular.',pdf:[56,57],labs:['pelicular']},
 {id:'solucion-general',b:1,n:'9',title:'Solución general de onda plana',short:'La onda plana que viaja en cualquier dirección: vector de onda, tríada E, H, k y transversalidad.',pdf:[58,65],labs:['direccion']},
 {id:'poynting',b:1,n:'10',title:'Potencia y vector de Poynting',short:'El flujo de potencia que transporta la onda, la energía almacenada y el teorema de Poynting.',pdf:[66,71],labs:['poynting'],old:['energia']},
 {id:'polarizacion',b:1,n:'11',title:'Polarización',short:'Lineal, circular y elíptica: cómo se analiza la polarización de una onda plana.',pdf:[72,82],labs:['polarizacion']},
 {id:'reflexion-conductor',b:1,n:'12',title:'Reflexión en un conductor perfecto',short:'Incidencia normal sobre un conductor perfecto y la onda estacionaria que aparece.',pdf:[83,86],labs:['conductor']},
 {id:'incidencia-normal',b:1,n:'13',title:'Incidencia normal entre dieléctricos',short:'Coeficientes de reflexión y transmisión, onda estacionaria y potencia en el cambio de medio.',pdf:[87,92],labs:['normal']},
 {id:'incidencia-oblicua',b:1,n:'14',title:'Incidencia oblicua: polarización perpendicular',short:'Plano de incidencia, leyes de Snell y coeficientes de Fresnel para la polarización perpendicular.',pdf:[93,101],labs:['snell']},
 {id:'paralela',b:1,n:'15',title:'Polarización paralela, reflexión total y Brewster',short:'Coeficientes para la polarización paralela, ángulo crítico, reflexión total y cancelación de la onda reflejada.',pdf:[102,108],labs:['fresnel']},
 {id:'fibra',b:1,n:'16',title:'Aplicación: la fibra óptica',short:'Cómo la reflexión total guía la luz: apertura numérica y dispersión modal.',pdf:[109,112],labs:['fibra']},
 // ---------- BLOQUE 2 · ONDAS GUIADAS ----------
 {id:'linea',b:2,n:'1.1–1.2',part:'Líneas',title:'La línea de transmisión y la celda elemental',short:'Qué es una línea de transmisión, cuándo importa su longitud y el modelo de la celda elemental.',pdf:[127,129],labs:['celda'],old:['lineas']},
 {id:'modelo-circuital',b:2,n:'1.3',part:'Líneas',title:'Modelo circuital y propagación',short:'Ecuaciones del telegrafista, ecuación de onda en la línea, constante de propagación e impedancia característica.',pdf:[130,135],labs:[],old:['telegrafista']},
 {id:'sin-perdidas',b:2,n:'1.4',part:'Líneas',title:'Líneas sin pérdidas y de bajas pérdidas',short:'Las aproximaciones que se usan en la práctica: β, Z₀ y atenuación en líneas reales.',pdf:[136,139],labs:['propagacion']},
 {id:'cargada',b:2,n:'1.5',part:'Líneas',title:'Líneas cargadas',short:'Carga arbitraria, onda estacionaria, coeficiente de reflexión e impedancia de entrada.',pdf:[140,151],labs:['cargada','zin']},
 {id:'potencia-linea',b:2,n:'1.6',part:'Líneas',title:'Flujo de potencia',short:'Potencia incidente, reflejada y entregada a la carga; pérdidas de retorno.',pdf:[152,153],labs:['potencia_lt']},
 {id:'cargas-particulares',b:2,n:'1.7',part:'Líneas',title:'Cortocircuito, circuito abierto y periodicidad',short:'Líneas terminadas en corto o en abierto, el transformador de λ/4 y la periodicidad de la línea.',pdf:[154,161],labs:['cortoabierto','cuartoonda']},
 {id:'desadaptacion',b:2,n:'1.8',part:'Líneas',title:'Desadaptación de carga y generador',short:'Qué potencia llega a la carga cuando ni el generador ni la carga están adaptados.',pdf:[162,163],labs:['desadaptacion','pulso']},
 {id:'planares',b:2,n:'2.1–2.2',part:'Líneas',title:'Líneas planares: stripline y microstrip',short:'Geometría, campos, impedancia característica y diseño de stripline y microstrip.',pdf:[164,172],labs:['geometrias','microstrip']},
 {id:'campos-linea',b:2,n:'2.3–2.4',part:'Líneas',title:'Parámetros de la línea a partir de los campos',short:'L, C, R y G desde los campos; la línea coaxial y el método de la perturbación.',pdf:[173,181],labs:['coaxial'],old:['campos_lt','perturbacion']},
 {id:'guias',b:2,n:'1',part:'Guías',title:'Guías de onda de paredes conductoras',short:'Campos en una guía metálica: modos TE y TM y por qué no hay modo TEM.',pdf:[185,190],labs:['ondasguia'],old:['guias']},
 {id:'guia-rectangular',b:2,n:'2.1',part:'Guías',title:'Guía rectangular: modos TM y TE',short:'Solución de los campos en la guía rectangular y frecuencias de corte de cada modo.',pdf:[191,194],labs:['rectangular']},
 {id:'modos-corte',b:2,n:'2.2',part:'Guías',title:'Modos guiados y modos en corte',short:'Constante de fase, longitud de onda en la guía, velocidades de fase y de grupo, guías comerciales.',pdf:[195,199],labs:['dispersion']},
 {id:'atenuacion-guia',b:2,n:'2.3',part:'Guías',title:'Atenuación en la guía',short:'Pérdidas en las paredes y en el dieléctrico de la guía de ondas.',pdf:[200,202],labs:['atenuacion_guia']},
 {id:'guia-circular',b:2,n:'2.4',part:'Guías',title:'Guía circular',short:'Modos TE y TM con funciones de Bessel y el modo dominante TE₁₁.',pdf:[203,207],labs:['circular']},
 {id:'smith',b:2,n:'S',title:'La carta de Smith',short:'Complemento: la herramienta gráfica para líneas cargadas, adaptación de impedancias y capas.',pdf:null,labs:['smithcarta','smithmorph','smithstub','smithfreq','smithcapas'],old:['smith_intro','smith_bloques'],extra:true}
];
const RECURSOS=[
 {id:'formulario',title:'Formulario',short:'Las fórmulas clave de los dos bloques en una sola página.',old:'formulario'},
 {id:'erratas',title:'Erratas y precisiones',short:'Correcciones y matices sobre los apuntes y los enunciados.',old:'precisiones'}
];
