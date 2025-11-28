const APP = window.APP_CONFIG;
const groupKeys = Object.keys(APP.groups);
let lastSVG = "";
const refPaths = {}; // { groupe: [ {x,y}, ... ] }

document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  buildGroupPanels();
  applyGlobalDefaults();
  initRefEditors();
  hookGlobalButtons();
  updatePreview();
});

// ----- Onglets -----
function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("panel-" + tab).classList.add("active");
    });
  });
}

// ----- Construction dynamique des panneaux groupes -----
function buildGroupPanels() {
  for (const key of groupKeys) {
    const def = APP.groups[key];
    const panel = document.getElementById("panel-" + key);
    panel.innerHTML = `
      <h2>${def.label}</h2>
      <h3>Style</h3>
      <label>Couleur</label>
      <input type="color" id="${key}-color" value="${def.color}">
      <label>Épaisseur (stroke-width)</label>
      <input type="number" id="${key}-stroke" min="0.1" step="0.1" value="${def.stroke}">

      <h3>Structure</h3>
      <label>Nombre de polylines</label>
      <input type="number" id="${key}-count" min="0" max="2000" value="${def.count}">

      <label>Angle dominant (degrés)</label>
      <input type="number" id="${key}-angle" min="-180" max="180" value="${def.angle}">

      <label>Déviation angulaire max (°)</label>
      <input type="number" id="${key}-maxAngle" min="0" max="180" value="${def.maxAngle}">

      <label>Jitter (px)</label>
      <input type="number" id="${key}-jitter" min="0" max="200" value="${def.jitter}">

      <div class="field-row">
        <div>
          <label>Points min / polyline</label>
          <input type="number" id="${key}-minPoints" min="2" max="50" value="${def.minPoints}">
        </div>
        <div>
          <label>Points max / polyline</label>
          <input type="number" id="${key}-maxPoints" min="2" max="50" value="${def.maxPoints}">
        </div>
      </div>

      <div class="field-row">
        <div>
          <label>Longueur min segment (px)</label>
          <input type="number" id="${key}-segMin" min="1" max="1000" value="${def.segMin}">
        </div>
        <div>
          <label>Longueur max segment (px)</label>
          <input type="number" id="${key}-segMax" min="1" max="2000" value="${def.segMax}">
        </div>
      </div>

      <label>Ratio de croisements (%)</label>
      <input type="number" id="${key}-cross" min="0" max="100" value="${def.cross}">

      <h3>Variation vs tracé de référence</h3>
      <label>Variation autour du tracé de référence (%)</label>
      <input type="number" id="${key}-variation" min="0" max="100" value="${def.variation}">

      <h3>Zones sur le tracé de référence</h3>
      <small style="font-size:11px;color:#555;display:block;margin-bottom:8px;">
        Définit où les courbes peuvent démarrer et finir sur le tracé de référence (0% = début, 100% = fin)
      </small>
      <div class="field-row">
        <div>
          <label>Zone départ min (%)</label>
          <input type="number" id="${key}-startZoneMin" min="0" max="100" value="${def.startZoneMin ?? 0}">
        </div>
        <div>
          <label>Zone départ max (%)</label>
          <input type="number" id="${key}-startZoneMax" min="0" max="100" value="${def.startZoneMax ?? 20}">
        </div>
      </div>
      <div class="field-row">
        <div>
          <label>Zone arrivée min (%)</label>
          <input type="number" id="${key}-endZoneMin" min="0" max="100" value="${def.endZoneMin ?? 80}">
        </div>
        <div>
          <label>Zone arrivée max (%)</label>
          <input type="number" id="${key}-endZoneMax" min="0" max="100" value="${def.endZoneMax ?? 100}">
        </div>
      </div>

      <h3>Rayons de dispersion</h3>
      <small style="font-size:11px;color:#555;display:block;margin-bottom:8px;">
        Rayon autour du point échantillonné sur le tracé (en pixels)
      </small>
      <div class="field-row">
        <div>
          <label>Rayon départ (px)</label>
          <input type="number" id="${key}-startR" min="0" max="2000" value="${def.startR}">
        </div>
        <div>
          <label>Rayon arrivée (px)</label>
          <input type="number" id="${key}-endR" min="0" max="2000" value="${def.endR}">
        </div>
      </div>

      <h3>Lissage des tracés</h3>
      <label>Lissage des courbes (%)</label>
      <input type="number" id="${key}-smooth" min="0" max="100" value="${def.smooth}">

      <h3>Tracé de référence</h3>
      <svg class="ref-editor" data-group="${key}" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
      <small style="font-size:11px;color:#555;">
        Glisse les points pour définir le flux principal du groupe.
      </small>
    `;
  }
}

