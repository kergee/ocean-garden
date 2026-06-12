import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PLANT_SPECIES, REGION_BOX, TYPE_SHAPE, FOLIAGE_GREENS, BLOOM_CHANCE } from "./data/plants.js";

const DEG = Math.PI / 180;
const EARTH_R = 1.0;
const PLANT_R = 0.015; // base radius of a plant clump

/* radial-gradient sprite texture (for nebula / glows) */
function makeRadialTexture(stops) {
  const s = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = s;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  const step = 1 / (stops.length - 1);
  stops.forEach((c, i) => g.addColorStop(i * step, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ============================================================
 * Quality presets (plant count)
 * ========================================================== */
const QUALITY = { low: 8000, medium: 14425, high: 20000 };
let plantCount = QUALITY.medium;

/* ============================================================
 * Renderer / Scene / Camera
 * ========================================================== */
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04050a);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0.4, 0.7, 3.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 1.45;
controls.maxDistance = 6;
controls.rotateSpeed = 0.6;
controls.zoomSpeed = 0.7;

/* world group holds earth + plants + aurora so they spin together */
const world = new THREE.Group();
scene.add(world);

/* ============================================================
 * Lights
 * ========================================================== */
const sun = new THREE.DirectionalLight(0xfff4e6, 1.35);
sun.position.set(5, 2.5, 4);
scene.add(sun);
const ambient = new THREE.AmbientLight(0x8a98c0, 1.0);
scene.add(ambient);
const fill = new THREE.DirectionalLight(0xaaccff, 0.7); // camera-side fill so the facing hemisphere always reads
scene.add(fill);

/* ============================================================
 * Starfield + nebula glow
 * ========================================================== */
let stars;
function buildStars() {
  const n = 2800;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = 18 + Math.random() * 30;
    const u = Math.random(), v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const t = Math.random();
    c.setHSL(0.55 + t * 0.12, 0.5, 0.6 + Math.random() * 0.35);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: 0.09, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false });
  stars = new THREE.Points(g, m);
  scene.add(stars);
}
buildStars();

// faint purple nebula billboard far behind
(function nebula() {
  const tex = makeRadialTexture(["rgba(120,90,200,0.30)", "rgba(60,40,120,0.10)", "rgba(0,0,0,0)"]);
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m);
  s.scale.set(48, 48, 1);
  s.position.set(-12, 6, -22);
  scene.add(s);
})();

/* ============================================================
 * Earth + atmosphere + clouds
 * ========================================================== */
const texLoader = new THREE.TextureLoader();
let earthMesh, cloudMesh, atmosMesh;

function buildEarth(colorTex) {
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(EARTH_R, 96, 96);
  const mat = new THREE.MeshStandardMaterial({
    map: colorTex,
    roughness: 0.95,
    metalness: 0.0,
    color: new THREE.Color(0x9aa1b2), // dim, dark oceans so the garden pops
  });
  earthMesh = new THREE.Mesh(geo, mat);
  world.add(earthMesh);

  // atmosphere fresnel shell
  const atmGeo = new THREE.SphereGeometry(EARTH_R * 1.025, 64, 64);
  const atmMat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { glowColor: { value: new THREE.Color(0x6fb6ff) } },
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `varying vec3 vN; uniform vec3 glowColor; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(glowColor, clamp(i,0.0,1.0)); }`,
  });
  atmosMesh = new THREE.Mesh(atmGeo, atmMat);
  world.add(atmosMesh);
}

function buildClouds(cloudTex) {
  const geo = new THREE.SphereGeometry(EARTH_R * 1.012, 64, 64);
  const mat = new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0.45, depthWrite: false });
  cloudMesh = new THREE.Mesh(geo, mat);
  cloudMesh.visible = false;
  world.add(cloudMesh);
}

/* ============================================================
 * Land mask sampling
 * ========================================================== */
let maskData = null, maskW = 0, maskH = 0;
function loadMask(img) {
  maskW = 1024; maskH = 512;
  const cv = document.createElement("canvas");
  cv.width = maskW; cv.height = maskH;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, maskW, maskH);
  maskData = ctx.getImageData(0, 0, maskW, maskH).data;
}
// spec map: land = dark, ocean = bright
function isLand(lat, lon) {
  const u = (lon + 180) / 360;
  const v = (90 - lat) / 180;
  const px = Math.min(maskW - 1, Math.max(0, Math.floor(u * maskW)));
  const py = Math.min(maskH - 1, Math.max(0, Math.floor(v * maskH)));
  const idx = (py * maskW + px) * 4;
  return maskData[idx] < 110;
}

