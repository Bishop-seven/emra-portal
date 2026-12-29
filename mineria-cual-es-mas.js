/* Minería en Números · duelos del juego "¿Cuál es más?" (portal.emra.cl/cual-es-mas).
   Hermano de "¿Dato o mito?": en vez de verdadero/falso, el jugador elige cuál de dos cifras es mayor.
   Se editan aquí, sin tocar la página. Cada duelo lleva su fuente y, si sale del libro,
   la página del PDF ("Minería en Números", 8ª ed., Consejo Minero, mayo 2025).
   La misma lista alimenta el "Kit para redes" (cual-es-mas.html?kit), que dibuja las stories
   y el carrusel de cada duelo listos para descargar. */
// ══════════════════════════════════════════════════════════════════════
//  id  = nombre corto (se usa en los archivos del kit)
//  tag = tema, en la etiqueta de la tarjeta
//  q   = la pregunta
//  a,b = las dos opciones: e = emoji, t = texto, v = valor numérico (para las barras), n = cifra que se muestra
//  r   = la opción correcta: 'a' o 'b' (la de mayor valor)
//  d   = explicación que aparece al responder
//  s   = fuente original
//  p   = página del libro Minería en Números; '' si el dato no viene del libro
//  rev = PENDIENTE DE REVISIÓN: por qué hay que confirmarlo antes de publicarlo
// ══════════════════════════════════════════════════════════════════════

// false = los duelos con `rev` no aparecen en el juego ni en el kit hasta que se revisen.
const CM_MOSTRAR_EN_REVISION=false;
// Cuántos duelos muestra cada juego (elige primero los que esa persona no ha visto).
const CM_POR_JUEGO=7;
// Link del juego (se comparte al terminar y aparece en las piezas de redes).
const CM_URL='https://portal.emra.cl/cual-es-mas';
const CM_URL_CORTA='portal.emra.cl/cual-es-mas';

