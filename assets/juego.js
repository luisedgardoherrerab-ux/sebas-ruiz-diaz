/* Ayudá a Sebas: los clientes piden, los tragos se arman en orden, y la barra se llena. */
(() => {
  const $ = (id) => document.getElementById(id), azar = (a) => a[Math.floor(Math.random() * a.length)];
  const ING = {
    gin: ['Gin', '#dbe7e2', 'alta'], ron: ['Ron', '#c98d3b', 'redonda'], tequila: ['Tequila', '#f3e3a1', 'cuadrada'], fernet: ['Fernet', '#4a2a1c', 'alta'],
    campari: ['Campari', '#cf2310', 'cuadrada'], vermouth: ['Vermouth', '#a83a2e', 'alta'], naranja: ['Triple sec', '#f39a35', 'redonda'], tonica: ['Tónica', '#e4f0ea', 'champan'],
    te: ['Té verde', '#a9b84a', 'taza'], hielo: ['Hielo', '#cfe9f2', 'hielo'], lima: ['Lima', '#9ccb3b', 'citrico'], limon: ['Limón', '#f0dc45', 'citrico'],
    almibar: ['Almíbar', '#f7ecd0', 'tarro'], menta: ['Menta', '#4f9a45', 'tarro'], soda: ['Soda', '#bfe3ee', 'sifon'], cola: ['Cola', '#6b3420', 'champan'],
  };
  // Ordenados como en una barra: cada grupo junto, con su nombre
  const GRUPOS = [['Destilados', 'dest', ['gin', 'ron', 'tequila']], ['Aperitivos y licores', 'aper', ['fernet', 'campari', 'vermouth', 'naranja']], ['Sin alcohol', 'sin', ['tonica', 'soda', 'cola', 'te']], ['Base', 'base', ['hielo', 'lima', 'limon', 'almibar', 'menta']]];
  const ORDEN = GRUPOS.flatMap((g) => g[2]), TECLAS = 'qwertyuasdfghjkl', GAS = ['soda', 'cola', 'tonica'];
  // En orden de aparición. b: se bate; si no, se revuelve
  const TRAGOS = [
    { n: 'Fernet con cola', r: ['hielo', 'fernet', 'cola'], c: '#5a2d1c', tono: 1700 }, { n: 'Negroni', r: ['gin', 'campari', 'vermouth'], c: '#c5301c', tono: 1980 }, { n: 'Daiquiri', r: ['ron', 'lima', 'almibar'], b: 1, c: '#efe6a0', tono: 2480 },
    { n: 'Gin tonic', r: ['hielo', 'gin', 'tonica', 'lima'], c: '#e3efe0', tono: 2150 }, { n: 'Cuba libre', r: ['ron', 'cola', 'lima'], c: '#6b3420', tono: 1760 }, { n: 'Margarita', r: ['tequila', 'naranja', 'lima'], b: 1, c: '#e8dd7c', tono: 2350 }, { n: 'Americano', r: ['campari', 'vermouth', 'soda'], c: '#e0523a', tono: 1880 },
    { n: 'Mojito', r: ['ron', 'menta', 'lima', 'almibar', 'soda'], c: '#b9d98a', tono: 1820 }, { n: 'Hanky Panky', r: ['gin', 'vermouth', 'fernet'], c: '#8a2f20', tono: 2600 }, { n: 'White Lady', r: ['gin', 'naranja', 'limon'], b: 1, c: '#f6f0cf', tono: 2790 },
    { n: 'Tom Collins', r: ['gin', 'limon', 'almibar', 'soda'], c: '#eef0c4', tono: 1940 }, { n: 'Southside', r: ['gin', 'menta', 'lima', 'almibar'], b: 1, c: '#c9df9a', tono: 2550 }, { n: 'Batanga', r: ['tequila', 'cola', 'lima'], c: '#7a3f24', tono: 1800 },
  ];
  // Los de siempre: Luis y Fer, que piden un Luis
  const LUIS = { n: 'Luis', r: ['hielo', 'gin', 'te', 'tonica', 'lima'], c: '#c9d67a', tono: 2650 };
  const NOCHES = [[0, 'bar', 'El bar'], [8, 'terraza', 'Ahora, la terraza'], [18, 'fiesta', 'Se armó la fiesta'], [30, 'after', 'Llegaste al after']];

  /* ---------- Dibujos: todo es arte de píxeles hecho acá mismo ---------- */
  const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f((col, a, b, an = 1, al = 1) => { x.fillStyle = col; x.fillRect(a, b, an, al); }, x); return c; };
  const imagen = (c, clase = '') => `<img class="px ${clase}" src="${c.toDataURL()}" width="${c.width}" height="${c.height}" alt="" draggable="false">`;
  const mapa = (r, filas, pal, dx, dy) => filas.forEach((f, y) => [...f].forEach((ch, x) => { if (pal[ch]) r(pal[ch], dx + x, dy + y); }));

  // Sebas
  const PS = { k: '#17151a', h: '#3d3842', s: '#eab58d', d: '#c88b61', g: '#0c0c10', G: '#8d99b3', m: '#241a18', w: '#fffaf0', r: '#a34a3c' };
  const PELO_S = ['......k...k.......', '...k..kk.kk..k....', '...kk.kkkkkkkk.k..', '..kkkkkkhkkkkkkk..', '.kkkkhkkkkhkkkkkk.', '..kkkkkkkkkkkkkk..', '..hkkskkkskkskkh..'];
  const CARA = ['..hsssssssssssshh.', '..hskkkkssskkkkhs.', '.dssssssssssssssd.', '.dgggggggggggggGd.', '.sgGggggsgGggggss.', '..sggggsssggggss..', '...sggsssssggsss..', '...ssssssdssssss..', '...sssmmmmmmmsss..'];
  const BOCA = {
    normal: ['...ssmmsssssmmss..', '...sssssrrrsssss..', '....ssssmmmssss...', '.....sssmmmsss....', '......dsssssd.....'],
    feliz: ['...ssmwwwwwwmsss..', '...sssmwwwwmssss..', '....sssmmmmssss...', '.....sssmmmsss....', '......dsssssd.....'],
    mal: ['...ssmmsssssmmss..', '...sssssrrssssss..', '....ssrrmmrrsss...', '.....sssmmmsss....', '......dsssssd.....'],
  };
  const N = '#f2652c', NS = '#c4461b', NL = '#ff8a4d', TEE = '#f1ebdd', TS = '#cfc6b2', PI = PS.s, PD = PS.d;
  const W_S = 44, H_S = 46;
  function sebas({ pose = 'quieto', q = 0, color = '#cf2310' } = {}) {
    return lienzo(W_S, H_S, (r) => {
      const b = pose === 'camina' ? (q % 2) * -1 : pose === 'fiesta' ? (q % 2) * -2 : pose === 'bate' ? (q % 2) : 0 + (pose === 'quieto' ? q % 2 : 0), y = 6 + b, by = y + 18;
      // campera, remera y cuello
      r(NS, 9, by + 4, 26, 40); r(N, 10, by + 3, 24, 40); r(N, 12, by + 1, 20, 3); r(NL, 11, by + 3, 7, 1); r(NL, 27, by + 3, 6, 1);
      r(TEE, 18, by, 8, 40); r(TS, 18, by + 4, 1, 40); r(PI, 19, by - 1, 6, 4); r(PD, 19, by - 1, 6, 1); r(PI, 20, by + 3, 4, 1);
      r(NS, 16, by + 1, 2, 5); r(NS, 26, by + 1, 2, 5); r(NS, 17, by + 6, 1, 40); r(NS, 26, by + 6, 1, 40); r('#f7d9a0', 15, by + 9); r('#f7d9a0', 15, by + 14); r(NS, 28, by + 9, 5, 1); r(NS, 12, by + 9, 3, 1);
      r('#2a1a18', 30, by + 5, 3, 3); r(N, 31, by + 6);
      r(PD, 18, by - 6, 8, 6); r(PI, 19, by - 4, 6, 4);
      // cabeza
      const cx = 13; mapa(r, PELO_S, PS, cx, y - 5); mapa(r, CARA, PS, cx, y + 2); mapa(r, BOCA[pose === 'fiesta' || pose === 'sirve' ? 'feliz' : pose === 'mal' ? 'mal' : 'normal'], PS, cx, y + 11); r(PI, cx, y + 6, 1, 3); r(PI, cx + 17, y + 6, 1, 3); r(PD, cx + 17, y + 8);
      // brazos
      const brazo = (x, yy, h) => { r(NS, x, yy, 6, h); r(N, x + 1, yy, 4, h); }, mano = (x, yy) => { r(PD, x, yy + 3, 5, 1); r(PI, x, yy, 5, 3); };
      const botellita = (x, yy) => { r('#c9c2b1', x + 11, yy + 1, 2, 2); r('#5d5e55', x + 8, yy + 1, 3, 2); r(color, x, yy - 1, 8, 6); r('#ffffff', x + 1, yy, 6, 1); };
      if (pose === 'revuelve') { brazo(6, by + 5, 14); mano(7, by + 19); r(NS, 32, by + 3, 7, 6); r(N, 32, by + 3, 6, 5); r(NS, 34, by - 3, 5, 9); r(N, 34, by - 3, 4, 9); mano(34 + q * 2, by - 6); r('#d7d9da', 38 + q * 3, by - 9, 1, 15); r('#d7d9da', 37 + q * 3, by - 10, 3, 2); } else if (pose === 'vierte') { brazo(6, by + 5, 14); mano(7, by + 19); r(NS, 32, by + 3, 7, 6); r(N, 32, by + 3, 6, 5); r(NS, 35, by - 9, 5, 13); r(N, 35, by - 9, 4, 13); mano(34, by - 12); botellita(29, by - 14); r(color, 42, by - 12, 1, 14); } else if (pose === 'bate') {
        const m = q % 2 ? -5 : 1; r('#8b8d8f', 17, by + m + 1, 10, 12); r('#d7d9da', 18, by + m + 1, 3, 12); r('#c2c4c6', 19, by + m - 2, 6, 3); r('#8b8d8f', 21, by + m - 4, 2, 2);
        brazo(7, by + 4, 8); r(NS, 9, by + m + 7, 7, 5); r(N, 9, by + m + 7, 7, 4); mano(14, by + m + 7); brazo(31, by + 4, 8); r(NS, 28, by + m + 7, 7, 5); r(N, 28, by + m + 7, 7, 4); mano(25, by + m + 7);
      } else if (pose === 'fiesta' || pose === 'sirve') { r(NS, 5, by - 5, 6, 12); r(N, 6, by - 5, 4, 12); mano(5, by - 9); r(NS, 33, by - 5, 6, 12); r(N, 34, by - 5, 4, 12); mano(34, by - 9); if (pose === 'sirve') { r('#efebe0', 34, by - 18, 7, 6); r(color, 35, by - 17, 5, 4); r('#efebe0', 37, by - 12, 1, 3); } } else if (pose === 'mal') { brazo(6, by + 4, 9); r(NS, 6, by - 2, 5, 7); r(N, 7, by - 2, 3, 7); mano(9, by - 8); brazo(32, by + 5, 14); mano(33, by + 19); r('#9ec9e0', 33, y - 1, 2, 3); } else { const m = pose === 'camina' && q % 2 ? 2 : 0; brazo(6, by + 5 + m, 14); mano(7, by + 19 + m); brazo(32, by + 5 - m + 1, 14); mano(33, by + 20 - m); }
    });
  }

  // Botellas: ancho de cada fila, de arriba abajo; las primeras son la tapa
  const rep = (n, k) => Array(k).fill(n), FORMAS = {
    alta: [[2, 2, 2, 2, 2, 4, 6, ...rep(6, 11)], 2, 9], redonda: [[2, 2, 2, 2, 4, 8, 10, ...rep(10, 8), 8, 6, 6], 2, 8], cuadrada: [[4, 4, 2, 2, 8, 8, ...rep(8, 12)], 2, 7],
    gotero: [[2, 4, 4, 2, 4, 4, 2, 4, 8, ...rep(8, 9)], 6, 11], tarro: [[...rep(0, 6), 10, 10, 8, ...rep(8, 9)], 8, 10], champan: [[2, 4, 2, 2, 2, 4, 6, 8, ...rep(8, 10)], 3, 9], sifon: [[0, 0, 6, 8, 4, 2, 4, 6, 8, ...rep(8, 9)], 6, 9],
  };
  const botella = (k) => { const [, c, f] = ING[k];
    if (f === 'citrico') return imagen(lienzo(12, 18, (r) => { [[4, 4], [2, 8], [1, 10], [1, 10], [0, 12], [0, 12], [0, 12], [0, 12], [1, 10], [1, 10], [2, 8], [4, 4]].forEach(([x, w], y) => { r(c, x, y + 5, w); if (y > 0 && y < 11) r('#fbf8e2', x + 1, y + 5, w - 2); if (y > 1 && y < 10) r(c, x + 2, y + 5, w - 4); }); r('#fbf8e2', 5, 7, 2, 8); r('#fbf8e2', 2, 10, 8, 2); r('#fbf8e2', 3, 8); r('#fbf8e2', 8, 8); r('#fbf8e2', 3, 13); r('#fbf8e2', 8, 13); }));
    if (f === 'taza') return imagen(lienzo(12, 18, (r) => { r('#c9c2b1', 3, 1, 1, 2); r('#c9c2b1', 4, 3, 1, 2); r('#c9c2b1', 7, 2, 1, 2); r('#c9c2b1', 6, 4, 1, 1); r('#efebe0', 0, 7, 10, 8); r(c, 1, 8, 8, 2); r('#efebe0', 10, 9, 2, 1); r('#efebe0', 11, 10, 1, 2); r('#efebe0', 10, 12, 2, 1); r('#4f9a45', 3, 11, 3, 2); r('#4f9a45', 5, 10); r('#efebe0', 1, 15, 8, 1); r('#c9c2b1', 0, 17, 11, 1); }));
    if (f === 'hielo') return imagen(lienzo(12, 18, (r) => { [[3, 3], [0, 10], [6, 10]].forEach(([x, y]) => { r('#8fc3d6', x, y, 6, 7); r(c, x, y, 5, 6); r('#ffffff', x + 1, y + 1, 2, 2); }); }));
    const [an, tapa, nivel] = FORMAS[f]; return imagen(lienzo(12, 18, (r) => { an.forEach((w, y) => { if (!w) return; const x = 6 - w / 2; r(y < tapa ? '#c9c2b1' : y < nivel ? '#66675d' : c, x, y, w); if (y >= tapa && w > 3) { r('#ffffff55', x + 1, y); r('#00000033', x + w - 1, y); } }); if (f === 'sifon') r('#c9c2b1', 10, 4, 1, 2); if (['alta', 'cuadrada', 'champan'].includes(f)) r('#efebe0', 4, 12, 4, 3); })); };

  // Copa
  const CUENCO = [18, 18, 18, 18, 18, 18, 18, 18, 16, 14, 10];
  const copaAlta = (capas, mezcla) => imagen(lienzo(22, 27, (r) => {
    const fila = (y) => { if (mezcla) return y >= 2 ? mezcla : null; const i = [0, 0, 0, 1, 1, 2, 2, 3, 4][9 - y]; return capas[i] ? ING[capas[i]][1] : null; };
    CUENCO.forEach((w, y) => { const x = 11 - w / 2; if (y < 10) { r(fila(y) || '#ffffff2e', x + 1, y, w - 2); r('#ffffff66', x + 3, y); } r('#efebe0', x, y); r('#efebe0', x + w - 1, y); });
    r('#efebe0', 5, 9); r('#efebe0', 16, 9); r('#efebe0', 6, 10, 10); r('#efebe0', 10, 11, 2, 12); r('#efebe0', 7, 23, 8); r('#efebe0', 5, 24, 12); r('#c9c2b1', 10, 14, 1, 8);
  }));
  const vasoRecto = (x, w, y0, alto) => (capas, mezcla) => imagen(lienzo(22, 27, (r) => {
    for (let y = 0; y < alto; y++) { const f = alto - 1 - y, c = mezcla ? (y > 1 ? mezcla : null) : capas[Math.floor(f / (alto / 5.4))]; r(c && (mezcla || ING[c]) ? mezcla || ING[c][1] : '#ffffff2e', x + 1, y0 + y, w - 2); r('#efebe0', x, y0 + y); r('#efebe0', x + w - 1, y0 + y); }
    r('#ffffff66', x + 2, y0 + 1, 1, alto - 3); r('#efebe0', x, y0 + alto, w, 2);
  }));
  const VASOS = [copaAlta, vasoRecto(5, 12, 3, 20), vasoRecto(2, 18, 10, 13)], copa = (capas, mezcla, f = 0) => VASOS[f](capas, mezcla);

  // Los lugares de la noche
  const FONDOS = {
    terraza: (r) => { ['#5a4a6e', '#7d5573', '#a9626b', '#cf7a5c', '#e39a5c'].forEach((c, i) => r(c, 0, i * 15, 200, 30)); r('#f6d58a', 150, 44, 12, 12); r('#f6d58a', 148, 46, 16, 8); [[0, 52, 22], [22, 40, 18], [40, 60, 26], [66, 46, 16], [82, 56, 30], [112, 36, 20], [132, 58, 28], [160, 48, 18], [178, 56, 22]].forEach(([x, y, w], k) => { r('#2f2c3d', x, y, w, 60); for (let i = 3; i < w - 3; i += 5) for (let j = y + 4; j < 88; j += 7) if ((i * 7 + j * 3 + k) % 5 < 2) r('#f0c66a', x + i, j, 2, 3); }); for (let x = 0; x < 200; x++) { const y = 6 + Math.round(Math.abs(Math.sin(x / 32)) * 9); r('#2a2433', x, y); if (x % 11 === 5) { r('#2a2433', x, y + 1); r('#ffe9ad', x - 1, y + 2, 3, 3); } } },
    fiesta: (r) => { r('#3a2140', 0, 0, 200, 90); for (let k = 0; k < 9; k++) for (let y = 14; y < 90; y++) r(['#ff6a50', '#f0c66a', '#6fc3d8'][k % 3], Math.round(100 + (k - 4) * (y - 10) * 0.42), y, 4 + Math.floor(y / 14), 1, 0.13); r('#17151a', 99, 0, 2, 8); r('#8d99b3', 93, 9, 14, 12); r('#8d99b3', 95, 7, 10, 16); for (let x = 0; x < 14; x += 3) for (let y = 0; y < 12; y += 3) r((x + y) % 2 ? '#dfe6f2' : '#b8c2d6', 93 + x, 9 + y, 2, 2); for (let k = 0; k < 60; k++) r(['#ff6a50', '#f0c66a', '#6fc3d8', '#efebe0'][k % 4], (k * 53) % 200, (k * 37) % 84, 2, 2, 0.6); },
    after: (r) => { ['#141a2c', '#1b2440', '#26345a', '#3d4a72', '#7a6480'].forEach((c, i) => r(c, 0, i * 17, 200, 30)); for (let k = 0; k < 50; k++) r('#efebe0', (k * 71) % 200, (k * 29) % 50, 1, 1, k % 3 ? 0.5 : 1); r('#efebe0', 160, 10, 10, 10); r('#141a2c', 157, 8, 9, 9); [[0, 60, 40], [40, 66, 34], [74, 54, 22], [96, 64, 44], [140, 58, 26], [166, 66, 34]].forEach(([x, y, w], k) => { r('#0f1322', x, y, w, 40); for (let i = 3; i < w - 3; i += 6) if ((i + k) % 4 === 0) r('#f0c66a', x + i, y + 6, 2, 3); }); r('#cf2310', 20, 38, 34, 12); r('#141a2c', 21, 39, 32, 10); [[24, 41, 1, 6], [28, 41, 5, 1], [28, 44, 4, 1], [28, 47, 5, 1], [28, 41, 1, 6], [36, 41, 5, 1], [38, 41, 1, 7], [44, 41, 1, 6], [44, 41, 5, 1], [44, 47, 5, 1]].forEach((q) => r('#ff6a50', ...q)); },
  };
  const lugar = (id) => { const c = $('clientes'); c.dataset.lugar = id; c.style.backgroundImage = FONDOS[id] ? `url(${lienzo(200, 90, FONDOS[id]).toDataURL()})` : ''; };

  // Clientes
  const PIEL = [['#f3cda9', '#d9a67d'], ['#dfa77c', '#bd8258'], ['#b87a52', '#955c39'], ['#8a5638', '#6b3f27'], ['#5f3a28', '#46291b']], PELO = ['#1f1d1b', '#4a2f20', '#96502a', '#d2a258', '#dedacf', '#8a2636'], ROPA = [['#2f3c52', '#222c3d'], ['#737B55', '#5b6242'], ['#C9C2B1', '#a49d8b'], ['#8a2636', '#691c29'], ['#d8a24a', '#b07f33'], ['#3a3a38', '#292a27']];
  const personaCara = () => {
    const [p, ps] = azar(PIEL), [o, os] = azar(ROPA), c = azar(PELO), gorra = azar(ROPA), e = Math.floor(Math.random() * 8), a = Math.random(), barba = [0, 3, 6, 7].includes(e) && Math.random() < 0.5, rayas = Math.random() < 0.3;
    const cara = (humor) => lienzo(24, 26, (r) => {
      if (e === 1) r(c, 4, 6, 16, 16); if (e === 2) { r(c, 3, 2, 18, 13); r(c, 5, 0, 14, 17); } if (e === 5) r(c, 4, 5, 16, 11); if (e === 4) { r(c, 9, 0, 6, 4); }
      r(os, 1, 21, 22, 5); r(o, 2, 20, 20, 6); r(o, 5, 19, 14, 1); if (rayas) { r(os, 2, 22, 20); r(os, 2, 24, 20); }
      r(ps, 10, 16, 4, 4); r(p, 10, 18, 4, 2); r(ps, 5, 6, 14, 9); r(p, 6, 5, 12, 11); r(p, 7, 16, 10, 1); r(ps, 4, 9, 1, 3); r(ps, 19, 9, 1, 3);
      if (barba) { r(c, 6, 12, 12, 4); r(c, 7, 16, 10, 2); r(p, 8, 12, 8, 1); }
      r('#17151a', 8, 9, 2, 2); r('#17151a', 14, 9, 2, 2); r(ps, 11, 11, 2, 1);
      const m = barba ? '#f3cda9' : '#5c1f22'; if (humor === 'bien') { r(m, 9, 13); r(m, 14, 13); r(m, 10, 14, 4); } else if (humor === 'meh') r(m, 9, 14, 6); else { r(m, 10, 13, 4); r(m, 9, 14); r(m, 14, 14); r('#17151a', 7, 7); r('#17151a', 8, 8, 2); r('#17151a', 16, 7); r('#17151a', 14, 8, 2); }
      if (e === 0) { r(c, 5, 3, 14, 4); r(c, 4, 5, 2, 5); r(c, 18, 5, 2, 5); } else if (e === 1) { r(c, 5, 2, 14, 4); r(c, 4, 4, 3, 9); r(c, 17, 4, 3, 9); } else if (e === 2) { r(c, 6, 3, 12, 3); } else if (e === 3) { r(c, 5, 4, 14, 3); r(c, 6, 2, 2, 2); r(c, 10, 1, 2, 3); r(c, 14, 1, 2, 3); r(c, 17, 2, 2, 3); r(c, 4, 5, 1, 4); r(c, 19, 5, 1, 4); } else if (e === 4) { r(c, 5, 3, 14, 3); r(c, 5, 5, 1, 3); r(c, 18, 5, 1, 3); } else if (e === 5) { r(c, 5, 3, 14, 5); r(c, 4, 5, 2, 10); r(c, 18, 5, 2, 10); } else if (e === 6) { r(gorra[0], 5, 2, 14, 4); r(gorra[1], 3, 6, 18, 1); } else { r(p, 6, 3, 12, 3); r('#ffffff44', 8, 4, 3, 1); }
      if (a < 0.24) { r('#0c0c10', 6, 8, 5, 3); r('#0c0c10', 13, 8, 5, 3); r('#0c0c10', 5, 8, 14); r('#8d99b3', 7, 9); r('#8d99b3', 14, 9); } else if (a < 0.4) { [[7, 8], [13, 8]].forEach(([x, y]) => { r('#efebe0', x, y, 4); r('#efebe0', x, y + 3, 4); r('#efebe0', x, y, 1, 4); r('#efebe0', x + 3, y, 1, 4); }); r('#efebe0', 11, 9, 2); } else if (a < 0.55) { r('#e9b84f', 4, 13, 1, 2); r('#e9b84f', 19, 13, 1, 2); }
    });
    return cara;
  };
  const persona = () => { const cara = personaCara(); return ['bien', 'meh', 'mal'].map((h) => imagen(cara(h), 'boca-' + h)).join(''); };

  // El desafío: alguien que viene de fiesta. Cada vez es otra persona, con lo que trae puesto
  const FIESTAS = [
    ['un after office', (r) => { r('#a8322a', 7, 14, 16, 2); r('#a8322a', 21, 16, 3, 9); r('#7d2018', 21, 19, 3, 1); r('#7d2018', 21, 22, 3, 1); r('#7d2018', 20, 14, 4, 3); }],
    ['un cumpleaños', (r) => { for (let i = 0; i < 11; i++) r(['#ffd75e', '#3fb8bf', '#e0508f'][Math.floor(i / 2) % 3], 14 - Math.floor(i / 2), 2 + i, 2 + Math.floor(i / 2) * 2); r('#fffaf0', 13, 0, 4, 2); }],
    ['un casamiento', (r) => { for (let i = 0; i < 9; i++) { const c = ['#e0508f', '#ffd75e', '#ff8a4d', '#fffaf0'][i % 4], y = 28 + [0, 2, 3, 4, 4, 4, 3, 2, 0][i]; r(c, 5 + i * 2, y, 3, 3); r('#4f9a45', 6 + i * 2, y + 1); } }],
    ['la cancha', (r) => { for (let i = 0; i < 8; i++) r(i % 2 ? '#fffaf0' : '#3f7fc0', 7 + i * 2, 28, 2, 3); for (let i = 0; i < 5; i++) r(i % 2 ? '#fffaf0' : '#3f7fc0', 18, 31 + i, 5, 1); }],
    ['una despedida', (r) => { r('#e0508f', 7, 13, 16, 1); [[9, 0], [20, 1]].forEach(([x, d]) => { r('#e0508f', x, 7 + d, 1, 6 - d); r('#ffd75e', x - 2, 4 + d, 5, 2); r('#ffd75e', x - 1, 3 + d, 3, 4); }); }],
  ];
  const jefeCara = (cara, ropa) => [0, 1].map((q) => imagen(lienzo(30, 36, (r, x) => { x.drawImage(cara(q ? 'meh' : 'bien'), 3, 10); r('#e2574a', 9, 21, 3, 2, 0.55); r('#e2574a', 18, 21, 3, 2, 0.55); r('#d8453a', 14, 20, 2, 2); ropa(r); }), q ? 'dos' : 'uno')).join('');

  // Guiño: Luis y Fer
  const CAMEO = {
    luis: (traje) => (humor) => lienzo(24, 26, (r) => {
      const p = '#ebbd95', ps = '#c9946d', k = '#141318', h = '#3a3844', oro = '#e9b84f';
      if (traje) { r('#151d31', 1, 21, 22, 5); r('#22304f', 2, 20, 20, 6); r('#22304f', 5, 19, 14, 1); r('#f3efe6', 9, 19, 6, 7); r('#151d31', 8, 20, 1, 6); r('#151d31', 15, 20, 1, 6); } else { r(p, 1, 21, 22, 5); r(ps, 1, 21, 1, 5); r('#6f8060', 2, 23, 2, 1); r('#6f8060', 1, 25, 3, 1); r('#c2584c', 21, 23, 2, 2); r('#5d5148', 21, 22, 1, 1); r('#f6f2e9', 5, 20, 14, 6); r('#f6f2e9', 6, 19, 12, 1); r('#d5cebf', 5, 21, 1, 5); r('#d5cebf', 18, 21, 1, 5); }
      r(ps, 10, 16, 4, 4); r(p, 10, 18, 4, 2);
      if (traje) { r('#f3efe6', 8, 18, 2, 2); r('#f3efe6', 14, 18, 2, 2); r('#9a2b3a', 11, 20, 2, 6); r('#f3efe6', 11, 22); r('#f3efe6', 12, 24); r('#c23b4c', 18, 22, 2, 1); } else { r(oro, 9, 18); r(oro, 10, 19); r(oro, 11, 20, 2); r(oro, 13, 19); r(oro, 14, 18); }
      r(ps, 5, 6, 14, 9); r(p, 6, 5, 12, 11); r(p, 7, 16, 10, 1); r(ps, 4, 9, 1, 3); r(ps, 19, 9, 1, 3);
      r('#a87f62', 6, 14, 12, 2); r('#8b664e', 7, 16, 10, 1); r('#a87f62', 5, 12, 1, 3); r('#a87f62', 18, 12, 1, 3); r('#4a372c', 8, 12, 8, 1); r('#4a372c', 8, 13); r('#4a372c', 15, 13); r(p, 9, 13, 6, 2);
      r(k, 7, 7, 4); r(k, 13, 7, 4); r('#17151a', 8, 9, 2, 2); r('#17151a', 14, 9, 2, 2); r(ps, 11, 10, 2, 2);
      const b = '#a34d50'; if (humor === 'bien') { r(b, 10, 14, 4); r('#6e3a34', 9, 13); r('#6e3a34', 14, 13); } else if (humor === 'meh') r(b, 9, 14, 6); else { r(b, 10, 13, 4); r(b, 9, 14); r(b, 14, 14); }
      r(k, 5, 2, 14, 4); r(k, 4, 4, 2, 5); r(k, 18, 4, 2, 5); r(k, 6, 6, 4, 1); r(k, 13, 6, 4, 1); r(k, 7, 1, 10, 1); r(k, 9, 0, 2, 1); r(k, 14, 0, 1, 1); r(k, 17, 1); r(k, 3, 5); r(k, 19, 2, 1, 2); r(h, 8, 3, 2, 1); r(h, 13, 2, 3, 1); r(h, 11, 4, 1, 1);
      if (!traje) { [[7, 8], [13, 8]].forEach(([x, y]) => { r('#ffffff30', x, y, 4, 3); r('#d9a93f', x, y + 3, 4); r('#d9a93f', x - 1, y, 1, 3); r('#d9a93f', x + 4, y, 1, 3); }); r('#d9a93f', 5, 8); r('#d9a93f', 18, 8); }
      r(oro, 4, 13, 1, 2);
    }),
    fer: () => (humor) => lienzo(24, 26, (r) => {
      const p = '#e6b088', ps = '#c28860', a = '#43bfc4', as = '#2a8c9b', al = '#7fe0df', raiz = '#6e5236';
      r(as, 3, 5, 18, 16); r(as, 2, 12, 20, 8);
      r('#101013', 1, 21, 22, 5); r('#1d1d22', 2, 20, 20, 6); r('#1d1d22', 5, 19, 14, 1); r('#e8e6df', 1, 24, 3); r('#e8e6df', 20, 24, 3); r('#e8e6df', 8, 22, 8, 1); r('#e8e6df', 7, 24, 10, 1); r('#1d1d22', 10, 22); r('#1d1d22', 13, 24);
      r(ps, 10, 16, 4, 4); r(p, 9, 18, 6, 2); r('#8f5a48', 10, 18); r('#8f5a48', 12, 18, 2);
      r(ps, 5, 6, 14, 9); r(p, 6, 4, 12, 12); r(p, 7, 16, 10, 1);
      if (humor === 'mal') { r('#7a2f30', 9, 13, 6); r('#7a2f30', 8, 14); r('#7a2f30', 15, 14); } else { r('#7a2f30', 8, 12, 8, humor === 'bien' ? 3 : 2); r('#fffaf0', 8, 12, 8, humor === 'bien' ? 2 : 1); r('#d8d0c2', 11, 12, 1, 1); }
      r(ps, 11, 11, 2, 1);
      r(raiz, 6, 1, 12, 3); r('#b59a5e', 9, 1, 2, 2); r(raiz, 5, 2, 3, 4); r(raiz, 16, 2, 3, 4); r(a, 4, 4, 2, 4); r(a, 18, 4, 2, 4); r(a, 3, 7, 3, 13); r(a, 18, 7, 3, 13); r(al, 4, 9, 1, 8); r(al, 19, 8, 1, 7); r(as, 5, 14, 1, 6); r(as, 18, 13, 1, 7); r(a, 2, 15, 2, 6); r(a, 20, 15, 2, 5); r(a, 5, 19, 2, 2); r(a, 17, 19, 2, 2);
      r('#0c0c10', 6, 7, 5, 4); r('#0c0c10', 13, 7, 5, 4); r('#0c0c10', 5, 7, 14); r('#c7d2e4', 7, 8, 2, 1); r('#c7d2e4', 14, 8, 2, 1);
      if (humor !== 'mal') { r(ps, 20, 20, 4, 2); r(p, 20, 17, 4, 4); r(p, 20, 14, 1, 3); r(p, 23, 14, 1, 3); r(ps, 21, 18, 2, 1); }
    }),
  };
  const conocido = (quien) => { const cara = CAMEO[quien](S.servidos >= 14); return ['bien', 'meh', 'mal'].map((h) => imagen(cara(h), 'boca-' + h)).join(''); };

  // Tommy: se asoma con un cajón de botellas. q: 0 y 1 se mueve, 2 se ríe
  const LETRAS = { T: ['111', '010', '010', '010', '010'], O: ['111', '101', '101', '101', '111'], M: ['10001', '11011', '10101', '10001', '10001'], Y: ['101', '101', '010', '010', '010'], R: ['110', '101', '110', '101', '101'], I: ['1', '1', '1', '1', '1'], A: ['010', '101', '111', '101', '101'] };
  const letrero = (r, txt, x, y, c) => { for (const l of txt) { LETRAS[l].forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') r(c, x + i, y + j); })); x += LETRAS[l][0].length + 1; } };
  const tommy = (q) => lienzo(40, 48, (r) => {
    const y = q === 1 ? 1 : 0, k = '#121015', h = '#38323c', p = '#e9b88f', ps = '#c78a63', g = '#6f7073', gs = '#54555a', gl = '#8b8c90', bb = '#4b3329';
    // pelo largo por detrás
    r(k, 9, 6 + y, 22, 13); r(k, 9, 17 + y, 5, 9); r(k, 26, 17 + y, 5, 9); r(k, 8, 21 + y, 3, 4); r(k, 29, 20 + y, 3, 5); r(h, 10, 18 + y, 1, 6); r(h, 29, 17 + y, 1, 5);
    // buzo con capucha
    r(gs, 3, 29, 34, 19); r(g, 5, 28, 30, 20); r(gs, 8, 25 + y, 24, 5); r(g, 9, 24 + y, 22, 5); r(gl, 10, 24 + y, 3, 1); r(gl, 27, 24 + y, 3, 1); r(ps, 16, 21 + y, 8, 6); r(p, 17, 24 + y, 6, 3); r(gs, 15, 27 + y, 10, 1); r('#d6d2c8', 14, 28 + y, 1, 8); r('#d6d2c8', 25, 28 + y, 1, 8);
    // cara
    r(ps, 11, 11 + y, 2, 5); r(ps, 27, 11 + y, 2, 5); r(k, 11, 15 + y); r(k, 28, 15 + y); r(ps, 12, 6 + y, 16, 12); r(p, 13, 5 + y, 14, 14); r(p, 14, 19 + y, 12, 2); r(p, 16, 21 + y, 8, 1);
    r('#a77355', 13, 15 + y, 1, 4); r('#a77355', 26, 15 + y, 1, 4); r(bb, 14, 19 + y, 2, 1); r(bb, 24, 19 + y, 2, 1); r(bb, 15, 20 + y, 10, 1); r(bb, 16, 21 + y, 8, 1); r(bb, 15, 16 + y, 10, 1); r(bb, 15, 17 + y); r(bb, 24, 17 + y); r(bb, 19, 19 + y, 2, 1); r(ps, 19, 13 + y, 2, 3);
    if (q === 2) { r('#7a2f30', 16, 17, 8, 2); r('#fffaf0', 16, 17, 8, 1); } else r('#b2605a', 17, 17 + y, 6, 1);
    // anteojos aviador de vidrio naranja
    r(k, 11, 8 + y, 18, 1); [12, 21].forEach((x) => { r(k, x, 9 + y, 7, 5); r(q === 1 ? '#ffb347' : '#f0861f', x + 1, 9 + y, 5, 4); r('#ffd08a', x + 1, 9 + y, 2, 1); r('#4a2410', x + 3, 10 + y, 1, 2); }); r(k, 18, 10 + y, 4, 1);
    // pelo tirado para atrás
    r(k, 12, 2 + y, 16, 4); r(k, 14, 1 + y, 12, 1); r(k, 11, 4 + y, 3, 7); r(k, 26, 4 + y, 3, 7); r(k, 14, 6 + y, 2, 1); r(k, 24, 6 + y, 2, 1); r(h, 15, 2 + y, 1, 3); r(h, 19, 1 + y, 1, 4); r(h, 23, 2 + y, 1, 3);
    // cajón y botellas
    [['#cf2310', 4], ['#4f9a45', 32], ['#c98d3b', 28]].forEach(([c, x], i) => { const b = (i + q) % 2; r('#c9c2b1', x + 1, 22 + b, 2, 2); r('#66675d', x + 1, 24 + b, 2, 4); r(c, x, 28 + b, 4, 9); r('#ffffff66', x, 28 + b, 1, 8); r('#efebe0', x, 31 + b, 4, 2); });
    r('#7a4a22', 2, 36, 36, 12); r('#a8692f', 3, 37, 34, 10); r('#c07c3b', 3, 37, 34, 1);
    let x = 9; for (const l of 'TOMMY') { LETRAS[l].forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') r('#fff3d6', x + i, 40 + j); })); x += LETRAS[l][0].length + 1; }
    [[0, 3], [36, 36]].forEach(([m, a]) => { r(p, m, 39, 4, 6); r(ps, m, 44, 4, 1); r('#c9c2b1', m, 41, 4, 1); r('#4b4a55', m + 1, 42, 2, 1); });
  });

  // Morita: visera naranja, anteojos finitos, labios rojos y cámara. q: 0 y 1 se mueve, 2 dispara
  const morita = (q) => lienzo(40, 48, (r) => {
    const y = q === 1 ? 1 : 0, k = '#3b1c28', h = '#6b2f42', p = '#f0c3a0', ps = '#cf9670', n = '#17151a', t = '#5a5560';
    r(k, 11, 8 + y, 18, 14); r(k, 10, 15 + y, 4, 9); r(k, 26, 15 + y, 4, 9); r(h, 11, 16 + y, 1, 7); r(h, 28, 16 + y, 1, 7);
    // remera blanca y brazos tatuados
    r('#d9d2c3', 7, 28, 26, 20); r('#f6f2e9', 8, 27, 24, 21); r('#f6f2e9', 11, 26 + y, 18, 2); r(ps, 16, 21 + y, 8, 7); r(p, 17, 24 + y, 6, 4); r(t, 17, 24 + y, 1, 3); r(t, 18, 26 + y, 2, 1); r('#e6dfd0', 24, 30, 5, 1);
    // cara
    r(ps, 12, 10 + y, 16, 9); r(p, 13, 9 + y, 14, 11); r(p, 14, 20 + y, 12, 1); r(p, 16, 21 + y, 8, 1); r(ps, 11, 13 + y, 1, 3); r(ps, 28, 13 + y, 1, 3); r('#d9dde3', 11, 16 + y); r('#d9dde3', 28, 16 + y); r('#eaa389', 14, 16 + y, 2, 1); r('#eaa389', 24, 16 + y, 2, 1);
    r(n, 15, 12 + y, 3, 1); r(n, 22, 12 + y, 3, 1); r(n, 16, 13 + y, 2, 2); r(n, 22, 13 + y, 2, 2); r(ps, 19, 15 + y, 2, 1);
    r('#ffffff40', 14, 12 + y, 5, 4); r('#ffffff40', 21, 12 + y, 5, 4); r('#e9b84f', 14, 12 + y, 5, 1); r('#e9b84f', 21, 12 + y, 5, 1); r('#e9b84f', 19, 13 + y, 2, 1); r('#e9b84f', 12, 13 + y, 2, 1); r('#e9b84f', 26, 13 + y, 2, 1);
    r('#c2172c', 16, 17 + y, 8, 1); r('#c2172c', 17, 19 + y, 6, 1); r('#fffaf0', 17, 18 + y, 6, 1); r('#c2172c', 16, 18 + y); r('#c2172c', 23, 18 + y);
    // visera transparente naranja
    r('#f2843a', 13, 2 + y, 14, 5); r('#ffab66', 14, 1 + y, 12, 1); r('#ffc08a', 15, 3 + y, 4, 2); r('#f8efe2', 11, 6 + y, 18, 2); r('#ee6f24', 9, 8 + y, 22, 2); r('#ff9a50', 10, 8 + y, 12, 1); r('#c9551a', 11, 10 + y, 18, 1);
    // cámara
    const c = q === 2 ? 10 : 29 + y; if (q !== 2) { r('#2a2a2e', 13, 26 + y, 1, 5); r('#2a2a2e', 26, 26 + y, 1, 5); }
    r(n, 11, c, 18, 11); r('#35353c', 12, c + 1, 16, 9); r('#b9bcc2', 12, c, 16, 2); r(n, 17, c - 2, 6, 3); r('#d8dadf', 18, c - 1, 4, 1); r('#c2172c', 13, c - 1, 2, 1);
    r('#0b0b0e', 15, c + 2, 10, 8); r('#4a4b54', 16, c + 2, 8, 8); r('#12131a', 17, c + 3, 6, 6); r('#4c7fb0', 18, c + 4, 3, 3); r('#cfe9f2', 18, c + 4, 1, 1); if (q === 2) { r('#ffffff', 16, c - 4, 8, 4); r('#fff3b0', 14, c - 5, 2, 2); r('#fff3b0', 24, c - 5, 2, 2); r('#fff3b0', 19, c - 7, 2, 2); }
    [[4, 7], [29, 30]].forEach(([b, m], i) => { r(p, b, 29, 7, 8); r(ps, b, 36, 7, 1); if (q === 2) r(p, b + (i ? -1 : 2), 18, 6, 14); r(t, b + 1, 30, 3, 2); r(t, b + 3, 33, 3, 2); r(t, b + 1, 35, 2, 1); r(p, i ? 27 : 9, c + 4, 4, 5); r(ps, i ? 27 : 9, c + 8, 4, 1); });
    letrero(r, 'MORITA', 9, 42, '#c2172c');
  });

  // Perros del perreo
  const PERROS = [['#c98544', '#8f5828', '#f0cfa0'], ['#4a4750', '#2b2a2e', '#c98544'], ['#f1ebdd', '#8f5828', '#ffffff'], ['#8b8d95', '#5b5d66', '#d9dbe0']];
  const perro = ([c, o, b], q) => lienzo(28, 18, (r) => {
    r(c, 6, 6, 14, 6); r(b, 8, 11, 10, 1); r(o, 10, 6, 4, 3); r(c, 18, 2, 7, 7); r(b, 23, 5, 4, 3); r('#121115', 26, 4, 2, 2); r(o, 17, 1, 3, 6); r('#121115', 22, 4, 1, 1); r('#d0240f', 17, 8, 3, 2);
    if (q) { r('#7a2f30', 23, 8, 3, 2); r('#e0708a', 24, 9, 2, 2); r(c, 3, 2, 2, 5); r(c, 4, 6, 3, 2); r(c, 3, 11, 4, 2); r(c, 1, 13, 3, 2); r(c, 18, 11, 4, 2); r(c, 21, 13, 3, 2); } else { r(c, 1, 4, 5, 2); r(c, 5, 6, 2, 2); r(c, 8, 12, 3, 4); r(o, 11, 12, 2, 3); r(c, 16, 12, 3, 4); r(o, 14, 12, 2, 3); }
  });
  const perrote = ([c, o, b], q) => lienzo(34, 32, (r) => {
    r(c, 7, 4, 20, 18); r(c, 5, 8, 24, 11); r(o, 2, 3, 7, 13); r(o, 25, 3, 7, 13); r(o, 4, 1, 5, 4); r(o, 25, 1, 5, 4); r(b, 15, 4, 4, 9); r(b, 9, 14, 16, 9); r('#121115', 10, 9, 3, 4); r('#121115', 21, 9, 3, 4); r('#ffffff', 11, 9, 1, 1); r('#ffffff', 22, 9, 1, 1); r(o, 9, 7, 5, 1); r(o, 20, 7, 5, 1); r('#121115', 14, 13, 6, 3);
    if (q) { r('#5c1f22', 11, 18, 12, 8); r('#fffaf0', 11, 18, 2, 2); r('#fffaf0', 21, 18, 2, 2); r('#e0708a', 14, 22, 6, 5); r(b, 10, 26, 4, 1); r(b, 20, 26, 4, 1); } else { r('#121115', 16, 16, 2, 2); r('#121115', 12, 18, 10, 1); r('#e0708a', 15, 19, 4, 4); }
    r('#d0240f', 9, q ? 28 : 24, 16, 3); r('#ffd75e', 16, q ? 29 : 25, 3, 3);
  });
  const huellas = lienzo(48, 40, (r) => { [[6, 6], [30, 24]].forEach(([x, y]) => { r('#ffffff2b', x + 2, y + 5, 7, 4); r('#ffffff2b', x, y + 2, 2, 2); r('#ffffff2b', x + 3, y, 2, 3); r('#ffffff2b', x + 6, y, 2, 3); r('#ffffff2b', x + 9, y + 2, 2, 2); }); });

  /* Sebas en escena: camina hasta donde lo necesitan */
  const actor = { x: 0, meta: 0, pose: 'quieto', hasta: 0, q: 0, color: '#cf2310', clave: '' };
  const cuadros = {}; const cuadroDe = (o) => cuadros[o.pose + o.q + o.color] ||= sebas(o);
  const tela = $('sebas').querySelector('canvas'), tx = tela.getContext('2d'); tela.width = W_S; tela.height = H_S;
  let auraHasta = 0; const tintes = new Map();
  const tinte = (c, col) => { if (!tintes.has(c)) tintes.set(c, {}); const m = tintes.get(c); if (!m[col]) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, n.width, n.height); m[col] = n; } return m[col]; };
  const actuar = (pose, ms, extra = {}) => Object.assign(actor, { pose, hasta: performance.now() + ms, desde: performance.now() }, extra);
  const zonas = [0, 1, 2].map((i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'copa-zona'; b.hidden = i > 0; b.addEventListener('click', () => elige(i)); $('copa').append(b); return b; });
  const zona = () => zonas[S ? S.activa : 0];
  let U = 3, casa = 0, ancho = 0;
  function medir() { const m = document.querySelector('.mesada').getBoundingClientRect(), z = zona().getBoundingClientRect(); ancho = m.width; U = Math.max(2, Math.floor((m.height + 34) / (H_S - 6))); casa = z.left + z.width / 2 - m.left - U * 44; actor.meta = Math.max(-U * 3, casa); actor.x ||= actor.meta; $('sebas').style.width = W_S * U + 'px'; $('sebas').style.height = H_S * U + 'px'; document.querySelectorAll('.telon-sebas').forEach((c) => { const u = Math.max(3, Math.floor(Math.min(innerWidth < 760 ? innerHeight * 0.27 : innerHeight * 0.8, innerWidth * 0.5) / H_S)); c.style.width = W_S * u + 'px'; }); }
  function moverSebas(t, dt) {
    if (t > actor.hasta && actor.pose !== 'quieto') { actor.pose = 'quieto'; actor.meta = Math.max(-U * 3, casa); }
    const d = actor.meta - actor.x, paso = dt * ancho * 2.6; actor.x += Math.abs(d) <= paso ? d : Math.sign(d) * paso; const anda = Math.abs(d) > U;
    const pose = actor.pose === 'quieto' && anda ? 'camina' : actor.pose, q = Math.floor(t / (pose === 'quieto' ? 520 : pose === 'bate' || pose === 'revuelve' ? 70 : 110)) % 2, clave = pose + q + actor.color;
    const ll = t < auraHasta ? 1 + Math.floor(t / 90) % 4 : 0;
    if (clave + ll !== actor.clave) {
      actor.clave = clave + ll; tx.clearRect(0, 0, W_S, H_S); const c = cuadroDe({ pose, q, color: actor.color });
      if (ll) { // aura: contorno de fuego y chispas que suben
        [['#ff9d2e', 3], ['#ffd75e', 2], ['#fffbe0', 1]].forEach(([col, n]) => { const s = tinte(c, col); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; tx.drawImage(s, Math.round(Math.cos(a) * n), Math.round(Math.sin(a) * n) - (n === 3 ? ll % 2 : 0)); } });
        for (let k = 0; k < 9; k++) { tx.fillStyle = k % 2 ? '#ffd75e' : '#ff9d2e'; tx.fillRect((k * 17 + 3) % W_S, (k * 13 + 60 - ll * 5) % H_S, 1, 2); }
      }
      tx.drawImage(c, 0, 0);
    }
    $('sebas').style.transform = `translate3d(${Math.round(actor.x / U) * U}px,0,0)`;
  }

  /* ---------- Sonido ---------- */
  let ac, son = true; try { son = localStorage.getItem('sebas-sonido') !== '0'; } catch (e) { /* sin guardar */ }
  const audio = (f) => { if (!son) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); f(ac.currentTime + 0.01); } catch (e) { /* sin sonido */ } };
  const nota = (t, hz, d, g, tipo = 'sine', a) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(hz, t); if (a) o.frequency.exponentialRampToValueAtTime(a, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d + 0.05); };
  const ruido = (t, hz, d, g, q = 3) => { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; v.gain.value = g; s.connect(f).connect(v).connect(ac.destination); s.start(t); };
  const suena = {
    vierte: (i) => audio((t) => { nota(t, 330 + i * 95, 0.16, 0.09, 'sine', 520 + i * 130); ruido(t, 1500 + i * 300, 0.14, 0.12); }),
    mal: () => audio((t) => nota(t, 170, 0.2, 0.1, 'triangle', 95)),
    revuelve: () => audio((t) => { for (let k = 0; k < 5; k++) nota(t + k * 0.06, 3100 + (k % 2) * 500, 0.05, 0.03); }),
    bate: () => audio((t) => { for (let k = 0; k < 4; k++) ruido(t + k * 0.075, 3600 + Math.random() * 1800, 0.06, 0.4, 5); }),
    chin: (hz) => audio((t) => [[1, 0.06, 1], [1.045, 0.035, 0.9], [2.32, 0.03, 0.5], [4.25, 0.012, 0.25]].forEach(([k, g, d]) => nota(t, hz * k, d, g))),
    rompe: () => audio((t) => { ruido(t, 5200, 0.35, 0.5, 1); for (let k = 0; k < 7; k++) nota(t + Math.random() * 0.22, 2200 + Math.random() * 4200, 0.22, 0.035); }),
    camara: () => audio((t) => { nota(t, 1200, 0.5, 0.025, 'sine', 5200); }),
    clic: () => audio((t) => { ruido(t, 3200, 0.05, 0.7, 2); ruido(t + 0.09, 1800, 0.07, 0.6, 2); nota(t + 0.12, 5200, 0.5, 0.03, 'sine', 2600); }),
    ladra: (n = 2) => audio((t) => { for (let k = 0; k < n; k++) { const d = t + k * 0.21, base = 420 + Math.random() * 120; nota(d, base, 0.11, 0.13, 'sawtooth', base * 0.42); nota(d + 0.01, base * 2.1, 0.07, 0.05, 'square', base); ruido(d, 950, 0.1, 0.5, 1.5); } }),
    compas: () => audio((t) => { const p = 0.158; [0, 4, 8, 12].forEach((k) => nota(t + k * p, 125, 0.16, 0.24, 'sine', 45)); [3, 6, 11, 14].forEach((k) => { ruido(t + k * p, 1700, 0.09, 0.4, 0.9); nota(t + k * p, 260, 0.06, 0.05, 'triangle', 170); }); [0, 3, 6, 8, 11, 14].forEach((k, i) => nota(t + k * p, [55, 55, 65, 49, 49, 58][i], 0.2, 0.1, 'triangle')); }),
    copa: () => audio((t) => { nota(t, 1900, 0.18, 0.07); nota(t + 0.05, 2700, 0.25, 0.05); }),
    jefe: () => audio((t) => { [196, 185, 175, 131].forEach((hz, i) => nota(t + i * 0.16, hz, i === 3 ? 0.7 : 0.15, 0.09, 'square')); }),
    triunfo: () => audio((t) => { [523, 659, 784, 1047].forEach((hz, i) => nota(t + i * 0.1, hz, i === 3 ? 0.6 : 0.14, 0.07, 'square')); }),
    tommy: () => audio((t) => [0, 0.09, 0.2].forEach((d, i) => { nota(t + d, 1900 + i * 420, 0.18, 0.05); nota(t + d, 4300 + i * 300, 0.1, 0.02); })),
    aura: () => audio((t) => { [220, 330, 440, 660, 880].forEach((hz, i) => nota(t + i * 0.07, hz, 0.9, 0.06, 'triangle', hz * 1.5)); nota(t, 60, 1.400, 0.16, 'sine', 120); }),
    trueno: () => audio((t) => { ruido(t, 2400, 0.12, 0.6, 0.6); ruido(t + 0.05, 85, 1.500, 2.200, 0.7); }),
  };

  /* ---------- Juego ---------- */
  const juego = $('juego'), lugares = [], botones = {}; let S = null, previo = 0, avisoT, record = 0;
  try { record = +localStorage.getItem('sebas-puntos') || 0; } catch (e) { /* sin guardar */ }
  for (let i = 0; i < 4; i++) { const d = document.createElement('div'); d.className = 'lugar'; $('clientes').append(d); lugares.push(d); }
  GRUPOS.forEach(([nombre, clase, ks]) => {
    const g = document.createElement('div'); g.className = `grupo ${clase}`; g.setAttribute('role', 'group'); g.setAttribute('aria-label', nombre); g.style.setProperty('--n', ks.length); g.innerHTML = `<p>${nombre}</p>`; $('botellas').append(g);
    ks.forEach((k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'botella'; b.innerHTML = `${botella(k)}<span>${ING[k][0]}</span><kbd>${TECLAS[ORDEN.indexOf(k)].toUpperCase()}</kbd>`; b.addEventListener('click', () => echar(k)); g.append(b); botones[k] = b; });
  });
  const reinicia = (el, c) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); };
  const avisar = (t, ms = 1300) => { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('ver'), ms); };
  const COPITA = [false, true].map((rota) => imagen(lienzo(9, 12, (r) => { const c = rota ? '#66675d' : '#efebe0'; if (rota) { r(c, 1, 2, 1, 4); r(c, 7, 3, 1, 3); r(c, 3, 4); r(c, 5, 3); r(c, 4, 5); } else { r(c, 1, 0, 1, 6); r(c, 7, 0, 1, 6); r('#cf2310', 2, 2, 5, 4); r('#ff6a50', 2, 2); } r(c, 2, 6, 5); r(c, 4, 7, 1, 3); r(c, 2, 10, 5); })));
  const vidas = () => { $('vidas').innerHTML = [0, 1, 2].map((i) => COPITA[i < 3 - S.vidas ? 1 : 0]).join(''); $('vidas').setAttribute('aria-label', `Te quedan ${S.vidas} copas`); };
  const cuenta = () => { $('servidos').textContent = S.puntos; };
  const vivos = () => (S.jefe ? (S.jefe.g.sale ? [] : [S.jefe.g]) : deBarra());
  const deBarra = () => S.gente.filter((g) => g && !g.sale);
  const encaja = (g, v = S.vaso) => (g.t.libre ? v.length <= 3 : v.every((k) => g.t.r.includes(k)));
  const lleno = (g, v = S.vaso) => encaja(g, v) && v.length === (g.t.libre ? 3 : g.t.r.length);
  const gaseoso = (v) => v.some((k) => GAS.includes(k));
  // Qué copa completa le toca a quién (cada pedido se lleva una sola)
  function dadas(menos = -1) {
    const m = new Map(), van = new Set(); S.copas.forEach((v, i) => { if (i === menos || i >= S.nc || !v.length || (S.jefe && i !== S.activa)) return; const g = vivos().filter((x) => !van.has(x) && lleno(x, v)).sort((a, b) => !!a.t.libre - !!b.t.libre || a.p / a.max - b.p / b.max)[0]; if (g) { m.set(i, g); van.add(g); } }); return m;
  }
  const posibles = (i, v = S.copas[i]) => { const o = new Set(dadas(i).values()); return vivos().filter((g) => !o.has(g) && encaja(g, v)); };
  function elige(i) { if (!S || !S.anda || S.jefe || i >= S.nc || i === S.activa) return; S.activa = i; suena.copa(); medir(); pinta(); }
  // Con la noche se suman copas: dos a los 5 tragos, tres a los 14 o cuando arranca el perro
  function masCopas() {
    const n = Math.max(S.nc, S.perro || S.servidos >= 14 ? 3 : S.servidos >= 5 ? 2 : 1); if (n === S.nc) return; const antes = S.nc; S.nc = n; acomoda(); for (let i = antes; i < n; i++) reinicia(zonas[i], 'nueva');
    if (!S.perro) { suena.copa(); avisar(n === 2 ? '¡Otra copa! Armá dos y servilas juntas.' : '¡Tres copas! Más juntas, más puntos.', 2800); } pinta();
  }
  const acomoda = () => { const m = document.querySelector('.mesada'); m.classList.toggle('con-2', S.nc === 2); m.classList.toggle('con-3', S.nc === 3); medir(); };

  // Ritmo: arranca tranquilo y se va cerrando; nunca llega a ser imposible
  const paciencia = () => Math.max(11, 30 - S.servidos * 0.55), cadencia = () => Math.max(2.1, 7.5 - S.servidos * 0.16);
  // Nadie pide lo mismo dos veces seguidas: se reparte de un mazo que se va agrandando
  function pide() {
    const par = [5, 17, 31, 47, 65].findIndex((n) => S.total === n || S.total === n + 1); if (par >= 0) { const quien = S.total % 2 ? 'luis' : 'fer'; return { ...LUIS, quien, par, extra: `para ${quien === 'luis' ? 'Luis' : 'Fer'}` }; }
    const hay = Math.min(TRAGOS.length, 3 + Math.floor(S.total * 0.6)); if (S.total < 3) return TRAGOS[S.total];
    if (S.perro) return azar(TRAGOS.filter((t) => t.r.length <= 3 && !vivos().some((g) => g.t.n === t.n)));
    if (S.total > 6 && Math.random() < 0.1 && !vivos().some((g) => g.t.libre)) return { n: '¡Sorpresa!', libre: 1, r: [], c: '#e07ab0', tono: 2100 };
    if (!S.mazo.length) S.mazo = TRAGOS.slice(0, hay).sort(() => Math.random() - 0.5);
    let i = S.mazo.findIndex((t) => !vivos().some((g) => g.t.n === t.n) && t.n !== S.ultimo); let t = S.mazo.splice(Math.max(0, i), 1)[0]; S.ultimo = t.n;
    if (S.total > 9 && Math.random() < 0.22) { // y algunos lo piden a su manera
      if (t.r.includes('almibar') && t.r.length > 3) t = { ...t, r: t.r.filter((k) => k !== 'almibar'), extra: 'sin azúcar' };
      else if ((t.r.includes('limon') || t.r.includes('lima')) && !t.r.includes('menta') && t.r.length < 5) t = { ...t, r: [...t.r, 'menta'], extra: 'con menta' };
      else if (!t.r.includes('naranja') && t.r.length < 4) t = { ...t, r: [...t.r, 'naranja'], extra: 'con triple sec' };
    }
    return t;
  }

  function entra() {
    const libre = S.gente.findIndex((g) => !g); if (libre < 0) return false;
    // primero los lugares del medio, para que no queden todos de un lado
    const i = [1, 2, 0, 3].filter((x) => !S.gente[x])[0], t = pide(), el = document.createElement('div'), modo = t.libre ? 'como quieras' : t.b ? 'batido' : 'revuelto';
    el.className = 'cliente'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', t.libre ? 'Pide una sorpresa: tres ingredientes cualquiera' : `Pide ${t.n}: ${t.r.map((k) => ING[k][0]).join(', ')}. Va ${modo}`);
    const filas = t.libre ? [1, 2, 3].map(() => '<li style="--c:#e07ab0"><i></i>?</li>') : t.r.map((k) => `<li style="--c:${ING[k][1]}"><i></i>${ING[k][0]}</li>`);
    el.innerHTML = `<div class="pedido${t.r.length > 4 ? ' largo' : ''}"><b>${t.n}</b>${t.extra ? `<em>${t.extra}</em>` : ''}<ol>${filas.join('')}</ol><span class="modo ${t.b ? 'bat' : ''}">${modo}</span><span class="espera"><i></i></span></div><div class="cuerpo">${t.quien ? conocido(t.quien) : persona()}</div>`;
    const g = { t, el, i, max: paciencia() + Math.max(0, t.r.length - 3) * 3, barra: el.querySelector('.espera i'), li: [...el.querySelectorAll('li')] }; if (S.perro) g.max = Math.max(13, g.max * 0.85); g.p = g.max; S.total++;
    lugares[i].replaceChildren(el); S.gente[i] = g; pinta(); return true;
  }
  function pinta() {
    const v = S.vaso, D = dadas(), suyo = D.get(S.activa), completo = suyo ? [suyo] : [], van = new Set(D.values());
    zonas.forEach((z, i) => { const c = S.copas[i], g = D.get(i); z.hidden = i >= S.nc; z.innerHTML = copa(c, null, i) + (g && S.nc > 1 ? `<span class="tag ${g.t.b ? 'bat' : ''}">${g.t.libre ? 'listo' : g.t.b ? 'batir' : 'revolver'}</span>` : ''); z.classList.toggle('activa', i === S.activa); z.classList.toggle('llena', !!g); z.setAttribute('aria-pressed', i === S.activa); z.setAttribute('aria-label', `Copa ${i + 1}: ${c.length ? c.map((k) => ING[k][0]).join(', ') : 'vacía'}${g ? '. Completa' : ''}`); });
    $('batir').disabled = $('revolver').disabled = !D.size; $('tirar').disabled = !v.length;
    const meta = v.length ? posibles(S.activa) : [];
    vivos().forEach((g) => { let c = []; for (const [i, x] of D) if (x === g) c = S.copas[i]; if (!van.has(g)) { if (meta.includes(g)) c = v; else S.copas.forEach((o, i) => { if (i !== S.activa && i < S.nc && !S.jefe && !D.has(i) && o.length > c.length && encaja(g, o)) c = o; }); } g.li.forEach((l, i) => l.classList.toggle('ya', g.t.libre ? i < c.length : c.includes(g.t.r[i]))); g.el.classList.toggle('listo', van.has(g)); });
    const guia = S.servidos < 3 && (completo[0] || meta[0] || (!v.length && vivos()[0])), falta = guia && !completo.length ? guia.t.r.filter((k) => !v.includes(k)) : [];
    for (const b in botones) botones[b].classList.toggle('guia', falta.includes(b));
    $('batir').classList.toggle('guia', !!(guia && completo.length && guia.t.b)); $('revolver').classList.toggle('guia', !!(guia && completo.length && !guia.t.b));
  }
  function error(t, ms) { S.racha = 0; suena.mal(); actuar('mal', 420); reinicia(zona(), 'no'); vivos().forEach((g) => { g.p -= g.max * 0.05; }); avisar(t, ms); }
  function echar(k) {
    if (!S || !S.anda) return; reinicia(botones[k], 'toca'); setTimeout(() => botones[k].classList.remove('toca'), 130);
    const v = [...S.vaso, k], repite = S.vaso.includes(k);
    if (repite || !posibles(S.activa, v).length) { error(dadas().has(S.activa) ? 'Esa copa ya está completa.' : repite ? `Ya tiene ${ING[k][0].toLowerCase()}.` : S.vaso.length && !posibles(S.activa).length ? 'Ese ya no lo espera nadie. Tiralo.' : S.vaso.length ? 'Eso no va ahí.' : 'Nadie pidió nada con eso.'); return; }
    S.vaso = v; if (S.jefe && S.jefe.ronda > 1 && S.jefe.hecho === 1 && !S.jefe.cambio) { S.jefe.cambio = 1; const j = S.jefe; setTimeout(() => arrepiente(j), 380); }
    suena.vierte(v.length); actuar('vierte', 330, { color: ING[k][1], meta: Math.max(-U * 3, casa) });
    if (dadas().has(S.activa)) { // completa: pasa sola a la próxima copa libre
      ayudaMov(dadas().get(S.activa)); if (!S.jefe && S.nc > 1 && !posibles(S.activa).some((g) => !g.t.libre && !lleno(g))) { const d = dadas(), i = [0, 1, 2].filter((x) => x < S.nc && !d.has(x)).sort((a, b) => S.copas[a].length - S.copas[b].length)[0]; if (i !== undefined) { S.activa = i; const a = actor.meta; medir(); actor.meta = a; } }
    }
    pinta();
  }
  function cambiaNoche() { if (S.perro) return; const n = NOCHES.filter(([k]) => S.servidos >= k).pop(); if (n[1] !== $('clientes').dataset.lugar) { lugar(n[1]); avisar(n[2], 2200); } }
  function servir(batido) {
    if (!S || !S.anda || (S.perro && S.perro.fase !== 'va')) return; const D = [...dadas()]; if (!D.length) return;
    const bien = D.filter(([i, g]) => (g.t.libre || !!g.t.b === batido) && !(batido && gaseoso(S.copas[i])));
    if (!bien.length) {
      const gas = batido && D.find(([i]) => gaseoso(S.copas[i])); if (gas) { error('¡Con gas no se bate! Explotó todo.', 1900); suena.rompe(); S.copas[gas[0]] = []; pinta(); reinicia(zonas[gas[0]], 'explota'); return; }
      error(`${D[0][1].t.n}: va ${batido ? 'revuelto' : 'batido'}.`); return;
    }
    if (S.jefe) { sirveJefe(batido); return; }
    const n = bien.length, por = (doble ? 2 : 1) * (S.perro ? 2 : 1), antes = S.racha, primero = bien[0][1]; batido ? suena.bate() : suena.revuelve();
    bien.forEach(([i, g], k) => {
      const gana = 10 * por + (k ? 10 * por : 0); g.sale = true; S.copas[i] = []; S.servidos++; S.racha++; if (S.perro) S.perro.hecho++; S.puntos += gana; mas(lugares[g.i], gana); setTimeout(() => suena.chin(g.t.tono), 260 + k * 110);
      g.el.classList.remove('apurado', 'dudoso', 'listo'); g.el.classList.add('contento'); const m = document.createElement('span'); m.className = 'en-mano'; m.innerHTML = copa([], g.t.c, i); g.el.append(m); libera(g, 1000); reinicia(zonas[i], batido ? 'bate' : 'gira');
    });
    cuenta(); cambiaNoche(); if (n > 1) avisar(`${n === 2 ? '¡Dos juntas!' : '¡Tres de una!'} +${10 * por * (n - 1)} extra`, 1500);
    if (!S.vaso.length || dadas().has(S.activa)) { const i = bien[0][0]; if (S.copas[S.activa].length) S.activa = i; }
    actuar(batido ? 'bate' : 'revuelve', 270, { color: primero.t.c }); const col = lugares[primero.i].getBoundingClientRect(), izq = $('juego').getBoundingClientRect().left; medir();
    setTimeout(() => { if (actor.pose === 'bate' || actor.pose === 'revuelve') actuar('sirve', 750, { color: primero.t.c, meta: Math.min(col.left + col.width / 2 - izq - (W_S * U) / 2, ancho - W_S * U * 0.95) }); }, 270);
    pinta(); masCopas();
    if (Math.floor(S.racha / 8) > Math.floor(antes / 8)) { vivos().forEach((x) => { x.p = x.max; }); reinicia($('flash'), 'va'); suena.trueno(); setTimeout(() => actuar('fiesta', 900), 300); avisar('¡Rayo! Todos se calmaron.', 1900); }
    bien.forEach(([, g]) => { if (!g.t.quien) return; // cuando los dos tienen su Luis, invitan
      if (S.par === g.t.par) { vivos().forEach((x) => { x.p = x.max; }); setTimeout(() => actuar('fiesta', 900), 300); avisar('Luis y Fer invitan la ronda.', 2200); } else { S.par = g.t.par; avisar(`¡Salud, ${g.t.quien === 'luis' ? 'Luis' : 'Fer'}!`, 1500); } });
  }

  /* Movimiento de verdad: sacudir el celu bate, girarlo en círculos revuelve */
  const conMov = 'DeviceMotionEvent' in window && matchMedia('(pointer:coarse)').matches, MV = { quiere: true, anda: false, b: null, picos: [], giro: 0, ang: null, t: 0, libre: 0 };
  try { MV.quiere = localStorage.getItem('sebas-mover') !== '0'; } catch (e) { /* sin guardar */ }
  const avance = (b, r) => { $('batir').style.setProperty('--p', b); $('revolver').style.setProperty('--p', r); };
  function mueve(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x === null || !MV.quiere) return; MV.anda = true; const t = performance.now(), dt = Math.min(0.1, (t - MV.t) / 1000); MV.t = t; const v = [a.x, a.y, a.z]; if (!MV.b) MV.b = v;
    const k = Math.min(1, dt / 0.9), B = MV.b = MV.b.map((q, i) => q + (v[i] - q) * k), d = v.map((q, i) => q - B[i]), pt = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], m = Math.sqrt(pt(d, d));
    if (!S || !S.anda || t < MV.libre || !dadas().size) { if (MV.giro || MV.picos.length) { MV.picos = []; MV.giro = 0; avance(0, 0); $('copa').style.transform = ''; } MV.ang = null; return; }
    // batir: idas y vueltas fuertes
    if (m > 10 && (!MV.u || pt(d, MV.u) < 0 || !MV.picos.length)) { MV.picos.push(t); MV.u = d; } MV.picos = MV.picos.filter((q) => t - q < 1000);
    // revolver: la aceleración da vueltas en el plano del piso, siempre para el mismo lado
    const g = Math.sqrt(pt(B, B)) || 1, n = B.map((q) => q / g), eje = Math.abs(n[0]) < 0.7 ? [1, 0, 0] : [0, 1, 0], e1 = eje.map((q, i) => q - pt(eje, n) * n[i]), l = Math.sqrt(pt(e1, e1)), p1 = e1.map((q) => q / l), p2 = [n[1] * p1[2] - n[2] * p1[1], n[2] * p1[0] - n[0] * p1[2], n[0] * p1[1] - n[1] * p1[0]], ks = Math.min(1, dt / 0.07), x = MV.sx = (MV.sx || 0) + (pt(d, p1) - (MV.sx || 0)) * ks, y = MV.sy = (MV.sy || 0) + (pt(d, p2) - (MV.sy || 0)) * ks, am = Math.hypot(x, y);
    if (MV.picos.length > 1) { MV.giro = 0; MV.ang = null; } else if (am > 0.75) { const an = Math.atan2(y, x); if (MV.ang !== null) { let da = an - MV.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.3) MV.giro += da; else MV.giro *= 0.6; } MV.ang = an; } else MV.ang = null;
    MV.giro *= Math.exp(-dt * 0.35); const pb = Math.min(1, MV.picos.length / 5), pr = MV.picos.length > 1 ? 0 : Math.min(1, Math.abs(MV.giro) / 7); avance(pb, pr > 0.15 ? pr : 0);
    const tope = (q) => Math.max(-9, Math.min(9, q * 0.8)); $('copa').style.transform = pb > 0.3 || pr > 0.2 ? `translate(${tope(d[0]).toFixed(1)}px,${tope(-d[1]).toFixed(1)}px)` : '';
    if (pb < 1 && pr < 1) return; MV.libre = t + 900; MV.picos = []; MV.giro = 0; MV.ang = null; avance(0, 0); $('copa').style.transform = ''; try { navigator.vibrate && navigator.vibrate(60); } catch (err) { /* sin vibración */ } servir(pb >= 1);
  }
  function ayudaMov(g) { if (!MV.anda || !MV.quiere || S.jefe || g.t.libre) return; const c = g.t.b ? 'ab' : 'ar'; S[c] = (S[c] || 0) + 1; if (S[c] <= 2) avisar(g.t.b ? '¡Sacudí el celu para batir!' : 'Girá el celu en círculos para revolver', 2200); }
  let oye = false;
  async function arranca() {
    audio(() => {}); let no = false;
    if (conMov && MV.quiere && !oye) { try { if (DeviceMotionEvent.requestPermission) no = (await DeviceMotionEvent.requestPermission()) !== 'granted'; } catch (e) { no = true; } if (!no) { oye = true; addEventListener('devicemotion', mueve); } }
    empieza(); if (no) avisar('Sin permiso para el movimiento: usá los botones.', 2600);
  }
  const verMov = () => { const b = $('mover'); b.hidden = !conMov; $('li-hacer').innerHTML = conMov && MV.quiere ? 'Sacudí el celu para <b>batir</b>, giralo en círculos para <b>revolver</b>. O usá los botones.' : 'Batí o revolvé, según el trago. Con gas, nunca se bate.'; b.setAttribute('aria-pressed', MV.quiere); b.querySelector('b').textContent = MV.quiere ? 'sí' : 'no'; };
  $('mover').addEventListener('click', () => { MV.quiere = !MV.quiere; verMov(); try { localStorage.setItem('sebas-mover', MV.quiere ? '1' : '0'); } catch (e) { /* sin guardar */ } }); verMov();
  /* Se asoman de golpe: Tommy da aura (cámara lenta) y Morita saca una foto (todos quietos) */
  const tom = document.createElement('button'); tom.type = 'button'; tom.className = 'tommy'; tom.hidden = true; $('clientes').append(tom);
  const VISITA = { tommy: { h: [0, 1, 2].map((q) => imagen(tommy(q), ['uno', 'dos', 'tres'][q])).join(''), n: 'Tommy' }, morita: { h: [0, 1, 2].map((q) => imagen(morita(q), ['uno', 'dos', 'tres'][q])).join(''), n: 'Morita' } };
  let congela = 0, doble = 0;
  function asoma(quien) {
    const s = S; s.vino = s.vino || { tommy: 0, morita: 0 }; quien = quien || (s.vino.tommy === s.vino.morita ? (s.vino.tommy ? azar(['tommy', 'morita']) : 'tommy') : s.vino.tommy < s.vino.morita ? 'tommy' : 'morita');
    const veces = ++s.vino[quien]; tom.innerHTML = VISITA[quien].h; tom.setAttribute('aria-label', `Tocá a ${VISITA[quien].n}`); tom.className = `tommy ${Math.random() < 0.5 ? 'izq' : 'der'}`; tom.hidden = false; tom.dataset.libre = quien; quien === 'tommy' ? suena.tommy() : suena.camara();
    if (veces <= 2) avisar(`¡Tocá a ${VISITA[quien].n}!`, 1500); clearTimeout(s.tomT); s.tomT = setTimeout(() => { if (S === s && tom.dataset.libre) { tom.dataset.libre = ''; tom.classList.add('chau'); setTimeout(() => { if (S === s) tom.hidden = true; }, 260); } }, Math.max(1500, 2600 - veces * 150));
  }
  function toca() {
    if (!S || !S.anda || !tom.dataset.libre) return; const s = S, quien = tom.dataset.libre; tom.dataset.libre = ''; clearTimeout(s.tomT); tom.classList.add('toque'); setTimeout(() => { if (S === s) tom.hidden = true; }, quien === 'tommy' ? 520 : 800);
    if (quien === 'tommy') { s.aura = (s.aura || 0) + 1000; auraHasta = performance.now() + 7000; juego.classList.add('con-aura'); suena.aura(); actuar('fiesta', 800); avisar('+1000 de aura', 1700); return; }
    tom.classList.add('dispara'); congela = performance.now() + 5000; doble = performance.now() + 12000; juego.classList.add('con-foto', 'con-doble'); suena.clic(); reinicia($('flash'), 'va'); actuar('fiesta', 900); vivos().forEach((g) => { g.p = Math.min(g.max, g.p + g.max * 0.25); }); avisar('¡Foto! Puntos dobles', 2200);
    const foto = revelar(); (s.fotos = s.fotos || []).push(foto); const m = $('revelada'); m.src = foto; reinicia(m, 'va');
  }
  // La foto es la pantalla tal cual está: se copia al lienzo cada elemento visible, en su lugar
  function captura(e) {
    const R = juego.getBoundingClientRect(), c = document.createElement('canvas'); c.width = Math.round(R.width * e); c.height = Math.round(R.height * e); const x = c.getContext('2d'); x.scale(e, e); x.translate(-R.left, -R.top); x.fillStyle = '#292a27'; x.fillRect(R.left, R.top, R.width, R.height);
    const afuera = new Set([tom, $('flash'), $('revelada'), $('aviso'), $('sonido'), $('telon-inicio'), $('telon-fin')]);
    const copia = (el, alfa) => {
      if (afuera.has(el) || el.classList.contains('mas')) return; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const r = el.getBoundingClientRect(), al = alfa * cs.opacity; x.save(); x.globalAlpha = al; x.imageSmoothingEnabled = false;
      if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)') { x.fillStyle = cs.backgroundColor; x.fillRect(r.left, r.top, r.width, r.height); }
      if (el.id === 'clientes') {
        x.beginPath(); x.rect(r.left, r.top, r.width, r.height); x.clip(); const bai = juego.classList.contains('con-perreo'), f = !bai && FONDOS[el.dataset.lugar];
        if (f) { const k = Math.max(r.width / 200, r.height / 90); x.drawImage(lienzo(200, 90, f), r.left + (r.width - 200 * k) / 2, r.bottom - 90 * k, 200 * k, 90 * k); } else if (bai) { x.imageSmoothingEnabled = false; for (let i = 0; i < r.width; i += 144) for (let j = 0; j < r.height; j += 120) x.drawImage(huellas, r.left + i, r.top + j, 144, 120); } else { x.fillStyle = '#7f5a3b'; for (let i = 60; i < r.width; i += 64) x.fillRect(r.left + i, r.top, 4, r.height); }
      } else if (el.classList.contains('mesada')) { x.fillStyle = juego.classList.contains('con-perreo') ? '#8a2f6b' : '#737B55'; x.fillRect(r.left, r.top, r.width, r.height); x.fillStyle = '#1c1c1a'; x.fillRect(r.left, r.top, r.width, 7); }
      if (el.tagName === 'I' && el.parentElement.tagName === 'LI') { x.strokeStyle = '#00000040'; x.strokeRect(r.left + 0.5, r.top + 0.5, r.width - 1, r.height - 1); }
      const bw = parseFloat(cs.borderTopWidth); if (bw) { x.strokeStyle = cs.borderTopColor; x.lineWidth = bw; x.strokeRect(r.left + bw / 2, r.top + bw / 2, r.width - bw, r.height - bw); }
      if (el.tagName === 'IMG' || el.tagName === 'CANVAS') {
        const nw = el.naturalWidth || el.width, nh = el.naturalHeight || el.height; let w = r.width, h = r.height;
        if (cs.objectFit === 'contain') { const k = Math.min(w / nw, h / nh); w = nw * k; h = nh * k; } const py = parseFloat((cs.objectPosition || '50% 50%').split(' ')[1]) / 100; if (nw && w) x.drawImage(el, r.left + (r.width - w) / 2, r.top + (r.height - h) * py, w, h);
      }
      for (const n of el.childNodes) {
        if (n.nodeType === 1) copia(n, al); else if (n.nodeType === 3 && n.data.trim()) {
          x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.fillStyle = cs.color; const g = document.createRange(), m = x.measureText('Hg'), as = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8, ds = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
          for (const w of n.data.matchAll(/\S+/g)) { g.setStart(n, w.index); g.setEnd(n, w.index + w[0].length); const q = g.getBoundingClientRect(); if (!q.width) continue; x.fillText(w[0], q.left, q.top + (q.height - as - ds) / 2 + as); if (el.classList.contains('ya')) x.fillRect(q.left, q.top + q.height * 0.55, q.width, 1.5); }
        }
      }
      x.restore();
    };
    for (const el of juego.children) copia(el, 1); return c;
  }
  function revelar() {
    const R = juego.getBoundingClientRect(), f = captura(Math.min(2, 1100 / Math.max(R.width, R.height))), b = Math.round(Math.min(f.width, f.height) * 0.045), pie = b * 3.4, c = document.createElement('canvas'); c.width = f.width + b * 2; c.height = f.height + b + pie;
    const x = c.getContext('2d'); x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, c.width, c.height); x.drawImage(f, b, b); x.fillStyle = '#292a27'; x.font = `${Math.round(b * 1.9)}px Pixel, monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${S.puntos} puntos con Sebas`, c.width / 2, f.height + b + pie / 2); return c.toDataURL('image/png');
  }
  tom.addEventListener('pointerdown', (e) => { e.preventDefault(); toca(); }); tom.addEventListener('click', toca);
  const sinAura = () => { auraHasta = 0; juego.classList.remove('con-aura', 'se-va'); }, sinFoto = () => { congela = 0; juego.classList.remove('con-foto'); }, sinDoble = () => { doble = 0; juego.classList.remove('con-doble'); };

  /* Desafío: ocupa toda la barra y pide varios tragos seguidos contra el reloj; el último siempre es agua */
  const AGUA = { n: 'Agua con gas', r: ['hielo', 'soda', 'limon'], c: '#e6f3f0', tono: 2900 }, DICHOS = ['¡Uno para arrancar!', '¡Otro!', '¡Y uno más!', '¡Este es para un amigo!', '¡La penúltima!'];
  const caja = document.createElement('div'); caja.className = 'jefe'; caja.hidden = true; $('clientes').append(caja);
  function llegaJefe() {
    const ronda = S.rondaJ = (S.rondaJ || 0) + 1, n = Math.min(7, 3 + ronda), mazo = TRAGOS.filter((t) => t.r.length < 5).sort(() => Math.random() - 0.5).slice(0, n - 1); let i; do i = Math.floor(Math.random() * FIESTAS.length); while (i === S.fiestaJ); S.fiestaJ = i;
    const max = n * Math.max(5.4, 9.2 - ronda * 0.9), g = { jefe: 1, max, p: max, i: 0 }; S.jefe = { ronda, hecho: 0, pedidos: [...mazo, AGUA], g, guarda: S.copas }; S.copas = [[], [], []];
    caja.innerHTML = `<div class="reloj"><i></i></div><p class="titulo"><b>¡Desafío!</b> Viene de ${FIESTAS[i][0]}</p><div class="quien">${jefeCara(personaCara(), FIESTAS[i][1])}<span class="hip">¡hip!</span></div><div class="ficha"></div>`; caja.hidden = false; caja.className = 'jefe'; juego.classList.add('con-jefe'); medir(); g.el = caja; g.barra = caja.querySelector('.reloj i');
    suena.jefe(); $('aviso').classList.remove('ver'); fichaJefe();
  }
  function fichaJefe(dicho) {
    const j = S.jefe, t = j.g.t = j.pedidos[j.hecho], ultimo = j.hecho === j.pedidos.length - 1;
    caja.querySelector('.ficha').innerHTML = `<div class="pedido"><em>${dicho || (ultimo ? 'Bueno... y un agua.' : DICHOS[j.hecho % DICHOS.length])}</em><b>${t.n}</b><ol>${t.r.map((k) => `<li style="--c:${ING[k][1]}"><i></i>${ING[k][0]}</li>`).join('')}</ol><span class="modo ${t.b ? 'bat' : ''}">${t.b ? 'batido' : 'revuelto'}</span></div><p class="van">${j.pedidos.map((x, i) => `<i class="${i < j.hecho ? 'ok' : ''}"></i>`).join('')}</p>`;
    j.g.li = [...caja.querySelectorAll('.ficha li')]; pinta();
  }
  function arrepiente(j) { // desde el segundo desafío, una vez cambia de idea; el nuevo trago usa lo que ya está servido
    if (S.jefe !== j || j.hecho !== 1 || S.vaso.length !== 1) return; const otros = TRAGOS.filter((t) => t.r.length < 5 && t.r.includes(S.vaso[0]) && !j.pedidos.includes(t)); if (!otros.length) return; j.pedidos[1] = azar(otros); suena.mal(); fichaJefe('¡No, pará! Mejor este:');
  }
  function sirveJefe(batido) {
    const j = S.jefe, t = j.g.t, gana = doble ? 40 : 20; S.vaso = []; S.servidos++; S.racha++; S.puntos += gana; j.hecho++; cuenta(); batido ? suena.bate() : suena.revuelve(); setTimeout(() => suena.chin(t.tono), 200); mas(caja, gana);
    actuar(batido ? 'bate' : 'revuelve', 240, { color: t.c }); setTimeout(() => { if (actor.pose === 'bate' || actor.pose === 'revuelve') actuar('sirve', 420, { color: t.c }); }, 240); reinicia(zona(), batido ? 'bate' : 'gira');
    if (j.hecho < j.pedidos.length) { fichaJefe(); return; }
    const extra = doble ? 200 : 100; S.puntos += extra; S.ganadosJ = (S.ganadosJ || 0) + 1; cuenta(); setTimeout(() => { mas(caja, extra); suena.triunfo(); actuar('fiesta', 1300); }, 420); caja.querySelector('.titulo').innerHTML = '<b>¡Desafío superado!</b>'; seVaJefe('gana', 1700);
  }
  function pierdeJefe() { S.vidas--; S.racha = 0; vidas(); suena.rompe(); actuar('mal', 1100); reinicia($('vidas'), 'no'); caja.querySelector('.titulo').innerHTML = '<b>Se durmió en la barra</b>'; seVaJefe('duerme', 1700); if (S.vidas <= 0) { S.anda = false; setTimeout(fin, 1500); } }
  function seVaJefe(como, ms) {
    const s = S; s.jefe.g.sale = true; s.vaso = []; pinta(); caja.classList.add(como);
    setTimeout(() => { if (S !== s) return; caja.hidden = true; juego.classList.remove('con-jefe'); s.copas = s.jefe.guarda; s.jefe = null; s.jefeEn = s.servidos + 13; s.prox = Math.max(s.prox, 1.2); if (s.anda) { cambiaNoche(); medir(); pinta(); masCopas(); } }, ms);
  }
  /* Perreo: la hora en que entra todo el mundo a la vez. Ladridos, perros, colores y reloj */
  const marcador = $('perreo-t'), cartel = document.createElement('div'), puerta = document.createElement('p'); cartel.className = 'cartel'; puerta.className = 'puerta'; cartel.hidden = puerta.hidden = true; $('clientes').append(cartel, puerta); $('clientes').style.setProperty('--huellas', `url(${huellas.toDataURL()})`);
  const marcadorPerreo = () => { const p = S.perro; marcador.textContent = `¡Perro! ${Math.max(0, Math.ceil(p.t))}`; puerta.hidden = p.afuera < 1; puerta.textContent = `${p.afuera} en la puerta`; };
  function arrancaPerreo() {
    const s = S, raza = azar(PERROS); s.rondaP = (s.rondaP || 0) + 1; s.perro = { t: Math.min(40, 24 + s.rondaP * 3), hecho: 0, fase: 'intro', afuera: 10 + s.rondaP * 3, raza, corre: 1 }; juego.classList.add('con-perreo'); masCopas(); suena.ladra(3); setTimeout(() => S === s && s.perro && suena.ladra(2), 850);
    cartel.innerHTML = `<div class="cabezota">${imagen(perrote(raza, 0), 'uno')}${imagen(perrote(raza, 1), 'dos')}</div><b>¡Arrancó el perro!</b><span>Puntos dobles. Aguantá ${s.perro.t} segundos.</span>`; cartel.hidden = false; marcadorPerreo();
    setTimeout(() => { if (S !== s || !s.perro) return; cartel.hidden = true; s.perro.fase = 'va'; s.prox = 0; suena.compas(); s.perro.musica = setInterval(() => { if (S === s && s.anda && !document.hidden) suena.compas(); }, 2528); }, 2300);
  }
  function correPerro() {
    const d = document.createElement('div'), z = azar(PERROS); d.className = `perro ${Math.random() < 0.5 ? 'alla' : ''}`; d.innerHTML = `<span class="guau">¡Guau!</span><div>${imagen(perro(z, 0), 'uno')}${imagen(perro(z, 1), 'dos')}</div>`; $('clientes').append(d); suena.ladra(2); setTimeout(() => d.remove(), 2700);
  }
  function terminaPerreo() {
    const s = S, p = s.perro, bien = p.hecho >= 5, extra = bien ? (100 + p.hecho * 10) * (doble ? 2 : 1) : 0; p.fase = 'fin'; clearInterval(p.musica); s.puntos += extra; if (bien) { s.ganadosP = (s.ganadosP || 0) + 1; suena.triunfo(); actuar('fiesta', 1500); } else { suena.ladra(1); actuar('mal', 1100); } cuenta(); puerta.hidden = true;
    cartel.innerHTML = `<div class="cabezota">${imagen(perrote(p.raza, 0), 'uno')}</div><b>${bien ? '¡Aguantaste el perro!' : 'Te pasó por arriba'}</b><span>${bien ? `${p.hecho} tragos y +${extra} puntos` : 'Serví 5 o más y sumás puntos'}</span>`; cartel.hidden = false;
    setTimeout(() => { if (S !== s || !s.anda) return; vivos().forEach((g) => { g.p = g.max; }); sinPerreo(); s.perro = null; cambiaNoche(); s.perroEn = s.servidos + 16; s.jefeEn = Math.max(s.jefeEn, s.servidos + 5); s.prox = 2; }, 2100);
  }
  const sinPerreo = () => { if (S && S.perro) clearInterval(S.perro.musica); cartel.hidden = puerta.hidden = true; juego.classList.remove('con-perreo'); document.querySelectorAll('.perro').forEach((e) => e.remove()); };
  const sinJefe = () => { caja.hidden = true; juego.classList.remove('con-jefe'); };
  const mas = (donde, n) => { const e = document.createElement('span'); e.className = `mas ${doble || n >= 100 ? 'x2' : ''}`; e.textContent = `+${n}`; donde.append(e); setTimeout(() => e.remove(), 1100); };

  function libera(g, ms) { const s = S; setTimeout(() => { if (S !== s) return; g.el.remove(); S.gente[g.i] = null; }, ms); }
  function pierde(g) {
    g.sale = true; g.el.classList.add('enojado'); if (!S.perro || !S.perro.perdio) S.vidas--; if (S.perro) S.perro.perdio = true; S.racha = 0; vidas(); actuar('mal', 900); suena.rompe(); reinicia($('vidas'), 'no'); libera(g, 800); pinta();
    if (S.vidas <= 0) { S.anda = false; setTimeout(fin, 900); } else avisar(S.vidas === 1 ? 'Se fue. Te queda una copa.' : 'Se cansó y se fue.');
  }
  function cuadro(t) {
    requestAnimationFrame(cuadro); let dt = Math.min(0.1, (t - previo) / 1000); previo = t; moverSebas(t, dt); if (!S || !S.anda) return;
    if (auraHasta) { if (t > auraHasta) sinAura(); else juego.classList.toggle('se-va', auraHasta - t < 1400); }
    if (congela && t > congela) sinFoto(); if (doble && t > doble) sinDoble();
    if (S.perro && S.perro.fase !== 'va') return;
    if (!auraHasta && !congela && S.servidos >= 3 && tom.hidden) { S.tomEn = (S.tomEn ?? 5) - dt; if (S.tomEn <= 0) { S.tomEn = 14 + Math.random() * 11; asoma(); } }
    if (auraHasta) dt *= 0.25; if (congela) dt = 0;
    if (S.jefe) { const g = S.jefe.g; if (!g.sale) { g.p -= dt; const f = Math.max(0, g.p / g.max); g.barra.style.transform = `scaleX(${f.toFixed(3)})`; caja.classList.toggle('urge', f < 0.3); if (g.p <= 0) pierdeJefe(); } return; }
    if (S.perro) {
      const p = S.perro; p.t -= dt; marcadorPerreo(); p.corre -= dt; if (p.corre <= 0) { p.corre = 3.2 + Math.random() * 1.8; correPerro(); } if (p.t <= 0) { terminaPerreo(); return; }
    } else if (S.servidos >= S.perroEn && tom.hidden && !congela && !auraHasta) { arrancaPerreo(); return; }
    if (!S.perro && S.servidos >= S.jefeEn && !S.vaso.length && tom.hidden && !congela && !auraHasta && !S.gente.some((g) => g && g.sale)) { llegaJefe(); return; }
    S.prox -= dt; if (S.prox <= 0) { const ok = entra(); if (S.perro) { S.prox = ok ? 0.55 : 0.15; if (ok) S.perro.afuera--; } else S.prox = ok ? cadencia() * (0.85 + Math.random() * 0.3) : 0.4; }
    for (const g of vivos()) {
      g.p -= dt; const f = Math.max(0, g.p / g.max); g.barra.style.transform = `scaleX(${f.toFixed(3)})`;
      g.el.classList.toggle('dudoso', f < 0.6); g.el.classList.toggle('apurado', f < 0.3); if (g.p <= 0 && S.anda) pierde(g);
    }
  }
  function empieza() {
    sinPerreo();
    lugares.forEach((l) => l.replaceChildren()); S = { anda: true, gente: [null, null, null, null], copas: [[], [], []], activa: 0, nc: 1, get vaso() { return this.copas[this.activa]; }, set vaso(v) { this.copas[this.activa] = v; }, servidos: 0, jefeEn: 11, perroEn: /perre?o/.test(location.hash) ? 0 : 19, puntos: 0, racha: 0, vidas: 3, prox: 0.2, total: 0, mazo: [], ultimo: '' }; lugar('bar'); tom.hidden = true; tom.dataset.libre = ''; sinAura(); sinFoto(); sinDoble(); sinJefe(); sinPerreo();
    $('telon-inicio').hidden = $('telon-fin').hidden = true; juego.dataset.estado = 'juega'; actor.pose = 'quieto'; acomoda(); vidas(); cuenta(); pinta(); audio(() => {});
  }
  const RANGOS = [[0, 'Rango: lavacopas.'], [5, 'Rango: ayudante de barra.'], [12, 'Rango: bartender.'], [22, 'Rango: capitán de barra.'], [35, 'Rango: te contrata Sebas.']];
  function fin() {
    tom.hidden = true; sinAura(); sinFoto(); sinDoble(); sinJefe(); sinPerreo(); const n = S.servidos, nuevo = S.puntos > record; if (nuevo) { record = S.puntos; try { localStorage.setItem('sebas-puntos', record); } catch (e) { /* sin guardar */ } }
    $('fin-texto').textContent = n === 0 ? 'No llegaste a servir ninguno.' : `${S.puntos} puntos con ${n === 1 ? 'un trago' : `${n} tragos`}.${S.ganadosJ ? ` Desafíos: ${S.ganadosJ}.` : ''}${S.ganadosP ? ` Perros: ${S.ganadosP}.` : ''}${S.aura ? ` Aura: ${S.aura}.` : ''}`;
    $('fin-rango').textContent = `${RANGOS.filter(([m]) => n >= m).pop()[1]} ${nuevo ? 'Es tu mejor noche.' : `Tu mejor noche: ${record} puntos.`}`;
    const fotos = (S.fotos || []).slice(-3); $('fotos-fin').hidden = !fotos.length; $('fotos-fin').innerHTML = fotos.map((f, i) => `<a href="${f}" download="mi-noche-con-sebas-${i + 1}.png" aria-label="Guardar la foto ${i + 1}"><img class="px" src="${f}" alt="Foto de la barra que sacó Morita"></a>`).join('');
    $('telon-fin').hidden = false; $('telon-fin').scrollTop = 0; $('otra').focus({ preventScroll: true }); verRanking();
  }
  /* Ranking: usuario y clave. La dirección es la del script que guarda los puntajes; sin ella no se muestra */
  const RANKING = (/prueba/.test(location.hash) && window.__ranking) || 'https://script.google.com/macros/s/AKfycbzfjbCxJFeKP6dWfZnQfkw0LwDU8gXgYPZ4O3c5q7ERA9Pcwepz8DSWT7meNVX3xlTXJg/exec'; let cuentaR = null; try { cuentaR = JSON.parse(localStorage.getItem('sebas-cuenta')); } catch (e) { /* sin guardar */ }
  const guardaR = (c) => { cuentaR = c; try { c ? localStorage.setItem('sebas-cuenta', JSON.stringify(c)) : localStorage.removeItem('sebas-cuenta'); } catch (e) { /* sin guardar */ } };
  const llama = async (d) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); try { return await (await fetch(RANKING, { method: 'POST', body: JSON.stringify(d), signal: c.signal })).json(); } catch (e) { return { error: 'No hay conexión con el ranking. Probá de nuevo.' }; } finally { clearTimeout(t); } };
  const diR = (t) => { $('rk-dice').textContent = t || ''; };
  function tablaR(r) {
    r.top = (r.top || []).slice(0, 5); // los 5 mejores; si no entrás, tu puesto va abajo
    const o = $('rk-tabla'); o.replaceChildren(); (r.top || []).forEach((f, i) => { const li = document.createElement('li'); li.dataset.n = i + 1; const a = document.createElement('span'), b = document.createElement('b'); a.textContent = f.u; b.textContent = f.p; li.append(a, b); if (f.yo) li.className = 'yo'; o.append(li); });
    if (r.yo && r.yo.n > (r.top || []).length) { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); li.dataset.n = r.yo.n; li.className = 'yo'; a.textContent = cuentaR.u; b.textContent = r.yo.p; li.append(a, b); o.append(li); }
    if (!o.children.length) diR('Todavía no hay nadie. Podés ser el primero.');
  }
  async function verRanking() {
    if (!RANKING) return; const s = S; $('ranking').hidden = false; $('rk-form').hidden = !!cuentaR; $('rk-cuenta').hidden = !cuentaR; if (cuentaR) $('rk-quien').textContent = cuentaR.u; diR('Cargando el ranking...');
    let r = await llama(cuentaR ? { a: 'puntos', u: cuentaR.u, t: cuentaR.t, p: s.puntos, n: s.servidos } : { a: 'top' }); if (S !== s) return;
    if (r.salir) { guardaR(null); $('rk-form').hidden = false; $('rk-cuenta').hidden = true; const m = r.error; r = await llama({ a: 'top' }); if (S !== s) return; diR(m); tablaR(r); return; }
    diR(r.error || (cuentaR ? '' : 'Entrá o creá tu usuario para guardar esta noche.')); if (!r.error) tablaR(r);
  }
  $('rk-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const a = e.submitter && e.submitter.value === 'crear' ? 'crear' : 'entrar', u = $('rk-u').value.trim(), k = $('rk-k').value, bs = $('rk-form').querySelectorAll('button'); if (!u || !k) { diR('Completá usuario y clave.'); return; }
    bs.forEach((b) => { b.disabled = true; }); diR(a === 'crear' ? 'Creando tu usuario...' : 'Entrando...'); const r = await llama({ a, u, k }); bs.forEach((b) => { b.disabled = false; }); if (r.error) { diR(r.error); return; } $('rk-k').value = ''; guardaR({ u: r.u, t: r.t }); verRanking();
  });
  $('rk-salir').addEventListener('click', () => { guardaR(null); verRanking(); });
  const sonido = () => $('sonido').setAttribute('aria-pressed', son);
  $('abrir').addEventListener('click', arranca); $('otra').addEventListener('click', arranca); $('batir').addEventListener('click', () => servir(true)); $('revolver').addEventListener('click', () => servir(false));
  $('tirar').addEventListener('click', () => { if (S && S.anda && S.vaso.length) { S.vaso = []; S.racha = 0; suena.mal(); pinta(); } });
  $('sonido').addEventListener('click', () => { son = !son; sonido(); try { localStorage.setItem('sebas-sonido', son ? '1' : '0'); } catch (e) { /* sin guardar */ } });
  $('fotos-fin').addEventListener('click', async (e) => { // en el celular abre el menú para guardar o mandar la foto; en compu la descarga
    const a = e.target.closest('a'); if (!a || !matchMedia('(pointer:coarse)').matches || !navigator.canShare) return; const bin = atob(a.href.split(',')[1]), u8 = Uint8Array.from(bin, (ch) => ch.charCodeAt(0)), f = new File([u8], a.download, { type: 'image/png' });
    if (!navigator.canShare({ files: [f] })) return; e.preventDefault(); try { await navigator.share({ files: [f] }); } catch (err) { /* canceló */ }
  });
  $('compartir').addEventListener('click', async () => {
    const url = location.href.split(/[?#]/)[0], text = `Hice ${S.puntos} puntos ayudando a Sebas en la barra. ¿Cuántos hacés vos?`;
    try { if (navigator.share) await navigator.share({ title: 'Ayudá a Sebas', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); $('compartir').textContent = 'Copiado'; setTimeout(() => { $('compartir').textContent = 'Compartir'; }, 1600); } } catch (e) { /* canceló */ }
  });
  addEventListener('keydown', (e) => {
    if (/INPUT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || !S || !S.anda) return; const i = TECLAS.indexOf(e.key.toLowerCase());
    if ('123'.includes(e.key)) { elige(e.key - 1); return; }
    if (e.key.length === 1 && i >= 0) { e.preventDefault(); if (!e.repeat) echar(ORDEN[i]); } else if (e.key === ' ') { e.preventDefault(); toca(); } else if ('nm'.includes(e.key.toLowerCase()) || e.key === 'Backspace') { e.preventDefault(); if (e.repeat) return; if (e.key === 'Backspace') $('tirar').click(); else servir(e.key.toLowerCase() === 'n'); }
  });
  document.querySelectorAll('.telon-sebas').forEach((c) => { c.width = W_S; c.height = H_S; const x = c.getContext('2d'), fin = !!c.closest('#telon-fin'); let u = -1; setInterval(() => { if (c.closest('.telon').hidden) return; const n = Math.floor(performance.now() / 420) % (fin ? 2 : 6); if (n === u) return; u = n; x.clearRect(0, 0, W_S, H_S); x.drawImage(cuadroDe(fin ? { pose: 'mal', q: n, color: '#cf2310' } : { pose: n < 3 ? 'quieto' : n === 3 ? 'sirve' : n === 4 ? 'sirve' : 'quieto', q: n % 2, color: '#dfcf90' }), 0, 0); }, 100); });
  addEventListener('resize', medir); medir(); actor.x = actor.meta;
  sonido(); if (record) $('record').textContent = `Tu mejor noche: ${record} puntos.`;
  S = { anda: false, gente: [null, null, null, null], copas: [[], [], []], activa: 0, nc: 1, get vaso() { return this.copas[this.activa]; }, set vaso(v) { this.copas[this.activa] = v; }, servidos: 0, jefeEn: 11, perroEn: 19, puntos: 0, racha: 0, vidas: 3, prox: 9, total: 0, mazo: [], ultimo: '' }; vidas(); pinta(); requestAnimationFrame(cuadro);
  if (/prueba/.test(location.hash)) window.__juego = { dadas, elige, MV, arrancaPerreo, llegaJefe, FIESTAS, personaCara, jefeCara, asoma, toca, tommy, morita,  CAMEO, sebas, estado: () => S, echar, servir };
})();
