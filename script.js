import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ---------------------------------------------------------------------------
// Data planet (ukuran & jarak diskalakan agar enak dilihat, bukan skala asli)
// ---------------------------------------------------------------------------
const PLANETS = [
  {
    name: "Merkurius", radius: 0.5, distance: 10, period: 88, rotation: 58.6, tilt: 0.03,
    texture: { type: "rocky", base: "#9e9a95", spots: ["#7c7873", "#bdb8b2"] },
    desc: "Planet terkecil dan terdekat dengan Matahari. Tidak punya atmosfer tebal, jadi suhunya ekstrem.",
    facts: { Diameter: "4.879 km", "Jarak ke Matahari": "57,9 juta km", Revolusi: "88 hari", Satelit: "0" },
  },
  {
    name: "Venus", radius: 0.9, distance: 14, period: 225, rotation: -243, tilt: 177,
    texture: { type: "gas", colors: ["#e8c98f", "#d9b070", "#f1dcae", "#c99a5b"] },
    desc: "Planet terpanas karena efek rumah kaca dari atmosfer CO₂ yang sangat tebal. Berotasi terbalik.",
    facts: { Diameter: "12.104 km", "Jarak ke Matahari": "108,2 juta km", Revolusi: "225 hari", Satelit: "0" },
  },
  {
    name: "Bumi", radius: 1, distance: 19, period: 365.25, rotation: 1, tilt: 23.4,
    texture: { type: "earth" },
    desc: "Rumah kita. Satu-satunya planet yang diketahui memiliki air cair di permukaan dan kehidupan.",
    facts: { Diameter: "12.742 km", "Jarak ke Matahari": "149,6 juta km", Revolusi: "365,25 hari", Satelit: "1 (Bulan)" },
    moon: { radius: 0.27, distance: 2, period: 27.3 },
  },
  {
    name: "Mars", radius: 0.7, distance: 24, period: 687, rotation: 1.03, tilt: 25.2,
    texture: { type: "rocky", base: "#b5532d", spots: ["#8f3b1d", "#d27a4f", "#f2e6dc"] },
    desc: "Planet merah karena debu besi oksida. Punya gunung tertinggi di tata surya, Olympus Mons.",
    facts: { Diameter: "6.779 km", "Jarak ke Matahari": "227,9 juta km", Revolusi: "687 hari", Satelit: "2" },
  },
  {
    name: "Jupiter", radius: 3, distance: 38, period: 4333, rotation: 0.41, tilt: 3.1,
    texture: { type: "gas", colors: ["#d8b48a", "#b07f53", "#efdcc0", "#9c6b43", "#e5c9a3"], spot: true },
    desc: "Planet terbesar, raksasa gas dengan Bintik Merah Besar, badai yang lebih besar dari Bumi.",
    facts: { Diameter: "139.820 km", "Jarak ke Matahari": "778,5 juta km", Revolusi: "11,9 tahun", Satelit: "95" },
  },
  {
    name: "Saturnus", radius: 2.5, distance: 50, period: 10759, rotation: 0.45, tilt: 26.7,
    texture: { type: "gas", colors: ["#e8d4a2", "#cdb47c", "#f3e5c1", "#bfa26a"] },
    desc: "Terkenal dengan cincinnya yang megah, tersusun dari es dan batuan. Massa jenisnya lebih kecil dari air.",
    facts: { Diameter: "116.460 km", "Jarak ke Matahari": "1,43 miliar km", Revolusi: "29,5 tahun", Satelit: "146" },
    ring: { inner: 3.2, outer: 5.6 },
  },
  {
    name: "Uranus", radius: 1.7, distance: 62, period: 30687, rotation: -0.72, tilt: 97.8,
    texture: { type: "gas", colors: ["#a6e1e8", "#94d3dc", "#bfeaf0"] },
    desc: "Raksasa es yang berotasi miring hampir 98°, seolah-olah berguling mengelilingi Matahari.",
    facts: { Diameter: "50.724 km", "Jarak ke Matahari": "2,87 miliar km", Revolusi: "84 tahun", Satelit: "28" },
    ring: { inner: 2.2, outer: 2.8, faint: true },
  },
  {
    name: "Neptunus", radius: 1.6, distance: 72, period: 60190, rotation: 0.67, tilt: 28.3,
    texture: { type: "gas", colors: ["#4a6fe3", "#3a5bc7", "#6c8ff0", "#2f4aa8"] },
    desc: "Planet terjauh, raksasa es biru dengan angin tercepat di tata surya (lebih dari 2.000 km/jam).",
    facts: { Diameter: "49.244 km", "Jarak ke Matahari": "4,5 miliar km", Revolusi: "164,8 tahun", Satelit: "16" },
  },
  {
    name: "Pluto", radius: 0.35, distance: 82, period: 90560, rotation: -6.39, tilt: 122.5, inclination: 17.2,
    texture: { type: "rocky", base: "#c9b49a", spots: ["#8a6f55", "#efe3d2", "#a5876a"], heart: true },
    desc: "Planet kerdil di Sabuk Kuiper. Sejak 2006 tidak lagi disebut planet. Orbitnya miring ±17° dan lonjong, punya dataran es berbentuk hati (Tombaugh Regio).",
    facts: { Status: "Planet kerdil", Diameter: "2.377 km", "Jarak ke Matahari": "5,9 miliar km", Revolusi: "248 tahun", Satelit: "5 (terbesar: Charon)" },
    moon: { radius: 0.18, distance: 0.9, period: 6.4 },
  },
];