function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * DEG;
  const theta = (lon + 180) * DEG;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta)
  );
}

/* ============================================================
 * Plants (InstancedMesh)
 * ========================================================== */
let plants;              // InstancedMesh
let pData = [];          // per-instance metadata
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);

// a small plant clump: a rounded canopy + grass blades fanning up, so the globe
// reads as fuzzy vegetation (grassy close-up, furry limb silhouette)
function makePlantGeometry() {
  const parts = [];
  const dome = new THREE.IcosahedronGeometry(PLANT_R * 0.64, 1);
  dome.scale(1, 0.9, 1);
  dome.translate(0, PLANT_R * 0.42, 0);
  parts.push(dome);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const blade = new THREE.ConeGeometry(PLANT_R * 0.1, PLANT_R * 1.5, 3, 1);
    blade.translate(0, PLANT_R * 0.75, 0);          // grow from base
    blade.scale(1, 0.7 + Math.random() * 0.7, 1);   // vary blade length
    blade.rotateZ(0.12 + Math.random() * 0.5);      // tilt out from vertical
    blade.rotateY((i / n) * Math.PI * 2 + Math.random() * 0.9);
    parts.push(blade.toNonIndexed()); // cones are indexed; dome is not — unify before merge
  }
  const top = new THREE.ConeGeometry(PLANT_R * 0.11, PLANT_R * 1.95, 3, 1);
  top.translate(0, PLANT_R * 0.98, 0);
  parts.push(top.toNonIndexed());
  return mergeGeometries(parts);
}

function buildPlants() {
  const baseGeo = makePlantGeometry(); // rounded canopy + grass blades
  // NB: no vertexColors — per-instance colour comes from instanceColor (USE_INSTANCING_COLOR).
  // Setting vertexColors:true would make the shader multiply by a missing `color` attribute → black.
  const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1.0, metalness: 0.0 });
  // self-illuminate each instance with a fraction of its own colour so flowers stay vivid in shadow
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uEmissiveBoost = { value: 0.32 };
    shader.fragmentShader =
      "uniform float uEmissiveBoost;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * uEmissiveBoost;"
      );
  };
  plants = new THREE.InstancedMesh(baseGeo, mat, plantCount);
  plants.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pData = new Array(plantCount);

  const regionKeys = Object.keys(REGION_BOX);
  let placed = 0, guard = 0;
  while (placed < plantCount && guard < plantCount * 30) {
    guard++;
    const sp = PLANT_SPECIES[(Math.random() * PLANT_SPECIES.length) | 0];
    const region = sp.regions[(Math.random() * sp.regions.length) | 0];
    const box = REGION_BOX[region];
    if (!box) continue;
    // sample a land coordinate within this region's box
    let lat, lon, found = false;
    for (let t = 0; t < 14; t++) {
      lat = box[0] + Math.random() * (box[1] - box[0]);
      lon = box[2] + Math.random() * (box[3] - box[2]);
      if (isLand(lat, lon)) { found = true; break; }
    }
    if (!found) continue;

    const shape = TYPE_SHAPE[sp.type] || { h: 1, r: 1 };
    const sizeJ = 0.7 + Math.random() * 0.7;          // per-plant size jitter
    const scaleR = shape.r * sizeJ;
    const scaleH = shape.h * sizeJ;
    const alt = Math.round(sp.alt[0] + Math.random() * (sp.alt[1] - sp.alt[0]));

    const normal = latLonToVec3(lat, lon, 1).normalize();
    const pos = normal.clone().multiplyScalar(EARTH_R - PLANT_R * 0.1); // base planted at surface

    // align up→surface normal, plus a random spin so blade fans vary
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, normal)
      .multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.random() * Math.PI * 2));
    const baseScale = new THREE.Vector3(scaleR, scaleH, scaleR);

    dummy.position.copy(pos);
    dummy.quaternion.copy(quat);
    dummy.scale.copy(baseScale);
    dummy.updateMatrix();
    plants.setMatrixAt(placed, dummy.matrix);

    // colour: mostly green foliage, with the species' flower colour as an accent (a "green garden")
    const bloom = Math.random() < (BLOOM_CHANCE[sp.type] ?? 0.3);
    tmpColor.set(bloom ? sp.color : FOLIAGE_GREENS[(Math.random() * FOLIAGE_GREENS.length) | 0]);
    const hsl = {}; tmpColor.getHSL(hsl);
    const lJit = bloom ? 0.12 : 0.16; // greens get a touch more variation for grassy texture
    tmpColor.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + (Math.random() - 0.5) * lJit, 0.16, 0.86));
    plants.setColorAt(placed, tmpColor);

    pData[placed] = { sp, region, lat, lon, alt, pos, quat, baseScale };
    placed++;
  }

  // trim to actually placed
  plants.count = placed;
  plants.instanceMatrix.needsUpdate = true;
  if (plants.instanceColor) plants.instanceColor.needsUpdate = true;
  world.add(plants);

  totalPlaced = placed;
  document.getElementById("stat-species").textContent = PLANT_SPECIES.length;
  applyFilters();
}

