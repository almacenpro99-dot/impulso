/* ============================================================
   IMPULSO — Datos de la academia
   Para añadir contenido edita SOLO este archivo:
   - EXERCISES: catálogo de ejercicios (nombre, grupo, músculos,
     equipo, evidencia, tips)
   - PROGRAMS: programas con sus días y ejercicios
   El campo "ej" de cada día debe coincidir con una clave de EXERCISES.
   Catálogo basado en evidencia: estudios EMG de ACE Fitness,
   Stronger by Science y revisiones de hipertrofia (Schoenfeld).
   ============================================================ */

const BRAND = {
  nombre: 'IMPULSO',
  tagline: 'Tu entrenamiento, paso a paso',
};

// Orden de los grupos en el catálogo
const GRUPOS = ['Pecho', 'Espalda', 'Hombro', 'Pierna', 'Glúteo y femoral', 'Bíceps', 'Tríceps', 'Core', 'Gemelos'];

const EXERCISES = {

  /* ---------- PECHO ---------- */
  'press-banca': {
    nombre: 'Press de banca / suelo',
    grupo: 'Pecho',
    equipo: 'Mancuernas o barra',
    evidencia: 'Nº1 en activación EMG del pectoral. El básico de empuje.',
    musculos: ['Pecho', 'Tríceps', 'Hombro'],
    tips: [
      'Tumbado, rodillas flexionadas y zona lumbar apoyada.',
      'Empuja hasta estirar los brazos sin bloquear los codos.',
      'Baja controlado; en suelo, hasta que los codos toquen.',
    ],
  },
  'press-inclinado': {
    nombre: 'Press inclinado',
    grupo: 'Pecho',
    equipo: 'Mancuernas + banco',
    evidencia: 'La mayor activación del pectoral superior según EMG.',
    musculos: ['Pecho superior', 'Hombro', 'Tríceps'],
    tips: [
      'Banco a 30-45°: más inclinación = más hombro, menos pecho.',
      'Empuja las mancuernas en vertical, no hacia atrás.',
      'Escápulas juntas y pegadas al banco todo el tiempo.',
    ],
  },
  'flexiones': {
    nombre: 'Flexiones',
    grupo: 'Pecho',
    equipo: 'Peso corporal',
    evidencia: 'Con la técnica correcta, activación comparable al press con carga equivalente.',
    musculos: ['Pecho', 'Tríceps', 'Core'],
    tips: [
      'Cuerpo en línea recta de cabeza a talones.',
      'Codos a unos 45° del cuerpo, no pegados ni en cruz.',
      'Si no llegas, apoya las rodillas y mantén la técnica.',
    ],
  },

  /* ---------- ESPALDA ---------- */
  'dominadas': {
    nombre: 'Dominadas / jalón',
    grupo: 'Espalda',
    equipo: 'Barra de dominadas o polea',
    evidencia: 'Máxima activación del dorsal ancho. Con agarre supino suma mucho bíceps.',
    musculos: ['Dorsal', 'Bíceps', 'Romboides'],
    tips: [
      'Empieza colgado del todo y sube hasta pasar la barbilla.',
      'Piensa en llevar los codos hacia el suelo, no en tirar con brazos.',
      'Si no salen, usa goma elástica o jalón al pecho.',
    ],
  },
  'remo-mancuerna': {
    nombre: 'Remo con mancuerna',
    grupo: 'Espalda',
    equipo: 'Mancuerna',
    evidencia: 'El remo inclinado es de los mejores para dorsal, romboides y deltoides posterior en EMG.',
    musculos: ['Espalda', 'Bíceps'],
    tips: [
      'Tronco inclinado, espalda recta y core firme.',
      'Lleva la mancuerna hacia la cadera, no hacia el pecho.',
      'Junta la escápula al subir; baja lento.',
    ],
  },
  'face-pull': {
    nombre: 'Face pull',
    grupo: 'Espalda',
    equipo: 'Goma elástica o polea',
    evidencia: 'Clave para deltoides posterior y salud del hombro; compensa tanto empuje.',
    musculos: ['Deltoides posterior', 'Trapecio', 'Rotadores'],
    tips: [
      'Tira de la goma hacia la cara, codos altos y abiertos.',
      'Termina con las manos a los lados de las orejas.',
      'Ligero y controlado: es un ejercicio de calidad, no de carga.',
    ],
  },

  /* ---------- HOMBRO ---------- */
  'press-militar': {
    nombre: 'Press militar',
    grupo: 'Hombro',
    equipo: 'Mancuernas',
    evidencia: 'ACE: la mayor activación del deltoides anterior.',
    musculos: ['Hombro', 'Tríceps', 'Core'],
    tips: [
      'De pie, abdomen firme para no arquear la espalda.',
      'Empuja las mancuernas en vertical hasta estirar los brazos.',
      'Baja controlado hasta la altura de las orejas.',
    ],
  },
  'elevaciones-laterales': {
    nombre: 'Elevaciones laterales',
    grupo: 'Hombro',
    equipo: 'Mancuernas',
    evidencia: 'El mejor aislamiento del deltoides medio (la "anchura" de hombros).',
    musculos: ['Hombro'],
    tips: [
      'Sube los brazos hasta la altura de los hombros, no más.',
      'Codos ligeramente flexionados, como abrazando un barril.',
      'Peso ligero y control: aquí no se va a fallo con trampa.',
    ],
  },
  'pajaros': {
    nombre: 'Pájaros (rear delt fly)',
    grupo: 'Hombro',
    equipo: 'Mancuernas',
    evidencia: 'ACE: top-2 en activación del deltoides posterior junto al remo 45°.',
    musculos: ['Deltoides posterior', 'Espalda alta'],
    tips: [
      'Tronco inclinado casi paralelo al suelo, espalda recta.',
      'Abre los brazos como alas hasta la altura de los hombros.',
      'No balancees: si necesitas impulso, baja el peso.',
    ],
  },

  /* ---------- PIERNA ---------- */
  'sentadilla': {
    nombre: 'Sentadilla',
    grupo: 'Pierna',
    equipo: 'Peso corporal, mancuernas o barra',
    evidencia: 'La mayor activación conjunta de cuádriceps, glúteo e isquios. El rey del tren inferior.',
    musculos: ['Cuádriceps', 'Glúteo', 'Core'],
    tips: [
      'Pies al ancho de hombros, puntas ligeramente abiertas.',
      'Baja hasta que el muslo quede paralelo al suelo.',
      'Talones pegados al suelo; las rodillas siguen la dirección de los pies.',
    ],
  },
  'zancadas': {
    nombre: 'Zancadas',
    grupo: 'Pierna',
    equipo: 'Peso corporal o mancuernas',
    evidencia: 'Más activación del glúteo medio que la sentadilla; top unilateral.',
    musculos: ['Cuádriceps', 'Glúteo'],
    tips: [
      'Paso largo al frente; la rodilla de atrás baja hacia el suelo.',
      'La rodilla delantera no pasa la punta del pie.',
      'Tronco erguido, mirada al frente.',
    ],
  },
  'sentadilla-bulgara': {
    nombre: 'Sentadilla búlgara',
    grupo: 'Pierna',
    equipo: 'Banco o silla + mancuernas',
    evidencia: 'Estímulo unilateral top de cuádriceps y glúteo con menos carga en la espalda.',
    musculos: ['Cuádriceps', 'Glúteo'],
    tips: [
      'Pie trasero apoyado en un banco o silla.',
      'Baja vertical: la rodilla trasera busca el suelo.',
      'El peso va en la pierna delantera, talón bien apoyado.',
    ],
  },
  'step-up': {
    nombre: 'Step-up (subida al cajón)',
    grupo: 'Pierna',
    equipo: 'Cajón, banco o escalón',
    evidencia: 'Entre los de mayor activación de glúteo medio y mayor en estudios EMG.',
    musculos: ['Glúteo', 'Cuádriceps'],
    tips: [
      'Sube empujando con el talón de la pierna de arriba.',
      'No te impulses con la pierna de abajo.',
      'Baja lento y controlado; eso es la mitad del ejercicio.',
    ],
  },

  /* ---------- GLÚTEO Y FEMORAL ---------- */
  'hip-thrust': {
    nombre: 'Hip thrust',
    grupo: 'Glúteo y femoral',
    equipo: 'Banco + mancuerna o barra',
    evidencia: 'La máxima activación EMG del glúteo mayor de todos los ejercicios estudiados.',
    musculos: ['Glúteo', 'Femoral'],
    tips: [
      'Espalda alta apoyada en el banco, peso sobre la cadera.',
      'Sube hasta alinear rodilla-cadera-hombro y aprieta arriba 1 segundo.',
      'Barbilla ligeramente metida, costillas abajo: no arquees la lumbar.',
    ],
  },
  'puente-gluteo': {
    nombre: 'Puente de glúteo',
    grupo: 'Glúteo y femoral',
    equipo: 'Peso corporal',
    evidencia: 'Versión accesible del hip thrust; excelente activación con cero material.',
    musculos: ['Glúteo', 'Femoral'],
    tips: [
      'Tumbado, pies cerca del glúteo y apoyados al completo.',
      'Sube la cadera apretando glúteo hasta alinear rodilla-cadera-hombro.',
      'Aguanta 1 segundo arriba y baja controlado.',
    ],
  },
  'peso-muerto': {
    nombre: 'Peso muerto',
    grupo: 'Glúteo y femoral',
    equipo: 'Barra o mancuernas',
    evidencia: 'El ejercicio que más masa muscular recluta en total: cadena posterior completa.',
    musculos: ['Glúteo', 'Femoral', 'Espalda'],
    tips: [
      'La barra sube pegada a las piernas, espalda recta siempre.',
      'Empuja el suelo con las piernas; no tires con la espalda.',
      'Bloquea arriba apretando glúteo, sin echarte hacia atrás.',
    ],
  },
  'peso-muerto-rumano': {
    nombre: 'Peso muerto rumano',
    grupo: 'Glúteo y femoral',
    equipo: 'Mancuernas o barra',
    evidencia: 'Top en activación de isquiosurales junto al curl nórdico.',
    musculos: ['Femoral', 'Glúteo', 'Espalda baja'],
    tips: [
      'Piernas casi rectas, cadera hacia atrás como cerrando una puerta.',
      'Espalda recta SIEMPRE; baja solo hasta donde no se curve.',
      'Siente el estiramiento en el femoral y sube apretando glúteo.',
    ],
  },

  /* ---------- BÍCEPS ---------- */
  'curl-concentrado': {
    nombre: 'Curl concentrado',
    grupo: 'Bíceps',
    equipo: 'Mancuerna + banco',
    evidencia: 'ACE: el nº1 en activación del bíceps de todos los curls estudiados.',
    musculos: ['Bíceps'],
    tips: [
      'Sentado, codo apoyado en la cara interna del muslo.',
      'Sube solo el antebrazo; el codo no se despega.',
      'Aprieta arriba y baja en 2-3 segundos.',
    ],
  },
  'curl-biceps': {
    nombre: 'Curl de bíceps',
    grupo: 'Bíceps',
    equipo: 'Mancuernas',
    evidencia: 'El básico: eficaz siempre que no haya balanceo de tronco.',
    musculos: ['Bíceps', 'Antebrazo'],
    tips: [
      'Codos pegados al cuerpo, no se mueven.',
      'Sube sin balancear el tronco.',
      'Baja lento: la bajada también entrena.',
    ],
  },

  /* ---------- TRÍCEPS ---------- */
  'flexiones-diamante': {
    nombre: 'Flexiones diamante',
    grupo: 'Tríceps',
    equipo: 'Peso corporal',
    evidencia: 'ACE: el nº1 en activación del tríceps, por delante de fondos y extensiones.',
    musculos: ['Tríceps', 'Pecho'],
    tips: [
      'Manos juntas bajo el pecho formando un rombo.',
      'Codos hacia atrás, pegados al cuerpo al bajar.',
      'Si es muy duro, apóyate en las rodillas.',
    ],
  },
  'fondos': {
    nombre: 'Fondos (dips)',
    grupo: 'Tríceps',
    equipo: 'Paralelas o banco',
    evidencia: 'Top-2 de tríceps en ACE; también gran activación de pectoral inferior.',
    musculos: ['Tríceps', 'Pecho', 'Hombro'],
    tips: [
      'Baja hasta que el hombro quede a la altura del codo, no más.',
      'Tronco vertical = más tríceps; inclinado = más pecho.',
      'Versión fácil: fondos entre banco y suelo con pies apoyados.',
    ],
  },
  'extension-triceps': {
    nombre: 'Extensión sobre cabeza',
    grupo: 'Tríceps',
    equipo: 'Mancuerna',
    evidencia: 'Trabaja la cabeza larga del tríceps en máximo estiramiento: clave para el volumen del brazo.',
    musculos: ['Tríceps'],
    tips: [
      'Mancuerna a dos manos por detrás de la cabeza.',
      'Codos apuntando al techo, quietos y cerca de las orejas.',
      'Estira los brazos sin bloquear de golpe.',
    ],
  },

  /* ---------- CORE ---------- */
  'plancha': {
    nombre: 'Plancha',
    grupo: 'Core',
    equipo: 'Peso corporal',
    evidencia: 'El anti-extensión de referencia: máxima estabilidad con mínima carga lumbar.',
    musculos: ['Core', 'Hombro'],
    tips: [
      'Antebrazos en el suelo, codos bajo los hombros.',
      'Aprieta abdomen y glúteo: nada de cadera caída ni en pico.',
      'Respira normal, no aguantes el aire.',
    ],
  },
  'plancha-lateral': {
    nombre: 'Plancha lateral',
    grupo: 'Core',
    equipo: 'Peso corporal',
    evidencia: 'El mejor anti-flexión lateral; top de oblicuos y cuadrado lumbar con carga segura.',
    musculos: ['Oblicuos', 'Core'],
    tips: [
      'Codo bajo el hombro, cuerpo en línea recta de lado.',
      'Cadera arriba: que no se hunda hacia el suelo.',
      'Aguanta el tiempo indicado y cambia de lado.',
    ],
  },
  'crunch-bicicleta': {
    nombre: 'Crunch bicicleta',
    grupo: 'Core',
    equipo: 'Peso corporal',
    evidencia: 'ACE: el nº1 en activación del recto abdominal y oblicuos entre 13 ejercicios de abs.',
    musculos: ['Abdomen', 'Oblicuos'],
    tips: [
      'Lleva el codo a la rodilla contraria alternando, pedaleando.',
      'Lumbar pegada al suelo en todo momento.',
      'Movimiento lento y controlado, no a toda velocidad.',
    ],
  },
  'mountain-climbers': {
    nombre: 'Mountain climbers',
    grupo: 'Core',
    equipo: 'Peso corporal',
    evidencia: 'Core dinámico + trabajo cardiovascular en un solo movimiento.',
    musculos: ['Core', 'Cardio'],
    tips: [
      'Posición de plancha con brazos estirados.',
      'Lleva las rodillas al pecho alternando, con ritmo.',
      'Cadera baja y estable: que no rebote.',
    ],
  },

  /* ---------- GEMELOS ---------- */
  'elevacion-talones': {
    nombre: 'Elevación de talones',
    grupo: 'Gemelos',
    equipo: 'Peso corporal o mancuernas',
    evidencia: 'El aislamiento de gemelo más estudiado; mejor con pausa arriba y rango completo.',
    musculos: ['Gemelos', 'Sóleo'],
    tips: [
      'Sube a la punta de los pies lo más alto posible.',
      'Pausa de 1 segundo arriba, baja lento hasta estirar.',
      'En un escalón el rango es mayor: mejor resultado.',
    ],
  },
};

