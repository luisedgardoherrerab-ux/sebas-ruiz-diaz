import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, PlaneGeometry, BoxGeometry, LatheGeometry,
  SphereGeometry, CylinderGeometry, CircleGeometry, BufferGeometry, BufferAttribute, Vector2, Vector3,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, CanvasTexture, SRGBColorSpace,
  DirectionalLight, HemisphereLight, PointLight, PMREMGenerator, ACESFilmicToneMapping, PCFShadowMap,
  CustomBlending, OneFactor, OneMinusSrcAlphaFactor, DoubleSide, RepeatWrapping, TextureLoader, MeshDepthMaterial, RGBADepthPacking,
} from 'three';
import { mirada, vidaEnFotos, hielo } from './brindis.js';

const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const stage = document.getElementById('escena');
const canvas = document.getElementById('lienzo');
const panels = [...document.querySelectorAll('[data-panel]')];

function rng(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

/* ---------- Hormigón encofrado, con el texto hundido en la pared ---------- */
function concrete(w, h, seed, lines, box) {
  const r = rng(seed);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#a5a097'; g.fillRect(0, 0, w, h);
  const board = Math.max(w, h) / 26;
  for (let x = 0; x < w; ) {
    const bw = board * (0.75 + r() * 0.5);
    g.fillStyle = r() > 0.5 ? `rgba(255,246,226,${r() * 0.07})` : `rgba(38,34,28,${r() * 0.1})`;
    g.fillRect(x, 0, bw, h);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? '255,248,230' : '45,38,28'},${r() * 0.07})`;
      g.fillRect(x + r() * bw, r() * h - h * 0.2, 1 + r() * 2, h * (0.2 + r() * 0.6));
    }
    g.fillStyle = 'rgba(30,27,22,.2)'; g.fillRect(x, 0, 1.5, h);
    x += bw;
  }
  for (let i = 0; i < 44; i++) {
    const x = r() * w, y = r() * h, s = board * (1 + r() * 5);
    const k = g.createRadialGradient(x, y, 0, x, y, s);
    k.addColorStop(0, `rgba(${r() > 0.7 ? '149,108,73' : r() > 0.5 ? '235,230,218' : '34,34,31'},${0.06 + r() * 0.13})`); k.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(28,24,18,${0.15 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * w, r() * h, 0.4 + r() * r() * 3.2, 0, 7); g.fill();
  }
  // junta y pasantes del encofrado
  g.fillStyle = 'rgba(22,19,14,.75)'; g.fillRect(0, h - 5, w, 5);
  g.fillStyle = 'rgba(255,248,230,.25)'; g.fillRect(0, 0, w, 2);
  for (const fx of w > h ? [0.5, 0.94] : []) for (const fy of [0.93]) {
    g.fillStyle = 'rgba(20,17,13,.8)'; g.beginPath(); g.arc(w * fx, h * fy, board * 0.13, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,248,230,.25)'; g.lineWidth = 1.5; g.beginPath(); g.arc(w * fx, h * fy, board * 0.14, 0.3, 2.2); g.stroke();
  }
  // grano
  const n = document.createElement('canvas'); n.width = n.height = 256;
  const ng = n.getContext('2d'), id = ng.createImageData(256, 256);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 26; }
  ng.putImageData(id, 0, 0); g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, w, h);

  // letras: cada línea ocupa el ancho disponible, con el mismo cuerpo
  let size = 400;
  g.textBaseline = 'alphabetic'; g.letterSpacing = '0px';
  const font = (s) => `800 ${s}px "Open Sauce"`;
  g.font = font(size);
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  size = Math.min(size * (box.w * w) / widest, (box.h * h) / (lines.length * 0.98));
  const x0 = box.x * w, y0 = box.y * h + size * 0.86, lead = size * 0.98;
  const mask = document.createElement('canvas'); mask.width = w; mask.height = h;
  const m = mask.getContext('2d'); m.font = font(size); m.fillStyle = '#000';
  lines.forEach((l, i) => m.fillText(l, x0, y0 + i * lead));
  const d = size * 0.035;
  // canto iluminado abajo a la derecha
  const edge = document.createElement('canvas'); edge.width = w; edge.height = h;
  const e = edge.getContext('2d'); e.drawImage(mask, d * 0.35, d * 0.45); e.globalCompositeOperation = 'source-in';
  e.fillStyle = 'rgba(255,248,232,.5)'; e.fillRect(0, 0, w, h); g.drawImage(edge, 0, 0);
  // fondo del hueco
  const pit = document.createElement('canvas'); pit.width = w; pit.height = h;
  const p = pit.getContext('2d'); p.drawImage(mask, 0, 0); p.globalCompositeOperation = 'source-in';
  p.fillStyle = 'rgba(30,27,22,.8)'; p.fillRect(0, 0, w, h);
  // sombra interior desde arriba a la izquierda
  p.globalCompositeOperation = 'source-atop'; p.shadowColor = 'rgba(0,0,0,.95)'; p.shadowBlur = d * 1.6;
  const inv = document.createElement('canvas'); inv.width = w; inv.height = h;
  const v = inv.getContext('2d'); v.fillStyle = '#000'; v.fillRect(0, 0, w, h); v.globalCompositeOperation = 'destination-out'; v.drawImage(mask, 0, 0);
  p.shadowOffsetX = d; p.shadowOffsetY = d * 1.3; p.drawImage(inv, 0, 0);
  g.drawImage(pit, 0, 0);
  return c;
}

/* ---------- Vasos ---------- */
const V = (a) => a.map(([x, y]) => new Vector2(x, y));
function smooth(pts, n = 10) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, f = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      out.push([Math.max(0, f(p0[0], p1[0], p2[0], p3[0])), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
const foot = [[0, 0], [0.4, 0], [0.42, 0.012], [0.4, 0.026], [0.2, 0.05], [0.06, 0.1], [0.034, 0.2], [0.03, 0.5]];
const shapes = {
  nick: { bowl: smooth([[0.03, 0.8], [0.05, 0.86], [0.15, 0.94], [0.265, 1.1], [0.335, 1.32], [0.345, 1.52], [0.335, 1.72]]), stem: foot, fill: 1.58 },
  martini: { bowl: smooth([[0.03, 0.86], [0.045, 0.92], [0.62, 1.58]], 8), stem: foot, fill: 1.5 },
  largo: { bowl: smooth([[0.02, 0.11], [0.24, 0.11], [0.31, 0.16], [0.338, 0.32], [0.356, 0.7], [0.356, 1.1], [0.336, 1.5]], 8), base: [[0, 0], [0.27, 0], [0.3, 0.02], [0.3, 0.06], [0.325, 0.16]], fill: 1.27 },
  rocks: { bowl: [[0, 0.09], [0.3, 0.09], [0.38, 0.12], [0.405, 0.2], [0.43, 0.9]], base: [[0, 0], [0.38, 0], [0.41, 0.03], [0.41, 0.2]], fill: 0.66 },
};

function glassMaterial() {
  const mat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0, envMapIntensity: 2.1, transparent: true, depthWrite: false, side: DoubleSide, ior: 1.5 });
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6);
      vec3 spec = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
      float a = clamp(0.035 + fr * 0.6 + max(spec.r, max(spec.g, spec.b)) * 0.85, 0.0, 1.0);
      gl_FragColor = vec4(spec * 1.25 + vec3(0.62, 0.6, 0.55) * fr * 0.55, a);`);
  };
  return mat;
}