// ----- Defaults globaux -----
function applyGlobalDefaults() {
  const g = APP.global;

  const w = document.getElementById("g-width");
  const h = document.getElementById("g-height");
  const lc = document.getElementById("g-linecap");
  const lj = document.getElementById("g-linejoin");
  const cb = document.getElementById("g-bg-transparent");
  const col = document.getElementById("g-bg-color");

  if (w) w.value = g.width;
  if (h) h.value = g.height;
  if (lc) lc.value = g.linecap;
  if (lj) lj.value = g.linejoin;
  if (cb) cb.checked = g.bgTransparent;
  if (col) col.value = g.bgColor;
}

// ----- Utilitaires -----
const rand     = (min, max) => Math.random() * (max - min) + min;
const randInt  = (min, max) => Math.floor(rand(min, max + 1));
const degToRad = deg => deg * Math.PI / 180;
const clamp    = (v, min, max) => Math.max(min, Math.min(max, v));

// ----- Ref editors (polylines éditables) -----
function initRefEditors() {
  document.querySelectorAll(".ref-editor").forEach(svg => {
    const key = svg.dataset.group;
    refPaths[key] = [
      { x: 10, y: 20 },
      { x: 30, y: 10 },
      { x: 50, y: 25 },
      { x: 70, y: 15 },
      { x: 90, y: 30 }
    ];

    drawRefEditor(key);
    enableRefEditorInteractions(svg, key);
  });
}

function drawRefEditor(groupKey) {
  const svg = document.querySelector(`.ref-editor[data-group="${groupKey}"]`);
  if (!svg) return;
  const pts = refPaths[groupKey];
  const ptsAttr = pts.map(p => `${p.x},${p.y}`).join(" ");

  svg.innerHTML = "";
  const pl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
  pl.setAttribute("points", ptsAttr);
  svg.appendChild(pl);

  pts.forEach((p, idx) => {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", p.x);
    c.setAttribute("cy", p.y);
    c.setAttribute("r", 2.5);
    c.dataset.index = idx;
    svg.appendChild(c);
  });
}

function enableRefEditorInteractions(svg, groupKey) {
  let dragging = null;

  const getMousePos = evt => {
    const rect = svg.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) / rect.width) * 100;
    const y = ((evt.clientY - rect.top)  / rect.height) * 100;
    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y))
    };
  };

  svg.addEventListener("mousedown", evt => {
    if (evt.target.tagName === "circle") {
      dragging = parseInt(evt.target.dataset.index, 10);
    }
  });

  window.addEventListener("mousemove", evt => {
    if (dragging === null) return;
    const pos = getMousePos(evt);
    refPaths[groupKey][dragging] = pos;
    drawRefEditor(groupKey);
  });

  window.addEventListener("mouseup", () => { dragging = null; });
}