// ============================================================
// DIETA del cliente — editable por el entrenador.
// Cada alimento lleva cantidad (peso) y sus macros:
// kcal, p = proteína (g), c = carbohidratos (g), g = grasas (g).
// Los totales por comida y del día se calculan solos.
// ============================================================
const DIETA = {
  nombre: 'Plan de definición',
  objetivo: { kcal: 2000, p: 160, c: 195, g: 60 },
  notas: 'Bebe 2-3 L de agua al día. Las cantidades son en crudo salvo que se indique. Puedes cambiar pollo por pavo o merluza en la misma cantidad.',
  comidas: [
    {
      nombre: 'Desayuno',
      alimentos: [
        { nombre: 'Avena', cantidad: '60 g', kcal: 228, p: 8, c: 39, g: 4 },
        { nombre: 'Claras de huevo', cantidad: '200 ml', kcal: 104, p: 22, c: 2, g: 0 },
        { nombre: 'Plátano', cantidad: '1 pieza (100 g)', kcal: 89, p: 1, c: 23, g: 0 },
      ],
    },
    {
      nombre: 'Comida',
      alimentos: [
        { nombre: 'Arroz blanco', cantidad: '80 g (crudo)', kcal: 288, p: 6, c: 63, g: 1 },
        { nombre: 'Pechuga de pollo', cantidad: '200 g', kcal: 330, p: 62, c: 0, g: 7 },
        { nombre: 'Aceite de oliva', cantidad: '10 ml', kcal: 90, p: 0, c: 0, g: 10 },
        { nombre: 'Verduras variadas', cantidad: '200 g', kcal: 50, p: 3, c: 10, g: 0 },
      ],
    },
    {
      nombre: 'Merienda',
      alimentos: [
        { nombre: 'Yogur griego 0%', cantidad: '170 g', kcal: 100, p: 17, c: 6, g: 1 },
        { nombre: 'Nueces', cantidad: '20 g', kcal: 131, p: 3, c: 3, g: 13 },
        { nombre: 'Manzana', cantidad: '1 pieza', kcal: 95, p: 0, c: 25, g: 0 },
      ],
    },
    {
      nombre: 'Cena',
      alimentos: [
        { nombre: 'Salmón', cantidad: '150 g', kcal: 312, p: 30, c: 0, g: 21 },
        { nombre: 'Patata cocida', cantidad: '200 g', kcal: 172, p: 4, c: 39, g: 0 },
        { nombre: 'Ensalada verde', cantidad: 'libre', kcal: 25, p: 1, c: 5, g: 0 },
      ],
    },
  ],
};