function buildDrink(kind, look, glassMat) {
  const s = shapes[kind], g = new Group();
  const wall = 0.014;
  const outer = s.bowl, inner = s.bowl.map(([x, y]) => [Math.max(0, x - wall), y + wall * 0.6]);
  const profile = [...(s.stem || s.base || []), ...outer, ...inner.slice().reverse()];
  const glass = new Mesh(new LatheGeometry(V(profile), 96), glassMat); glass.renderOrder = 5; g.add(glass);

  const top = s.fill, liquidPts = [[0, inner[0][1]]];
  let rTop = 0.3;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i][1] < top) liquidPts.push([Math.max(0, inner[i][0] - 0.004), inner[i][1]]);
    else { const a = inner[i - 1], b = inner[i], t = (top - a[1]) / (b[1] - a[1]); rTop = a[0] + (b[0] - a[0]) * t - 0.004; liquidPts.push([rTop, top]); break; }
  }
  const y0 = inner[0][1];
  const body = new ShaderMaterial({
    transparent: true, side: DoubleSide,
    uniforms: { deep: { value: new Color(look.deep) }, lit: { value: new Color(look.lit) }, y0: { value: y0 }, y1: { value: top }, op: { value: look.op }, flash: { value: 0 }, foam: { value: look.foam || 9 }, foamC: { value: new Color(look.foamC || '#fff') } },
    vertexShader: `varying vec3 n; varying vec3 v; varying float y; varying float x;
      void main(){ vec4 m = modelViewMatrix*vec4(position,1.); n = normalMatrix*normal; v = -m.xyz; y = position.y; x = position.x; gl_Position = projectionMatrix*m; }`,
    fragmentShader: `varying vec3 n; varying vec3 v; varying float y; varying float x; uniform vec3 deep, lit, foamC; uniform float y0,y1,op,flash,foam;
      void main(){ float f = abs(dot(normalize(n), normalize(v))); float h = clamp((y-y0)/(y1-y0),0.,1.);
        vec3 c = mix(deep, lit, smoothstep(.0,1.,pow(1.-f,1.4)*.75 + (1.-h)*.35 + smoothstep(.12,-.3,x)*.35));
        c += lit*pow(1.-f,5.)*.6;
        float k = smoothstep(foam-.012, foam+.012, y); c = mix(c, foamC*(.62+.4*f+smoothstep(.1,-.4,x)*.15), k);
        gl_FragColor = vec4(c*(1.+flash*2.2), mix(op,1.,k));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const liquid = new Mesh(new LatheGeometry(V(liquidPts), 72), body); liquid.renderOrder = 2; liquid.castShadow = true; g.add(liquid);
  const topMat = new MeshPhysicalMaterial({ color: look.surface, roughness: look.foam ? 0.75 : 0.06, envMapIntensity: look.foam ? 0.5 : 1.1, transparent: !look.foam, opacity: look.foam ? 1 : 0.86 });
  const surface = new Mesh(new CircleGeometry(rTop, 64), topMat); surface.rotation.x = -Math.PI / 2; surface.position.y = top + 0.001; surface.renderOrder = 3; g.add(surface);
  g.userData = { surface, body, top, rTop };
  return g;
}

const std = (color, roughness = 0.5, extra) => new MeshStandardMaterial({ color, roughness, ...extra });

function makeDrinks() {
  const glass = glassMaterial();
  const ecos = buildDrink('nick', { deep: '#ab9560', lit: '#eedaa4', surface: '#d6c48e', op: 0.96 }, glass);
  // gotas de aceite de shiso
  [[0.08, 0.12, 0.034], [-0.1, 0.05, 0.022], [0.02, -0.1, 0.027], [0.15, -0.02, 0.016], [-0.05, 0.19, 0.015]].forEach(([x, z, r]) => {
    const d = new Mesh(new SphereGeometry(r, 20, 10), std('#4f6b22', 0.12)); d.scale.y = 0.2; d.position.set(x, ecos.userData.top + 0.004, z); d.renderOrder = 4; ecos.add(d);
  });

  const irr = buildDrink('nick', { deep: '#5d0703', lit: '#e23312', surface: '#a81a0a', op: 0.93 }, glass);
  const pick = new Group();
  const rod = new Mesh(new CylinderGeometry(0.009, 0.009, 1.0, 10), std('#c79a55', 0.28, { metalness: 0.9 })); pick.add(rod);
  const olive = new Mesh(new SphereGeometry(0.088, 32, 20), std('#8d9440', 0.32)); olive.scale.y = 1.22; olive.position.y = 0.05; pick.add(olive);
  const pit = new Mesh(new SphereGeometry(0.028, 16, 10), std('#a5301a', 0.4)); pit.position.y = 0.152; pick.add(pit);
  pick.position.set(0.16, 1.62, 0.12); pick.rotation.z = -0.82; pick.rotation.y = 0.35; irr.add(pick);

  const boh = buildDrink('rocks', { deep: '#8a1206', lit: '#ff5a26', surface: '#c42c10', op: 0.86 }, glass);
  const ice = new Mesh(new BoxGeometry(0.4, 0.42, 0.4), new MeshPhysicalMaterial({ color: '#ffd9c8', roughness: 0.08, transparent: true, opacity: 0.34, envMapIntensity: 1.8 }));
  ice.position.set(0.02, 0.52, 0.02); ice.rotation.set(0.12, 0.6, 0.09); ice.renderOrder = 4; boh.add(ice);
  const leaf = new Mesh(new CircleGeometry(0.15, 40), std('#4d7a3c', 0.6, { side: DoubleSide }));
  const lp = leaf.geometry.attributes.position;
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i); lp.setXYZ(i, x * (1 - Math.max(0, y) * 2.2), y * 1.15, Math.abs(x) * 0.28); }
  leaf.geometry.computeVertexNormals(); leaf.rotation.set(-1.25, 0.12, 0.6); leaf.position.set(-0.04, 0.775, 0.1); leaf.renderOrder = 4; boh.add(leaf);
  const vein = new Mesh(new CylinderGeometry(0.003, 0.003, 0.3, 6), std('#a9c487', 0.6)); vein.position.z = 0.004; leaf.add(vein);

  const neo = buildDrink('martini', { deep: '#17040f', lit: '#6d0f3a', surface: '#f2dcd2', op: 0.99, foam: 1.36, foamC: '#f4ddd2' }, glass);
  // Icarus: vaso largo, hielo y una cuchara con forma de pluma que lleva el aire salino
  const ica = buildDrink('largo', { deep: '#a8641a', lit: '#ffc95e', surface: '#e6ab4c', op: 0.9 }, glass);
  const oro = std('#c9983f', 0.26, { metalness: 0.95, side: DoubleSide });
  [[0.03, 1.12, 0.3], [-0.05, 0.78, 1.1]].forEach(([x, y, a]) => { const h = new Mesh(new BoxGeometry(0.34, 0.33, 0.34), new MeshPhysicalMaterial({ color: '#ffeccb', roughness: 0.08, transparent: true, opacity: 0.26, envMapIntensity: 1.8 })); h.position.set(x, y, 0); h.rotation.set(0.1, a, 0.08); h.renderOrder = 4; ica.add(h); });
  const cuchara = new Group();
  const mango = new Mesh(new CylinderGeometry(0.011, 0.014, 0.5, 12), oro); mango.rotation.z = -Math.PI / 2; mango.position.x = 0.12; cuchara.add(mango);
  const cuenco = new Mesh(new SphereGeometry(0.125, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), oro); cuenco.scale.set(1.25, 0.5, 0.95); cuenco.position.x = -0.22; cuchara.add(cuenco);
  const pluma = new Group(), barbas = [];
  for (let k = 0; k <= 22; k++) { const t = k / 22, w = 0.075 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)), 0.7) * (k % 6 === 5 ? 0.62 : 1); barbas.push([t * 0.36, w]); }
  const pv = [], pi = []; barbas.forEach(([x, w], k) => { pv.push(x, w, 0.018, x, 0, 0, x, -w, 0.018); if (k) { const b = k * 3; pi.push(b - 3, b - 2, b, b - 2, b + 1, b, b - 2, b - 1, b + 1, b - 1, b + 2, b + 1); } });
  const pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(new Float32Array(pv), 3)); pg.setIndex(pi); pg.computeVertexNormals(); pluma.add(new Mesh(pg, oro)); pluma.position.x = 0.35; pluma.rotation.z = 0.2; pluma.scale.setScalar(0.8); cuchara.add(pluma);
  const ra = rng(41), aire = std('#fbf3e4', 0.55, { emissive: '#4a4338' });
  for (let k = 0; k < 170; k++) { const a = ra() * 6.283, d = Math.sqrt(ra()) * 0.115, r = 0.009 + ra() * ra() * 0.02, b = new Mesh(new SphereGeometry(r, 10, 7), aire); b.position.set(-0.22 + Math.cos(a) * d * 1.2, 0.012 + (1 - (d / 0.115) ** 2) * 0.06 * (0.6 + ra() * 0.6), Math.sin(a) * d * 0.9); b.castShadow = false; cuchara.add(b); }
  cuchara.position.set(0.05, 1.525, 0.08); cuchara.scale.setScalar(0.88); cuchara.rotation.set(0.18, -0.35, 0.13); cuchara.children.forEach((c) => { c.renderOrder = 6; }); ica.add(cuchara);

  const drinks = [ecos, irr, boh, neo, ica];
  ica.scale.setScalar(1.08);
  boh.scale.setScalar(1.32);
  return drinks;
}

/* luces de estudio para los reflejos del vidrio */
function estudio(renderer, scene) {
  const env = new Scene(); env.background = new Color('#0c0b0a');
  const soft = (x, y, z, w, h, c, i) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  soft(-5, 2, 2, 1.6, 7, '#ffe2b4', 9); soft(5, 1, 1, 0.7, 7, '#dfe6ff', 5); soft(0, 6, 0, 5, 1.6, '#fff', 2.5); soft(2, 1, 6, 1, 3, '#fff', 0.7);
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.02).texture; scene.environmentIntensity = 0.32;
}

// qué tragos ya vio el visitante: con el último se brinda al final
const visitados = new Set();

/* ---------- Rayo ---------- */
const boltMat = new ShaderMaterial({
  transparent: true, depthWrite: false, premultipliedAlpha: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, side: DoubleSide,
  uniforms: { k: { value: 0 } },
  vertexShader: 'attribute float s; attribute float w; varying float vs; varying float vw; void main(){ vs=s; vw=w; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying float vs; varying float vw; uniform float k; void main(){ float d=abs(vs); float core=smoothstep(.2,.08,d); float glow=pow(1.-d,3.2)*.5; vec3 c=(vec3(1.)*core+vec3(.62,.72,1.)*glow)*k*vw; gl_FragColor=vec4(c, clamp(core*k*vw,0.,1.)); }',
});
function boltGeometry(target, topY) {
  const pos = [], side = [], weight = [], idx = [];
  const path = (a, b, rough, depth) => {
    let pts = [a, b];
    for (let i = 0; i < depth; i++) {
      const n = [pts[0]];
      for (let j = 0; j < pts.length - 1; j++) {
        const m = pts[j].clone().lerp(pts[j + 1], 0.35 + Math.random() * 0.3), l = pts[j].distanceTo(pts[j + 1]);
        m.x += (Math.random() - 0.5) * l * rough; m.y += (Math.random() - 0.5) * l * rough * 0.3; n.push(m, pts[j + 1]);
      }
      pts = n;
    }
    return pts;
  };
  const ribbon = (pts, w0, w1, bright) => {
    const base = pos.length / 3;
    pts.forEach((p, i) => {
      const t = i / (pts.length - 1), a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * t;
      pos.push(p.x - (dy / l) * w, p.y + (dx / l) * w, p.z, p.x + (dy / l) * w, p.y - (dx / l) * w, p.z);
      side.push(-1, 1); weight.push(bright * (1 - t * (w1 === 0 ? 0.8 : 0)), bright * (1 - t * (w1 === 0 ? 0.8 : 0)));
      if (i) { const k = base + i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
  };
  const start = new Vector3(target.x + (Math.random() - 0.7) * 1.8, topY, target.z - 0.25);
  const main = path(start, target, 0.62, 6); ribbon(main, 0.2, 0.12, 1);
  for (let i = 0; i < 5; i++) {
    const p = main[Math.floor(main.length * (0.12 + Math.random() * 0.6))], dir = Math.random() > 0.5 ? 1 : -1, l = 0.5 + Math.random() * 1.2;
    ribbon(path(p, new Vector3(p.x + dir * l, p.y - l * (0.5 + Math.random() * 0.7), p.z), 0.7, 4), 0.1, 0, 0.85);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('s', new BufferAttribute(new Float32Array(side), 1));
  g.setAttribute('w', new BufferAttribute(new Float32Array(weight), 1));
  g.setIndex(idx); return g;
}

/* ---------- Escena ---------- */
const carga = window.__carga || { meta: 1 };
const listo = (n) => { carga.meta = Math.max(carga.meta, n); };
const respiro = () => new Promise((ok) => setTimeout(ok, 16));
async function start() {
  await Promise.all([document.fonts.load('800 80px "Open Sauce"', 'SÁÍ'), document.fonts.ready]); listo(0.25);
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene(); scene.background = new Color('#1c1c1a');
  const camera = new PerspectiveCamera(30, 1, 0.1, 40); const CAM_Y = 1.35, CAM_Z = 7.5, WALL_Z = -1.15;

  estudio(renderer, scene);

  const sky = new HemisphereLight('#aeb9c2', '#3a332a', 0.62); scene.add(sky);
  const sun = new DirectionalLight('#ffd9ac', 5.2); sun.position.set(-4.2, 5.2, 5.6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 24 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  // volumen fuera de cuadro que recorta la luz en diagonal
  const blocker = new Mesh(new BoxGeometry(14, 5, 0.2), std('#000')); blocker.castShadow = true; blocker.material.colorWrite = false; blocker.material.depthWrite = false; scene.add(blocker);
  const flash = new PointLight('#dfe6ff', 0, 0, 1.4); scene.add(flash);

  const blockTex = new CanvasTexture(concrete(512, 1024, 77, [' '], { x: 0, y: 0, w: 1, h: 1 })); blockTex.colorSpace = SRGBColorSpace; blockTex.wrapS = blockTex.wrapT = RepeatWrapping;
  const plinth = new Mesh(new BoxGeometry(1.75, 6, 1.5), std('#c3baa9', 0.95, { map: blockTex, bumpMap: blockTex, bumpScale: 2 })); plinth.castShadow = plinth.receiveShadow = true;
  const bar = new Group(); bar.add(plinth); plinth.position.y = -3; scene.add(bar);
  const drinks = makeDrinks(); drinks.forEach((d, i) => { d.visible = i === 0; bar.add(d); });
  const bolt = new Mesh(new BufferGeometry(), boltMat); bolt.visible = false; bolt.renderOrder = 9; bolt.frustumCulled = false; scene.add(bolt);

  const wall = new Group(); scene.add(wall);
  // Sebas recortado delante de la pared: silueta en reposo, foto cuando cae el rayo
  const tex = await new TextureLoader().loadAsync('assets/sebas.webp'); listo(0.5); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const zTex = await new TextureLoader().loadAsync('assets/sebas-z.webp');
  const REST = 0.2, face = { map: { value: tex }, z: { value: zTex }, off: { value: new Vector2() }, show: { value: quiet.matches ? 1 : REST }, flash: { value: 0 }, ink: { value: new Color('#1b1b19') } };
  const portrait = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true, uniforms: face,
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D map, z; uniform vec2 off; uniform float show, flash; uniform vec3 ink;
      void main(){ float d = texture2D(z,u).r; vec2 p = u + off*(d-.45); d = texture2D(z,p).r; p = u + off*(d-.45); vec4 t = texture2D(map, clamp(p,0.,1.)); if(t.a<.02) discard;
        gl_FragColor = vec4(mix(ink, t.rgb*(1.+flash*.5) + flash*vec3(.03,.035,.06), show), t.a);
        #include <colorspace_fragment>
      }`,
  }));
  portrait.renderOrder = 1; portrait.castShadow = true;
  portrait.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: tex, alphaTest: 0.5 }); wall.add(portrait);
  const spot = { hero: new Vector3(), rest: new Vector3(), hs: 1, rs: 1 };
  let W = 0, H = 0, wallH = 1, narrow = false, wallBaseY = 0, builtFor = '';
  const names = { wide: panels.map((p) => p.dataset.panel.split('|')), tall: panels.map((p) => (p.dataset.panelMobile || p.dataset.panel).split('|')) };

  // las paredes se dibujan de a una para que la barra de carga no se trabe
  const muros = new Map();
  const medidas = () => { const a = stage.clientWidth / stage.clientHeight, n = a < 0.9, th = n ? 1400 : 1280; return { n, th, tw: Math.round(th * a * 1.08) }; };
  const muro = (i, { n, th, tw }) => {
    const key = [i, n, tw].join(); if (muros.has(key)) { const c = muros.get(key); muros.delete(key); return c; }
    const pad = n ? 0.085 : 0.075, lines = (n ? names.tall : names.wide)[i];
    const box = n ? { x: pad, y: 0.105, w: 1 - pad * 2, h: i ? 0.2 : 0.24 } : { x: pad, y: i ? 0.13 : 0.14, w: i ? 1 - pad * 2 : 0.56, h: i ? 0.3 : 0.47 };
    return concrete(tw, th, 11 + i * 97, lines, box);
  };
  const dibujarMuros = async () => { const m = medidas(); for (let i = 0; i < panels.length; i++) { const c = muro(i, m); muros.set([i, m.n, m.tw].join(), c); listo(0.55 + 0.4 * (i + 1) / panels.length); await respiro(); } };

  function layout() {
    const nw = stage.clientWidth, nh = stage.clientHeight;
    if (!nw || (nw === W && Math.abs(nh - H) < 2)) return;
    W = nw; H = nh; narrow = W / H < 0.9;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, narrow ? 2 : 1.75)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.position.set(0, CAM_Y, CAM_Z);
    const vis = 2 * CAM_Z * Math.tan(Math.PI / 12), shift = CAM_Y / vis;
    camera.setViewOffset(W, H, 0, shift * H, W, H);
    const wd = CAM_Z - WALL_Z; wallH = 2 * wd * Math.tan(Math.PI / 12); wallBaseY = CAM_Y - shift * wallH;
    const wallW = wallH * camera.aspect * 1.08;
    const visW = vis * camera.aspect, x = narrow ? 0 : visW * Math.min(0.235, 0.17 + camera.aspect * 0.035);
    spot.rest.set(x, narrow ? -0.52 : -1.16, 0); spot.rs = narrow ? 0.84 : 1.3;
    spot.hero.set(narrow ? visW * 0.27 : visW * 0.405, narrow ? -0.98 : -1.32, narrow ? 0.3 : 0.4); spot.hs = narrow ? 0.62 : 1.08;
    const ph = narrow ? Math.min(wallH * 0.66, (wallH * camera.aspect * 1.02) / 0.75) : wallH * 0.985, pw = ph * 0.75;
    portrait.scale.set(pw, ph, 1);
    portrait.position.set((wallH * camera.aspect) / 2 - pw / 2 + wallH * 0.05, narrow ? wallH * (0.5 - 0.235) - ph / 2 : -wallH / 2 + ph / 2, 0.16); spot.px = portrait.position.x; spot.py = portrait.position.y;
    blocker.position.set(narrow ? 1.6 : 0.4, narrow ? -1.0 : -1.75, 1.6); blocker.rotation.z = narrow ? 0.6 : 0.5;
    const key = narrow + (camera.aspect).toFixed(2);
    if (key !== builtFor) {
      builtFor = key;
      wall.children.filter((m) => m !== portrait).forEach((m) => { m.material.map.dispose(); m.material.dispose(); m.geometry.dispose(); wall.remove(m); });
      const m0 = medidas();
      panels.forEach((_, i) => {
        const t = new CanvasTexture(muro(i, m0)); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
        const m = new Mesh(new PlaneGeometry(wallW, wallH), std('#ffffff', 0.96, { map: t, bumpMap: t, bumpScale: 3 })); m.receiveShadow = true; m.position.set(0, -i * wallH, 0); wall.add(m);
      });
    }
    dirty = true;
  }

  let dirty = true, current = 0, strikeAt = -9, visible = true, mx = 0, my = 0, cx = 0, cy = 0;
  const now = () => performance.now() / 1000;

  function progress() {
    const y = scrollY; const tops = panels.map((p) => p.offsetTop + p.offsetParent.offsetTop);
    for (let i = 0; i < tops.length - 1; i++) if (y < tops[i + 1]) return i + Math.max(0, Math.min(1, (y - tops[i]) / (tops[i + 1] - tops[i])));
    return tops.length - 1;
  }
  function serve(i) {
    if (i !== current) visitados.add(current);
    visitados.delete(i); visitados.add(i); current = i; drinks.forEach((d, k) => { d.visible = k === i; }); dirty = true;
  }
  function strike(force) {
    const t = now(); if (quiet.matches || t - strikeAt < 1.1) return false;
    if (!force && !visible) return false;
    strikeAt = t; const d = drinks[current];
    bar.updateMatrixWorld(true); const target = new Vector3(0, d.userData.top * d.scale.y, 0).applyMatrix4(bar.matrixWorld);
    bolt.geometry.dispose(); bolt.geometry = boltGeometry(target, 4); bolt.visible = true;
    flash.position.set(target.x - 0.5, target.y + 0.9, 1.3); dirty = true; return true;
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = now(), age = t - strikeAt;
    mx = mirada.x; my = mirada.y; cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;
    const moving = Math.abs(mx - cx) + Math.abs(my - cy) > 0.002;
    if (!dirty && !moving && age > 5) return;
    dirty = false;
    // un solo destello que se apaga, sin parpadeo repetido
    const k = age < 0.75 ? Math.exp(-age * 6.5) : 0;
    boltMat.uniforms.k.value = age < 0.5 ? Math.exp(-age * 5.5) * 1.5 : 0; bolt.visible = age < 0.5;
    flash.intensity = k * 46;
    // la barra queda a oscuras un instante y el rayo es la única luz
    const night = age < 0.55 ? 1 : Math.max(0, 1 - (age - 0.55) / 1.1); const n = night * night * (3 - 2 * night);
    sun.intensity = 5.2 * (1 - n * 0.93); sky.intensity = 0.62 * (1 - n * 0.6);
    const u = drinks[current].userData; u.body.uniforms.flash.value = k;
    const wob = age < 2.6 ? Math.exp(-age * 2) * 0.05 : 0;
    u.surface.rotation.x = -Math.PI / 2 + Math.sin(age * 17) * wob; u.surface.rotation.y = Math.cos(age * 14) * wob;
    if (!quiet.matches) { const f = Math.min(1, Math.max(0, (age - 2.8) / 1.8)); face.show.value = age < 5 ? 1 - (1 - REST) * f * f * (3 - 2 * f) : REST; face.flash.value = k; }
    const p = progress(), e = Math.min(1, p), q = e * e * (3 - 2 * e);
    bar.position.lerpVectors(spot.hero, spot.rest, q); bar.scale.setScalar(spot.hs + (spot.rs - spot.hs) * q); portrait.visible = p < 1;
    wall.position.set(0, wallBaseY + p * wallH, WALL_Z);
    face.off.value.set(cx * 0.014, -cy * 0.008); portrait.position.x = spot.px - cx * 0.13; portrait.position.y = spot.py - Math.max(0, cy) * 0.05;
    camera.position.x = cx * 0.16; camera.position.y = CAM_Y - cy * 0.06;
    renderer.render(scene, camera);
  }

  await dibujarMuros(); layout(); new ResizeObserver(layout).observe(stage);
  scene.updateMatrixWorld(true); serve(0);
  const onScroll = () => {
    dirty = true; const p = progress(), i = Math.max(0, Math.round(p) - 1);
    if (i !== current) { serve(i); scene.updateMatrixWorld(true); strike(); }
  };
  addEventListener('scroll', onScroll, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; }).observe(stage);
  document.getElementById('barra').addEventListener('click', (e) => { if (!e.target.closest('a,button,summary,[data-texto]')) strike(true); });
  document.getElementById('rayo').addEventListener('click', () => strike(true));
  if (quiet.matches) document.getElementById('rayo').hidden = true;
  canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.remove('gl'));
  document.documentElement.classList.add('gl');
  onScroll(); dirty = true; frame(); await respiro(); await respiro();
  if (document.getElementById('carga')) carga.fin = () => strike(true); else setTimeout(() => strike(true), 300);
  listo(1);
  window.__strike = strike;
}

