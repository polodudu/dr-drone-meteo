// Modèles 3D simplifiés, dessinés d'après photo (cotes en mètres, avant du drone vers +z).
import * as T from '../lib/three.module.min.js';

const M = (color, rough = .6, metal = .1, plus = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...plus });
const noir = M(0x1b1b20, .55, .2), mat = M(0x26262c, .85), carbone = M(0x2c2c33, .35, .35), gris = M(0x6b6d75, .45, .4),
  argent = M(0xc4c8d0, .3, .6), bleu = M(0x2f6fd6, .4, .3), blanc = M(0xf2f2f2, .5),
  verre = M(0x0a0d16, .1, .3), lampe = M(0xfff3c4, .3, 0, { emissive: 0xffe9a0, emissiveIntensity: .7 });

const V = (x, y, z) => new T.Vector3(x, y, z);
function pose(g, m, geo, x = 0, y = 0, z = 0) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }
function boite(g, m, l, h, p, x, y, z) { return pose(g, m, new T.BoxGeometry(l, h, p), x, y, z); }
function cyl(g, m, r1, r2, h, x, y, z, n = 28) { return pose(g, m, new T.CylinderGeometry(r1, r2, h, n), x, y, z); }
function tube(g, m, a, b, r, r2 = r) {
  const d = new T.Vector3().subVectors(b, a), o = new T.Mesh(new T.CylinderGeometry(r2, r, d.length(), 18), m);
  o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(o); return o;
}
const entre = (a, b, t) => a.clone().lerp(b, t);

// pale vrillée : corde et calage varient du moyeu à la pointe
function pale(R, corde, sens) {
  const n = 22, k = 8, p = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = R * (.05 + .95 * t), c = corde * (t < .22 ? .45 + 2.5 * t : 1 - .72 * Math.pow((t - .22) / .78, 1.35)), v = sens * (.42 - .3 * t), e = .0035 * (1 - .6 * t);
    for (let j = 0; j < k; j++) { const u = j / k * Math.PI * 2, x = Math.cos(u) * c / 2, y = Math.sin(u) * e; p.push(r, x * Math.sin(v) + y * Math.cos(v) + .012 * t * t, (x * Math.cos(v) - y * Math.sin(v)) * sens); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k, c = a + k, d = b + k; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const palesMat = M(0x3a3a42, .38, .25, { side: T.DoubleSide });
function helice(g, x, y, z, R, corde, sens, angle) {
  const h = new T.Group(); h.position.set(x, y, z); h.rotation.y = angle; const geo = pale(R, corde, sens);
  for (const a of [0, Math.PI]) { const m = new T.Mesh(geo, palesMat); m.rotation.y = a; h.add(m); }
  cyl(h, noir, R * .055, R * .055, .012, 0, .002, 0); cyl(h, argent, .006, .006, .012, 0, .012, 0); g.add(h);
}

function surveyor() {
  const g = new T.Group();
  // châssis plat et capot
  boite(g, noir, .24, .028, .22, 0, 0, 0); boite(g, mat, .2, .018, .19, 0, .021, 0); boite(g, noir, .15, .034, .2, 0, -.026, .005);
  for (const x of [-.045, 0, .045]) boite(g, mat, .006, .014, .11, x, .036, -.01);
  for (const x of [-.09, .09]) for (const z of [-.08, .08]) cyl(g, argent, .004, .004, .004, x, .031, z, 10);
  // nez : caméra pilote entre deux projecteurs
  boite(g, mat, .13, .036, .03, 0, -.022, .117);
  const face = (m, r, x, e = .012) => { const o = cyl(g, m, r, r, e, x, -.022, .134); o.rotation.x = Math.PI / 2; return o; };
  face(noir, .017, 0, .016); face(verre, .012, 0, .02); for (const x of [-.042, .042]) { face(argent, .013, x, .01); face(lampe, .0105, x, .013); }
  // bras, bagues bleues, moteurs et hélices de 21 pouces
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz], i) => {
    const a = V(sx * .1, -.002, sz * .09), b = V(sx * .354, .004, sz * .354);
    tube(g, carbone, a, b, .0145); tube(g, noir, entre(a, b, -.03), entre(a, b, .13), .021); tube(g, bleu, entre(a, b, .13), entre(a, b, .17), .0195); tube(g, noir, entre(a, b, .84), entre(a, b, .97), .0185);
    cyl(g, noir, .036, .036, .03, b.x, -.008, b.z); cyl(g, gris, .0365, .0365, .003, b.x, .009, b.z); cyl(g, noir, .036, .034, .022, b.x, .023, b.z);
    helice(g, b.x, .044, b.z, .2667, .046, sx * sz, [.35, -.25, -.5, .55][i]);
    // pied fin en carbone et sa pointe
    const p = V(sx * .07, -.035, sz * .07), q = V(sx * .215, -.375, sz * .2); tube(g, carbone, p, q, .0045, .0035); tube(g, noir, entre(p, q, -.04), entre(p, q, .1), .009); tube(g, noir, entre(p, q, .97), entre(p, q, 1.03), .0075);
  });
  // mâts GPS à l'arrière, antennes de transmission vers le bas
  for (const s of [-1, 1]) {
    const a = V(s * .095, .01, -.07), b = V(s * .185, .165, -.09); tube(g, carbone, a, b, .007); tube(g, bleu, entre(a, b, .02), entre(a, b, .1), .011); tube(g, noir, entre(a, b, .55), entre(a, b, .72), .01);
    boite(g, noir, .03, .034, .03, b.x, b.y + .008, b.z); cyl(g, noir, .0125, .0125, .055, b.x, b.y + .052, b.z); cyl(g, gris, .0128, .0128, .003, b.x, b.y + .045, b.z);
    tube(g, noir, V(s * .085, -.03, -.03), V(s * .135, -.135, -.05), .0085, .005); boite(g, noir, .014, .03, .014, s * .055, -.052, .07);
  }
  return g;
}