const SUN_INFO = {
  name: "Matahari",
  desc: "Bintang di pusat tata surya. Menyumbang 99,8% massa seluruh tata surya dan menjadi sumber cahaya serta panas.",
  facts: { Diameter: "1,39 juta km", Suhu: "±5.500 °C (permukaan)", Usia: "±4,6 miliar tahun", Jenis: "Bintang katai kuning (G2V)" },
};

// Berapa hari simulasi per detik pada kecepatan 1× (Bumi mengorbit ±60 detik)
const DAYS_PER_SECOND = 6;

// ---------------------------------------------------------------------------
// Tekstur prosedural (digambar dengan canvas, tanpa file gambar)
// ---------------------------------------------------------------------------
function rand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function makeCanvas(w = 1024, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function rockyTexture({ base, spots, heart }, seed) {
  const [c, g] = makeCanvas();
  const r = rand(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 900; i++) {
    const x = r() * c.width, y = r() * c.height, rad = 2 + r() ** 3 * 40;
    g.globalAlpha = 0.08 + r() * 0.25;
    g.fillStyle = spots[Math.floor(r() * spots.length)];
    g.beginPath();
    g.ellipse(x, y, rad * 1.4, rad, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (heart) {
    // Tombaugh Regio: dataran es berbentuk hati (khusus Pluto)
    const cx = 560, cy = 270, s = 70;
    g.globalAlpha = 0.85;
    g.fillStyle = "#f6efe4";
    g.beginPath();
    g.moveTo(cx, cy + s);
    g.bezierCurveTo(cx - s * 1.6, cy, cx - s * 0.9, cy - s * 1.1, cx, cy - s * 0.35);
    g.bezierCurveTo(cx + s * 0.9, cy - s * 1.1, cx + s * 1.6, cy, cx, cy + s);
    g.fill();
  }
  // polar caps hint
  g.globalAlpha = 0.25;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, 10);
  g.fillRect(0, c.height - 10, c.width, 10);
  g.globalAlpha = 1;
  return toTexture(c);
}

function gasTexture({ colors, spot }, seed) {
  const [c, g] = makeCanvas();
  const r = rand(seed);
  let y = 0;
  while (y < c.height) {
    const h = 6 + r() * 34;
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    g.fillRect(0, y, c.width, h + 1);
    y += h;
  }
  // turbulence: wavy translucent strokes
  for (let i = 0; i < 260; i++) {
    const yy = r() * c.height;
    g.globalAlpha = 0.06 + r() * 0.12;
    g.strokeStyle = colors[Math.floor(r() * colors.length)];
    g.lineWidth = 1 + r() * 6;
    g.beginPath();
    for (let x = 0; x <= c.width; x += 16) {
      const off = Math.sin(x * 0.01 + i) * (3 + r() * 6);
      x === 0 ? g.moveTo(x, yy + off) : g.lineTo(x, yy + off);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  if (spot) {
    const grd = g.createRadialGradient(650, 330, 4, 650, 330, 46);
    grd.addColorStop(0, "#b8462a");
    grd.addColorStop(0.7, "#c76a43");
    grd.addColorStop(1, "rgba(199,106,67,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(650, 330, 70, 34, 0, 0, Math.PI * 2);
    g.fill();
  }
  return toTexture(c);
}

function earthTexture(seed) {
  const [c, g] = makeCanvas();
  const r = rand(seed);
  g.fillStyle = "#1d4fa0";
  g.fillRect(0, 0, c.width, c.height);
  // continents: clusters of blobs
  const landColors = ["#2f7d3a", "#3d8f46", "#7a6b3e", "#a08a52"];
  for (let k = 0; k < 9; k++) {
    const cx = r() * c.width, cy = 90 + r() * (c.height - 180);
    const n = 40 + r() * 80;
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 220, y = cy + (r() - 0.5) * 130, rad = 8 + r() * 30;
      g.fillStyle = landColors[Math.floor(r() * landColors.length)];
      g.beginPath();
      g.ellipse(x, y, rad * 1.5, rad, r() * 3, 0, Math.PI * 2);
      g.fill();
      if (x > c.width - 220) { g.beginPath(); g.ellipse(x - c.width, y, rad * 1.5, rad, 0, 0, Math.PI * 2); g.fill(); }
    }
  }
  // ice caps
  g.fillStyle = "#f4f8ff";
  g.fillRect(0, 0, c.width, 34);
  g.fillRect(0, c.height - 34, c.width, 34);
  return toTexture(c);
}

function cloudTexture(seed) {
  const [c, g] = makeCanvas();
  const r = rand(seed);
  for (let i = 0; i < 500; i++) {
    const x = r() * c.width, y = r() * c.height, rad = 6 + r() * 26;
    g.globalAlpha = 0.05 + r() * 0.2;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(x, y, rad * 2.4, rad, 0, 0, Math.PI * 2);
    g.fill();
  }
  return toTexture(c);
}

function sunTexture(seed) {
  const [c, g] = makeCanvas();
  const r = rand(seed);
  g.fillStyle = "#ffb12e";
  g.fillRect(0, 0, c.width, c.height);
  const cols = ["#ffd25e", "#ff8a1c", "#ffe9a3", "#ff7a00"];
  for (let i = 0; i < 2500; i++) {
    g.globalAlpha = 0.08 + r() * 0.2;
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    const rad = 2 + r() * 14;
    g.beginPath();
    g.arc(r() * c.width, r() * c.height, rad, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  return toTexture(c);
}

function glowTexture(inner, outer) {
  const [c, g] = makeCanvas(256, 256);
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.25, outer);
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return toTexture(c);
}

function ringTexture(faint) {
  const [c, g] = makeCanvas(512, 8);
  const r = rand(77);
  for (let x = 0; x < c.width; x++) {
    const a = faint ? 0.15 + r() * 0.2 : 0.35 + r() * 0.6 * (Math.sin(x * 0.05) * 0.5 + 0.5);
    const shade = 180 + Math.floor(r() * 60);
    g.fillStyle = `rgba(${shade},${shade - 15},${shade - 45},${a})`;
    g.fillRect(x, 0, 1, c.height);
  }
  // Cassini division
  if (!faint) g.clearRect(Math.floor(c.width * 0.62), 0, 14, c.height);
  return toTexture(c);
}

// ---------------------------------------------------------------------------
// Scene, kamera, renderer
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 3000);
const HOME_POS = new THREE.Vector3(0, 56, 108);
camera.position.copy(HOME_POS);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 400;

scene.add(new THREE.AmbientLight(0xffffff, 0.12));
const sunLight = new THREE.PointLight(0xfff1d6, 3.2, 0, 0); // decay 0 → terang sampai Neptunus
scene.add(sunLight);

// Bintang
{
  const count = 7000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const r = rand(4242);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1, th = r() * Math.PI * 2, rad = 600 + r() * 900;
    const s = Math.sqrt(1 - u * u);
    pos.set([rad * s * Math.cos(th), rad * u, rad * s * Math.sin(th)], i * 3);
    c.setHSL(0.55 + r() * 0.15, 0.4, 0.75 + r() * 0.25);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.6, vertexColors: true, sizeAttenuation: false })));
}