/* ---------- Collage: se arma al llegar, y el rayo lo pasa a color ---------- */
const collage = document.querySelector('.collage');
if (collage) {
  const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { collage.classList.add('armado'); ver.disconnect(); } }, { threshold: 0.22 });
  ver.observe(collage);
  // cada capa del collage se corre distinto, y Seba se asoma
  let gx = 0, gy = 0, cerca = false;
  new IntersectionObserver(([e]) => { cerca = e.isIntersecting; }).observe(collage);
  const capas = () => { requestAnimationFrame(capas); if (!cerca || quiet.matches) return; const dx = mirada.x - gx, dy = mirada.y - gy; if (Math.abs(dx) + Math.abs(dy) < 0.001) return; gx += dx * 0.07; gy += dy * 0.07; collage.style.setProperty('--mx', gx.toFixed(4)); collage.style.setProperty('--my', gy.toFixed(4)); };
  capas();
  /* Batir: el collage se sacude como una coctelera y sale otra mezcla */
  const FOTOS = [ // nombre, encuadre en vertical, encuadre en horizontal, si aparece él, descripción
    ['coctelera', '50% 40%', '50% 48%', 0, 'Mano de Sebastián sobre una coctelera de acero'], ['lentes', '40% 30%', '40% 36%', 1, 'Primer plano de Sebastián con anteojos redondos'],
    ['colado', '70% 50%', '50% 50%', 0, 'El cóctel cae por un colador fino sobre el vaso'], ['margarita', '62% 50%', '50% 30%', 0, 'Una margarita con un gran cubo de hielo, sobre una hoja verde'],
    ['sillon', '50% 8%', '50% 17%', 1, 'Sebastián en un sillón de cuero, con una botella de Campari y un Negroni'], ['sal', '50% 50%', '50% 40%', 0, 'Una pinza apoya un cubo de hielo en un vaso con sal'],
    ['vaso', '45% 60%', '50% 62%', 0, 'Un vaso con sal en el borde, con Sebastián detrás'], ['gota', '55% 60%', '50% 72%', 0, 'Una gota dorada cae de una pipeta'],
    ['previa', '50% 20%', '50% 24%', 1, 'Sebastián con campera de cuero y auriculares al cuello'],
  ];
  const casillas = ['c1', 'c3', 'c4', 'c5', 'c6'].map((c) => collage.querySelector('.' + c));
  let puestas = [0, 1, 2, 3, 4], batiendo = false;
  const mezclar = () => {
    for (let intento = 0; intento < 200; intento++) {
      const m = FOTOS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 5);
      const el = m.filter((i) => FOTOS[i][3]).length;
      if (m.every((f, k) => f !== puestas[k]) && el >= 1 && el <= 2 && m.filter((f) => !puestas.includes(f)).length >= 2) return m;
    }
    return puestas;
  };
  const poner = (m) => {
    puestas = m; m.forEach((f, k) => {
      const [n, v, h, , alt] = FOTOS[f], [a, b] = casillas[k].querySelectorAll('img'), caja = casillas[k].getBoundingClientRect(), pos = caja.width > caja.height * 1.1 ? h : v;
      a.src = `assets/${n}.webp`; a.alt = alt; b.src = `assets/${n}-color.webp`; a.style.objectPosition = b.style.objectPosition = pos;
    });
  };
  const batir = async () => {
    if (batiendo) return; batiendo = true; const m = mezclar();
    await Promise.race([Promise.all(m.flatMap((f) => ['', '-color'].map((x) => { const im = new Image(); im.src = `assets/${FOTOS[f][0]}${x}.webp`; return im.decode().catch(() => {}); }))), new Promise((ok) => setTimeout(ok, 1500))]);
    if (quiet.matches) { poner(m); batiendo = false; return; }
    hielo(); collage.classList.add('batiendo');
    setTimeout(() => poner(m), 560); setTimeout(() => { collage.classList.remove('batiendo'); batiendo = false; }, 1150);
  };
  document.getElementById('batir').addEventListener('click', batir);
  // en Android también se bate sacudiendo el teléfono
  addEventListener('devicemotion', (e) => { const a = e.acceleration; if (cerca && a && Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 19) batir(); }, { passive: true });
}

document.querySelectorAll('.panel details').forEach((d, i) => d.addEventListener('toggle', () => { if (d.open) visitados.receta = i; }));
start().then(() => vidaEnFotos({ makeDrinks, estudio, visitados })).catch((e) => { listo(1); console.warn('Sin escena 3D:', e.message); document.documentElement.classList.remove('gl'); });
