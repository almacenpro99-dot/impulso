/* ============================================================
   IMPULSO — Lógica de la app
   SPA estática con hash routing:
     #/              → home (programas)
     #/p/{pid}       → programa (días)
     #/p/{pid}/{did} → día (ejercicios) + modo entreno
   Nota: todo el contenido renderizado sale de data.js (estático,
   escrito por el dueño de la web) y se escapa con esc() antes de
   interpolarse. Nunca se renderiza input del usuario.
   ============================================================ */

(function () {
  'use strict';

  // SHA-256 del código de acceso (el código NO aparece en el fuente)
  const ACCESS_HASH = 'e25f201f9014599e00073db598a2603a9c05766965336d9b9c68c3d4081ee9a3';
  const LS_ACCESS = 'impulso_access';
  const LS_DONE = 'impulso_done';
  const LS_DONE_SEMANA = 'impulso_done_semana';
  const LS_PESO = 'impulso_peso';
  const LS_FOTOS = 'impulso_fotos';
  const LS_NOMBRE = 'impulso_nombre';
  const LS_MARCAS = 'impulso_marcas';
  const LS_TIEMPOS = 'impulso_tiempos';
  const DIAS_ABR = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  const app = document.getElementById('app');
  const headerAcciones = document.getElementById('header-acciones');

  /* ---------- Utilidades ---------- */

  // Escapa texto para interpolarlo en HTML de forma segura
  function esc(texto) {
    return String(texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function sha256(texto) {
    const data = new TextEncoder().encode(texto);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function isAuthed() {
    return localStorage.getItem(LS_ACCESS) === ACCESS_HASH;
  }

  function getDone() {
    try { return JSON.parse(localStorage.getItem(LS_DONE)) || {}; }
    catch { return {}; }
  }

  function setDone(pid, did) {
    const done = getDone();
    (done[pid] = done[pid] || {})[did] = true;
    localStorage.setItem(LS_DONE, JSON.stringify(done));
  }

  // Clave de la semana actual (fecha del lunes), para que los checks
  // de la vista semanal se reinicien cada semana.
  function claveSemana() {
    const d = new Date();
    const lunes = new Date(d);
    lunes.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return 'w' + lunes.toISOString().slice(0, 10);
  }

  function getDoneSemana() {
    try { return (JSON.parse(localStorage.getItem(LS_DONE_SEMANA)) || {})[claveSemana()] || {}; }
    catch { return {}; }
  }

  function setDoneSemana(pid, did) {
    let all;
    try { all = JSON.parse(localStorage.getItem(LS_DONE_SEMANA)) || {}; }
    catch { all = {}; }
    const k = claveSemana();
    (all[k] = all[k] || {})[`${pid}/${did}`] = true;
    localStorage.setItem(LS_DONE_SEMANA, JSON.stringify(all));
  }

  // Registros de seguimiento: { fecha, kg?, foto? }.
  // Un registro por día; la foto es opcional (check-in periódico).
  function getRegistros() {
    let regs;
    try { regs = JSON.parse(localStorage.getItem(LS_PESO)) || []; }
    catch { regs = []; }
    // Migración de fotos sueltas del formato antiguo
    try {
      const viejas = JSON.parse(localStorage.getItem(LS_FOTOS));
      if (viejas && viejas.length) {
        viejas.forEach((f) => {
          const r = regs.find((x) => x.fecha === f.fecha && !x.foto);
          if (r) r.foto = f.src;
          else regs.push({ fecha: f.fecha, kg: null, foto: f.src });
        });
        regs.sort((a, b) => a.fecha.localeCompare(b.fecha));
        localStorage.setItem(LS_PESO, JSON.stringify(regs));
        localStorage.removeItem(LS_FOTOS);
      }
    } catch { /* sin migración */ }
    return regs;
  }

  function addRegistro(kg, foto) {
    const hoy = new Date().toISOString().slice(0, 10);
    const regs = getRegistros();
    let r = regs.find((x) => x.fecha === hoy);
    if (!r) { r = { fecha: hoy, kg: null }; regs.push(r); }
    if (typeof kg === 'number') r.kg = kg;
    if (foto) r.foto = foto;
    regs.sort((a, b) => a.fecha.localeCompare(b.fecha));
    try { localStorage.setItem(LS_PESO, JSON.stringify(regs)); }
    catch { alert('Sin espacio para guardar la foto. Elimina alguna antigua.'); }
  }

  // Redimensiona y comprime la foto para que quepan muchas en localStorage
  function comprimirFoto(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 900;
        const escala = Math.min(1, MAX / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(img.src);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  // Marcas por ejercicio y sesión: { ejId: [{fecha, series: [{kg, reps}]}] }
  // Cada serie del día se registra por separado.
  function getMarcas() {
    let all;
    try { all = JSON.parse(localStorage.getItem(LS_MARCAS)) || {}; }
    catch { return {}; }
    // Migración del formato antiguo {fecha, kg, reps} -> {fecha, series:[...]}
    let cambiado = false;
    Object.keys(all).forEach((k) => {
      all[k] = all[k].map((m) => {
        if (m && !m.series) { cambiado = true; return { fecha: m.fecha, series: [{ kg: m.kg, reps: m.reps }] }; }
        return m;
      });
      // Fusiona entradas duplicadas de la misma fecha (una sesión por día)
      const porFecha = {};
      const orden = [];
      all[k].forEach((m) => {
        if (!porFecha[m.fecha]) { porFecha[m.fecha] = m; orden.push(m.fecha); }
        else {
          cambiado = true;
          m.series.forEach((s, i) => {
            if (s && !porFecha[m.fecha].series[i]) porFecha[m.fecha].series[i] = s;
          });
        }
      });
      if (orden.length !== all[k].length) all[k] = orden.map((f) => porFecha[f]);
    });
    if (cambiado) localStorage.setItem(LS_MARCAS, JSON.stringify(all));
    return all;
  }

  function sesionMarcasHoy(ej) {
    const hoy = new Date().toISOString().slice(0, 10);
    return (getMarcas()[ej] || []).find((m) => m.fecha === hoy) || null;
  }

  // Última sesión ANTERIOR a hoy (para comparar / precargar)
  function sesionMarcasPrevia(ej) {
    const hoy = new Date().toISOString().slice(0, 10);
    const lista = (getMarcas()[ej] || []).filter((m) => m.fecha !== hoy);
    return lista.length ? lista[lista.length - 1] : null;
  }

  function ultimaSesionMarcas(ej) {
    const lista = getMarcas()[ej] || [];
    return lista.length ? lista[lista.length - 1] : null;
  }

  function addMarcaSerie(ej, idx, kg, reps) {
    const hoy = new Date().toISOString().slice(0, 10);
    const all = getMarcas();
    const lista = (all[ej] = all[ej] || []);
    let s = lista.find((m) => m.fecha === hoy);
    if (!s) { s = { fecha: hoy, series: [] }; lista.push(s); }
    s.series[idx] = { kg, reps };
    if (lista.length > 30) all[ej] = lista.slice(-30);
    localStorage.setItem(LS_MARCAS, JSON.stringify(all));
  }

  function fmtMarcas(sesion) {
    return sesion.series
      .map((s) => s ? `${s.kg != null ? s.kg : '—'}${s.reps ? '×' + s.reps : ''}` : '—')
      .join(' · ');
  }

  // Duración de cada sesión: { 'pid/did': [{fecha, seg}] }
  function getTiempos() {
    try { return JSON.parse(localStorage.getItem(LS_TIEMPOS)) || {}; }
    catch { return {}; }
  }

  function addTiempo(pid, did, seg) {
    const all = getTiempos();
    const k = `${pid}/${did}`;
    (all[k] = all[k] || []).push({ fecha: new Date().toISOString().slice(0, 10), seg });
    if (all[k].length > 30) all[k] = all[k].slice(-30);
    localStorage.setItem(LS_TIEMPOS, JSON.stringify(all));
  }

  // Racha: semanas consecutivas (hacia atrás) con al menos un entreno hecho.
  // La semana actual suma si ya tiene alguno, pero no rompe la racha si aún no.
  function calcRacha() {
    let all;
    try { all = JSON.parse(localStorage.getItem(LS_DONE_SEMANA)) || {}; }
    catch { all = {}; }
    const cursor = new Date();
    cursor.setDate(cursor.getDate() - ((cursor.getDay() + 6) % 7)); // lunes actual
    const key = (d) => 'w' + d.toISOString().slice(0, 10);
    let racha = 0;
    if (Object.keys(all[key(cursor)] || {}).length) racha++;
    cursor.setDate(cursor.getDate() - 7);
    while (Object.keys(all[key(cursor)] || {}).length) {
      racha++;
      cursor.setDate(cursor.getDate() - 7);
    }
    return racha;
  }

  const fmtDDMM = (f) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;

  // Gráfica de línea genérica: puntos = [{label, v}]
  function graficaLinea(puntos, unidad = '') {
    if (puntos.length < 2) {
      return `<p class="peso__vacio">Con dos o más sesiones registradas verás aquí la progresión.</p>`;
    }
    const W = 340, H = 170, L = 44, R = 14, T = 22, B = 26;
    const vals = puntos.map((p) => p.v);
    let min = Math.min(...vals), max = Math.max(...vals);
    if (max - min < 1) { max += 0.5; min -= 0.5; }
    const X = (i) => L + (i / (puntos.length - 1)) * (W - L - R);
    const Y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
    const pts = puntos.map((p, i) => [X(i), Y(p.v)]);
    const linea = pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
    const area = `${L.toFixed(1)},${(H - B).toFixed(1)} ${linea} ${(W - R).toFixed(1)},${(H - B).toFixed(1)}`;
    const grid = [max, (max + min) / 2, min].map((v) => {
      const y = Y(v).toFixed(1);
      return `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
              <text x="${L - 7}" y="${+y + 3}" text-anchor="end" font-size="9.5" fill="#5b6b82">${v.toFixed(1)}</text>`;
    }).join('');
    const idxs = [...new Set([0, Math.floor((puntos.length - 1) / 2), puntos.length - 1])];
    const labels = idxs.map((i) =>
      `<text x="${X(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="#5b6b82">${puntos[i].label}</text>`).join('');
    const circulos = pts.map((p, i) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? 4.5 : 2.8}"
               fill="${i === pts.length - 1 ? '#2563eb' : '#ffffff'}" stroke="#2563eb" stroke-width="2"/>`).join('');
    const ult = pts[pts.length - 1];
    const ultTxt = `${puntos[puntos.length - 1].v}${unidad}`;
    const ancho = Math.max(40, ultTxt.length * 7 + 12);
    // Burbuja arriba del punto; si no cabe, debajo. Sin salirse por la derecha.
    const bx = Math.min(ult[0] - ancho / 2, W - R - ancho + 8);
    const by = (ult[1] - 27 < 2) ? ult[1] + 10 : ult[1] - 27;
    return `
      <svg class="peso__grafica" viewBox="0 0 ${W} ${H}" role="img">
        <defs>
          <linearGradient id="grad-linea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563eb" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${grid}
        <polygon points="${area}" fill="url(#grad-linea)"/>
        <polyline points="${linea}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${circulos}
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${ancho}" height="17" rx="8" fill="#2563eb"/>
        <text x="${(bx + ancho / 2).toFixed(1)}" y="${(by + 12).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">${ultTxt}</text>
        ${labels}
      </svg>`;
  }

  // Gráfica de barras: puntos = [{label, v}]
  function graficaBarras(puntos, unidad = '') {
    if (!puntos.length) {
      return `<p class="peso__vacio">Registra tus marcas con kg y reps para ver el volumen por sesión.</p>`;
    }
    const W = 340, H = 170, L = 10, R = 10, T = 26, B = 24;
    const max = Math.max(...puntos.map((p) => p.v)) || 1;
    const n = puntos.length;
    const paso = (W - L - R) / n;
    const anchoBarra = Math.min(34, paso * 0.62);
    const barras = puntos.map((p, i) => {
      const h = Math.max(3, (p.v / max) * (H - T - B));
      const x = L + i * paso + (paso - anchoBarra) / 2;
      const y = H - B - h;
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${anchoBarra.toFixed(1)}" height="${h.toFixed(1)}" rx="6"
              fill="${i === n - 1 ? '#2563eb' : 'rgba(37, 99, 235, 0.35)'}"/>
        <text x="${(x + anchoBarra / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#5b6b82">${Math.round(p.v)}</text>
        <text x="${(x + anchoBarra / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="8.5" fill="#5b6b82">${p.label}</text>`;
    }).join('');
    return `<svg class="peso__grafica" viewBox="0 0 ${W} ${H}" role="img">${barras}</svg>
            <div class="peso__rango"><span>volumen por sesión (kg levantados${unidad})</span></div>`;
  }

  function fmtCrono(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    const mm = String(m).padStart(2, '0'), rr = String(r).padStart(2, '0');
    return h ? `${h}:${mm}:${rr}` : `${mm}:${rr}`;
  }

  function progresoPrograma(prog) {
    const done = getDone()[prog.id] || {};
    const hechos = prog.dias.filter((d) => done[d.id]).length;
    return { hechos, total: prog.dias.length, pct: Math.round((hechos / prog.dias.length) * 100) };
  }

  function pills(lista, clase = '') {
    return lista.map((m) => `<span class="pill ${clase}">${esc(m)}</span>`).join('');
  }

  function tipsHTML(tips) {
    return tips.map((t) => `<li>${esc(t)}</li>`).join('');
  }

  // Figura del ejercicio: fotos reales (inicio + final) con la
  // ilustración SVG como respaldo si la foto no carga.
  function figuraHTML(id) {
    const ej = EXERCISES[id];
    const alt = ej ? esc(ej.nombre) : '';
    return `
      <img class="foto-ejercicio" src="img/ejercicios/${id}-0.jpg" alt="${alt} — posición inicial"
           loading="lazy" onerror="this.parentElement.innerHTML = getExerciseSVG('${id}')">
      <img class="foto-ejercicio" src="img/ejercicios/${id}-1.jpg" alt="${alt} — posición final"
           loading="lazy" onerror="this.remove()">`;
  }

  function logoSVG(cls) {
    return `<svg class="${cls}" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#2563eb"/>
      <path d="M9 22 L14 10 L17 17 L20 13 L23 22" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /* ---------- Pantalla de acceso ---------- */

  function renderGate() {
    document.querySelector('.header').hidden = true;
    document.querySelector('.footer').hidden = true;
    document.getElementById('tabbar').hidden = true;
    app.innerHTML = `
      <div class="gate">
        <div class="gate__caja">
          ${logoSVG('gate__logo')}
          <h1 class="gate__titulo">${esc(BRAND.nombre)}</h1>
          <p class="gate__tagline">${esc(BRAND.tagline)}</p>
          <form id="gate-form">
            <input class="gate__input" id="gate-input" type="password" inputmode="numeric"
                   maxlength="4" placeholder="CÓDIGO · 4 DÍGITOS" autocomplete="off" autofocus>
            <button class="btn btn--primario btn--bloque" type="submit">Entrar</button>
            <p class="gate__error" id="gate-error"></p>
          </form>
          <p class="gate__nota">¿No tienes código? Pídeselo a tu entrenador.</p>
        </div>
      </div>`;

    document.getElementById('gate-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('gate-input');
      const errorEl = document.getElementById('gate-error');
      const valor = input.value.trim();
      if (!valor) return;
      if (!crypto.subtle) {
        errorEl.textContent = 'Abre la web con https o localhost.';
        return;
      }
      const hash = await sha256(valor);
      if (hash === ACCESS_HASH) {
        localStorage.setItem(LS_ACCESS, hash);
        location.hash = '#/';
        if (localStorage.getItem(LS_NOMBRE)) boot();
        else renderNombre();
      } else {
        errorEl.textContent = 'Código incorrecto.';
        input.value = '';
      }
    });
  }

  // Paso único tras el primer login: preguntar el nombre del cliente
  function renderNombre() {
    app.innerHTML = `
      <div class="gate">
        <div class="gate__caja">
          ${logoSVG('gate__logo')}
          <h1 class="gate__titulo">¡Dentro!</h1>
          <p class="gate__tagline">¿Cómo te llamas? Así te saludamos por tu nombre.</p>
          <form id="nombre-form">
            <input class="gate__input gate__input--nombre" id="nombre-input" type="text" maxlength="20"
                   placeholder="Tu nombre" autocomplete="given-name" autofocus>
            <button class="btn btn--primario btn--bloque" type="submit">Empezar</button>
          </form>
        </div>
      </div>`;

    document.getElementById('nombre-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = document.getElementById('nombre-input').value.trim();
      if (nombre) localStorage.setItem(LS_NOMBRE, nombre);
      boot();
    });
  }

  /* ---------- Vistas ---------- */

  function renderHome() {
    const tarjetas = PROGRAMS.map((p) => {
      const prog = progresoPrograma(p);
      return `
        <button class="tarjeta-programa" data-goto="#/p/${esc(p.id)}">
          <div class="tarjeta-programa__pills">
            <span class="pill">${esc(p.nivel)}</span>
            <span class="pill pill--neutra">${esc(p.material)}</span>
          </div>
          <div class="tarjeta-programa__nombre">${esc(p.nombre)}</div>
          <p class="tarjeta-programa__desc">${esc(p.descripcion)}</p>
          <div class="progreso">
            <div class="progreso__barra"><div class="progreso__relleno" style="width:${prog.pct}%"></div></div>
            <span class="progreso__texto">${prog.hechos}/${prog.total} días</span>
          </div>
        </button>`;
    }).join('');

    const hoyIdx = (new Date().getDay() + 6) % 7; // 0 = lunes
    const doneSem = getDoneSemana();
    const lunes = new Date();
    lunes.setDate(lunes.getDate() - hoyIdx);

    // Calendario semanal (L-D con fechas reales)
    const celdas = SEMANA.map((s, i) => {
      const fecha = new Date(lunes);
      fecha.setDate(lunes.getDate() + i);
      const esHoy = i === hoyIdx;
      const progSem = s.entreno && PROGRAMS.find((p) => p.id === s.entreno.pid);
      const diaSem = progSem && progSem.dias.find((d) => d.id === s.entreno.did);
      const hecho = diaSem && doneSem[`${s.entreno.pid}/${s.entreno.did}`];
      const etiqueta = diaSem ? (diaSem.nombre.split('·')[1] || diaSem.nombre).trim() : 'Descanso';
      const clases = ['cal__dia',
        esHoy && 'cal__dia--hoy',
        !diaSem && 'cal__dia--descanso',
        hecho && 'cal__dia--hecho'].filter(Boolean).join(' ');
      const inner = `
        <span class="cal__abr">${DIAS_ABR[i]}</span>
        <span class="cal__num">${fecha.getDate()}</span>
        <span class="cal__etiqueta">${hecho ? '✓ ' : ''}${esc(etiqueta)}</span>`;
      return diaSem
        ? `<button class="${clases}" data-goto="#/p/${esc(s.entreno.pid)}/${esc(s.entreno.did)}">${inner}</button>`
        : `<div class="${clases}">${inner}</div>`;
    }).join('');

    // Tarjeta de HOY
    const hoy = SEMANA[hoyIdx];
    const progHoy = hoy.entreno && PROGRAMS.find((p) => p.id === hoy.entreno.pid);
    const diaHoy = progHoy && progHoy.dias.find((d) => d.id === hoy.entreno.did);
    let tarjetaHoy;
    if (diaHoy) {
      const hechoHoy = doneSem[`${hoy.entreno.pid}/${hoy.entreno.did}`];
      tarjetaHoy = `
        <section class="hoy-card">
          <div class="hoy-card__info">
            <p class="hoy-card__label">Hoy toca</p>
            <h2 class="hoy-card__titulo">${esc(diaHoy.nombre)}</h2>
            <p class="hoy-card__meta">${esc(progHoy.nombre)} · ${diaHoy.ejercicios.length} ejercicios</p>
          </div>
          <button class="btn btn--primario" data-goto="#/p/${esc(hoy.entreno.pid)}/${esc(hoy.entreno.did)}">
            ${hechoHoy ? '✓ Hecho · repetir' : '▶ Empezar'}
          </button>
        </section>`;
    } else {
      tarjetaHoy = `
        <section class="hoy-card hoy-card--descanso">
          <div class="hoy-card__info">
            <p class="hoy-card__label">Hoy toca</p>
            <h2 class="hoy-card__titulo">Descanso</h2>
            <p class="hoy-card__meta">Recupera: duerme bien, hidrátate y muévete suave.</p>
          </div>
        </section>`;
    }

    app.innerHTML = `
      <div class="contenedor">
        <section class="hero-banner">
          <div class="hero-banner__deco" aria-hidden="true">
            <svg viewBox="0 0 120 120"><path d="M64 12 L40 66 L60 66 L54 108 L84 48 L62 48 Z" fill="rgba(255,255,255,0.09)"/></svg>
          </div>
          <p class="hero__saludo">Bienvenido${localStorage.getItem(LS_NOMBRE) ? ', ' + esc(localStorage.getItem(LS_NOMBRE)) : ''}</p>
          <h1 class="hero__titulo">Tu semana</h1>
          <div class="hero__stats">
            ${calcRacha() > 0 ? `<button class="pill hero__stat" data-goto="#/progreso">🔥 Racha: ${calcRacha()} ${calcRacha() === 1 ? 'semana' : 'semanas'}</button>` : ''}
            <button class="pill pill--neutra hero__stat" data-goto="#/progreso">📈 Esta semana ${Object.keys(doneSem).length}/${SEMANA.filter((s) => s.entreno).length}</button>
          </div>
        </section>
        <section class="cal">${celdas}</section>
        ${tarjetaHoy}
        <h2 class="seccion-titulo">Tus programas</h2>
        <section class="programas">${tarjetas}</section>
      </div>`;
  }

  function renderAlimentacion() {
    const totalDia = { kcal: 0, p: 0, c: 0, g: 0 };
    const comidas = DIETA.comidas.map((comida) => {
      const tot = comida.alimentos.reduce((acc, a) => ({
        kcal: acc.kcal + a.kcal, p: acc.p + a.p, c: acc.c + a.c, g: acc.g + a.g,
      }), { kcal: 0, p: 0, c: 0, g: 0 });
      totalDia.kcal += tot.kcal; totalDia.p += tot.p; totalDia.c += tot.c; totalDia.g += tot.g;
      const filas = comida.alimentos.map((a) => `
        <tr>
          <td>${esc(a.nombre)}</td>
          <td class="dieta__cant">${esc(a.cantidad)}</td>
          <td class="dieta__kcal">${a.kcal} kcal</td>
        </tr>`).join('');
      return `
        <article class="dieta-comida">
          <header class="dieta-comida__cab">
            <h3 class="dieta-comida__nombre">${esc(comida.nombre)}</h3>
            <span class="dieta-comida__total">${tot.kcal} kcal · P ${Math.round(tot.p)} · C ${Math.round(tot.c)} · G ${Math.round(tot.g)}</span>
          </header>
          <table class="dieta__tabla"><tbody>${filas}</tbody></table>
        </article>`;
    }).join('');

    const o = DIETA.objetivo;
    const macros = [
      { label: 'Kcal', v: totalDia.kcal, obj: o.kcal, ud: '', color: '#2563eb' },
      { label: 'Proteína', v: totalDia.p, obj: o.p, ud: 'g', color: '#ef4444' },
      { label: 'Carbos', v: totalDia.c, obj: o.c, ud: 'g', color: '#f59e0b' },
      { label: 'Grasas', v: totalDia.g, obj: o.g, ud: 'g', color: '#8b5cf6' },
    ].map((m) => {
      const pct = Math.min(100, Math.round((m.v / m.obj) * 100));
      return `
      <div class="macro" style="--macro-color:${m.color}">
        <span class="macro__label">${m.label}</span>
        <span class="macro__valor">${Math.round(m.v)}<small> / ${m.obj}${m.ud}</small></span>
        <div class="macro__barra"><div class="macro__relleno" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');

    app.innerHTML = `
      <div class="contenedor">
        <header class="cabecera-vista">
          <h1 class="cabecera-vista__titulo">Tu alimentación</h1>
          <p class="cabecera-vista__sub">${esc(DIETA.nombre)} · el plan del día frente a tu objetivo de macros.</p>
        </header>
        <section class="macros">${macros}</section>
        <div class="lista-dias">${comidas}</div>
        <p class="dieta__notas">📌 ${esc(DIETA.notas)}</p>
        <div style="height:1rem"></div>
      </div>`;
  }

  function renderPeso() {
    const regs = getRegistros();
    const conPeso = regs.filter((r) => typeof r.kg === 'number');
    const ultimo = conPeso[conPeso.length - 1];
    const dif = conPeso.length >= 2 ? ultimo.kg - conPeso[0].kg : 0;
    const fmtFecha = (f) => `${f.slice(8, 10)}/${f.slice(5, 7)}`;
    const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

    // ---- Gráfica: rejilla + área degradada + etiquetas ----
    const datos = conPeso.slice(-14);
    let grafica = '<p class="peso__vacio">Registra tu peso un par de veces y aquí verás tu evolución.</p>';
    if (datos.length >= 2) {
      const W = 340, H = 170, L = 44, R = 14, T = 22, B = 26;
      const kgs = datos.map((d) => d.kg);
      let min = Math.min(...kgs), max = Math.max(...kgs);
      if (max - min < 1) { max += 0.5; min -= 0.5; }
      const X = (i) => L + (i / (datos.length - 1)) * (W - L - R);
      const Y = (kg) => T + (1 - (kg - min) / (max - min)) * (H - T - B);
      const pts = datos.map((d, i) => [X(i), Y(d.kg)]);
      const linea = pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
      const area = `${L.toFixed(1)},${(H - B).toFixed(1)} ${linea} ${(W - R).toFixed(1)},${(H - B).toFixed(1)}`;
      const grid = [max, (max + min) / 2, min].map((kg) => {
        const y = Y(kg).toFixed(1);
        return `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>
                <text x="${L - 7}" y="${+y + 3}" text-anchor="end" font-size="9.5" fill="#5b6b82">${kg.toFixed(1)}</text>`;
      }).join('');
      const idxs = [...new Set([0, Math.floor((datos.length - 1) / 2), datos.length - 1])];
      const fechas = idxs.map((i) =>
        `<text x="${X(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="#5b6b82">${fmtFecha(datos[i].fecha)}</text>`).join('');
      const puntos = pts.map((p, i) =>
        `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === pts.length - 1 ? 4.5 : 2.8}"
                 fill="${i === pts.length - 1 ? '#2563eb' : '#ffffff'}" stroke="#2563eb" stroke-width="2"/>`).join('');
      const ult = pts[pts.length - 1];
      grafica = `
        <svg class="peso__grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del peso">
          <defs>
            <linearGradient id="peso-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2563eb" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
            </linearGradient>
          </defs>
          ${grid}
          <polygon points="${area}" fill="url(#peso-grad)"/>
          <polyline points="${linea}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          ${puntos}
          <rect x="${Math.min(ult[0] - 22, W - R - 36).toFixed(1)}" y="${(ult[1] - 27 < 2 ? ult[1] + 10 : ult[1] - 27).toFixed(1)}" width="44" height="17" rx="8" fill="#2563eb"/>
          <text x="${(Math.min(ult[0] - 22, W - R - 36) + 22).toFixed(1)}" y="${(ult[1] - 27 < 2 ? ult[1] + 22 : ult[1] - 15).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">${ultimo.kg.toFixed(1)}</text>
          ${fechas}
        </svg>`;
    }

    // ---- Registros (peso + foto del check-in) ----
    const tarjetas = regs.map((r, idx) => ({ r, idx })).reverse().slice(0, 20).map(({ r, idx }) => {
      let delta = '';
      if (typeof r.kg === 'number') {
        const prev = regs.slice(0, idx).reverse().find((x) => typeof x.kg === 'number');
        if (prev) {
          const d = r.kg - prev.kg;
          delta = d < 0 ? `<span class="peso__delta peso__delta--baja">▼ ${Math.abs(d).toFixed(1)} kg</span>`
            : d > 0 ? `<span class="peso__delta peso__delta--sube">▲ ${d.toFixed(1)} kg</span>`
            : '<span class="peso__delta">igual</span>';
        }
      }
      const [, mes, dia] = r.fecha.split('-');
      return `
        <article class="registro">
          <div class="registro__fecha">
            <span class="registro__dia">${dia}</span>
            <span class="registro__mes">${MESES[+mes - 1]}</span>
          </div>
          <div class="registro__datos">
            <span class="registro__kg">${typeof r.kg === 'number' ? r.kg.toFixed(1) + ' kg' : 'Check-in con foto'}</span>
            ${delta}
          </div>
          ${r.foto
            ? `<button class="registro__foto" data-reg="${idx}" aria-label="Ver foto del ${fmtFecha(r.fecha)}">
                 <img src="${r.foto}" alt="Foto de progreso ${fmtFecha(r.fecha)}" loading="lazy">
               </button>`
            : '<span class="registro__sinfoto">sin foto</span>'}
        </article>`;
    }).join('');

    app.innerHTML = `
      <div class="contenedor">
        <header class="cabecera-vista">
          <h1 class="cabecera-vista__titulo">Tu peso</h1>
          <p class="cabecera-vista__sub">Pésate siempre igual: al levantarte, en ayunas. Y cada 1-2 semanas adjunta una foto — el espejo engaña, las fotos no.</p>
        </header>

        <section class="peso-actual">
          <div>
            <p class="hoy-card__label">Último registro</p>
            <p class="peso-actual__kg">${ultimo ? ultimo.kg.toFixed(1) + ' kg' : '—'}</p>
            ${conPeso.length >= 2 ? `<p class="peso-actual__dif">${dif > 0 ? '+' : ''}${dif.toFixed(1)} kg desde el inicio</p>` : ''}
          </div>
          <form class="peso-form" id="peso-form">
            <input class="gate__input peso-form__input" id="peso-input" type="number" step="0.1" min="30" max="300"
                   placeholder="00.0" inputmode="decimal" aria-label="Peso de hoy en kg">
            <button type="button" class="btn btn--fantasma peso-form__adjuntar" id="btn-foto" title="Adjuntar foto al registro">📷</button>
            <input type="file" id="foto-input" accept="image/*" hidden>
            <button class="btn btn--primario" type="submit">Guardar</button>
          </form>
          <p class="peso-form__nota" id="foto-nota" hidden>📎 Foto lista — se guardará con el registro de hoy</p>
        </section>

        <section class="tarjeta-bloque">${grafica}</section>

        ${tarjetas ? `<h2 class="seccion-titulo">Registros</h2><div class="registros" id="registros">${tarjetas}</div>` : ''}
        <div style="height:1rem"></div>
      </div>`;

    // Adjuntar foto (queda pendiente hasta Guardar)
    let fotoPendiente = null;
    const fotoInput = document.getElementById('foto-input');
    const btnFoto = document.getElementById('btn-foto');
    btnFoto.addEventListener('click', () => fotoInput.click());
    fotoInput.addEventListener('change', async () => {
      const file = fotoInput.files[0];
      if (!file) return;
      try {
        fotoPendiente = await comprimirFoto(file);
        document.getElementById('foto-nota').hidden = false;
        btnFoto.classList.add('peso-form__adjuntar--lista');
      } catch { alert('No se pudo leer la foto.'); }
    });

    document.getElementById('peso-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = parseFloat(document.getElementById('peso-input').value);
      const kg = (v && v >= 30 && v <= 300) ? Math.round(v * 10) / 10 : null;
      if (kg === null && !fotoPendiente) return; // nada que guardar
      addRegistro(kg, fotoPendiente);
      renderPeso();
    });

    // Visor de fotos de los registros
    const lista = document.getElementById('registros');
    if (lista) {
      lista.addEventListener('click', (e) => {
        const item = e.target.closest('[data-reg]');
        if (item) abrirFoto(parseInt(item.dataset.reg, 10));
      });
    }
  }

  function abrirFoto(idx) {
    const regs = getRegistros();
    const r = regs[idx];
    if (!r || !r.foto) return;
    const visor = document.createElement('div');
    visor.className = 'foto-visor';
    visor.innerHTML = `
      <div class="foto-visor__top">
        <span class="foto-visor__fecha">${r.fecha.split('-').reverse().join('/')}${typeof r.kg === 'number' ? ' · ' + r.kg.toFixed(1) + ' kg' : ''}</span>
        <button class="entreno__cerrar" id="visor-cerrar">✕ Cerrar</button>
      </div>
      <img class="foto-visor__img" src="${r.foto}" alt="Foto de progreso">
      <button class="foto-visor__borrar" id="visor-borrar">🗑 Eliminar esta foto</button>`;
    document.body.appendChild(visor);
    document.body.style.overflow = 'hidden';

    const cerrar = () => { visor.remove(); document.body.style.overflow = ''; };
    visor.querySelector('#visor-cerrar').addEventListener('click', cerrar);
    visor.addEventListener('click', (e) => { if (e.target === visor) cerrar(); });
    visor.querySelector('#visor-borrar').addEventListener('click', () => {
      if (!confirm('¿Eliminar la foto de este registro?')) return;
      if (typeof r.kg === 'number') delete r.foto; // conserva el peso
      else regs.splice(idx, 1);                    // registro solo-foto: fuera
      localStorage.setItem(LS_PESO, JSON.stringify(regs));
      cerrar();
      renderPeso();
    });
  }

  let progresoEjSel = null; // ejercicio elegido en la gráfica de progresión

  function renderProgreso() {
    const marcas = getMarcas();
    const conDatos = Object.keys(marcas).filter((k) => marcas[k].length && EXERCISES[k]);
    const racha = calcRacha();
    const hechosSemana = Object.keys(getDoneSemana()).length;
    const totalSemana = SEMANA.filter((s) => s.entreno).length;

    // Sesiones (de los tiempos de entreno)
    const sesiones = Object.values(getTiempos()).flat().sort((a, b) => a.fecha.localeCompare(b.fecha));

    // Volumen por fecha (kg × reps de todas las series con datos)
    const volPorFecha = {};
    conDatos.forEach((ej) => marcas[ej].forEach((s) => {
      const v = s.series.reduce((acc, x) => acc + ((x && x.kg && x.reps) ? x.kg * x.reps : 0), 0);
      if (v) volPorFecha[s.fecha] = (volPorFecha[s.fecha] || 0) + v;
    }));
    const volumenes = Object.entries(volPorFecha)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-8)
      .map(([f, v]) => ({ label: fmtDDMM(f), v }));

    // PRs: mejor serie de cada ejercicio (más kg; a igualdad, más reps)
    const prs = conDatos.map((ej) => {
      let best = null, fecha = null;
      marcas[ej].forEach((ses) => ses.series.forEach((x) => {
        if (x && x.kg != null &&
            (!best || x.kg > best.kg || (x.kg === best.kg && (x.reps || 0) > (best.reps || 0)))) {
          best = x; fecha = ses.fecha;
        }
      }));
      return best ? { ej, kg: best.kg, reps: best.reps, fecha } : null;
    }).filter(Boolean).sort((a, b) => b.kg - a.kg);

    const statCards = [
      { label: '🔥 Racha', valor: racha, sufijo: racha === 1 ? ' semana' : ' semanas' },
      { label: 'Esta semana', valor: hechosSemana, sufijo: ` / ${totalSemana} entrenos` },
      { label: 'Sesiones totales', valor: sesiones.length, sufijo: '' },
      { label: '🏆 Récords', valor: prs.length, sufijo: prs.length === 1 ? ' ejercicio' : ' ejercicios' },
    ].map((s) => `
      <div class="macro">
        <span class="macro__label">${s.label}</span>
        <span class="macro__valor">${s.valor}<small>${s.sufijo}</small></span>
      </div>`).join('');

    // Progresión por ejercicio (mejor kg de cada sesión)
    const sel = (progresoEjSel && marcas[progresoEjSel]) ? progresoEjSel : conDatos[0];
    let bloqueProgresion = `<p class="peso__vacio">Registra tus marcas (kg) en los entrenamientos y aquí verás tu progresión por ejercicio.</p>`;
    if (sel) {
      const puntos = marcas[sel]
        .map((s) => {
          const kgs = s.series.filter((x) => x && x.kg != null).map((x) => x.kg);
          return kgs.length ? { label: fmtDDMM(s.fecha), v: Math.max(...kgs) } : null;
        })
        .filter(Boolean)
        .slice(-12);
      const opciones = conDatos.map((ej) =>
        `<option value="${esc(ej)}" ${ej === sel ? 'selected' : ''}>${esc(EXERCISES[ej].nombre)}</option>`).join('');
      bloqueProgresion = `
        <select class="selector-ej" id="progreso-ej" aria-label="Ejercicio">${opciones}</select>
        ${graficaLinea(puntos, ' kg')}`;
    }

    const filasPR = prs.slice(0, 10).map((p) => `
      <article class="registro">
        <span class="registro__trofeo">🏆</span>
        <div class="registro__datos">
          <span class="registro__kg">${esc(EXERCISES[p.ej].nombre)}</span>
          <span class="peso__delta">${fmtDDMM(p.fecha)}</span>
        </div>
        <span class="pr__valor">${p.kg} kg${p.reps ? ' × ' + p.reps : ''}</span>
      </article>`).join('');

    app.innerHTML = `
      <div class="contenedor">
        <header class="cabecera-vista">
          <h1 class="cabecera-vista__titulo">Tu progreso</h1>
          <p class="cabecera-vista__sub">Constancia, récords y evolución de tus marcas.</p>
        </header>
        <section class="macros">${statCards}</section>

        <h2 class="seccion-titulo">Progresión por ejercicio</h2>
        <section class="tarjeta-bloque">${bloqueProgresion}</section>

        <h2 class="seccion-titulo">Volumen por sesión</h2>
        <section class="tarjeta-bloque">${graficaBarras(volumenes)}</section>

        ${filasPR ? `<h2 class="seccion-titulo">Récords personales</h2><div class="registros">${filasPR}</div>` : ''}
        <div style="height:1rem"></div>
      </div>`;

    const selector = document.getElementById('progreso-ej');
    if (selector) {
      selector.addEventListener('change', () => {
        progresoEjSel = selector.value;
        renderProgreso();
      });
    }
  }

  function renderPrograma(pid) {
    const prog = PROGRAMS.find((p) => p.id === pid);
    if (!prog) { location.hash = '#/'; return; }
    const done = getDone()[pid] || {};

    const dias = prog.dias.map((d) => `
      <button class="tarjeta-dia" data-goto="#/p/${esc(pid)}/${esc(d.id)}">
        <span class="tarjeta-dia__check ${done[d.id] ? 'tarjeta-dia__check--hecho' : ''}">${done[d.id] ? '✓' : ''}</span>
        <span class="tarjeta-dia__info">
          <span class="tarjeta-dia__nombre">${esc(d.nombre)}</span><br>
          <span class="tarjeta-dia__meta">${d.ejercicios.length} ejercicios</span>
        </span>
        <span class="tarjeta-dia__flecha">›</span>
      </button>`).join('');

    app.innerHTML = `
      <div class="contenedor">
        <nav class="migas"><button data-goto="#/">← Programas</button></nav>
        <header class="cabecera-vista">
          <h1 class="cabecera-vista__titulo">${esc(prog.nombre)}</h1>
          <p class="cabecera-vista__sub">${esc(prog.descripcion)}</p>
        </header>
        <div class="lista-dias">${dias}</div>
      </div>`;
  }

  function renderDia(pid, did) {
    const prog = PROGRAMS.find((p) => p.id === pid);
    const dia = prog && prog.dias.find((d) => d.id === did);
    if (!dia) { location.hash = '#/'; return; }

    const items = dia.ejercicios.map((item) => {
      const ej = EXERCISES[item.ej];
      const marca = ultimaSesionMarcas(item.ej);
      return `
        <article class="tarjeta-ejercicio">
          <div class="tarjeta-ejercicio__figura">${figuraHTML(item.ej)}</div>
          <div class="tarjeta-ejercicio__cuerpo">
            <h3 class="tarjeta-ejercicio__nombre">${esc(ej.nombre)}</h3>
            <p class="tarjeta-ejercicio__series">${esc(item.series)} × ${esc(item.reps)} · descanso ${esc(item.descanso)}s</p>
            ${marca ? `<p class="tarjeta-ejercicio__marca">🏋 Última vez: <strong>${fmtMarcas(marca)}</strong></p>` : ''}
            <div class="tarjeta-ejercicio__pills">${pills(ej.musculos, 'pill--neutra')}</div>
            <ul class="tarjeta-ejercicio__tips">${tipsHTML(ej.tips)}</ul>
          </div>
        </article>`;
    }).join('');

    app.innerHTML = `
      <div class="contenedor">
        <nav class="migas"><button data-goto="#/p/${esc(pid)}">← ${esc(prog.nombre)}</button></nav>
        <header class="cabecera-vista">
          <h1 class="cabecera-vista__titulo">${esc(dia.nombre)}</h1>
          <p class="cabecera-vista__sub">${dia.ejercicios.length} ejercicios · repasa la técnica antes de empezar.</p>
        </header>
        <div class="lista-ejercicios">${items}</div>
        <div class="barra-empezar">
          <button class="btn btn--primario btn--bloque" id="btn-entrenar">▶ Empezar entrenamiento</button>
        </div>
      </div>`;

    document.getElementById('btn-entrenar').addEventListener('click', () => abrirEntreno(prog, dia));
  }

  /* ---------- Modo entreno ---------- */

  let timerInterval = null;

  function abrirEntreno(prog, dia) {
    let idx = 0;
    const overlay = document.createElement('div');
    overlay.className = 'entreno';
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Cronómetro de la sesión: arranca al abrir el entrenamiento
    const inicioSesion = Date.now();
    const sesionInterval = setInterval(() => {
      const el = overlay.querySelector('#ent-crono');
      if (el) el.textContent = '⏱ ' + fmtCrono(Date.now() - inicioSesion);
    }, 1000);

    function cerrar() {
      clearInterval(timerInterval);
      clearInterval(sesionInterval);
      overlay.remove();
      document.body.style.overflow = '';
    }

    function pintarEjercicio() {
      clearInterval(timerInterval);
      const item = dia.ejercicios[idx];
      const ej = EXERCISES[item.ej];
      const ultimo = idx === dia.ejercicios.length - 1;
      const puntos = dia.ejercicios.map((_, i) =>
        `<span class="entreno__punto ${i === idx ? 'entreno__punto--activo' : i < idx ? 'entreno__punto--hecho' : ''}"></span>`).join('');

      const numSeries = parseInt(item.series, 10) || 1;
      const previa = sesionMarcasPrevia(item.ej);
      const hoySes = sesionMarcasHoy(item.ej);
      const filasSeries = Array.from({ length: numSeries }, (_, i) => {
        const reg = hoySes && hoySes.series[i];
        const ph = previa && previa.series[i];
        if (reg) {
          return `
          <div class="serie serie--hecha" data-serie="${i}">
            <span class="serie__num">S${i + 1}</span>
            <span class="serie__valor">${reg.kg != null ? reg.kg + ' kg' : '—'}${reg.reps ? ' × ' + reg.reps : ''}</span>
            <span class="serie__check serie__check--ok">✓</span>
          </div>`;
        }
        return `
          <div class="serie" data-serie="${i}">
            <span class="serie__num">S${i + 1}</span>
            <input class="marca__input serie__kg" type="number" step="0.5" min="0" max="500"
                   placeholder="${ph && ph.kg != null ? ph.kg : 'kg'}" inputmode="decimal" aria-label="Kg serie ${i + 1}">
            <input class="marca__input marca__input--reps serie__reps" type="number" step="1" min="1" max="200"
                   placeholder="${ph && ph.reps ? ph.reps : 'reps'}" inputmode="numeric" aria-label="Reps serie ${i + 1}">
            <button class="serie__check" type="button" aria-label="Registrar serie ${i + 1}">✓</button>
          </div>`;
      }).join('');
      const hechasHoy = hoySes ? hoySes.series.filter(Boolean).length : 0;

      overlay.innerHTML = `
        <div class="entreno__top">
          <button class="entreno__cerrar" id="ent-cerrar">✕ Salir</button>
          <span class="entreno__crono" id="ent-crono">⏱ ${fmtCrono(Date.now() - inicioSesion)}</span>
          <span class="entreno__contador">${idx + 1}/${dia.ejercicios.length}</span>
        </div>
        <div class="entreno__puntos-fila">${puntos}</div>
        <div class="entreno__cuerpo">
          <div class="entreno__figura">${figuraHTML(item.ej)}</div>
          <h2 class="entreno__nombre">${esc(ej.nombre)}</h2>
          <p class="entreno__series">${esc(item.series)} × ${esc(item.reps)}</p>
          <div class="entreno__pills">${pills(ej.musculos, 'pill--neutra')}</div>
          <ul class="entreno__tips">${tipsHTML(ej.tips)}</ul>

          <div class="marca">
            <div class="marca__cab">
              <span class="marca__titulo">🏋 Registrar marcas</span>
              <span class="marca__contador" id="marca-contador">${hechasHoy}/${numSeries} series</span>
            </div>
            <span class="marca__ultima">${previa
              ? `Última vez (${previa.fecha.slice(8, 10)}/${previa.fecha.slice(5, 7)}): <strong>${fmtMarcas(previa)}</strong>`
              : 'Primera vez con este ejercicio — apunta el peso de cada serie'}</span>
            <div class="marca__series" id="marca-series">${filasSeries}</div>
          </div>

          <div class="timer" id="timer">
            <div class="timer__circulo">
              <svg viewBox="0 0 120 120">
                <circle class="timer__fondo" cx="60" cy="60" r="52"></circle>
                <circle class="timer__arco" id="timer-arco" cx="60" cy="60" r="52"></circle>
              </svg>
            </div>
            <div class="timer__numero" id="timer-num" style="margin-top:-108px"></div>
            <div class="timer__label" style="margin-top:52px">Descanso</div>
          </div>

          <div class="entreno__acciones">
            <button class="btn btn--fantasma" id="ent-descanso">⏱ Descanso ${esc(item.descanso)}s</button>
            <button class="btn btn--primario" id="ent-siguiente">${ultimo ? '✓ Terminar día' : 'Siguiente ejercicio →'}</button>
          </div>
        </div>`;

      overlay.querySelector('#ent-cerrar').addEventListener('click', cerrar);
      overlay.querySelector('#ent-descanso').addEventListener('click', () => iniciarDescanso(item.descanso));
      overlay.querySelector('#ent-siguiente').addEventListener('click', () => {
        if (ultimo) { pintarCompletado(); }
        else { idx++; pintarEjercicio(); overlay.scrollTop = 0; }
      });
      // Registrar cada serie por separado (sin re-render: no corta el descanso)
      overlay.querySelector('#marca-series').addEventListener('click', (e) => {
        const btn = e.target.closest('button.serie__check');
        if (!btn) return;
        const fila = btn.closest('.serie');
        const i = parseInt(fila.dataset.serie, 10);
        const kgVal = parseFloat(fila.querySelector('.serie__kg').value);
        const repsVal = parseInt(fila.querySelector('.serie__reps').value, 10);
        const kg = (kgVal >= 0 && kgVal <= 500) ? Math.round(kgVal * 10) / 10 : null;
        const reps = (repsVal >= 1 && repsVal <= 200) ? repsVal : null;
        if (kg === null && reps === null) return; // nada que registrar
        // ¿Récord personal? (mejor kg histórico ANTES de guardar esta serie)
        let mejorHistorico = 0;
        (getMarcas()[item.ej] || []).forEach((s) => s.series.forEach((x) => {
          if (x && x.kg > mejorHistorico) mejorHistorico = x.kg;
        }));
        const esPR = kg != null && mejorHistorico > 0 && kg > mejorHistorico;
        addMarcaSerie(item.ej, i, kg, reps);
        fila.classList.add('serie--hecha');
        fila.innerHTML = `
          <span class="serie__num">S${i + 1}</span>
          <span class="serie__valor">${kg != null ? kg + ' kg' : '—'}${reps ? ' × ' + reps : ''}${esPR ? ' <span class="serie__pr">🏆 ¡PR!</span>' : ''}</span>
          <span class="serie__check serie__check--ok">✓</span>`;
        const hechas = (sesionMarcasHoy(item.ej) || { series: [] }).series.filter(Boolean).length;
        overlay.querySelector('#marca-contador').textContent = `${hechas}/${numSeries} series`;
      });
    }

    function iniciarDescanso(segundos) {
      clearInterval(timerInterval);
      const timer = overlay.querySelector('#timer');
      const arco = overlay.querySelector('#timer-arco');
      const num = overlay.querySelector('#timer-num');
      const circunferencia = 2 * Math.PI * 52;
      arco.style.strokeDasharray = circunferencia;

      let restante = segundos;
      timer.classList.add('timer--activo');

      function tick() {
        num.textContent = restante;
        arco.style.strokeDashoffset = circunferencia * (1 - restante / segundos);
        if (restante <= 0) {
          clearInterval(timerInterval);
          num.textContent = '¡YA!';
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
          pitido();
        }
        restante--;
      }
      tick();
      timerInterval = setInterval(tick, 1000);
    }

    function pitido() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.start(); osc.stop(ctx.currentTime + 0.5);
      } catch { /* sin audio, no pasa nada */ }
    }

    function pintarCompletado() {
      clearInterval(timerInterval);
      clearInterval(sesionInterval);
      setDone(prog.id, dia.id);
      setDoneSemana(prog.id, dia.id);

      // Duración de la sesión + comparación con la anterior
      const seg = Math.floor((Date.now() - inicioSesion) / 1000);
      const previas = getTiempos()[`${prog.id}/${dia.id}`] || [];
      const anterior = previas[previas.length - 1];
      addTiempo(prog.id, dia.id, seg);
      let comparacion = '';
      if (anterior) {
        const d = seg - anterior.seg;
        comparacion = d < 0
          ? `<span class="completado__mejora">▼ ${fmtCrono(Math.abs(d) * 1000)} más rápido que la última vez</span>`
          : d > 0
            ? `<span class="completado__peor">▲ ${fmtCrono(d * 1000)} más que la última vez (${fmtCrono(anterior.seg * 1000)})</span>`
            : '<span class="completado__mejora">Mismo tiempo que la última vez</span>';
      }

      overlay.innerHTML = `
        <div class="entreno__top">
          <button class="entreno__cerrar" id="ent-cerrar">✕ Cerrar</button>
        </div>
        <div class="completado">
          <div class="completado__icono">✓</div>
          <h2 class="completado__titulo">¡Día completado!</h2>
          <p class="completado__tiempo">⏱ ${fmtCrono(seg * 1000)}</p>
          ${comparacion}
          <p class="completado__sub">${esc(dia.nombre)} · ${esc(prog.nombre)}<br>Buen trabajo. Descansa e hidrátate.</p>
          <button class="btn btn--primario" id="ent-volver">Volver al programa</button>
        </div>`;
      overlay.querySelector('#ent-cerrar').addEventListener('click', () => { cerrar(); router(); });
      overlay.querySelector('#ent-volver').addEventListener('click', () => {
        cerrar();
        location.hash = `#/p/${prog.id}`;
      });
    }

    pintarEjercicio();
  }

  /* ---------- Router ---------- */

  function router() {
    if (!isAuthed()) { renderGate(); return; }
    document.querySelector('.header').hidden = false;
    document.querySelector('.footer').hidden = false;
    document.getElementById('tabbar').hidden = false;

    const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (partes[0] === 'alimentacion' || partes[0] === 'dieta') renderAlimentacion();
    else if (partes[0] === 'peso') renderPeso();
    else if (partes[0] === 'progreso') renderProgreso();
    else if (partes[0] === 'p' && partes[1] && partes[2]) renderDia(partes[1], partes[2]);
    else if (partes[0] === 'p' && partes[1]) renderPrograma(partes[1]);
    else renderHome();

    // Pestaña activa en la barra inferior
    const ruta = (partes[0] === 'alimentacion' || partes[0] === 'dieta') ? 'alimentacion'
      : partes[0] === 'peso' ? 'peso'
      : partes[0] === 'progreso' ? 'progreso' : 'semana';
    document.querySelectorAll('.tabbar__item').forEach((b) =>
      b.classList.toggle('tabbar__item--activa', b.dataset.ruta === ruta));
    window.scrollTo(0, 0);
  }

  /* ---------- Init ---------- */

  function boot() {
    if (!isAuthed()) { renderGate(); return; }

    headerAcciones.innerHTML = `<button class="btn-salir" id="btn-salir">Salir</button>`;
    document.getElementById('btn-salir').addEventListener('click', () => {
      localStorage.removeItem(LS_ACCESS);
      location.hash = '';
      renderGate();
    });
    router();
  }

  // Navegación por data-goto (delegado)
  document.addEventListener('click', (e) => {
    const goto = e.target.closest('[data-goto]');
    if (goto) location.hash = goto.dataset.goto;
  });

  window.addEventListener('hashchange', router);

  // Logo en el header
  const logo = document.getElementById('logo');
  logo.innerHTML = `${logoSVG('logo__marca')}<span>${esc(BRAND.nombre)}</span>`;
  logo.addEventListener('click', () => { if (isAuthed()) location.hash = '#/'; });

  boot();
})();
