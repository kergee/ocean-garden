import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MARINE_SPECIES, OCEAN_REGION_BOX } from "./data/marine.js";

const DEG = Math.PI / 180;
const EARTH_R = 1.0;
const CORAL_R = 0.015;

function makeRadialTexture(stops) {
  const s = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = s;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  const step = 1 / (stops.length - 1);
  stops.forEach((c, i) => g.addColorStop(i * step, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const QUALITY = { low: 9000, medium: 15500, high: 22000 };
let coralCount = QUALITY.medium;

/* ---------- Renderer / Scene / Camera ---------- */
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02070f); // deep-sea navy

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0.4, 0.6, 3.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 1.45;
controls.maxDistance = 6;
controls.rotateSpeed = 0.6;
controls.zoomSpeed = 0.7;

const world = new THREE.Group();
scene.add(world);

/* ---------- Lights (dim, cool, underwater) ---------- */
const sun = new THREE.DirectionalLight(0xdfeeff, 1.05);
sun.position.set(5, 2.5, 4);
scene.add(sun);
const ambient = new THREE.AmbientLight(0x4a6c9a, 1.1);
scene.add(ambient);
const fill = new THREE.DirectionalLight(0x66ccff, 0.75);
scene.add(fill);

/* ---------- Stars + nebula ---------- */
let stars;
(function buildStars() {
  const n = 2600;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const r = 18 + Math.random() * 30, u = Math.random(), v = Math.random();
    const theta = u * Math.PI * 2, phi = Math.acos(2 * v - 1);
    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.cos(phi);
    pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    c.setHSL(0.52 + Math.random() * 0.12, 0.55, 0.6 + Math.random() * 0.3);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.085, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false }));
  scene.add(stars);
})();
(function nebula() {
  const tex = makeRadialTexture(["rgba(40,120,180,0.28)", "rgba(20,60,110,0.10)", "rgba(0,0,0,0)"]);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(50, 50, 1); s.position.set(-12, -4, -22);
  scene.add(s);
})();