// ----- Lecture des configs -----
function getGlobalConfig() {
  const g = APP.global;
  return {
    width: parseInt(document.getElementById("g-width").value) || g.width,
    height: parseInt(document.getElementById("g-height").value) || g.height,
    linecap: document.getElementById("g-linecap").value || g.linecap,
    linejoin: document.getElementById("g-linejoin").value || g.linejoin,
    bgTransparent: document.getElementById("g-bg-transparent").checked,
    bgColor: document.getElementById("g-bg-color").value || g.bgColor
  };
}

function getGroupConfig(key) {
  const def = APP.groups[key];
  const val = id => {
    const el = document.getElementById(`${key}-${id}`);
    return el ? el.value : null;
  };

  return {
    color:        val("color")   || def.color,
    stroke:       parseFloat(val("stroke"))    || def.stroke,
    count:        parseInt(val("count"))       || def.count,
    angle:        parseFloat(val("angle"))     ?? def.angle,
    maxAngle:     parseFloat(val("maxAngle"))  || def.maxAngle,
    jitter:       parseFloat(val("jitter"))    ?? def.jitter,
    minPoints:    Math.max(2, parseInt(val("minPoints")) || def.minPoints),
    maxPoints:    Math.max(2, parseInt(val("maxPoints")) || def.maxPoints),
    segMin:       Math.max(1, parseFloat(val("segMin"))  || def.segMin),
    segMax:       Math.max(1, parseFloat(val("segMax"))  || def.segMax),
    crossRatio:   clamp((parseFloat(val("cross"))     ?? def.cross)     / 100, 0, 1),
    variation:    clamp((parseFloat(val("variation")) ?? def.variation) / 100, 0, 1),
    // Nouvelles zones sur le tracé
    startZoneMin: clamp((parseFloat(val("startZoneMin")) ?? def.startZoneMin ?? 0)   / 100, 0, 1),
    startZoneMax: clamp((parseFloat(val("startZoneMax")) ?? def.startZoneMax ?? 20)  / 100, 0, 1),
    endZoneMin:   clamp((parseFloat(val("endZoneMin"))   ?? def.endZoneMin   ?? 80)  / 100, 0, 1),
    endZoneMax:   clamp((parseFloat(val("endZoneMax"))   ?? def.endZoneMax   ?? 100) / 100, 0, 1),
    // Rayons de dispersion
    startR:       Math.max(0, parseFloat(val("startR"))  ?? def.startR),
    endR:         Math.max(0, parseFloat(val("endR"))    ?? def.endR),
    smooth:       clamp((parseFloat(val("smooth"))    ?? def.smooth)    / 100, 0, 1)
  };
}

// ----- Util pour le tracé de référence : segments + échantillonnage -----
function buildRefSegments(groupKey) {
  const pts = refPaths[groupKey];
  if (!pts || pts.length < 2) return null;

  const segs = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i+1];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.sqrt(dx*dx + dy*dy);
    if (len <= 0) continue;
    segs.push({ p1, p2, len });
    total += len;
  }
  if (total === 0) return null;
  return { segments: segs, totalLength: total };
}

/**
 * Échantillonne un point sur le tracé de référence dans une zone donnée
 * @param {string} groupKey - Clé du groupe
 * @param {number} zoneMin - Position min sur le tracé (0-1)
 * @param {number} zoneMax - Position max sur le tracé (0-1)
 * @returns {object|null} - { x, y, angleDeg } en coordonnées 0-100
 */
function sampleRefPathInZone(groupKey, zoneMin, zoneMax) {
  const ref = buildRefSegments(groupKey);
  if (!ref) return null;

  // S'assurer que zoneMin <= zoneMax
  if (zoneMin > zoneMax) {
    [zoneMin, zoneMax] = [zoneMax, zoneMin];
  }

  // Position aléatoire dans la zone spécifiée
  const tNorm = rand(zoneMin, zoneMax);
  const t = tNorm * ref.totalLength;

  let acc = 0;
  let seg = ref.segments[0];
  for (const s of ref.segments) {
    if (acc + s.len >= t) {
      seg = s;
      break;
    }
    acc += s.len;
  }

  const localT = seg.len > 0 ? (t - acc) / seg.len : 0;
  const x = seg.p1.x + (seg.p2.x - seg.p1.x) * localT;
  const y = seg.p1.y + (seg.p2.y - seg.p1.y) * localT;
  const angleDeg = Math.atan2(seg.p2.y - seg.p1.y, seg.p2.x - seg.p1.x) * 180 / Math.PI;

  return { x, y, angleDeg };
}