/* ============================================================
 * Filtering
 * ========================================================== */
let totalPlaced = 0;
const filterState = { region: "全球", type: "全部", climate: "全部", maxAlt: 6000 };
let sizeFactor = 1.0;
const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

function matches(d) {
  if (filterState.region !== "全球" && d.region !== filterState.region) return false;
  if (filterState.type !== "全部" && d.sp.type !== filterState.type) return false;
  if (filterState.climate !== "全部" && d.sp.climate !== filterState.climate) return false;
  if (d.alt > filterState.maxAlt) return false;
  return true;
}

function applyFilters() {
  if (!plants) return;
  let visible = 0;
  for (let i = 0; i < totalPlaced; i++) {
    const d = pData[i];
    if (matches(d)) {
      dummy.position.copy(d.pos);
      dummy.quaternion.copy(d.quat);
      dummy.scale.set(d.baseScale.x * sizeFactor, d.baseScale.y * sizeFactor, d.baseScale.z * sizeFactor);
      dummy.updateMatrix();
      plants.setMatrixAt(i, dummy.matrix);
      visible++;
    } else {
      plants.setMatrixAt(i, zeroMatrix);
    }
  }
  plants.instanceMatrix.needsUpdate = true;
  document.getElementById("stat-visible").textContent = visible;
  // hide a tooltip whose plant is no longer visible
  if (lastHoverId >= 0 && pData[lastHoverId] && !matches(pData[lastHoverId])) hideTooltip();
}

/* ============================================================
 * Aurora curtains at the poles
 * ========================================================== */
const auroraGroup = new THREE.Group();
world.add(auroraGroup);
const auroraMat = new THREE.ShaderMaterial({
  transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uTopColor: { value: new THREE.Color(0x9b6aff) }, uBotColor: { value: new THREE.Color(0x3affb0) } },
  vertexShader: `
    varying vec2 vUv; uniform float uTime;
    void main(){
      vUv = uv;
      vec3 p = position;
      float wave = sin(uv.x*22.0 + uTime*1.6)*0.5 + sin(uv.x*9.0 - uTime*1.1)*0.5;
      p += normal * wave * 0.04 * uv.y;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
    }`,
  fragmentShader: `
    varying vec2 vUv; uniform float uTime; uniform vec3 uTopColor; uniform vec3 uBotColor;
    void main(){
      float curtain = 0.5 + 0.5*sin(vUv.x*40.0 + uTime*2.0 + sin(vUv.x*7.0)*3.0);
      curtain = pow(curtain, 1.5);
      float vfade = smoothstep(0.0,0.28,vUv.y) * (1.0 - smoothstep(0.5,1.0,vUv.y));
      vec3 col = mix(uBotColor, uTopColor, vUv.y);
      float a = vfade * (0.16 + 0.4*curtain);
      gl_FragColor = vec4(col, a);
    }`,
});