/* ---------- Earth (dark, for raycast) + atmosphere ---------- */
const texLoader = new THREE.TextureLoader();
let earthMesh, atmosMesh;
function buildEarth(colorTex) {
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(EARTH_R, 96, 96);
  // warm dim tint: land reads as tan/brown like the reference, oceans stay deep navy
  const mat = new THREE.MeshStandardMaterial({ map: colorTex, roughness: 1.0, metalness: 0.0, color: new THREE.Color(0x97897a) });
  earthMesh = new THREE.Mesh(geo, mat);
  world.add(earthMesh);

  const atmGeo = new THREE.SphereGeometry(EARTH_R * 1.03, 64, 64);
  const atmMat = new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { glowColor: { value: new THREE.Color(0x3ad0ff) } },
    vertexShader: `varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `varying vec3 vN; uniform vec3 glowColor; void main(){ float i=pow(0.7-dot(vN,vec3(0.,0.,1.)),3.0); gl_FragColor=vec4(glowColor, clamp(i,0.0,1.0)); }`,
  });
  atmosMesh = new THREE.Mesh(atmGeo, atmMat);
  world.add(atmosMesh);
}

/* ---------- Ocean mask ---------- */
let maskData = null, maskW = 0, maskH = 0;
function loadMask(img) {
  maskW = 1024; maskH = 512;
  const cv = document.createElement("canvas"); cv.width = maskW; cv.height = maskH;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, maskW, maskH);
  maskData = ctx.getImageData(0, 0, maskW, maskH).data;
}
function isLand(lat, lon) {
  const u = (lon + 180) / 360, v = (90 - lat) / 180;
  const px = Math.min(maskW - 1, Math.max(0, Math.floor(u * maskW)));
  const py = Math.min(maskH - 1, Math.max(0, Math.floor(v * maskH)));
  return maskData[(py * maskW + px) * 4] < 110;
}
const isOcean = (lat, lon) => !isLand(lat, lon);

function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * DEG, theta = (lon + 180) * DEG;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta)
  );
}

/* ---------- Coral / marine clumps (InstancedMesh) ---------- */
let corals, coralShader = null;
let cData = [];
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);

function makeCoralGeometry() {
  const parts = [];
  const dome = new THREE.IcosahedronGeometry(CORAL_R * 0.6, 1);
  dome.scale(1, 0.85, 1); dome.translate(0, CORAL_R * 0.38, 0);
  parts.push(dome);
  const n = 6;
  for (let i = 0; i < n; i++) {
    const arm = new THREE.ConeGeometry(CORAL_R * 0.11, CORAL_R * 1.6, 3, 1);
    arm.translate(0, CORAL_R * 0.8, 0);
    arm.scale(1, 0.7 + Math.random() * 0.8, 1);
    arm.rotateZ(0.15 + Math.random() * 0.55);
    arm.rotateY((i / n) * Math.PI * 2 + Math.random());
    parts.push(arm.toNonIndexed());
  }
  const top = new THREE.ConeGeometry(CORAL_R * 0.12, CORAL_R * 2.0, 3, 1);
  top.translate(0, CORAL_R * 1.0, 0);
  parts.push(top.toNonIndexed());
  return mergeGeometries(parts);
}

function buildCorals() {
  const baseGeo = makeCoralGeometry();
  const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.95, metalness: 0.0 });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uEmissiveBoost = { value: 0.42 }; // coral glow
    coralShader = shader;
    shader.fragmentShader = "uniform float uEmissiveBoost;\n" +
      shader.fragmentShader.replace("#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * uEmissiveBoost;");
  };
  corals = new THREE.InstancedMesh(baseGeo, mat, coralCount);
  corals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cData = new Array(coralCount);

  let placed = 0, guard = 0;
  while (placed < coralCount && guard < coralCount * 30) {
    guard++;
    const sp = MARINE_SPECIES[(Math.random() * MARINE_SPECIES.length) | 0];
    const region = sp.regions[(Math.random() * sp.regions.length) | 0];
    const box = OCEAN_REGION_BOX[region];
    if (!box) continue;
    let lat, lon, found = false;
    for (let t = 0; t < 16; t++) {
      lat = box[0] + Math.random() * (box[1] - box[0]);
      lon = box[2] + Math.random() * (box[3] - box[2]);
      if (lon > 180) lon -= 360;                 // 澳洲II wraps the date line
      if (isOcean(lat, lon)) { found = true; break; }
    }
    if (!found) continue;

    const sizeJ = 0.65 + Math.random() * 0.8;
    const tall = sp.category === "海洋" ? 1.5 : sp.category === "花卉" ? 0.85 : 1.1; // kelp tall, anemone low
    const scaleR = sizeJ * (sp.category === "珊瑚" ? 1.0 : 0.9);
    const scaleH = sizeJ * tall;
    const depth = Math.round(sp.depth[0] + Math.random() * (sp.depth[1] - sp.depth[0]));

    const normal = latLonToVec3(lat, lon, 1).normalize();
    const pos = normal.clone().multiplyScalar(EARTH_R - CORAL_R * 0.1);
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, normal)
      .multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.random() * Math.PI * 2));
    const baseScale = new THREE.Vector3(scaleR, scaleH, scaleR);

    dummy.position.copy(pos); dummy.quaternion.copy(quat); dummy.scale.copy(baseScale);
    dummy.updateMatrix(); corals.setMatrixAt(placed, dummy.matrix);

    tmpColor.set(sp.color);
    const hsl = {}; tmpColor.getHSL(hsl);
    tmpColor.setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l + (Math.random() - 0.5) * 0.14, 0.18, 0.88));
    corals.setColorAt(placed, tmpColor);

    cData[placed] = { sp, region, lat, lon, depth, pos, quat, baseScale };
    placed++;
  }
  corals.count = placed;
  corals.instanceMatrix.needsUpdate = true;
  if (corals.instanceColor) corals.instanceColor.needsUpdate = true;
  world.add(corals);

  totalPlaced = placed;
  document.getElementById("stat-species").textContent = MARINE_SPECIES.length;
  applyFilters();
}

/* ---------- Filtering ---------- */
let totalPlaced = 0;
const filterState = { region: "全球", category: "全部" };
let sizeFactor = 1.0;
const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

function matches(d) {
  if (filterState.region !== "全球" && d.region !== filterState.region) return false;
  if (filterState.category !== "全部" && d.sp.category !== filterState.category) return false;
  return true;
}
function applyFilters() {
  if (!corals) return;
  let marine = 0, coral = 0, flower = 0;
  for (let i = 0; i < totalPlaced; i++) {
    const d = cData[i];
    if (matches(d)) {
      dummy.position.copy(d.pos); dummy.quaternion.copy(d.quat);
      dummy.scale.set(d.baseScale.x * sizeFactor, d.baseScale.y * sizeFactor, d.baseScale.z * sizeFactor);
      dummy.updateMatrix(); corals.setMatrixAt(i, dummy.matrix);
      if (d.sp.category === "珊瑚") coral++;
      else if (d.sp.category === "海洋") marine++;
      else flower++;
    } else {
      corals.setMatrixAt(i, zeroMatrix);
    }
  }
  corals.instanceMatrix.needsUpdate = true;
  document.getElementById("stat-marine").textContent = marine;
  document.getElementById("stat-coral").textContent = coral;
  document.getElementById("stat-flower").textContent = flower;
  if (lastHoverId >= 0 && cData[lastHoverId] && !matches(cData[lastHoverId])) hideTooltip();
}

/* ---------- Aurora (reused) ---------- */
const auroraGroup = new THREE.Group(); world.add(auroraGroup);
const auroraMat = new THREE.ShaderMaterial({
  transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uTopColor: { value: new THREE.Color(0x6ad0ff) }, uBotColor: { value: new THREE.Color(0x3affc0) } },
  vertexShader: `varying vec2 vUv; uniform float uTime;
    void main(){ vUv=uv; vec3 p=position;
      float wave=sin(uv.x*22.0+uTime*1.6)*0.5+sin(uv.x*9.0-uTime*1.1)*0.5;
      p+=normal*wave*0.04*uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);} `,
  fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec3 uTopColor; uniform vec3 uBotColor;
    void main(){ float curtain=0.5+0.5*sin(vUv.x*40.0+uTime*2.0+sin(vUv.x*7.0)*3.0); curtain=pow(curtain,1.5);
      float vfade=smoothstep(0.0,0.28,vUv.y)*(1.0-smoothstep(0.5,1.0,vUv.y));
      vec3 col=mix(uBotColor,uTopColor,vUv.y); gl_FragColor=vec4(col, vfade*(0.16+0.4*curtain)); }`,
});
function buildAurora() {
  const make = (poleY, flip) => {
    const geo = new THREE.CylinderGeometry(EARTH_R * 0.56, EARTH_R * 0.34, EARTH_R * 0.52, 96, 8, true);
    const m = new THREE.Mesh(geo, auroraMat); m.position.y = poleY; m.scale.y = flip ? -1 : 1; return m;
  };
  auroraGroup.add(make(EARTH_R * 0.92, false));
  auroraGroup.add(make(-EARTH_R * 0.92, true));
}