// Ancienne fonction pour compatibilité (échantillonne sur tout le tracé)
function sampleRefPath(groupKey) {
  return sampleRefPathInZone(groupKey, 0, 1);
}

function getRefCanvasPoints(groupKey, gcfg) {
  const pts = refPaths[groupKey];
  if (!pts || pts.length === 0) return [];
  const { width, height } = gcfg;

  return pts.map(p => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height
  }));
}

// ----- Génération d'une polyline (liste de points) -----
function generatePolyline(groupKey, gcfg, groupCfg) {
  const { width, height } = gcfg;
  const cfg = groupCfg;

  let n = randInt(cfg.minPoints, cfg.maxPoints);
  if (n < 2) n = 2;

  const cross = Math.random() < cfg.crossRatio;

  // Échantillonner dans les zones définies
  let startS = sampleRefPathInZone(groupKey, cfg.startZoneMin, cfg.startZoneMax);
  let endS   = sampleRefPathInZone(groupKey, cfg.endZoneMin, cfg.endZoneMax);

  // Fallback si pas de tracé de référence
  if (!startS) {
    startS = { x: Math.random() * 100, y: Math.random() * 100, angleDeg: cfg.angle };
  }
  if (!endS) {
    endS = { x: Math.random() * 100, y: Math.random() * 100, angleDeg: cfg.angle };
  }

  // Si croisement, le départ est aléatoire sur tout le canvas
  if (cross) {
    startS = { x: Math.random() * 100, y: Math.random() * 100, angleDeg: cfg.angle };
  }

  // Convertir en pixels
  const startBaseX = (startS.x / 100) * width;
  const startBaseY = (startS.y / 100) * height;

  // Appliquer le rayon de dispersion autour du point de départ
  const r0 = cfg.startR * Math.sqrt(Math.random());
  const t0 = rand(0, Math.PI * 2);
  let x = startBaseX + r0 * Math.cos(t0);
  let y = startBaseY + r0 * Math.sin(t0);

  x = clamp(x, 0, width);
  y = clamp(y, 0, height);

  const pts = [{ x, y }];

  const v = cfg.variation;
  const followRef = 1 - v;
  const baseRefAngle = startS.angleDeg;

  for (let i = 1; i < n; i++) {
    const baseAngleDeg = baseRefAngle * followRef + cfg.angle * (1 - followRef);
    const deviation = rand(-cfg.maxAngle * v, cfg.maxAngle * v);
    const ang = degToRad(baseAngleDeg + deviation);
    const segLen = rand(cfg.segMin, cfg.segMax);

    x += Math.cos(ang) * segLen + rand(-cfg.jitter, cfg.jitter);
    y += Math.sin(ang) * segLen + rand(-cfg.jitter, cfg.jitter);

    // Dernier point : appliquer la zone d'arrivée + rayon
    if (i === n - 1 && !cross) {
      const endBaseX = (endS.x / 100) * width;
      const endBaseY = (endS.y / 100) * height;
      const r1 = cfg.endR * Math.sqrt(Math.random());
      const t1 = rand(0, Math.PI * 2);
      x = endBaseX + r1 * Math.cos(t1);
      y = endBaseY + r1 * Math.sin(t1);
    }

    x = clamp(x, 0, width);
    y = clamp(y, 0, height);

    pts.push({ x, y });
  }

  return pts;
}