// Planificación semanal — lo PRIMERO que ve el cliente al entrar.
// entreno: null = descanso; si no, referencia a un día de un programa.
const SEMANA = [
  { dia: 'Lunes',     entreno: { pid: 'fullbody-3d', did: 'd1' } },
  { dia: 'Martes',    entreno: null },
  { dia: 'Miércoles', entreno: { pid: 'fullbody-3d', did: 'd2' } },
  { dia: 'Jueves',    entreno: null },
  { dia: 'Viernes',   entreno: { pid: 'fullbody-3d', did: 'd3' } },
  { dia: 'Sábado',    entreno: { pid: 'core-express', did: 'circuito' } },
  { dia: 'Domingo',   entreno: null },
];

const PROGRAMS = [
  {
    id: 'fullbody-3d',
    nombre: 'Full Body 3 Días',
    descripcion: 'Programa de cuerpo completo para ganar fuerza y tono entrenando 3 días por semana. Solo necesitas un par de mancuernas.',
    nivel: 'Principiante · Intermedio',
    material: 'Mancuernas',
    dias: [
      {
        id: 'd1',
        nombre: 'Día 1 · Empuje + Pierna',
        ejercicios: [
          { ej: 'sentadilla', series: 4, reps: '10-12', descanso: 90 },
          { ej: 'press-banca', series: 3, reps: '10', descanso: 90 },
          { ej: 'press-militar', series: 3, reps: '10', descanso: 90 },
          { ej: 'zancadas', series: 3, reps: '10 / lado', descanso: 60 },
          { ej: 'plancha', series: 3, reps: '30-45 seg', descanso: 45 },
        ],
      },
      {
        id: 'd2',
        nombre: 'Día 2 · Tirón + Cadena posterior',
        ejercicios: [
          { ej: 'peso-muerto-rumano', series: 4, reps: '10', descanso: 90 },
          { ej: 'remo-mancuerna', series: 4, reps: '10 / lado', descanso: 75 },
          { ej: 'curl-biceps', series: 3, reps: '12', descanso: 60 },
          { ej: 'puente-gluteo', series: 3, reps: '15', descanso: 60 },
          { ej: 'mountain-climbers', series: 3, reps: '30 seg', descanso: 45 },
        ],
      },
      {
        id: 'd3',
        nombre: 'Día 3 · Full body metabólico',
        ejercicios: [
          { ej: 'sentadilla', series: 3, reps: '12', descanso: 75 },
          { ej: 'flexiones', series: 3, reps: 'Máximas', descanso: 75 },
          { ej: 'remo-mancuerna', series: 3, reps: '12 / lado', descanso: 60 },
          { ej: 'elevaciones-laterales', series: 3, reps: '15', descanso: 60 },
          { ej: 'plancha', series: 3, reps: '45 seg', descanso: 45 },
        ],
      },
    ],
  },
  {
    id: 'core-express',
    nombre: 'Core Express 15’',
    descripcion: 'Circuito corto de core para días sin tiempo. Sin material, en cualquier sitio. Haz las 3 rondas seguidas.',
    nivel: 'Todos los niveles',
    material: 'Sin material',
    dias: [
      {
        id: 'circuito',
        nombre: 'Circuito · 3 rondas',
        ejercicios: [
          { ej: 'plancha', series: 3, reps: '40 seg', descanso: 20 },
          { ej: 'mountain-climbers', series: 3, reps: '30 seg', descanso: 20 },
          { ej: 'puente-gluteo', series: 3, reps: '20', descanso: 20 },
          { ej: 'flexiones', series: 3, reps: '12', descanso: 40 },
        ],
      },
    ],
  },
];