function buildAurora() {
  const make = (poleY, flip) => {
    const geo = new THREE.CylinderGeometry(EARTH_R * 0.56, EARTH_R * 0.34, EARTH_R * 0.52, 96, 8, true);
    const m = new THREE.Mesh(geo, auroraMat);
    m.position.y = poleY;
    m.scale.y = flip ? -1 : 1;
    return m;
  };
  auroraGroup.add(make(EARTH_R * 0.92, false));
  auroraGroup.add(make(-EARTH_R * 0.92, true));
}

/* ============================================================
 * Weather particles
 * ========================================================== */
let weather = null;          // current type or null
let weatherPoints = null, weatherVel = null;
const WCFG = {
  "雨": { count: 1400, color: 0x9fd0ff, size: 0.02, vy: -0.06, vx: 0.004, opacity: 0.6 },
  "雪": { count: 900, color: 0xffffff, size: 0.03, vy: -0.018, vx: 0.01, opacity: 0.85 },
  "风": { count: 700, color: 0xcfe6ff, size: 0.018, vy: -0.005, vx: 0.07, opacity: 0.45 },
  "沙": { count: 1100, color: 0xe0b070, size: 0.022, vy: -0.01, vx: 0.05, opacity: 0.5 },
};
function buildWeather(type) {
  clearWeather();
  if (!type) return;
  const cfg = WCFG[type];
  const n = cfg.count;
  const pos = new Float32Array(n * 3);
  weatherVel = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 4.2;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    weatherVel[i * 3] = cfg.vx * (0.5 + Math.random());
    weatherVel[i * 3 + 1] = cfg.vy * (0.6 + Math.random() * 0.8);
    weatherVel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: cfg.color, size: cfg.size, transparent: true, opacity: cfg.opacity, depthWrite: false });
  weatherPoints = new THREE.Points(g, m);
  scene.add(weatherPoints);
}
function clearWeather() {
  if (weatherPoints) { scene.remove(weatherPoints); weatherPoints.geometry.dispose(); weatherPoints.material.dispose(); weatherPoints = null; weatherVel = null; }
}
function stepWeather() {
  if (!weatherPoints) return;
  const p = weatherPoints.geometry.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    p[i] += weatherVel[i];
    p[i + 1] += weatherVel[i + 1];
    p[i + 2] += weatherVel[i + 2];
    if (p[i + 1] < -2.1) { p[i + 1] = 2.1; p[i] = (Math.random() - 0.5) * 4.2; }
    if (p[i] > 2.2) p[i] = -2.2; if (p[i] < -2.2) p[i] = 2.2;
  }
  weatherPoints.geometry.attributes.position.needsUpdate = true;
}

/* ============================================================
 * Hover picking / tooltip
 * ========================================================== */
const raycaster = new THREE.Raycaster();
raycaster.params.Mesh = raycaster.params.Mesh || {};
const pointer = new THREE.Vector2();
let pointerActive = false, pointerMoved = false, lastHoverId = -1;
const tooltip = document.getElementById("tooltip");

window.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  tooltip.style.left = Math.min(e.clientX + 16, window.innerWidth - 300) + "px";
  tooltip.style.top = Math.min(e.clientY + 16, window.innerHeight - 160) + "px";
  pointerActive = true; pointerMoved = true;
});
window.addEventListener("pointerleave", () => { pointerActive = false; hideTooltip(); });

function hideTooltip() { tooltip.classList.add("hidden"); canvas.style.cursor = "grab"; lastHoverId = -1; }

const _localHit = new THREE.Vector3();
const PICK_R2 = 0.04 * 0.04; // pick radius² (world units) around the cursor's point on the globe
function doPick() {
  if (!plants || !earthMesh || !pointerActive || !pointerMoved) return;
  pointerMoved = false;
  raycaster.setFromCamera(pointer, camera);
  // raycast the solid globe, then snap to the nearest visible plant — robust for tiny tufts
  const hit = raycaster.intersectObject(earthMesh, false)[0];
  if (!hit) { if (lastHoverId !== -1) hideTooltip(); return; }
  _localHit.copy(hit.point); world.worldToLocal(_localHit);
  let best = -1, bestD = PICK_R2;
  for (let i = 0; i < totalPlaced; i++) {
    const d = pData[i];
    if (!matches(d)) continue;
    const dd = d.pos.distanceToSquared(_localHit);
    if (dd < bestD) { bestD = dd; best = i; }
  }
  if (best === -1) { if (lastHoverId !== -1) hideTooltip(); return; }
  if (best === lastHoverId) return;
  lastHoverId = best;
  const d = pData[best];
  tooltip.querySelector(".tt-name").textContent = d.sp.name;
  tooltip.querySelector(".tt-latin").textContent = d.sp.latin;
  tooltip.querySelector(".tt-desc").textContent = d.sp.desc;
  tooltip.querySelector(".tt-alt").textContent = "海拔 " + d.alt + " m";
  tooltip.querySelector(".tt-region").textContent = d.region;
  tooltip.querySelector(".tt-climate").textContent = d.sp.climate + " · " + d.sp.type;
  tooltip.classList.remove("hidden");
  canvas.style.cursor = "pointer";
}