// ----- Conversion points -> path lissé -----
function pointsToSmoothPath(pts, smooth, width, height) {
  if (!pts || pts.length === 0) return "";
  if (pts.length === 1) {
    const p = pts[0];
    return `M ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }

  if (smooth <= 0.01 || pts.length < 3) {
    let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` L ${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)}`;
    }
    return d;
  }

  const t = smooth;

  let d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i === 0 ? pts[i] : pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = i + 2 < pts.length ? pts[i + 2] : p2;

    let c1x = p1.x + (p2.x - p0.x) * (t / 6);
    let c1y = p1.y + (p2.y - p0.y) * (t / 6);
    let c2x = p2.x - (p3.x - p1.x) * (t / 6);
    let c2y = p2.y - (p3.y - p1.y) * (t / 6);

    c1x = clamp(c1x, 0, width);
    c1y = clamp(c1y, 0, height);
    c2x = clamp(c2x, 0, width);
    c2y = clamp(c2y, 0, height);

    d += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }

  return d;
}

// ----- Génération SVG complète -----
function generateSVG() {
  const gcfg = getGlobalConfig();
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${gcfg.width}" height="${gcfg.height}" viewBox="0 0 ${gcfg.width} ${gcfg.height}" fill="none">\n`;

  if (!gcfg.bgTransparent) {
    svg += `  <rect x="0" y="0" width="${gcfg.width}" height="${gcfg.height}" fill="${gcfg.bgColor}" />\n`;
  }

  for (const key of groupKeys) {
    const cfg = getGroupConfig(key);
    if (cfg.count <= 0) continue;

    svg += `  <g id="groupe-${key}" data-group="${key}" stroke="${cfg.color}" stroke-width="${cfg.stroke}" stroke-linecap="${gcfg.linecap}" stroke-linejoin="${gcfg.linejoin}" fill="none">\n`;

    // 1) Tracé de référence : exactement la courbe que tu vois dans le petit éditeur
    const refPtsCanvas = getRefCanvasPoints(key, gcfg);
    if (refPtsCanvas.length > 0) {
      const dRef = pointsToSmoothPath(refPtsCanvas, cfg.smooth, gcfg.width, gcfg.height);
      svg += `    <path class="p-${key} p-${key}-ref" d="${dRef}" />\n`;
    }

    // 2) Tracés secondaires : générés autour du tracé de référence
    const generatedCount = Math.max(0, cfg.count - 1);
    for (let i = 0; i < generatedCount; i++) {
      const pts = generatePolyline(key, gcfg, cfg);
      const d = pointsToSmoothPath(pts, cfg.smooth, gcfg.width, gcfg.height);
      svg += `    <path class="p-${key}" d="${d}" />\n`;
    }

    svg += `  </g>\n`;
  }

  svg += `</svg>`;
  return svg;
}

// ----- Preview -----
function updatePreview() {
  const svg = generateSVG();
  lastSVG = svg;
  document.getElementById("svg-container").innerHTML = svg;
}

// ----- Download -----
function downloadSVG() {
  if (!lastSVG) updatePreview();
  const blob = new Blob([lastSVG], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "network.svg";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadPNG() {
  if (!lastSVG) updatePreview();
  const gcfg = getGlobalConfig();
  const svg64 = btoa(unescape(encodeURIComponent(lastSVG)));
  const imgSrc = "data:image/svg+xml;base64," + svg64;

  const img = new Image();
  img.onload = function () {
    const canvas = document.createElement("canvas");
    canvas.width = gcfg.width;
    canvas.height = gcfg.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    canvas.toBlob(function (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "network.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, "image/png");
  };
  img.src = imgSrc;
}

// ----- Boutons globaux -----
function hookGlobalButtons() {
  document.getElementById("btn-generate").addEventListener("click", updatePreview);
  document.getElementById("btn-download-svg").addEventListener("click", downloadSVG);
  document.getElementById("btn-download-png").addEventListener("click", downloadPNG);
}