// coque à facettes : anneaux polygonaux empilés
function coque(anneaux) {
  const n = anneaux[0].length, p = [], idx = []; anneaux.flat().forEach(v => p.push(...v));
  for (let i = 0; i < anneaux.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  const h = (anneaux.length - 1) * n; for (let j = 1; j < n - 1; j++) idx.push(h, h + j + 1, h + j);
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); return g;
}
const octo = (l, p, y, c = .45) => [[l, p * c], [l * c, p], [-l * c, p], [-l, p * c], [-l, -p * c], [-l * c, -p], [l * c, -p], [l, -p * c]].map(([x, z]) => [x, y, z]);

function ad405() {
  const g = new T.Group();
  const j = pose(g, new T.MeshStandardMaterial({ color: 0xd9a400, roughness: .6, metalness: 0, flatShading: true, side: T.DoubleSide }), coque([octo(.105, .13, .0), octo(.135, .16, .03), octo(.13, .152, .05), octo(.095, .115, .078), octo(.07, .085, .084, .6)]));
  j.position.y = .008;
  const bas = pose(g, new T.MeshStandardMaterial({ color: 0x18181c, roughness: .7, side: T.DoubleSide, flatShading: true }), coque([octo(.07, .1, -.055), octo(.115, .14, -.012), octo(.112, .137, .012)])); bas.position.y = 0;
  // bras repliables, moteurs et hélices
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz], i) => {
    const a = V(sx * .1, -.012, sz * .1), b = V(sx * .495, .002, sz * .495);
    tube(g, carbone, a, b, .019); tube(g, mat, a, entre(a, b, .2), .024); tube(g, noir, entre(a, b, .2), entre(a, b, .235), .031); tube(g, mat, entre(a, b, .235), entre(a, b, .33), .0275); tube(g, noir, entre(a, b, .33), entre(a, b, .36), .031);
    const l = entre(a, b, .28); tube(g, noir, l, V(l.x + sx * .015, l.y - .05, l.z - sz * .01), .005); tube(g, noir, entre(a, b, .86), entre(a, b, .97), .027);
    cyl(g, noir, .046, .046, .045, b.x, -.004, b.z); cyl(g, gris, .0465, .0465, .003, b.x, .02, b.z); cyl(g, noir, .049, .047, .032, b.x, .038, b.z); cyl(g, mat, .03, .03, .012, b.x, -.032, b.z);
    helice(g, b.x, .064, b.z, .381, .062, sx * sz, [.18, -.12, .3, -.35][i]);
  });
  // caisson électronique, platine et connecteurs
  boite(g, noir, .17, .135, .19, 0, -.118, 0); boite(g, mat, .1, .05, .004, .0, -.095, .097); for (const y of [-.075, -.135, -.16]) boite(g, gris, .15, .003, .004, 0, y, .096); boite(g, mat, .07, .06, .02, -.05, -.145, .1);
  boite(g, gris, .3, .008, .24, 0, -.19, 0); boite(g, gris, .3, .006, .05, 0, -.206, .08); for (const x of [-.12, -.06, .06, .12]) cyl(g, argent, .004, .004, .014, x, -.198, .1, 10);
  for (const s of [-1, 1]) boite(g, mat, .035, .03, .05, s * .145, -.175, .05);
  // train : une jambe par côté et un patin dans l'axe
  for (const s of [-1, 1]) {
    const a = V(s * .1, -.02, 0), b = V(s * .245, -.44, 0); tube(g, carbone, a, b, .0125); tube(g, noir, a, entre(a, b, .12), .019); tube(g, noir, entre(a, b, .42), entre(a, b, .5), .017); tube(g, noir, entre(a, b, .86), entre(a, b, 1.01), .018);
    tube(g, carbone, V(b.x, b.y - .008, -.23), V(b.x, b.y - .008, .23), .0115); for (const z of [-1, 1]) tube(g, noir, V(b.x, b.y - .008, z * .19), V(b.x, b.y - .008, z * .245), .0175);
  }
  // antennes à gauche, GPS à droite (vu de face)
  for (const z of [.02, -.05]) { tube(g, noir, V(-.145, 0, z), V(-.145, .075, z), .005); cyl(g, noir, .0125, .0125, .07, -.145, .105, z); }
  tube(g, noir, V(.15, 0, .02), V(.15, .075, .02), .006); cyl(g, blanc, .031, .034, .014, .15, .083, .02); cyl(g, blanc, .018, .031, .007, .15, .0935, .02);
  // tête de pulvérisation et tuyau
  tube(g, noir, V(0, -.2, .05), V(0, -.235, .05), .012); boite(g, noir, .05, .055, .045, 0, -.262, .05); for (const s of [-1, 1]) boite(g, argent, .005, .065, .03, s * .029, -.258, .05); cyl(g, argent, .018, .012, .022, 0, -.3, .05); cyl(g, argent, .007, .005, .018, 0, -.32, .05);
  const c = new T.CatmullRomCurve3([V(.09, -.19, .09), V(.122, -.235, .1), V(.125, -.3, .11), V(.095, -.35, .115), V(.05, -.372, .12)]); pose(g, noir, new T.TubeGeometry(c, 40, .0055, 10)); tube(g, argent, V(.055, -.37, .12), V(.022, -.383, .123), .0085); cyl(g, noir, .02, .02, .03, .125, -.02, .1);
  return g;
}

