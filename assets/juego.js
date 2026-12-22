/* Ayudá a Sebas: los clientes piden, los tragos se arman en orden, y la barra se llena. */
(() => {
  const $ = (id) => document.getElementById(id), azar = (a) => a[Math.floor(Math.random() * a.length)];
  const ING = {
    gin: ['Gin', '#dbe7e2', 'alta'], elixir: ['Elixir', '#dcae45', 'redonda'], lima: ['Lima', '#b4cf5b', 'gotero'], sal: ['Sal', '#fbf8ee', 'tarro'],
    jerez: ['Jerez', '#c98d3b', 'alta'], campari: ['Campari', '#cf2310', 'cuadrada'], salmuera: ['Salmuera', '#8f9a3c', 'tarro'], vermouth: ['Vermouth', '#ec7c33', 'alta'],
    sidra: ['Sidra', '#f0dc92', 'champan'], cassis: ['Cassis', '#6d1b48', 'redonda'], albahaca: ['Albahaca', '#4f8038', 'gotero'], espuma: ['Espuma', '#f6b9ac', 'sifon'],
  };
  const ORDEN = ['gin', 'elixir', 'jerez', 'vermouth', 'cassis', 'campari', 'lima', 'sal', 'salmuera', 'sidra', 'albahaca', 'espuma'], TECLAS = 'qwertyasdfgh';
  const TRAGOS = [
    { n: 'Irreverente', r: ['jerez', 'campari', 'salmuera'], c: '#d0240f', tono: 2480 },
    { n: 'Neobarroque', r: ['cassis', 'albahaca', 'espuma'], c: '#a02a63', tono: 2790 },
    { n: 'Ecos', r: ['gin', 'elixir', 'lima', 'sal'], c: '#dfcf90', tono: 2350 },
    { n: 'Secreto bohemio', r: ['vermouth', 'campari', 'sidra', 'sal'], c: '#ee5a28', tono: 1780 },
  ];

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
      const b = pose === 'camina' ? (q % 2) * -1 : pose === 'fiesta' ? (q % 2) * -2 : pose === 'bate' ? (q % 2) : (q % 2), y = 6 + b, by = y + 18;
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
      if (pose === 'vierte') { brazo(6, by + 5, 14); mano(7, by + 19); r(NS, 32, by + 3, 7, 6); r(N, 32, by + 3, 6, 5); r(NS, 35, by - 9, 5, 13); r(N, 35, by - 9, 4, 13); mano(34, by - 12); botellita(29, by - 14); r(color, 42, by - 12, 1, 14); } else if (pose === 'bate') {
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
  const botella = (k) => { const [, c, f] = ING[k], [an, tapa, nivel] = FORMAS[f]; return imagen(lienzo(12, 18, (r) => { an.forEach((w, y) => { if (!w) return; const x = 6 - w / 2; r(y < tapa ? '#c9c2b1' : y < nivel ? '#66675d' : c, x, y, w); if (y >= tapa && w > 3) { r('#ffffff55', x + 1, y); r('#00000033', x + w - 1, y); } }); if (f === 'sifon') r('#c9c2b1', 10, 4, 1, 2); if (['alta', 'cuadrada', 'champan'].includes(f)) r('#efebe0', 4, 12, 4, 3); })); };

  // Copa
  const CUENCO = [18, 18, 18, 18, 18, 18, 18, 18, 16, 14, 10];
  const copa = (capas, mezcla) => imagen(lienzo(22, 27, (r) => {
    const fila = (y) => { if (mezcla) return y >= 2 ? mezcla : null; const n = 10 - y, i = n < 3 ? 0 : 1 + Math.floor((n - 3) / 2); return n < 9 && capas[i] ? ING[capas[i]][1] : null; };
    CUENCO.forEach((w, y) => { const x = 11 - w / 2; if (y < 10) { r(fila(y) || '#ffffff2e', x + 1, y, w - 2); r('#ffffff66', x + 3, y); } r('#efebe0', x, y); r('#efebe0', x + w - 1, y); });
    r('#efebe0', 5, 9); r('#efebe0', 16, 9); r('#efebe0', 6, 10, 10); r('#efebe0', 10, 11, 2, 12); r('#efebe0', 7, 23, 8); r('#efebe0', 5, 24, 12); r('#c9c2b1', 10, 14, 1, 8);
  }));

  // Clientes
  const PIEL = [['#f3cda9', '#d9a67d'], ['#dfa77c', '#bd8258'], ['#b87a52', '#955c39'], ['#8a5638', '#6b3f27'], ['#5f3a28', '#46291b']], PELO = ['#1f1d1b', '#4a2f20', '#96502a', '#d2a258', '#dedacf', '#8a2636'], ROPA = [['#2f3c52', '#222c3d'], ['#737B55', '#5b6242'], ['#C9C2B1', '#a49d8b'], ['#8a2636', '#691c29'], ['#d8a24a', '#b07f33'], ['#3a3a38', '#292a27']];
  const persona = () => {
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
    return ['bien', 'meh', 'mal'].map((h) => imagen(cara(h), 'boca-' + h)).join('');
  };

  /* Sebas en escena: camina hasta donde lo necesitan */
  const actor = { x: 0, meta: 0, pose: 'quieto', hasta: 0, q: 0, color: '#cf2310', clave: '' };
  const cuadros = {}; const cuadroDe = (o) => cuadros[o.pose + o.q + o.color] ||= sebas(o);
  const tela = $('sebas').querySelector('canvas'), tx = tela.getContext('2d'); tela.width = W_S; tela.height = H_S;
  const actuar = (pose, ms, extra = {}) => Object.assign(actor, { pose, hasta: performance.now() + ms, desde: performance.now() }, extra);
  let U = 3, casa = 0, ancho = 0;
  function medir() { const m = document.querySelector('.mesada').getBoundingClientRect(), z = $('copa').getBoundingClientRect(); ancho = m.width; U = Math.max(2, Math.floor((m.height + 34) / (H_S - 6))); casa = z.left + z.width / 2 - m.left - U * 44; actor.meta = Math.max(-U * 3, casa); actor.x ||= actor.meta; $('sebas').style.width = W_S * U + 'px'; $('sebas').style.height = H_S * U + 'px'; document.querySelectorAll('.telon-sebas').forEach((c) => { const u = Math.max(3, Math.floor(Math.min(innerWidth < 760 ? innerHeight * 0.27 : innerHeight * 0.8, innerWidth * 0.5) / H_S)); c.style.width = W_S * u + 'px'; }); }
  function moverSebas(t, dt) {
    if (t > actor.hasta && actor.pose !== 'quieto') { actor.pose = 'quieto'; actor.meta = Math.max(-U * 3, casa); }
    const d = actor.meta - actor.x, paso = dt * ancho * 2.6; actor.x += Math.abs(d) <= paso ? d : Math.sign(d) * paso; const anda = Math.abs(d) > U;
    const pose = actor.pose === 'quieto' && anda ? 'camina' : actor.pose, q = Math.floor(t / (pose === 'quieto' ? 520 : pose === 'bate' ? 70 : 110)) % 2, clave = pose + q + actor.color;
    if (clave !== actor.clave) { actor.clave = clave; tx.clearRect(0, 0, W_S, H_S); tx.drawImage(cuadroDe({ pose, q, color: actor.color }), 0, 0); }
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
    bate: () => audio((t) => { for (let k = 0; k < 4; k++) ruido(t + k * 0.075, 3600 + Math.random() * 1800, 0.06, 0.4, 5); }),
    chin: (hz) => audio((t) => [[1, 0.06, 1], [1.045, 0.035, 0.9], [2.32, 0.03, 0.5], [4.25, 0.012, 0.25]].forEach(([k, g, d]) => nota(t, hz * k, d, g))),
    rompe: () => audio((t) => { ruido(t, 5200, 0.35, 0.5, 1); for (let k = 0; k < 7; k++) nota(t + Math.random() * 0.22, 2200 + Math.random() * 4200, 0.22, 0.035); }),
    trueno: () => audio((t) => { ruido(t, 2400, 0.12, 0.6, 0.6); ruido(t + 0.05, 85, 1.500, 2.200, 0.7); }),
  };

  /* ---------- Juego ---------- */
  const juego = $('juego'), lugares = [], botones = {}; let S = null, previo = 0, avisoT, record = 0;
  try { record = +localStorage.getItem('sebas-record') || 0; } catch (e) { /* sin guardar */ }
  for (let i = 0; i < 4; i++) { const d = document.createElement('div'); d.className = 'lugar'; $('clientes').append(d); lugares.push(d); }
  ORDEN.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'botella'; b.innerHTML = `${botella(k)}<span>${ING[k][0]}</span><kbd>${TECLAS[i].toUpperCase()}</kbd>`; b.addEventListener('click', () => echar(k)); $('botellas').append(b); botones[k] = b; });
  const reinicia = (el, c) => { el.classList.remove(c); void el.getBoundingClientRect(); el.classList.add(c); };
  const avisar = (t, ms = 1300) => { const a = $('aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('ver'), ms); };
  const COPITA = [false, true].map((rota) => imagen(lienzo(9, 12, (r) => { const c = rota ? '#66675d' : '#efebe0'; if (rota) { r(c, 1, 2, 1, 4); r(c, 7, 3, 1, 3); r(c, 3, 4); r(c, 5, 3); r(c, 4, 5); } else { r(c, 1, 0, 1, 6); r(c, 7, 0, 1, 6); r('#cf2310', 2, 2, 5, 4); r('#ff6a50', 2, 2); } r(c, 2, 6, 5); r(c, 4, 7, 1, 3); r(c, 2, 10, 5); })));
  const vidas = () => { $('vidas').innerHTML = [0, 1, 2].map((i) => COPITA[i < 3 - S.vidas ? 1 : 0]).join(''); $('vidas').setAttribute('aria-label', `Te quedan ${S.vidas} copas`); };
  const cuenta = () => { $('servidos').textContent = S.servidos; $('servidos-t').textContent = S.servidos === 1 ? 'servido' : 'servidos'; };
  const vivos = () => S.gente.filter((g) => g && !g.sale);
  const encaja = (g, v = S.vaso) => v.every((k, i) => g.t.r[i] === k);

  // Ritmo: arranca tranquilo y se va cerrando; nunca llega a ser imposible
  const paciencia = () => Math.max(11, 30 - S.servidos * 0.55), cadencia = () => Math.max(2.1, 7.5 - S.servidos * 0.16);
  const carta = () => TRAGOS.slice(0, S.servidos < 2 ? 1 + S.servidos : S.servidos < 6 ? 3 : 4);

  function entra() {
    const libre = S.gente.findIndex((g) => !g); if (libre < 0) return false;
    // primero los lugares del medio, para que no queden todos de un lado
    const orden = [1, 2, 0, 3].filter((i) => !S.gente[i]), i = orden[0], lista = carta(), t = S.servidos < 3 && S.total < 3 ? lista[lista.length - 1] : azar(lista), el = document.createElement('button');
    el.type = 'button'; el.className = 'cliente'; el.setAttribute('aria-label', `Pide ${t.n}: ${t.r.map((k) => ING[k][0]).join(', ')}`);
    el.innerHTML = `<span class="pedido"><b>${t.n}</b><ol>${t.r.map((k) => `<li style="--c:${ING[k][1]}"><i></i>${ING[k][0]}</li>`).join('')}</ol><span class="espera" style="display:block"><i></i></span></span><span class="cuerpo">${persona()}</span>`;
    const g = { t, el, i, max: paciencia() + (t.r.length - 3) * 3, barra: el.querySelector('.espera i'), li: [...el.querySelectorAll('li')] }; g.p = g.max; S.total++;
    el.addEventListener('click', () => servir(g)); lugares[i].replaceChildren(el); S.gente[i] = g; pinta(); return true;
  }
  function pinta() {
    const v = S.vaso, completo = vivos().filter((g) => v.length === g.t.r.length && encaja(g));
    $('copa').innerHTML = copa(v); $('servir').disabled = !completo.length; $('tirar').disabled = !v.length;
    const meta = v.length ? vivos().filter((g) => encaja(g)) : [];
    vivos().forEach((g) => { const mio = meta.includes(g); g.li.forEach((l, i) => l.classList.toggle('ya', mio && i < v.length)); g.el.classList.toggle('listo', completo.includes(g)); });
    const guia = S.servidos < 2 && !completo.length ? (meta[0] || (!v.length && vivos()[0])) : null, k = guia && guia.t.r[v.length];
    for (const b in botones) botones[b].classList.toggle('guia', b === k);
  }
  function echar(k) {
    if (!S || !S.anda) return; const v = [...S.vaso, k]; reinicia(botones[k], 'toca'); setTimeout(() => botones[k].classList.remove('toca'), 130);
    if (!vivos().some((g) => encaja(g, v))) {
      S.racha = 0; suena.mal(); actuar('mal', 420); reinicia($('copa'), 'no'); vivos().forEach((g) => { g.p -= g.max * 0.05; });
      const lleno = vivos().some((g) => S.vaso.length === g.t.r.length && encaja(g));
      avisar(lleno ? 'Ya está. ¡Servilo!' : S.vaso.length && !vivos().some((g) => encaja(g)) ? 'Ese ya no lo espera nadie. Tiralo.' : S.vaso.length ? 'Eso no va ahí.' : 'Nadie pidió algo que empiece así.'); return;
    }
    S.vaso = v; suena.vierte(v.length); actuar('vierte', 330, { color: ING[k][1], meta: Math.max(-U * 3, casa) }); pinta();
  }
  function servir(g) {
    if (!S || !S.anda) return; const v = S.vaso, ok = (x) => x && !x.sale && v.length === x.t.r.length && encaja(x);
    if (g && !ok(g)) { avisar(v.length ? 'Todavía no es el suyo.' : 'Está esperando el suyo.'); return; }
    g = g || vivos().filter(ok).sort((a, b) => a.p / a.max - b.p / b.max)[0]; if (!g) return;
    g.sale = true; S.vaso = []; S.servidos++; S.racha++; cuenta(); suena.bate(); setTimeout(() => suena.chin(g.t.tono), 260);
    g.el.classList.remove('apurado', 'dudoso', 'listo'); g.el.classList.add('contento');
    const m = document.createElement('span'); m.className = 'en-mano'; m.innerHTML = copa([], g.t.c); g.el.append(m);
    actuar('bate', 270, { color: g.t.c }); const col = lugares[g.i].getBoundingClientRect(), izq = $('juego').getBoundingClientRect().left;
    setTimeout(() => { if (actor.pose === 'bate') actuar('sirve', 750, { color: g.t.c, meta: Math.min(col.left + col.width / 2 - izq - (W_S * U) / 2, ancho - W_S * U * 0.95) }); }, 270);
    pinta(); reinicia($('copa'), 'bate'); libera(g, 1000);
    if (S.racha && S.racha % 8 === 0) { vivos().forEach((x) => { x.p = x.max; }); reinicia($('flash'), 'va'); suena.trueno(); setTimeout(() => actuar('fiesta', 900), 300); avisar('¡Rayo! Todos se calmaron.', 1900); }
    else if (S.servidos === 6) avisar('Se empieza a llenar.', 1700);
    if (!vivos().length) S.prox = Math.min(S.prox, 0.7);
  }
  function libera(g, ms) { const s = S; setTimeout(() => { if (S !== s) return; g.el.remove(); S.gente[g.i] = null; }, ms); }
  function pierde(g) {
    g.sale = true; g.el.classList.add('enojado'); S.vidas--; S.racha = 0; vidas(); actuar('mal', 900); suena.rompe(); reinicia($('vidas'), 'no'); libera(g, 800); pinta();
    if (S.vidas <= 0) { S.anda = false; setTimeout(fin, 900); } else avisar(S.vidas === 1 ? 'Se fue. Te queda una copa.' : 'Se cansó y se fue.');
  }
  function cuadro(t) {
    requestAnimationFrame(cuadro); const dt = Math.min(0.1, (t - previo) / 1000); previo = t; moverSebas(t, dt); if (!S || !S.anda) return;
    S.prox -= dt; if (S.prox <= 0) S.prox = entra() ? cadencia() * (0.85 + Math.random() * 0.3) : 0.4;
    for (const g of vivos()) {
      g.p -= dt; const f = Math.max(0, g.p / g.max); g.barra.style.transform = `scaleX(${f.toFixed(3)})`;
      g.el.classList.toggle('dudoso', f < 0.6); g.el.classList.toggle('apurado', f < 0.3); if (g.p <= 0 && S.anda) pierde(g);
    }
  }
  function empieza() {
    lugares.forEach((l) => l.replaceChildren()); S = { anda: true, gente: [null, null, null, null], vaso: [], servidos: 0, racha: 0, vidas: 3, prox: 0.2, total: 0 };
    $('telon-inicio').hidden = $('telon-fin').hidden = true; juego.dataset.estado = 'juega'; actor.pose = 'quieto'; medir(); vidas(); cuenta(); pinta(); audio(() => {});
  }
  const RANGOS = [[0, 'Rango: lavacopas.'], [5, 'Rango: ayudante de barra.'], [12, 'Rango: bartender.'], [22, 'Rango: capitán de barra.'], [35, 'Rango: te contrata Sebas.']];
  function fin() {
    const n = S.servidos, nuevo = n > record; if (nuevo) { record = n; try { localStorage.setItem('sebas-record', n); } catch (e) { /* sin guardar */ } }
    $('fin-texto').textContent = n === 0 ? 'No llegaste a servir ninguno.' : n === 1 ? 'Serviste un solo trago.' : `Serviste ${n} tragos.`;
    $('fin-rango').textContent = `${RANGOS.filter(([m]) => n >= m).pop()[1]} ${nuevo ? 'Es tu mejor noche.' : `Tu mejor noche: ${record}.`}`;
    $('telon-fin').hidden = false; $('otra').focus({ preventScroll: true });
  }
  const sonido = () => $('sonido').setAttribute('aria-pressed', son);
  $('abrir').addEventListener('click', empieza); $('otra').addEventListener('click', empieza); $('servir').addEventListener('click', () => servir());
  $('tirar').addEventListener('click', () => { if (S && S.anda && S.vaso.length) { S.vaso = []; S.racha = 0; suena.mal(); pinta(); } });
  $('sonido').addEventListener('click', () => { son = !son; sonido(); try { localStorage.setItem('sebas-sonido', son ? '1' : '0'); } catch (e) { /* sin guardar */ } });
  $('compartir').addEventListener('click', async () => {
    const url = location.href.split(/[?#]/)[0], text = `Serví ${S.servidos} ${S.servidos === 1 ? 'trago' : 'tragos'} en la barra de Sebas. ¿Cuántos servís vos?`;
    try { if (navigator.share) await navigator.share({ title: 'Ayudá a Sebas', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); $('compartir').textContent = 'Copiado'; setTimeout(() => { $('compartir').textContent = 'Compartir'; }, 1600); } } catch (e) { /* canceló */ }
  });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !S || !S.anda) return; const i = TECLAS.indexOf(e.key.toLowerCase());
    if (e.key.length === 1 && i >= 0) { e.preventDefault(); if (!e.repeat) echar(ORDEN[i]); } else if ((e.key === ' ' || e.key === 'Enter') && !$('servir').disabled) { e.preventDefault(); if (!e.repeat) servir(); }
  });
  document.querySelectorAll('.telon-sebas').forEach((c) => { c.width = W_S; c.height = H_S; const x = c.getContext('2d'), fin = !!c.closest('#telon-fin'); let u = -1; setInterval(() => { if (c.closest('.telon').hidden) return; const n = Math.floor(performance.now() / 420) % (fin ? 2 : 6); if (n === u) return; u = n; x.clearRect(0, 0, W_S, H_S); x.drawImage(cuadroDe(fin ? { pose: 'mal', q: n, color: '#cf2310' } : { pose: n < 3 ? 'quieto' : n === 3 ? 'sirve' : n === 4 ? 'sirve' : 'quieto', q: n % 2, color: '#dfcf90' }), 0, 0); }, 100); });
  addEventListener('resize', medir); medir(); actor.x = actor.meta;
  sonido(); if (record) $('record').textContent = `Tu mejor noche: ${record}.`;
  S = { anda: false, gente: [null, null, null, null], vaso: [], servidos: 0, racha: 0, vidas: 3, prox: 9, total: 0 }; vidas(); pinta(); requestAnimationFrame(cuadro);
  if (/prueba/.test(location.hash)) window.__juego = { sebas, estado: () => S, echar, servir };
})();