const CUAL_ES_MAS=[
  {id:'cobre-region',tag:'Región de Antofagasta',q:'¿De dónde sale más cobre de Chile?',
    a:{e:'🏜️',t:'La Región de Antofagasta',v:53,n:'≈53%'},
    b:{e:'🇨🇱',t:'Todas las demás regiones juntas',v:47,n:'≈47%'},r:'a',
    d:'La Región de Antofagasta produce alrededor del 53% del cobre de Chile: más que todo el resto del país junto. Aquí está Escondida, la mina de cobre más grande del planeta.',
    s:'Documento oficial EMRA 2023–2050',p:'',
    rev:'El 47% es lo que resta del 53%; el documento EMRA dice "alrededor del 53%".'},
  {id:'agua',tag:'Agua',q:'¿Qué usa más agua en Chile?',
    a:{e:'⛏️',t:'La minería',v:4,n:'4%'},
    b:{e:'🚰',t:'El agua potable de las ciudades',v:12,n:'12%'},r:'b',
    d:'El agua potable usa el 12% del agua de Chile y la minería el 4%. El que más usa es el sector agropecuario, con el 72%.',
    s:'DGA',p:'79'},
  {id:'cobre-litio',tag:'Chile en el mundo',q:'¿De qué produce Chile una mayor parte del total mundial?',
    a:{e:'🟠',t:'Cobre',v:24,n:'24%'},
    b:{e:'🔋',t:'Litio',v:20,n:'20%'},r:'a',
    d:'Chile produce el 24% del cobre del mundo (1er lugar) y el 20% del litio (2° lugar). Muy cerca, pero gana el cobre.',
    s:'Cochilco, Sernageomin, USGS',p:'9'},
  {id:'codelco',tag:'Producción',q:'¿Quién produce más cobre en Chile?',
    a:{e:'🏛️',t:'Codelco',v:24,n:'24%'},
    b:{e:'🏢',t:'Las empresas privadas',v:76,n:'76%'},r:'b',
    d:'Codelco produce el 24% del cobre de Chile. El 76% restante lo producen empresas privadas.',
    s:'Cochilco',p:'10'},
  {id:'economia',tag:'Economía',q:'¿Dónde pesa más la minería?',
    a:{e:'📊',t:'En toda la economía de Chile (PIB)',v:12,n:'12%'},
    b:{e:'🚢',t:'En lo que Chile exporta',v:56,n:'56%'},r:'b',
    d:'La minería es el 12% del PIB de Chile, pero el 56% de las exportaciones. Y el 88% de esas exportaciones mineras es cobre.',
    s:'Banco Central, Cochilco',p:'16 y 30'},
  {id:'exporta',tag:'Exportación',q:'¿Cómo sale más cobre de Chile?',
    a:{e:'🪨',t:'Como concentrado',v:57,n:'57%'},
    b:{e:'🟧',t:'Como cátodos refinados',v:43,n:'43%'},r:'a',
    d:'El 57% se exporta como concentrado (con cerca de 30% de cobre) y el 43% como refinado, sobre todo cátodos de 99,99% de pureza.',
    s:'Cochilco',p:'28-29'},
  {id:'accidentes',tag:'Seguridad',q:'¿Dónde hay más accidentes laborales?',
    a:{e:'⛑️',t:'En la minería',v:0.9,n:'0,9%'},
    b:{e:'🇨🇱',t:'En el promedio de Chile',v:2.6,n:'2,6%'},r:'b',
    d:'La minería tiene la tasa de accidentes más baja por actividad económica: 0,9%, frente a 2,6% del promedio del país.',
    s:'Min. del Trabajo, SUSESO',p:'49'},
  {id:'rajo',tag:'Producción',q:'¿De dónde se saca más cobre en Chile?',
    a:{e:'☀️',t:'De minas a rajo abierto',v:88,n:'88%'},
    b:{e:'🕳️',t:'De minas subterráneas',v:12,n:'12%'},r:'a',
    d:'El 88% del cobre de Chile se extrae de minas a rajo abierto, es decir, a cielo abierto.',
    s:'Cochilco',p:'35',
    rev:'El 12% es lo que resta del 88%; el libro solo da el 88%.'},
  {id:'ley',tag:'La roca',q:'¿Cuándo daba más cobre una tonelada de roca?',
    a:{e:'📅',t:'En 2004',v:10,n:'10 kg'},
    b:{e:'📆',t:'En 2023',v:5.8,n:'5,8 kg'},r:'a',
    d:'En 2004 una tonelada de roca daba 10 kg de cobre; en 2023, solo 5,8 kg. Por eso hoy hay que mover más roca para obtener el mismo cobre.',
    s:'Cochilco',p:'11'},
  {id:'estatua-camion',tag:'Gigantes',q:'¿Qué pesa más?',
    a:{e:'🗽',t:'El cobre de la Estatua de la Libertad',v:31,n:'31 t'},
    b:{e:'🚛',t:'Lo que carga un camión minero en un viaje',v:400,n:'400 t'},r:'b',
    d:'La piel de la Estatua de la Libertad tiene 31 toneladas de cobre. Un camión minero gigante carga hasta 400 toneladas en un solo viaje: casi 13 estatuas.',
    s:'National Park Service, Liebherr',p:'44 y 58',
    rev:'"Casi 13 estatuas" es un cálculo nuestro (400 ÷ 31 = 12,9).'},
  {id:'casa-bus',tag:'El cobre en tu vida',q:'¿Dónde hay más cobre?',
    a:{e:'🏠',t:'En una casa',v:200,n:'200 kg'},
    b:{e:'🚌',t:'En un bus eléctrico',v:369,n:'369 kg'},r:'b',
    d:'Una casa tiene unos 200 kg de cobre en cables y cañerías. Un bus eléctrico lleva 369 kg; un auto eléctrico, 83 kg; y uno a bencina, 23 kg.',
    s:'Codelco, ICA',p:'86 y 91'},
  {id:'local',tag:'Trabajo',q:'¿Dónde vive la mayoría de quienes trabajan en minería?',
    a:{e:'🏡',t:'En la misma región donde trabajan',v:7,n:'7 de 10'},
    b:{e:'✈️',t:'En otra región',v:3,n:'3 de 10'},r:'a',
    d:'7 de cada 10 personas que trabajan en minería viven en la misma región donde trabajan.',
    s:'CCM-Eleva',p:'54'},
  {id:'escondida',tag:'Región de Antofagasta',q:'¿Qué produce más cobre en un año?',
    a:{e:'⛰️',t:'Escondida, en la Región de Antofagasta',v:1000000,n:'+1 millón t'},
    b:{e:'⛏️',t:'5 minas grandes promedio, juntas',v:625000,n:'625.000 t'},r:'a',
    d:'Escondida produce más de 1 millón de toneladas de cobre al año. Una mina grande promedio produce 125.000: Escondida equivale a más de 8 de ellas.',
    s:'BHP, CEPAL',p:'64 y 40',
    rev:'625.000 t (5 × 125.000) y "más de 8" son cálculos nuestros con cifras del libro.'},
  {id:'china',tag:'Chile en el mundo',q:'¿Qué parte del total mundial usa China?',
    a:{e:'🟠',t:'Del cobre',v:60,n:'60%'},
    b:{e:'🥇',t:'Del oro',v:29,n:'29%'},r:'a',
    d:'China es el mayor consumidor del mundo: usa el 60% del cobre y el 29% del oro.',
    s:'Cochilco, World Gold Council',p:'23'}
];