// Matahari
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(6, 64, 64),
  new THREE.MeshBasicMaterial({ map: sunTexture(1), color: 0xffffff })
);
sun.userData = { info: SUN_INFO };
scene.add(sun);

const glow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTexture("rgba(255,230,160,1)", "rgba(255,140,30,0.55)"),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  })
);
glow.scale.set(34, 34, 1);
scene.add(glow);

// Sabuk asteroid
const belt = (() => {
  const count = 2200;
  const pos = new Float32Array(count * 3);
  const r = rand(999);
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, d = 28 + r() * 5;
    pos.set([Math.cos(a) * d, (r() - 0.5) * 1.2, Math.sin(a) * d], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.18, color: 0x9c8f80 }));
  scene.add(pts);
  return pts;
})();

// Planet
const labelsEl = document.getElementById("labels");
const clickable = [sun];
const bodies = []; // { data, pivot, mesh, clouds?, moonPivot?, label, orbitLine }
const orbitLines = [];

PLANETS.forEach((p, i) => {
  let map;
  if (p.texture.type === "rocky") map = rockyTexture(p.texture, 10 + i);
  else if (p.texture.type === "gas") map = gasTexture(p.texture, 10 + i);
  else map = earthTexture(10 + i);

  // Bidang orbit (miring untuk Pluto)
  const orbitPlane = new THREE.Object3D();
  orbitPlane.rotation.x = THREE.MathUtils.degToRad(p.inclination || 0);
  scene.add(orbitPlane);

  const pivot = new THREE.Object3D(); // berputar = revolusi
  pivot.rotation.y = i * 2.39996 + 0.7; // sudut emas → posisi awal planet menyebar
  orbitPlane.add(pivot);

  const holder = new THREE.Object3D(); // posisi planet + kemiringan sumbu
  holder.position.x = p.distance;
  holder.rotation.z = THREE.MathUtils.degToRad(p.tilt);
  pivot.add(holder);

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(p.radius, 48, 48),
    new THREE.MeshStandardMaterial({ map, roughness: 0.95, metalness: 0 })
  );
  mesh.userData = { info: p };
  holder.add(mesh);
  clickable.push(mesh);

  const body = { data: p, pivot, holder, mesh };

  if (p.name === "Bumi") {
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(p.radius * 1.03, 48, 48),
      new THREE.MeshStandardMaterial({ map: cloudTexture(3), transparent: true, depthWrite: false })
    );
    holder.add(clouds);
    body.clouds = clouds;
    const atmo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture("rgba(120,180,255,0.0)", "rgba(90,160,255,0.35)"),
        blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
      })
    );
    atmo.scale.set(3.4, 3.4, 1);
    holder.add(atmo);
  }

  if (p.moon) {
    const moonPivot = new THREE.Object3D();
    holder.add(moonPivot);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(p.moon.radius, 32, 32),
      new THREE.MeshStandardMaterial({ map: rockyTexture({ base: "#a9a9a9", spots: ["#7d7d7d", "#cfcfcf"] }, 88), roughness: 1 })
    );
    moon.position.x = p.moon.distance;
    moonPivot.add(moon);
    body.moonPivot = moonPivot;
  }

  if (p.ring) {
    const geo = new THREE.RingGeometry(p.ring.inner, p.ring.outer, 128, 1);
    // UV radial agar tekstur cincin terbaca dari dalam ke luar
    const posAttr = geo.attributes.position, uv = geo.attributes.uv, v = new THREE.Vector3();
    for (let k = 0; k < posAttr.count; k++) {
      v.fromBufferAttribute(posAttr, k);
      uv.setXY(k, (v.length() - p.ring.inner) / (p.ring.outer - p.ring.inner), 0.5);
    }
    const ring = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: ringTexture(p.ring.faint), side: THREE.DoubleSide, transparent: true, depthWrite: false, roughness: 1 })
    );
    ring.rotation.x = -Math.PI / 2;
    holder.add(ring);
  }

  // Garis orbit
  const pts = [];
  for (let k = 0; k <= 256; k++) {
    const a = (k / 256) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * p.distance, 0, Math.sin(a) * p.distance));
  }
  const orbit = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: p.inclination ? 0xb08fd8 : 0x6f7fbf, transparent: true, opacity: 0.28 })
  );
  orbitPlane.add(orbit);
  orbitLines.push(orbit);

  // Label HTML
  const label = document.createElement("div");
  label.className = "label";
  label.textContent = p.name;
  label.addEventListener("click", () => focusOn(mesh));
  labelsEl.appendChild(label);
  body.label = label;

  bodies.push(body);
});

