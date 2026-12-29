import {
  WebGLRenderer, Scene, OrthographicCamera, PerspectiveCamera, Mesh, PlaneGeometry, ShaderMaterial, TextureLoader,
  Vector2, Vector3, Color, Group, SphereGeometry, MeshBasicMaterial, DirectionalLight, HemisphereLight, ACESFilmicToneMapping,
} from 'three';

const quiet = matchMedia('(prefers-reduced-motion: reduce)');

/* Hacia dónde mira el visitante: mouse en compu, inclinación o scroll en el celu */
export const mirada = { x: 0, y: 0, tilt: false };
if (!quiet.matches) {
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { mirada.x = e.clientX / innerWidth - 0.5; mirada.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  else {
    addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return; mirada.tilt = true;
      mirada.x = Math.max(-0.5, Math.min(0.5, e.gamma / 50)); mirada.y = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
    }, { passive: true });
    addEventListener('scroll', () => { if (!mirada.tilt) { mirada.x = Math.sin(scrollY / 260) * 0.38; mirada.y = Math.cos(scrollY / 340) * 0.25; } }, { passive: true });
  }
}

/* Foto con profundidad: cada punto se corre según qué tan cerca está de la cámara */
class Retrato {
  constructor(fig, { nombre, pos, amp, foco }) {
    this.fig = fig; this.caja = fig.querySelector('div'); this.pos = pos; this.amp = amp; this.foco = foco; this.nombre = nombre;
    this.x = this.y = 0; this.color = 0; this.colorMeta = 0; this.sucio = true; this.visible = false; this.zoom = 1.045;
  }
  async abrir() {
    const L = new TextureLoader(), b = `assets/${this.nombre}`;
    const [a, c, z] = await Promise.all([L.loadAsync(b + '.webp'), L.loadAsync(b + '-color.webp'), L.loadAsync(b + '-z.webp')]);
    this.r = new WebGLRenderer({ antialias: true }); this.r.autoClear = false; this.r.toneMapping = ACESFilmicToneMapping;
    this.r.domElement.className = 'vivo'; this.r.domElement.setAttribute('aria-hidden', 'true');
    this.ia = a.image.width / a.image.height;
    this.u = { a: { value: a }, c: { value: c }, z: { value: z }, off: { value: new Vector2() }, f: { value: this.foco }, col: { value: 0 }, s0: { value: new Vector2() }, s1: { value: new Vector2(1, 1) }, tinte: { value: new Color('#fff') }, tk: { value: 0 }, som: { value: 0 }, vaso: { value: new Vector3(0.43, 0.3, 0) } };
    this.fondo = new Scene(); this.cam2 = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fondo.add(new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 q; uniform sampler2D a,c,z; uniform vec2 off,s0,s1; uniform float f,col,tk,som; uniform vec3 tinte,vaso;
        void main(){ vec2 st = s0 + q*s1; float d = texture2D(z,st).r; vec2 p = st + off*(d-f); d = texture2D(z,p).r; p = st + off*(d-f);
          vec3 o = mix(texture2D(a,p).rgb, texture2D(c,p).rgb, col);
          float m = smoothstep(.62,.9,texture2D(z,p).r)*smoothstep(.36,.385,p.x)*smoothstep(.53,.5,p.x)*smoothstep(.40,.34,p.y+ (1.-tk)*.2)*smoothstep(.12,.2,p.y);
          float l = dot(o, vec3(.3,.59,.11)); o = mix(o, tinte*(l*1.25+.08), m*min(1.,tk*1.2)*.72);
          o *= 1. - som*smoothstep(.42,.7,q.x)*mix(.35,.93,smoothstep(.2,.5,q.y));
          gl_FragColor = vec4(o,1.); }` })));
    this.caja.append(this.r.domElement);
    new ResizeObserver(() => this.medir()).observe(this.caja); this.medir();
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.sucio = true; }).observe(this.caja);
    this.caja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { this.colorMeta = 1; } });
    this.caja.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !this.fijo) this.colorMeta = 0; });
    this.caja.addEventListener('click', () => { if (!this.fijo && !this.brinda) this.colorMeta = this.colorMeta ? 0 : 1; });
    this.fig.classList.add('con-vida');
    const paso = (t) => { requestAnimationFrame(paso); if (this.visible) this.cuadro(t / 1000); }; requestAnimationFrame(paso);
  }
  medir() {
    const w = this.caja.clientWidth, h = this.caja.clientHeight; if (!w || !h) return; this.w = w; this.h = h;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false);
    const va = w / h, fx = Math.min(1, va / this.ia), fy = Math.min(1, this.ia / va), k = this.zoom;
    const izq = (1 - fx) * this.pos[0], arr = (1 - fy) * this.pos[1];
    const sx = fx / k, sy = fy / k; this.izq = izq + (fx - sx) / 2; this.arr = arr + (fy - sy) / 2; this.sx = sx; this.sy = sy; this.margen = (fx - sx) / 2; this.margenY = (fy - sy) / 2;
    this.u.s0.value.set(this.izq, 1 - this.arr - sy); this.u.s1.value.set(sx, sy);
    this.u.som.value = this.brinda && innerWidth > 820 ? 1 : 0;
    this.sucio = true; this.alMedir?.();
  }
  // de un punto de la foto (origen arriba a la izquierda) a píxeles del cuadro
  enPantalla(s, t, prof) { const o = this.u.off.value, d = prof - this.foco, i = this.u.s0.value; return [((s - o.x * d - i.x) / this.sx) * this.w, ((t + o.y * d - (1 - i.y - this.sy)) / this.sy) * this.h]; }
  cuadro(t) {
    this.x += (mirada.x - this.x) * 0.08; this.y += (mirada.y - this.y) * 0.08; this.color += (this.colorMeta - this.color) * (this.colorMeta ? 0.16 : 0.07);
    const mueve = Math.abs(mirada.x - this.x) + Math.abs(mirada.y - this.y) > 0.001 || Math.abs(this.colorMeta - this.color) > 0.004;
    const extra = this.antes?.(t); if (!mueve && !extra && !this.sucio) return; this.sucio = false;
    this.u.off.value.set(this.x * this.amp * 2, -this.y * this.amp * 1.3);
    // la foto se corre entera, como mirando por una ventana; la profundidad solo acompaña
    const mx = (this.margen * 0.9) * this.x * 2, my = this.margenY * 0.9 * this.y * 2;
    this.u.s0.value.set(this.izq + mx, 1 - this.arr - my - this.sy); this.u.col.value = this.color;
    this.r.clear(); this.r.render(this.fondo, this.cam2); this.despues?.();
  }
}

/* Un chin de cristal: parciales inarmónicos que se apagan solos */
let audio;
function chin(tono) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const t = audio.currentTime + 0.01, sal = audio.createGain(); sal.gain.value = 0.11; sal.connect(audio.destination);
    [[1, 1, 1.1], [1.007, 0.6, 1.0], [2.32, 0.5, 0.6], [2.71, 0.3, 0.45], [4.25, 0.22, 0.25]].forEach(([k, g, d], i) => {
      const o = audio.createOscillator(), v = audio.createGain(); o.frequency.value = tono * k * (i % 2 ? 1.045 : 1); o.connect(v); v.connect(sal);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + 0.002); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.05);
    });
  } catch (e) { /* sin sonido */ }
}

/* Hielo en la coctelera: golpes cortos de ruido agudo */
export function hielo() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const n = audio.sampleRate, b = audio.createBuffer(1, n * 0.06, n), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const t0 = audio.currentTime + 0.02;
    for (let k = 0; k < 8; k++) for (let j = 0; j < 3; j++) {
      const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2600 + Math.random() * 3800; f.Q.value = 5;
      g.gain.value = (0.16 + Math.random() * 0.14) * (k % 2 ? 0.7 : 1); s.connect(f); f.connect(g); g.connect(audio.destination); s.start(t0 + k * 0.118 + j * 0.016 + Math.random() * 0.012);
    }
  } catch (e) { /* sin sonido */ }
}

const TRAGOS = [
  { id: 'ecos', color: '#d9c88f', tono: 2350, y: 1.36, r: 0.345, k: 1, prox: 'La próxima, un Ecos en la barra.' },
  { id: 'irreverente', color: '#d0240f', tono: 2480, y: 1.36, r: 0.345, k: 1, prox: 'La próxima, un Irreverente. Sin pedir permiso.' },
  { id: 'secreto-bohemio', color: '#ee5a28', tono: 1780, y: 0.7, r: 0.55, k: 0.78, prox: 'La próxima, un secreto. No lo cuentes.' },
  { id: 'neobarroque', color: '#8f1f55', tono: 2790, y: 1.52, r: 0.58, k: 0.92, prox: 'La próxima, un Neobarroque. Con toda la espuma.' },
  { id: 'icarus', color: '#e0a03a', tono: 1960, y: 1.2, r: 0.385, k: 0.8, prox: 'La próxima, un Icarus. Sin acercarse tanto al sol.' },
];

export async function vidaEnFotos({ makeDrinks, estudio, visitados }) {
  const cerca = (el, f) => new Promise((ok) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); ok(f()); } }, { rootMargin: '900px 0px' }); o.observe(el); });

  const f1 = document.querySelector('.foto.retrato');
  if (f1) cerca(f1, () => new Retrato(f1, { nombre: 'barra', pos: [0.62, 0.3], amp: 0.007, foco: 0.35 }).abrir()).catch(() => {});

  const f2 = document.querySelector('.foto.cierre'); if (!f2) return;
  await cerca(f2, async () => {
    const R = new Retrato(f2, { nombre: 'cierre', pos: [0.35, 0.3], amp: 0.006, foco: 0.4 }); R.brinda = true;
    const esc = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 40); cam.position.z = 7.5;
    const mano = new Group(); esc.add(mano); let copas = [], elegido = 0, ppu = 1;
    const texto = document.getElementById('brindis-texto'), prox = document.getElementById('brindis-prox'), boton = document.getElementById('brindar'), marcas = [...document.querySelectorAll('.cerco')];
    const gota = new Mesh(new SphereGeometry(0.045, 20, 14), new MeshBasicMaterial({ color: '#fff' })); gota.visible = false; esc.add(gota);

    const P = { x: 0, y: 0, vx: 0, vy: 0 }; let modo = 'reposo', tGolpe = -9, tEspera = 0, ag = null, primera = true;
    const contacto = () => { // dónde tiene que quedar el pie de mi copa para tocar la suya
      const g = TRAGOS[elegido], s = mano.scale.x * ppu, [x, y] = R.enPantalla(0.508, 0.695, 0.95), a = 0.2, dx = -g.r, dy = g.y;
      return [x - (dx * Math.cos(a) - dy * Math.sin(a)) * s, y + (dx * Math.sin(a) + dy * Math.cos(a)) * s];
    };
    const reposo = () => { const [x, y] = contacto(); return [Math.min(R.w * 0.86, x + R.w * 0.27), y + R.h * 0.05]; };
    const final = () => { const [x, y] = contacto(); return [x + R.w * 0.035, y + R.h * 0.004]; };
    const elegir = (i, avisar = true) => {
      elegido = i; copas.forEach((c, k) => { c.visible = k === i; }); marcas.forEach((m, k) => { m.setAttribute('aria-pressed', k === i); m.classList.toggle('visto', visitados.has(k)); });
      R.u.tinte.value.set(TRAGOS[i].color).convertLinearToSRGB(); gota.material.color.set(TRAGOS[i].color);
      if (avisar && modo === 'listo') { modo = 'reposo'; R.u.tk.value = 0; texto.textContent = 'Acercá la copa.'; prox.textContent = ''; }
      escalar(); R.sucio = true;
    };
    const escalar = () => { ppu = R.h / (2 * 7.5 * Math.tan(Math.PI / 12)); mano.scale.setScalar(((0.15 * R.w) / R.sx / ppu / 0.7) * TRAGOS[elegido].k); };
    R.alMedir = () => { cam.aspect = R.w / R.h; cam.updateProjectionMatrix(); escalar(); [P.x, P.y] = modo === 'listo' ? final() : reposo(); };

    const golpe = (t) => {
      if (modo === 'golpe') return; modo = 'golpe'; tGolpe = t; ag = null; P.vx = P.vy = 0;
      chin(TRAGOS[elegido].tono); texto.textContent = 'Chin.'; prox.textContent = ''; R.fijo = true; R.colorMeta = 1;
      setTimeout(() => { texto.textContent = 'Ahora el veneno es de los dos.'; prox.textContent = TRAGOS[elegido].prox; }, 1100);
    };
    const brindar = () => {
      if (modo === 'golpe' || modo === 'va') return; const t = performance.now() / 1000;
      if (quiet.matches) { golpe(t); R.u.tk.value = 1; R.color = 1; modo = 'listo'; [P.x, P.y] = final(); R.sucio = true; return; }
      R.u.tk.value = 0; modo = 'va'; tEspera = t;
      R.desde = [P.x, P.y];
    };

    R.antes = (t) => {
      const [cx, cy] = contacto(), [rx, ry] = reposo(), d0 = Math.hypot(rx - cx, ry - cy) || 1; let vivo = true;
      if (modo === 'reposo') { P.vx += (rx - P.x) * 0.05; P.vy += (ry + Math.sin(t * 1.6) * R.h * 0.006 - P.y) * 0.05; P.vx *= 0.76; P.vy *= 0.76; P.x += P.vx; P.y += P.vy; }
      else if (modo === 'arrastre') { P.x += (ag.x - P.x) * 0.35; P.y += (ag.y - P.y) * 0.35; if (Math.hypot(P.x - cx, P.y - cy) < Math.max(14, R.w * 0.03) || P.x < cx) { P.x = cx; P.y = cy; golpe(t); } }
      else if (modo === 'va') { // toma impulso hacia atrás y va
        const k = Math.min(1, (t - tEspera) / 0.78), e = k < 0.3 ? -0.1 * Math.sin((k / 0.3) * Math.PI / 2) : -0.1 + 1.1 * Math.pow((k - 0.3) / 0.7, 2.4);
        P.x = R.desde[0] + (cx - R.desde[0]) * e; P.y = R.desde[1] + (cy - R.desde[1]) * e - Math.sin(k * Math.PI) * R.h * 0.02; if (k >= 1) golpe(t);
      } else {
        const a = t - tGolpe, [fx, fy] = final();
        if (a < 0.08) { P.x = cx; P.y = cy; } else { const b = a - 0.08, s = 1 - Math.exp(-b * 5) * Math.cos(b * 13); P.x = cx + (fx - cx) * s; P.y = cy + (fy - cy) * s; }
        const g = (a - 0.1) / 0.55; gota.visible = g > 0 && g < 1;
        if (gota.visible) { const [hx, hy] = R.enPantalla(0.43, 0.69, 0.95), s = mano.scale.x * ppu, mx = P.x - TRAGOS[elegido].r * s * 1.2, my = P.y - (TRAGOS[elegido].y + 0.3) * s; const x = mx + (hx - mx) * g, y = my + (hy - my) * g - Math.sin(g * Math.PI) * R.h * 0.12; gota.position.set((x - R.w / 2) / ppu, (R.h / 2 - y) / ppu, 1); gota.scale.setScalar(1 + Math.sin(g * 9) * 0.15); }
        R.u.tk.value = Math.max(0, Math.min(1, (a - 0.62) / 1.3)); if (a > 2.6 && modo === 'golpe') modo = 'listo'; vivo = a < 3;
      }
      const cercania = 1 - Math.min(1, Math.hypot(P.x - cx, P.y - cy) / d0), a = t - tGolpe;
      mano.position.set((P.x - R.w / 2) / ppu, (R.h / 2 - P.y) / ppu, 0); mano.rotation.set(0.16, 0, 0.2 * cercania * cercania + (modo === 'reposo' ? Math.sin(t * 1.1) * 0.015 : 0) + (a > 0 && a < 1.4 ? Math.sin(a * 26) * Math.exp(-a * 4.5) * 0.07 : 0));
      const u = copas[elegido]?.userData; if (u) { const w = (a < 2.4 ? Math.exp(-a * 1.8) * 0.1 : 0); u.surface.rotation.x = -Math.PI / 2 + Math.sin(a * 16) * w; u.surface.rotation.y = -mano.rotation.z * 0.6 + Math.cos(a * 13) * w; }
      return vivo && !quiet.matches;
    };
    R.despues = () => { R.r.clearDepth(); R.r.render(esc, cam); };

    await R.abrir();
    estudio(R.r, esc); esc.add(new HemisphereLight('#cfd6dc', '#4a3a28', 1.1)); const luz = new DirectionalLight('#ffd9ac', 3.2); luz.position.set(-4, 5, 5); esc.add(luz);
    copas = makeDrinks(); copas.forEach((c) => mano.add(c));
    const ultimo = () => { const v = [...visitados]; return visitados.receta ?? (v.length ? v[v.length - 1] : 0); };
    elegir(ultimo(), false); R.alMedir(); f2.classList.add('brindis-listo');
    new IntersectionObserver(([e]) => { if (e.isIntersecting && primera) { primera = false; elegir(ultimo(), false); [P.x, P.y] = reposo(); P.y += R.h * 0.6; } }, { threshold: 0.3 }).observe(f2);

    marcas.forEach((m, i) => m.addEventListener('click', (e) => { e.stopPropagation(); elegir(i); }));
    boton.addEventListener('click', (e) => { e.stopPropagation(); brindar(); });
    // arrastrar en compu; en el celu, tocar o arrastrar de costado sin trabar el scroll
    const cv = R.r.domElement; let ini = null;
    const local = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const sobre = ([x, y]) => { const s = mano.scale.x * ppu; return Math.abs(x - P.x) < s * 0.75 && y < P.y + s * 0.2 && y > P.y - s * 2; };
    cv.addEventListener('pointerdown', (e) => { const p = local(e); ini = { p, sobre: sobre(p), dx: P.x - p[0], dy: P.y - p[1], mov: false }; });
    cv.addEventListener('pointermove', (e) => {
      const p = local(e); cv.style.cursor = sobre(p) ? 'grab' : ''; if (!ini?.sobre || !(modo === 'reposo' || modo === 'arrastre' || modo === 'listo')) return;
      if (!ini.mov && Math.abs(p[0] - ini.p[0]) > 6) { ini.mov = true; cv.setPointerCapture(e.pointerId); R.u.tk.value = 0; modo = 'arrastre'; }
      if (ini.mov && modo === 'arrastre') { ag = { x: p[0] + ini.dx, y: p[1] + ini.dy }; cv.style.cursor = 'grabbing'; }
    });
    const soltar = (e) => { const i = ini; ini = null; if (modo === 'arrastre') { modo = 'reposo'; return; } if (e.type === 'pointerup' && i && !i.mov) brindar(); };
    cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
    window.__brindar = brindar;
  });
}
