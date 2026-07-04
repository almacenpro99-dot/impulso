/* ============================================================
   IMPULSO — Ilustraciones SVG de ejercicios
   Figuras de línea, vista lateral (o frontal), estilo atlético.
   getExerciseSVG(id) devuelve el SVG del ejercicio o un
   placeholder si aún no tiene ilustración.
   ============================================================ */

(function () {
  // Estilos comunes
  const B = 'stroke="#16233a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"'; // cuerpo
  const A = 'stroke="#2563eb" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"'; // acento
  const D = 'stroke="#2563eb" stroke-width="9" stroke-linecap="round"'; // mancuerna
  const E = 'stroke="#94a3b8" stroke-width="5" stroke-linecap="round"'; // equipamiento (bancos, barras)

  const head = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#16233a"/>`;
  const line = (x1, y1, x2, y2, attrs = B) => `<path d="M${x1},${y1} L${x2},${y2}" ${attrs}/>`;
  const path = (d, attrs = B) => `<path d="${d}" ${attrs}/>`;
  const floor = `<line x1="18" y1="132" x2="182" y2="132" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>`;

  // Flecha vertical (doble punta si double=true)
  function arrV(x, y1, y2, double = true) {
    let s = line(x, y1, x, y2, A);
    s += path(`M${x - 6},${y2 - 8} L${x},${y2} L${x + 6},${y2 - 8}`, A); // punta inferior
    if (double) s += path(`M${x - 6},${y1 + 8} L${x},${y1} L${x + 6},${y1 + 8}`, A); // punta superior
    return s;
  }
  // Flecha vertical hacia arriba
  function arrUp(x, y1, y2) {
    return line(x, y1, x, y2, A) + path(`M${x - 6},${y2 + 8} L${x},${y2} L${x + 6},${y2 + 8}`, A);
  }
  // Flecha curva (d = trazado, punta al final en px,py apuntando según ángulo dado por dx,dy)
  function arrCurve(d, px, py, a1x, a1y, a2x, a2y) {
    return path(d, A) + path(`M${a1x},${a1y} L${px},${py} L${a2x},${a2y}`, A);
  }

  function wrap(inner) {
    return `<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${floor}${inner}</svg>`;
  }

  const SVGS = {
    'sentadilla': wrap(
      head(117, 57) +
      path('M112,67 L96,97', B) +          // espalda
      path('M96,97 L124,101 L120,132', B) + // muslo + tibia
      line(106, 74, 142, 68) +              // brazos al frente
      arrV(165, 62, 115)
    ),

    'flexiones': wrap(
      head(152, 88, 9.5) +
      path('M140,94 L58,118 L52,131', B) +  // cuerpo recto hasta el pie
      path('M138,96 L126,114 L134,131', B) + // brazo flexionado
      arrV(172, 72, 112)
    ),

    'press-banca': wrap(
      head(52, 114, 9) +
      line(62, 116, 112, 112) +              // tronco tumbado
      path('M112,112 L134,88 L142,130', B) + // pierna flexionada
      line(78, 112, 78, 68) +                // brazo vertical
      line(66, 64, 90, 64, D) +              // mancuerna
      arrUp(108, 66, 42)
    ),

    'press-militar': wrap(
      head(100, 42) +
      line(100, 54, 100, 98) +
      path('M100,98 L92,132', B) + path('M100,98 L108,132', B) +
      line(100, 60, 80, 30) + line(100, 60, 120, 30) +
      line(70, 26, 90, 26, D) + line(110, 26, 130, 26, D) +
      arrUp(160, 72, 42)
    ),

    'zancadas': wrap(
      head(95, 42) +
      line(95, 54, 95, 94) +
      path('M95,94 L124,98 L124,131', B) +   // pierna delantera
      path('M95,94 L76,116 L60,131', B) +    // pierna trasera
      line(95, 62, 93, 95) +                 // brazo
      arrV(155, 62, 115)
    ),

    'plancha': wrap(
      head(152, 86, 9) +
      path('M142,92 L58,116 L52,130', B) +   // cuerpo recto
      path('M140,94 L136,120 L160,122', B) + // antebrazo apoyado
      path('M150,76 L62,102', 'stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 9" fill="none"') // línea de alineación
    ),

    'remo-mancuerna': wrap(
      head(137, 60, 9.5) +
      path('M88,86 L128,66', B) +            // espalda inclinada
      path('M88,86 L94,110 L90,132', B) +    // pierna
      line(122, 70, 120, 102) +              // brazo colgando
      line(110, 104, 132, 104, D) +          // mancuerna
      arrUp(158, 104, 74)
    ),

    'peso-muerto-rumano': wrap(
      head(59, 62, 9.5) +
      path('M108,82 L68,66', B) +            // espalda plana
      path('M108,82 L112,108 L110,132', B) + // pierna casi recta
      line(76, 70, 72, 102) +                // brazo colgando
      line(62, 104, 84, 104, D) +            // mancuerna
      arrCurve('M142,58 Q162,74 152,96', 152, 96, 146, 88, 161, 92)
    ),

    'curl-biceps': wrap(
      head(95, 44) +
      line(95, 56, 95, 98) +
      path('M95,98 L88,132', B) + path('M95,98 L102,132', B) +
      path('M95,64 L98,90 L122,74', B) +     // brazo con curl
      line(114, 71, 132, 68, D) +            // mancuerna
      arrCurve('M142,96 Q156,80 142,62', 142, 62, 136, 71, 150, 68)
    ),

    'elevaciones-laterales': wrap(          // vista frontal
      head(100, 42) +
      line(100, 54, 100, 98) +
      path('M100,98 L90,132', B) + path('M100,98 L110,132', B) +
      line(100, 62, 62, 58) + line(100, 62, 138, 58) +
      `<circle cx="56" cy="58" r="7" fill="#2563eb"/>` +
      `<circle cx="144" cy="58" r="7" fill="#2563eb"/>` +
      arrCurve('M48,94 Q34,78 44,64', 44, 64, 38, 71, 50, 71) +
      arrCurve('M152,94 Q166,78 156,64', 156, 64, 150, 71, 162, 71)
    ),

    'puente-gluteo': wrap(
      head(52, 120, 9) +
      path('M62,120 L110,90', B) +           // tronco elevado
      path('M110,90 L132,96 L136,131', B) +  // muslo + tibia
      line(74, 121, 94, 127) +               // brazo en el suelo
      arrUp(108, 78, 54)
    ),

    'mountain-climbers': wrap(
      head(152, 78, 9) +
      line(142, 84, 148, 128) +              // brazo recto
      path('M142,84 L92,100', B) +           // tronco
      path('M92,100 L56,124 L50,131', B) +   // pierna extendida
      path('M92,100 L118,104 L112,126', B) + // pierna recogida
      line(58, 58, 104, 58, A) +             // flecha horizontal doble (alternancia)
      path('M66,52 L58,58 L66,64', A) +
      path('M96,52 L104,58 L96,64', A)
    ),

    'press-inclinado': wrap(
      line(42, 124, 96, 86, E) +             // banco inclinado
      line(96, 86, 96, 131, E) +             // pata del banco
      head(106, 78, 9.5) +
      path('M96,86 L64,110', B) +            // tronco sobre el banco
      path('M64,110 L86,114 L90,131', B) +   // pierna al suelo
      line(94, 82, 96, 52) +                 // brazo empujando
      line(84, 48, 108, 48, D) +             // mancuerna
      arrUp(140, 62, 36)
    ),

    'dominadas': wrap(
      line(55, 26, 145, 26, E) +             // barra
      head(100, 52) +
      line(100, 64, 100, 96) +               // tronco colgando
      line(100, 68, 82, 30) + line(100, 68, 118, 30) + // brazos a la barra
      path('M100,96 L92,112 L100,126', B) +  // piernas flexionadas
      arrUp(160, 92, 52)
    ),

    'face-pull': wrap(
      head(88, 46) +
      line(88, 58, 88, 98) +
      path('M88,98 L82,132', B) + path('M88,98 L96,132', B) +
      path('M88,62 L112,56 L126,52', B) +    // brazo con codo alto
      path('M126,52 L172,44', 'stroke="#2563eb" stroke-width="4" stroke-dasharray="3 7" stroke-linecap="round" fill="none"') + // goma
      path('M136,44 L126,52 L138,58', A)     // flecha hacia la cara
    ),

    'pajaros': wrap(
      head(130, 56, 9.5) +
      path('M84,82 L122,62', B) +            // tronco inclinado
      path('M84,82 L90,106 L86,132', B) +    // pierna
      line(116, 66, 112, 98) +               // brazo colgando
      `<circle cx="112" cy="104" r="6.5" fill="#2563eb"/>` + // mancuerna
      arrCurve('M120,100 Q146,92 152,68', 152, 68, 144, 72, 158, 76)
    ),

    'hip-thrust': wrap(
      line(30, 102, 64, 102, E) +            // banco
      line(36, 102, 36, 131, E) + line(58, 102, 58, 131, E) +
      head(46, 88, 9) +
      path('M58,100 L104,86', B) +           // tronco (hombros en banco)
      path('M104,86 L128,92 L132,131', B) +  // muslo + tibia
      `<circle cx="104" cy="78" r="9" fill="#2563eb"/>` + // disco sobre la cadera
      arrUp(104, 62, 42)
    ),

    'peso-muerto': wrap(
      head(60, 54, 9.5) +
      path('M106,76 L69,60', B) +            // espalda plana
      path('M106,76 L98,104 L102,131', B) +  // pierna flexionada
      line(76, 64, 72, 108) +                // brazo
      `<circle cx="72" cy="117" r="12" fill="none" stroke="#2563eb" stroke-width="5"/>` + // disco
      `<circle cx="72" cy="117" r="2.5" fill="#2563eb"/>` +
      arrUp(150, 108, 68)
    ),

    'sentadilla-bulgara': wrap(
      line(128, 102, 168, 102, E) +          // banco trasero
      line(134, 102, 134, 131, E) + line(162, 102, 162, 131, E) +
      head(82, 40) +
      line(82, 52, 82, 92) +
      path('M82,92 L104,98 L100,131', B) +   // pierna delantera
      path('M82,92 L112,112 L136,100', B) +  // pierna trasera al banco
      line(82, 60, 80, 92) +                 // brazo
      arrV(52, 58, 110)
    ),

    'step-up': wrap(
      `<rect x="118" y="94" width="50" height="38" rx="4" fill="none" stroke="#94a3b8" stroke-width="5"/>` + // cajón
      head(96, 34) +
      line(96, 46, 96, 84) +
      path('M96,84 L122,86 L126,94', B) +    // pierna sobre el cajón
      path('M96,84 L90,108 L88,131', B) +    // pierna en el suelo
      line(96, 54, 94, 86) +                 // brazo
      arrUp(60, 90, 50)
    ),

    'flexiones-diamante': wrap(
      head(152, 88, 9.5) +
      path('M140,94 L58,118 L52,131', B) +   // cuerpo recto
      path('M138,96 L128,114 L136,130', B) + // brazo flexionado
      `<path d="M150,121 L156,127 L150,133 L144,127 Z" fill="none" stroke="#2563eb" stroke-width="3"/>` + // rombo de manos
      arrV(176, 74, 112)
    ),

    'fondos': wrap(
      line(62, 68, 138, 68, E) +             // barra de paralelas
      line(62, 68, 62, 131, E) + line(138, 68, 138, 131, E) +
      head(100, 38) +
      line(100, 50, 100, 90) +               // tronco
      path('M100,56 L114,68', B) +           // brazo a la barra
      path('M100,90 L90,106 L98,120', B) +   // piernas flexionadas atrás
      arrV(165, 50, 100)
    ),

    'extension-triceps': wrap(
      head(96, 46) +
      line(96, 58, 96, 98) +
      path('M96,98 L90,132', B) + path('M96,98 L102,132', B) +
      path('M96,64 L102,32 L124,40', B) +    // brazo arriba, antebrazo atrás
      line(120, 29, 128, 51, D) +            // mancuerna tras la cabeza
      arrCurve('M144,64 Q158,48 144,34', 144, 34, 139, 43, 152, 40)
    ),

    'curl-concentrado': wrap(
      line(64, 102, 104, 102, E) +           // banco
      line(70, 102, 70, 131, E) + line(98, 102, 98, 131, E) +
      head(88, 46, 9.5) +
      path('M88,56 L84,100', B) +            // tronco sentado
      path('M84,100 L118,98 L122,131', B) +  // muslo + tibia
      path('M92,62 L108,90', B) +            // brazo apoyado en el muslo
      path('M108,90 L98,70', B) +            // antebrazo en curl
      line(90, 66, 108, 62, D) +             // mancuerna
      arrCurve('M128,88 Q136,72 120,60', 120, 60, 116, 68, 129, 65)
    ),

    'plancha-lateral': wrap(
      head(148, 84, 9.5) +
      path('M138,92 L56,124', B) +           // cuerpo lateral recto
      path('M136,94 L132,120 L156,122', B) + // antebrazo apoyado
      path('M60,120 L52,131', B) +           // pies
      path('M134,90 L130,60', B) +           // brazo libre arriba
      line(96, 82, 96, 64, A) +              // flecha cadera arriba
      path('M90,71 L96,63 L102,71', A)
    ),

    'crunch-bicicleta': wrap(
      head(50, 106, 9.5) +
      path('M60,110 L96,114', B) +           // tronco algo incorporado
      path('M96,114 L122,96 L142,106', B) +  // pierna recogida
      path('M96,114 L134,124', B) +          // pierna extendida elevada
      path('M58,98 L76,92', B) +             // codo hacia la rodilla
      arrCurve('M150,86 Q168,102 152,118', 152, 118, 148, 109, 162, 112) // pedaleo
    ),

    'elevacion-talones': wrap(
      `<rect x="82" y="122" width="40" height="10" fill="none" stroke="#94a3b8" stroke-width="4"/>` + // escalón
      head(100, 32) +
      line(100, 44, 100, 90) +
      path('M100,90 L98,118', B) +           // pierna
      path('M98,118 L106,124', B) +          // pie en puntas, talón alto
      line(100, 52, 98, 88) +                // brazo
      arrUp(140, 80, 52)
    ),
  };

  const PLACEHOLDER = wrap(
    `<circle cx="100" cy="70" r="34" fill="none" stroke="#cbd5e1" stroke-width="5"/>` +
    `<text x="100" y="80" text-anchor="middle" font-size="30" fill="#cbd5e1" font-family="system-ui">?</text>`
  );

  window.getExerciseSVG = function (id) {
    return SVGS[id] || PLACEHOLDER;
  };
})();