const sunLabel = document.createElement("div");
sunLabel.className = "label";
sunLabel.textContent = "Matahari";
sunLabel.addEventListener("click", () => focusOn(sun));
labelsEl.appendChild(sunLabel);

// ---------------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------------
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let speed = reducedMotion ? 0.3 : 1;
let paused = false;
let showLabels = true;
let focused = null; // mesh yang diikuti kamera

const speedInput = document.getElementById("speed");
const speedVal = document.getElementById("speed-val");
speedInput.value = speed;
speedVal.textContent = speed.toFixed(1) + "×";
speedInput.addEventListener("input", () => {
  speed = parseFloat(speedInput.value);
  speedVal.textContent = speed.toFixed(1) + "×";
});

const pauseBtn = document.getElementById("btn-pause");
pauseBtn.addEventListener("click", () => {
  paused = !paused;
  pauseBtn.textContent = paused ? "▶ Lanjut" : "⏸ Jeda";
});

document.getElementById("toggle-orbits").addEventListener("change", (e) => {
  orbitLines.forEach((l) => (l.visible = e.target.checked));
});
document.getElementById("toggle-labels").addEventListener("change", (e) => {
  showLabels = e.target.checked;
});

const infoEl = document.getElementById("info");
const infoName = document.getElementById("info-name");
const infoDesc = document.getElementById("info-desc");
const infoFacts = document.getElementById("info-facts");

