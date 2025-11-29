// ref-editor.js - Éditeur de tracé de référence

const refPaths = {}; // { groupe: [ {x,y}, ... ] }

// ----- Initialisation des éditeurs -----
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

// ----- Dessin de l'éditeur -----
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

// ----- Interactions drag & drop -----
function enableRefEditorInteractions(svg, groupKey) {
  let dragging = null;

  const getMousePos = evt => {
    const rect = svg.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) / rect.width) * 100;
    const y = ((evt.clientY - rect.top) / rect.height) * 100;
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

// ----- Construction des segments du tracé -----
function buildRefSegments(groupKey) {
  const pts = refPaths[groupKey];
  if (!pts || pts.length < 2) return null;

  const segs = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len <= 0) continue;
    segs.push({ p1, p2, len });
    total += len;
  }
  if (total === 0) return null;
  return { segments: segs, totalLength: total };
}

/**
 * Échantillonne un point sur le tracé à une position normalisée (0-1)
 * @param {string} groupKey - Clé du groupe
 * @param {number} tNorm - Position normalisée (0 = début, 1 = fin)
 * @returns {object|null} - { x, y, angleDeg } en coordonnées 0-100
 */
function sampleRefPathAt(groupKey, tNorm) {
  const ref = buildRefSegments(groupKey);
  if (!ref) return null;

  tNorm = clamp(tNorm, 0, 1);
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

/**
 * Échantillonne un point dans une zone donnée du tracé
 * @param {string} groupKey - Clé du groupe
 * @param {number} zoneMin - Position min (0-1)
 * @param {number} zoneMax - Position max (0-1)
 * @returns {object|null} - { x, y, angleDeg } en coordonnées 0-100
 */
function sampleRefPathInZone(groupKey, zoneMin, zoneMax) {
  if (zoneMin > zoneMax) {
    [zoneMin, zoneMax] = [zoneMax, zoneMin];
  }
  const tNorm = rand(zoneMin, zoneMax);
  return sampleRefPathAt(groupKey, tNorm);
}

/**
 * Retourne les points du tracé de référence convertis en pixels
 */
function getRefCanvasPoints(groupKey, gcfg) {
  const pts = refPaths[groupKey];
  if (!pts || pts.length === 0) return [];
  const { width, height } = gcfg;

  return pts.map(p => ({
    x: (p.x / 100) * width,
    y: (p.y / 100) * height
  }));
}