const FABRIQUE = { surveyor: [surveyor, 1.16, -.1], 'ad405-pro': [ad405, 1.62, -.12] };

export function afficher(zone, id) {
  const [f, larg, cy] = FABRIQUE[id], rendu = new T.WebGLRenderer({ antialias: true, alpha: true }), scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 20), pivot = new T.Group();
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2)); zone.append(rendu.domElement);
  const modele = f(); modele.position.y = -cy; pivot.add(modele); scene.add(pivot);
  scene.add(new T.HemisphereLight(0xffffff, 0x9a70d0, 2.4)); const s = new T.DirectionalLight(0xffffff, 3.6); s.position.set(1.5, 3, 2.5); scene.add(s);
  const r = new T.DirectionalLight(0xe0a0ff, 2.6); r.position.set(-2.5, 1.2, -2); scene.add(r); const d = new T.DirectionalLight(0xffffff, 1.2); d.position.set(-2, .5, 2.5); scene.add(d);
  // ombre douce au sol
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(12,0,30,.55)'); gr.addColorStop(1, 'rgba(12,0,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const o = new T.Mesh(new T.PlaneGeometry(larg * .7, larg * .7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = new T.Box3().setFromObject(modele).min.y - .004; pivot.add(o);
  let ry = -.5, rx = .3, vis = false, tenu = false, pause = 0, avant = 0, px = 0, py = 0, boucle = 0, sale = true;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function taille() { const w = zone.clientWidth, h = zone.clientHeight; if (!w || !h) return; rendu.setSize(w, h, false); cam.aspect = w / h; cam.position.z = larg / 2 / Math.tan(14 * Math.PI / 180) / Math.min(cam.aspect, 1.45) * 1.2 + .25; cam.updateProjectionMatrix(); sale = true; }
  function image(t) { boucle = vis ? requestAnimationFrame(image) : 0; if (!vis) return; const dt = Math.min(50, t - avant); avant = t; if (!calme && !tenu && t > pause) { ry += dt * .00035; sale = true; } if (sale) { pivot.rotation.set(rx, 0, 0); pivot.rotation.order = 'XYZ'; pivot.rotation.y = ry; rendu.render(scene, cam); sale = false; } }
  const e = rendu.domElement;
  e.addEventListener('pointerdown', v => { tenu = true; px = v.clientX; py = v.clientY; e.setPointerCapture(v.pointerId); });
  e.addEventListener('pointermove', v => { if (!tenu) return; ry += (v.clientX - px) * .011; rx = Math.max(-.35, Math.min(1.35, rx + (v.clientY - py) * .008)); px = v.clientX; py = v.clientY; sale = true; });
  const lache = () => { tenu = false; pause = performance.now() + 2500; }; e.addEventListener('pointerup', lache); e.addEventListener('pointercancel', lache);
  zone.addEventListener('keydown', v => { const k = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[v.key]; if (!k) return; v.preventDefault(); ry += k[0]; rx = Math.max(-.35, Math.min(1.35, rx + k[1])); pause = performance.now() + 2500; sale = true; });
  new ResizeObserver(taille).observe(zone); new IntersectionObserver(l => { vis = l[0].isIntersecting; if (vis && !boucle) { avant = performance.now(); sale = true; boucle = requestAnimationFrame(image); } }).observe(zone); taille();
  return { tourner(a, b) { ry = a; rx = b; pause = performance.now() + 1e6; sale = true; } };
}