/* ============================================================
 * UI wiring
 * ========================================================== */
// region segmented control
document.getElementById("seg-region").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  document.querySelectorAll("#seg-region button").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  filterState.region = b.dataset.region;
  flyToRegion(b.dataset.region);
  applyFilters();
});
document.getElementById("sel-type").addEventListener("change", (e) => { filterState.type = e.target.value; applyFilters(); });
document.getElementById("sel-climate").addEventListener("change", (e) => { filterState.climate = e.target.value; applyFilters(); });

const rngAlt = document.getElementById("rng-alt"), valAlt = document.getElementById("val-alt");
rngAlt.addEventListener("input", (e) => {
  const v = +e.target.value;
  filterState.maxAlt = v;
  valAlt.textContent = v >= 6000 ? "全部" : "≤" + v + "m";
  scheduleFilter();
});
const rngSize = document.getElementById("rng-size"), valSize = document.getElementById("val-size");
rngSize.addEventListener("input", (e) => {
  sizeFactor = +e.target.value;
  valSize.textContent = sizeFactor.toFixed(1);
  scheduleFilter();
});
let filterPending = false;
function scheduleFilter() { if (filterPending) return; filterPending = true; requestAnimationFrame(() => { filterPending = false; applyFilters(); }); }

// toggles
let autoRotate = true, auroraOn = true, realtime = false;
document.getElementById("chk-rotate").addEventListener("change", (e) => { autoRotate = e.target.checked; });
document.getElementById("chk-aurora").addEventListener("change", (e) => { auroraOn = e.target.checked; auroraGroup.visible = auroraOn; });
document.getElementById("chk-realtime").addEventListener("change", (e) => { realtime = e.target.checked; if (!realtime) sun.position.set(5, 2.5, 4); });

// weather buttons
document.getElementById("weather").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  let w = b.dataset.w;
  if (w === "随机") { const ks = Object.keys(WCFG); w = ks[(Math.random() * ks.length) | 0]; }
  const btns = document.querySelectorAll("#weather button");
  if (weather === w) { weather = null; buildWeather(null); btns.forEach((x) => x.classList.remove("active")); return; }
  weather = w;
  btns.forEach((x) => x.classList.toggle("active", x.dataset.w === w));
  buildWeather(w);
});

// settings popover
const pop = document.getElementById("settings-pop");
document.getElementById("btn-settings").addEventListener("click", (e) => { e.stopPropagation(); pop.classList.toggle("hidden"); });
document.addEventListener("click", (e) => { if (!pop.contains(e.target) && e.target.id !== "btn-settings") pop.classList.add("hidden"); });
document.getElementById("opt-atmos").addEventListener("change", (e) => { if (atmosMesh) atmosMesh.visible = e.target.checked; });
document.getElementById("opt-stars").addEventListener("change", (e) => { if (stars) stars.visible = e.target.checked; });
document.getElementById("opt-clouds").addEventListener("change", (e) => { if (cloudMesh) cloudMesh.visible = e.target.checked; });
document.getElementById("opt-quality").addEventListener("change", (e) => {
  const target = QUALITY[e.target.value] || QUALITY.medium;
  if (target === plantCount) return;
  plantCount = target;
  world.remove(plants); plants.geometry.dispose(); plants.material.dispose();
  buildPlants();
});