function showInfo(info) {
  infoName.textContent = info.name;
  infoDesc.textContent = info.desc;
  infoFacts.innerHTML = "";
  for (const [k, v] of Object.entries(info.facts)) {
    const dt = document.createElement("dt");
    dt.textContent = k;
    const dd = document.createElement("dd");
    dd.textContent = v;
    infoFacts.append(dt, dd);
  }
  infoEl.classList.remove("hidden");
}

function resetCamera() {
  focused = null;
  infoEl.classList.add("hidden");
  flyTo(HOME_POS.clone(), new THREE.Vector3(0, 0, 0));
}
document.getElementById("info-close").addEventListener("click", resetCamera);
document.getElementById("btn-reset").addEventListener("click", resetCamera);

// Animasi kamera halus
let fly = null; // { fromPos, toPos, fromTarget, toTarget, t }
function flyTo(toPos, toTarget) {
  fly = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget, t: 0 };
}

const tmp = new THREE.Vector3();
function focusOn(mesh) {
  focused = mesh;
  showInfo(mesh.userData.info);
  mesh.getWorldPosition(tmp);
  const r = mesh.geometry.parameters.radius;
  const dir = camera.position.clone().sub(tmp).normalize();
  flyTo(tmp.clone().add(dir.multiplyScalar(r * 6 + 4)).add(new THREE.Vector3(0, r * 2, 0)), tmp.clone());
}