/* ---------- Ocean currents (flowing streamlines) ---------- */
let currents = null, currentMat = null;
function headingAt(lat, lon) {
  return Math.PI * (0.5
    + 0.55 * Math.sin(lat * 0.05 + lon * 0.018)
    + 0.40 * Math.sin(lon * 0.032 - 1.1)
    + 0.20 * Math.sin(lat * 0.085 + 2.0));
}
function buildCurrents() {
  const LINES = 320, STEPS = 70, dStep = 1.5;
  const pos = [], dist = [], seed = [];
  for (let l = 0; l < LINES; l++) {
    let lat, lon, ok = false;
    for (let t = 0; t < 24; t++) { lat = -72 + Math.random() * 144; lon = -180 + Math.random() * 360; if (isOcean(lat, lon)) { ok = true; break; } }
    if (!ok) continue;
    const sd = Math.random();
    const pts = [];
    let cl = lat, cn = lon;
    for (let s = 0; s < STEPS; s++) {
      if (isLand(cl, cn)) break;                 // currents stay in water
      pts.push(latLonToVec3(cl, cn, EARTH_R * 1.007));
      const h = headingAt(cl, cn);
      cl += Math.sin(h) * dStep;
      cn += Math.cos(h) * dStep / Math.max(0.25, Math.cos(cl * DEG));
      if (cl > 88 || cl < -88) break;
      if (cn > 180) cn -= 360; else if (cn < -180) cn += 360;
    }
    const total = pts.length - 1;
    for (let s = 0; s < total; s++) {
      pos.push(pts[s].x, pts[s].y, pts[s].z, pts[s + 1].x, pts[s + 1].y, pts[s + 1].z);
      dist.push(s / total, (s + 1) / total);
      seed.push(sd, sd);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aDist", new THREE.Float32BufferAttribute(dist, 1));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  currentMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x86ecff) } },
    vertexShader: `attribute float aDist; attribute float aSeed; varying float vD; varying float vS;
      void main(){ vD=aDist; vS=aSeed; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `varying float vD; varying float vS; uniform float uTime; uniform vec3 uColor;
      void main(){ float head=fract(vD*2.0 - uTime*0.16 + vS*7.0);
        float glow=smoothstep(0.0,0.10,head)*(1.0-smoothstep(0.10,0.5,head));
        gl_FragColor=vec4(uColor, 0.10 + glow*0.85); }`,
  });
  currents = new THREE.LineSegments(g, currentMat);
  world.add(currents);
}

/* ---------- Fish ---------- */
let fishMesh = null, fishData = [], fishOn = true;
const FISH_N = 240;
function makeFishGeometry() {
  const body = new THREE.OctahedronGeometry(0.011, 0); body.scale(2.2, 0.85, 1.0); // polyhedra are already non-indexed
  const tail = new THREE.ConeGeometry(0.008, 0.013, 4); tail.rotateZ(Math.PI / 2); tail.translate(-0.026, 0, 0);
  return mergeGeometries([body, tail.toNonIndexed()]);
}
function buildFish() {
  const mat = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.6, metalness: 0.15 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uEB = { value: 0.3 };
    sh.fragmentShader = "uniform float uEB;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * uEB;");
  };
  fishMesh = new THREE.InstancedMesh(makeFishGeometry(), mat, FISH_N);
  const palette = [0x9fd8ff, 0xffd060, 0xff8a5a, 0xe8f0ff, 0xff6c8a, 0x6cf0d0, 0xffffff];
  for (let i = 0; i < FISH_N; i++) {
    const axis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    let u = new THREE.Vector3(0, 1, 0); if (Math.abs(axis.y) > 0.9) u.set(1, 0, 0);
    const w1 = new THREE.Vector3().crossVectors(axis, u).normalize();
    const w2 = new THREE.Vector3().crossVectors(axis, w1).normalize();
    fishData.push({
      axis, w1, w2,
      alpha: 0.4 + Math.random() * 2.3,
      phase: Math.random() * Math.PI * 2,
      speed: (0.05 + Math.random() * 0.12) * (Math.random() < 0.5 ? 1 : -1),
      height: EARTH_R * (1.03 + Math.random() * 0.07),
      scale: 0.55 + Math.random() * 0.9,
    });
    tmpColor.set(palette[(Math.random() * palette.length) | 0]);
    fishMesh.setColorAt(i, tmpColor);
  }
  fishMesh.instanceColor.needsUpdate = true;
  world.add(fishMesh);
}
const _fp = new THREE.Vector3(), _ft = new THREE.Vector3(), _fz = new THREE.Vector3(), _fy = new THREE.Vector3();
const _fm = new THREE.Matrix4(), _fq = new THREE.Quaternion(), _fs = new THREE.Vector3(), _fpos = new THREE.Vector3();
function stepFish(dt) {
  if (!fishMesh || !fishOn) return;
  for (let i = 0; i < FISH_N; i++) {
    const f = fishData[i]; f.phase += f.speed * dt;
    const cs = Math.cos(f.phase), sn = Math.sin(f.phase), sa = Math.sin(f.alpha), ca = Math.cos(f.alpha);
    _fp.copy(f.w1).multiplyScalar(sa * cs).addScaledVector(f.w2, sa * sn).addScaledVector(f.axis, ca).normalize();
    _ft.copy(f.w1).multiplyScalar(-sn).addScaledVector(f.w2, cs).normalize();        // travel tangent
    _fpos.copy(_fp).multiplyScalar(f.height);
    _fz.crossVectors(_ft, _fp).normalize();
    _fy.crossVectors(_fz, _ft).normalize();
    _fm.makeBasis(_ft, _fy, _fz);                                                    // local +X = forward
    _fq.setFromRotationMatrix(_fm);
    _fs.setScalar(f.scale);
    _fm.compose(_fpos, _fq, _fs);
    fishMesh.setMatrixAt(i, _fm);
  }
  fishMesh.instanceMatrix.needsUpdate = true;
}

/* ---------- Hover picking / tooltip ---------- */
const raycaster = new THREE.Raycaster();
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
const PICK_R2 = 0.04 * 0.04;
function doPick() {
  if (!corals || !earthMesh || !pointerActive || !pointerMoved) return;
  pointerMoved = false;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObject(earthMesh, false)[0];
  if (!hit) { if (lastHoverId !== -1) hideTooltip(); return; }
  _localHit.copy(hit.point); world.worldToLocal(_localHit);
  let best = -1, bestD = PICK_R2;
  for (let i = 0; i < totalPlaced; i++) {
    const d = cData[i]; if (!matches(d)) continue;
    const dd = d.pos.distanceToSquared(_localHit);
    if (dd < bestD) { bestD = dd; best = i; }
  }
  if (best === -1) { if (lastHoverId !== -1) hideTooltip(); return; }
  if (best === lastHoverId) return;
  lastHoverId = best;
  const d = cData[best];
  tooltip.querySelector(".tt-name").textContent = d.sp.name;
  tooltip.querySelector(".tt-latin").textContent = d.sp.latin;
  tooltip.querySelector(".tt-desc").textContent = d.sp.desc;
  tooltip.querySelector(".tt-alt").textContent = "水深 " + d.depth + " m";
  tooltip.querySelector(".tt-region").textContent = d.region;
  tooltip.querySelector(".tt-climate").textContent = d.sp.category;
  tooltip.classList.remove("hidden");
  canvas.style.cursor = "pointer";
}

/* ---------- UI wiring ---------- */
document.getElementById("seg-region").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#seg-region button").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  filterState.region = b.dataset.region;
  flyToRegion(b.dataset.region);
  applyFilters();
});
document.getElementById("seg-category").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  document.querySelectorAll("#seg-category button").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  filterState.category = b.dataset.cat;
  applyFilters();
});

let filterPending = false;
function scheduleFilter() { if (filterPending) return; filterPending = true; requestAnimationFrame(() => { filterPending = false; applyFilters(); }); }
document.getElementById("rng-size").addEventListener("input", (e) => { sizeFactor = +e.target.value; scheduleFilter(); });

let rotSpeed = 1.0;
document.getElementById("rng-speed").addEventListener("input", (e) => { rotSpeed = +e.target.value; });

let autoRotate = true, auroraOn = true, currentOn = true, realtime = false, seasonOn = false;
document.getElementById("chk-rotate").addEventListener("change", (e) => { autoRotate = e.target.checked; });
document.getElementById("chk-aurora").addEventListener("change", (e) => { auroraOn = e.target.checked; auroraGroup.visible = auroraOn; });
document.getElementById("chk-current").addEventListener("change", (e) => { currentOn = e.target.checked; if (currents) currents.visible = currentOn; });
document.getElementById("chk-fish").addEventListener("change", (e) => { fishOn = e.target.checked; if (fishMesh) fishMesh.visible = fishOn; });
document.getElementById("chk-season").addEventListener("change", (e) => { seasonOn = e.target.checked; });
document.getElementById("chk-realtime").addEventListener("change", (e) => { realtime = e.target.checked; if (!realtime) sun.position.set(5, 2.5, 4); });

const pop = document.getElementById("settings-pop");
document.getElementById("btn-settings").addEventListener("click", (e) => { e.stopPropagation(); pop.classList.toggle("hidden"); });
document.addEventListener("click", (e) => { if (!pop.contains(e.target) && e.target.id !== "btn-settings") pop.classList.add("hidden"); });
document.getElementById("opt-atmos").addEventListener("change", (e) => { if (atmosMesh) atmosMesh.visible = e.target.checked; });
document.getElementById("opt-stars").addEventListener("change", (e) => { if (stars) stars.visible = e.target.checked; });
document.getElementById("opt-quality").addEventListener("change", (e) => {
  const target = QUALITY[e.target.value] || QUALITY.medium;
  if (target === coralCount) return;
  coralCount = target;
  world.remove(corals); corals.geometry.dispose(); corals.material.dispose();
  buildCorals();
});

/* ---------- camera fly-to ---------- */
const regionFocus = {
  "全球": null,
  "欧洲": [50, 0], "非洲": [-10, 8], "大西洋": [12, -38], "北美洲": [28, -90],
  "南美洲": [-25, -70], "亚洲": [6, 122], "澳洲": [-25, 150], "澳洲II": [0, 170],
};
let flyStart = null, flyTarget = null, flyT = 0;
function flyToRegion(region) {
  const f = regionFocus[region];
  if (!f) { flyTarget = null; return; }
  const dir = latLonToVec3(f[0], f[1], 1).normalize();
  dir.applyQuaternion(world.quaternion);
  flyStart = camera.position.clone();
  flyTarget = dir.multiplyScalar(camera.position.length());
  flyT = 0;
}

/* ---------- Resize ---------- */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ---------- Realtime sun ---------- */
function updateSun() {
  const now = new Date();
  const utcH = now.getUTCHours() + now.getUTCMinutes() / 60;
  const subLon = -(utcH - 12) * 15;
  const dayOfYear = Math.floor((now - new Date(now.getUTCFullYear(), 0, 0)) / 864e5);
  const decl = 23.44 * Math.sin(((360 / 365) * (dayOfYear - 81)) * DEG);
  sun.position.copy(latLonToVec3(decl, subLon, 1).normalize().multiplyScalar(8));
}

/* ---------- Animation ---------- */
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta(), t = clock.elapsedTime;
  if (autoRotate) world.rotation.y += dt * 0.05 * rotSpeed;
  auroraMat.uniforms.uTime.value = t;
  if (currentMat) currentMat.uniforms.uTime.value = t;
  if (stars) stars.rotation.y += dt * 0.003;
  // 四季花期: gently pulse coral self-glow
  if (coralShader) coralShader.uniforms.uEmissiveBoost.value = seasonOn ? 0.42 + 0.22 * Math.sin(t * 0.8) : 0.42;
  fill.position.copy(camera.position);
  if (realtime) updateSun();
  if (flyTarget) {
    flyT = Math.min(1, flyT + dt * 1.1);
    camera.position.lerpVectors(flyStart, flyTarget, 1 - Math.pow(1 - flyT, 3));
    if (flyT >= 1) flyTarget = null;
  }
  stepFish(dt);
  doPick();
  controls.update();
  renderer.render(scene, camera);
}

/* ---------- Boot ---------- */
const loadTexture = (url) => new Promise((res, rej) => texLoader.load(url, res, undefined, rej));
const loadImage = (url) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });

async function boot() {
  try {
    const [colorTex, maskImg] = await Promise.all([
      loadTexture("./textures/earth_color.jpg"),
      loadImage("./textures/earth_spec.jpg"),
    ]);
    buildEarth(colorTex);
    loadMask(maskImg);
    const skip = new Set((new URLSearchParams(location.search).get("no") || "").split(","));
    if (!skip.has("aurora")) buildAurora();
    if (!skip.has("corals")) buildCorals();
    if (!skip.has("currents")) buildCurrents();
    if (!skip.has("fish")) buildFish();

    // open on the coral-rich Indo-Pacific (Coral Triangle)
    camera.position.copy(latLonToVec3(2, 128, 1).normalize().multiplyScalar(3.2));
    controls.update();

    // ?still — hold a fixed hero framing (used for screenshots)
    if (new URLSearchParams(location.search).has("still")) {
      autoRotate = false;
      const cb = document.getElementById("chk-rotate"); if (cb) cb.checked = false;
    }

    canvas.style.cursor = "grab";
    const loader = document.getElementById("loader");
    loader.classList.add("gone");
    setTimeout(() => loader.remove(), 900);
  } catch (err) {
    console.error("加载失败", err);
    document.querySelector(".loader-text").textContent = "资源加载失败，请检查 textures 目录";
  }
  animate();

  window.__O = {
    world, camera, controls, THREE, get corals() { return corals; },
    faceLatLon(lat, lon) {
      autoRotate = false; document.getElementById("chk-rotate").checked = false;
      world.rotation.set(0, 0, 0);
      camera.position.copy(latLonToVec3(lat, lon, 1).normalize().multiplyScalar(camera.position.length()));
      controls.update();
    },
    stats() {
      const inOcean = cData.slice(0, totalPlaced).filter((d) => isOcean(d.lat, d.lon)).length;
      return { totalPlaced, inOcean, species: MARINE_SPECIES.length };
    },
  };
}
boot();