/* camera fly-to for region focus */
const regionFocus = {
  "全球": null,
  "亚洲": [40, 100], "欧洲": [52, 12], "非洲": [2, 22],
  "北美": [44, -100], "南美": [-18, -60], "澳洲": [-26, 134],
};
let flyStart = null, flyTarget = null, flyT = 0;
function flyToRegion(region) {
  const f = regionFocus[region];
  if (!f) { flyTarget = null; return; }
  const dir = latLonToVec3(f[0], f[1], 1).normalize();
  // account for current world rotation so the region faces camera
  dir.applyQuaternion(world.quaternion);
  flyStart = camera.position.clone();
  flyTarget = dir.multiplyScalar(camera.position.length());
  flyT = 0;
}

/* ============================================================
 * Resize
 * ========================================================== */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ============================================================
 * Realtime sun (sub-solar point)
 * ========================================================== */
function updateSun() {
  const now = new Date();
  const utcH = now.getUTCHours() + now.getUTCMinutes() / 60;
  const subLon = -(utcH - 12) * 15;               // degrees
  const dayOfYear = Math.floor((now - new Date(now.getUTCFullYear(), 0, 0)) / 864e5);
  const decl = 23.44 * Math.sin(((360 / 365) * (dayOfYear - 81)) * DEG); // approx declination
  const dir = latLonToVec3(decl, subLon, 1).normalize();
  sun.position.copy(dir.multiplyScalar(8));
}

/* ============================================================
 * Animation loop
 * ========================================================== */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const t = clock.elapsedTime;

  if (autoRotate) world.rotation.y += dt * 0.06;
  if (cloudMesh && cloudMesh.visible) cloudMesh.rotation.y += dt * 0.02;
  auroraMat.uniforms.uTime.value = t;
  if (stars) stars.rotation.y += dt * 0.003;

  // fill light follows camera so the facing side never goes fully black
  fill.position.copy(camera.position);
  if (realtime) updateSun();

  if (flyTarget) {
    flyT = Math.min(1, flyT + dt * 1.1);
    const e = 1 - Math.pow(1 - flyT, 3);
    camera.position.lerpVectors(flyStart, flyTarget, e);
    if (flyT >= 1) flyTarget = null;
  }

  stepWeather();
  doPick();
  controls.update();
  renderer.render(scene, camera);
}

/* ============================================================
 * Boot
 * ========================================================== */
function loadTexture(url) {
  return new Promise((res, rej) => texLoader.load(url, res, undefined, rej));
}
function loadImage(url) {
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
}

async function boot() {
  try {
    const [colorTex, maskImg] = await Promise.all([
      loadTexture("./textures/earth_color.jpg"),
      loadImage("./textures/earth_spec.jpg"),
    ]);
    buildEarth(colorTex);
    loadMask(maskImg);
    buildAurora();
    buildPlants();

    // open on the plant-rich Africa / Europe / Mideast hemisphere
    camera.position.copy(latLonToVec3(20, 32, 1).normalize().multiplyScalar(3.25));
    controls.update();

    // ?still — hold a fixed hero framing (used for screenshots)
    if (new URLSearchParams(location.search).has("still")) {
      autoRotate = false;
      const cb = document.getElementById("chk-rotate"); if (cb) cb.checked = false;
    }

    // clouds load lazily (optional)
    loadTexture("./textures/earth_clouds.png").then(buildClouds).catch(() => {});

    canvas.style.cursor = "grab";
    const loader = document.getElementById("loader");
    loader.classList.add("gone");
    setTimeout(() => loader.remove(), 900);
  } catch (err) {
    console.error("加载失败", err);
    document.querySelector(".loader-text").textContent = "资源加载失败，请检查 textures 目录";
  }
  animate();

  // debug hook (for preview verification)
  window.__G = {
    world, camera, controls, THREE, get plants() { return plants; },
    faceLatLon(lat, lon) {
      autoRotate = false;
      document.getElementById("chk-rotate").checked = false;
      world.rotation.set(0, 0, 0);
      const dir = latLonToVec3(lat, lon, 1).normalize();
      const dist = camera.position.length();
      camera.position.copy(dir.multiplyScalar(dist));
      controls.update();
    },
    stats() {
      const onLand = pData.slice(0, totalPlaced).filter((d) => isLand(d.lat, d.lon)).length;
      return { totalPlaced, onLand, species: PLANT_SPECIES.length };
    },
  };
}
boot();