// Klik planet
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener("pointerdown", (e) => (downAt = [e.clientX, e.clientY]));
renderer.domElement.addEventListener("pointerup", (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; // seret, bukan klik
  pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(clickable, false)[0];
  if (hit) focusOn(hit.object);
});
renderer.domElement.addEventListener("pointermove", (e) => {
  pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  renderer.domElement.style.cursor = raycaster.intersectObjects(clickable, false).length ? "pointer" : "grab";
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------------------------------------------------------
// Loop animasi
// ---------------------------------------------------------------------------
const clock = new THREE.Clock();
const screenPos = new THREE.Vector3();
const prevFocusPos = new THREE.Vector3();

function placeLabel(el, obj, offsetR) {
  obj.getWorldPosition(screenPos);
  screenPos.y += offsetR;
  screenPos.project(camera);
  const visible = showLabels && screenPos.z < 1;
  el.classList.toggle("hide", !visible);
  if (visible) {
    el.style.left = ((screenPos.x + 1) / 2) * window.innerWidth + "px";
    el.style.top = ((1 - screenPos.y) / 2) * window.innerHeight + "px";
  }
}

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const days = paused ? 0 : dt * DAYS_PER_SECOND * speed;

  if (focused) focused.getWorldPosition(prevFocusPos);

  sun.rotation.y += days * (2 * Math.PI / 27);
  belt.rotation.y += days * (2 * Math.PI / 1600);

  for (const b of bodies) {
    b.pivot.rotation.y += days * (2 * Math.PI / b.data.period);
    // rotasi harian diperlambat agar tetap terlihat nyaman
    b.mesh.rotation.y += days * (2 * Math.PI / (Math.abs(b.data.rotation) * 8)) * Math.sign(b.data.rotation);
    if (b.clouds) b.clouds.rotation.y += days * (2 * Math.PI / 10);
    if (b.moonPivot) b.moonPivot.rotation.y += days * (2 * Math.PI / b.data.moon.period);
    placeLabel(b.label, b.mesh, b.data.radius * 1.2);
  }
  placeLabel(sunLabel, sun, 7);

  // Kamera mengikuti planet yang dipilih
  if (focused && !fly) {
    focused.getWorldPosition(tmp);
    const delta = tmp.clone().sub(prevFocusPos);
    camera.position.add(delta);
    controls.target.add(delta);
  }

  if (fly) {
    fly.t = Math.min(fly.t + dt / 1.4, 1);
    const k = fly.t < 0.5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2; // easeInOutCubic
    let toPos = fly.toPos, toTarget = fly.toTarget;
    if (focused) {
      // target bergerak selama terbang: ikuti posisi terkini
      focused.getWorldPosition(tmp);
      const drift = tmp.clone().sub(fly.toTarget);
      toPos = fly.toPos.clone().add(drift);
      toTarget = tmp.clone();
    }
    camera.position.lerpVectors(fly.fromPos, toPos, k);
    controls.target.lerpVectors(fly.fromTarget, toTarget, k);
    if (fly.t >= 1) fly = null;
  }

  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
document.getElementById("loading").classList.add("done");
