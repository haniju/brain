// generator.js - Génération des courbes

/**
 * Génère une polyline en échantillonnant des points le long du tracé de référence
 * puis en appliquant une dispersion autour de chaque point
 */
function generatePolyline(groupKey, gcfg, cfg) {
  const { width, height } = gcfg;
  const pts = refPaths[groupKey];

  if (!pts || pts.length < 2) {
    // Fallback si pas de tracé de référence
    return [
      { x: rand(0, width), y: rand(0, height) },
      { x: rand(0, width), y: rand(0, height) }
    ];
  }

  const cross = Math.random() < cfg.crossRatio;

  // Si croisement, comportement aléatoire
  if (cross) {
    const n = pts.length;
    const result = [];
    for (let i = 0; i < n; i++) {
      result.push({
        x: rand(0, width),
        y: rand(0, height)
      });
    }
    return result;
  }

  // Position de départ et d'arrivée sur le tracé (normalisées 0-1)
  const startT = rand(cfg.startZoneMin, cfg.startZoneMax);
  const endT = rand(cfg.endZoneMin, cfg.endZoneMax);

  const n = pts.length;
  const result = [];

  for (let i = 0; i < n; i++) {
    // Progression le long du tracé (0 à 1)
    const progress = n > 1 ? i / (n - 1) : 0;

    // Position sur le tracé : interpolation entre startT et endT
    const tNorm = startT + (endT - startT) * progress;

    // Échantillonner le point sur le tracé de référence
    const refPoint = sampleRefPathAt(groupKey, tNorm);

    if (!refPoint) {
      result.push({ x: rand(0, width), y: rand(0, height) });
      continue;
    }

    // Convertir en pixels
    let x = (refPoint.x / 100) * width;
    let y = (refPoint.y / 100) * height;

    // Calculer le rayon de dispersion
    let radius;
    if (i === 0) {
      radius = cfg.startR;
    } else if (i === n - 1) {
      radius = cfg.endR;
    } else {
      // Pour le corps : interpoler + appliquer bodySpread
      const baseRadius = cfg.startR + (cfg.endR - cfg.startR) * progress;
      radius = baseRadius + cfg.bodySpread * Math.max(cfg.startR, cfg.endR);
    }

    // Appliquer la dispersion
    const r = radius * Math.sqrt(Math.random());
    let theta;

    if (i === 0) {
      // Point de départ : demi-disque OPPOSÉ à la direction du tracé
      // (en amont, pour que la courbe parte naturellement vers l'avant)
      const dirAngle = degToRad(refPoint.angleDeg);
      theta = dirAngle + Math.PI / 2 + rand(0, Math.PI);
    } else if (i === n - 1) {
      // Point d'arrivée : demi-disque DANS la direction du tracé
      // (en aval, pour que la courbe arrive naturellement depuis l'arrière)
      const dirAngle = degToRad(refPoint.angleDeg);
      theta = dirAngle - Math.PI / 2 + rand(0, Math.PI);
    } else {
      // Points intermédiaires : disque complet
      theta = rand(0, Math.PI * 2);
    }

    x += r * Math.cos(theta);
    y += r * Math.sin(theta);

    // Ajouter le jitter
    x += rand(-cfg.jitter, cfg.jitter);
    y += rand(-cfg.jitter, cfg.jitter);

    // Clamp dans le canvas
    x = clamp(x, 0, width);
    y = clamp(y, 0, height);

    result.push({ x, y });
  }

  return result;
}

/**
 * Convertit une liste de points en path SVG lissé (courbes de Bézier)
 */
function pointsToSmoothPath(pts, smooth, width, height) {
  if (!pts || pts.length === 0) return "";
  if (pts.length === 1) {
    const p = pts[0];
    return `M ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }

  // Pas de lissage ou trop peu de points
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

/**
 * Génère le SVG complet
 */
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

    // 1) Tracé de référence
    const refPtsCanvas = getRefCanvasPoints(key, gcfg);
    if (refPtsCanvas.length > 0) {
      const dRef = pointsToSmoothPath(refPtsCanvas, cfg.smooth, gcfg.width, gcfg.height);
      svg += `    <path class="p-${key} p-${key}-ref" d="${dRef}" />\n`;
    }

    // 2) Tracés générés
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
