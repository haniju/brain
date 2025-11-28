// ------------------------------------------
// GENERATEUR SVG DE TRACES ABSTRAITS (NODE)
// ------------------------------------------

const fs = require("fs");

// ------------------------------------------
// CONFIGURATION GLOBALE
// ------------------------------------------
const config = {
  width: 1920,
  height: 1000,

  // Nombre de polylines par groupe
  groups: {
    jaune: 200,
    rouge: 200,
    bleu: 200,
    vert: 200,
    violet: 200,
  },

  strokeWidth: 2.8,
  minPoints: 2,
  maxPoints: 8,
  maxAngleDeviation: 20,  // ±degrees autour de la direction dominante
  jitter: 2,             // déplacements aléatoires des points
  segmentLengthMin: 20,
  segmentLengthMax: 300,

  colors: {
    jaune:  "#F6E05E",
    rouge:  "#E53E3E",
    bleu:   "#3182CE",
    vert:   "#38A169",
    violet: "#805AD5"
  },

  // Zones préférentielles par groupe (chaque groupe a SA zone majoritaire)
  // valeurs = proportions (0 à 1) du canvas
  areas: {
    jaune:  { x1: 0.00, x2: 0.43, y1: 0.40, y2: 0.90 },
    rouge:  { x1: 0.33, x2: 0.66, y1: 1.00, y2: 0.50 },
    bleu:   { x1: 0.66, x2: 1.00, y1: 0.00, y2: 0.50 },
    vert:   { x1: 1.00, x2: 0.10, y1: 0.50, y2: 1.00 },
    violet: { x1: 0.50, x2: 1.00, y1: 0.10, y2: 1.00 },
  },

  // Directions dominantes en degrés
  dominantAngles: {
    jaune: 10,
    rouge: -10,
    bleu: 20,
    vert: -15,
    violet: 70
  },

  // Pourcentage de polylines qui traversent les zones d'autres groupes
  crossoverRatio: 0.05 // 10%
};


// -------------------------------------------------------------
// UTILITAIRES
// -------------------------------------------------------------

// Nombre aléatoire dans une plage
const rand = (min, max) => Math.random() * (max - min) + min;

// Tirage aléatoire entier
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// Convertit degrés → radians
const degToRad = deg => deg * Math.PI / 180;

// -------------------------------------------------------------
// GENERATION D'UNE POLYLINE
// -------------------------------------------------------------
function generatePolyline(groupKey) {
  const {
    minPoints, maxPoints,
    segmentLengthMin,
    segmentLengthMax,
    maxAngleDeviation,
    jitter,
    width,
    height
  } = config;

  const dominantAngle = config.dominantAngles[groupKey];
  const area = config.areas[groupKey];

  // --- détermine si cette polyline doit traverser une autre zone ---
  const crosses = Math.random() < config.crossoverRatio;

  // zone majoritaire OU zone totale si crossover
  const zone = crosses
    ? { x1: 0, x2: 1, y1: 0, y2: 1 }
    : area;

  // point de départ
  let x = rand(zone.x1 * width, zone.x2 * width);
  let y = rand(zone.y1 * height, zone.y2 * height);

  const numPoints = randInt(minPoints, maxPoints);
  const points = [`${x.toFixed(1)},${y.toFixed(1)}`];

  let angle = dominantAngle;

  for (let i = 1; i < numPoints; i++) {
    // variation angulaire
    const deviation = rand(-maxAngleDeviation, maxAngleDeviation);
    const currentAngle = degToRad(angle + deviation);

    // longueur du segment
    const length = rand(segmentLengthMin, segmentLengthMax);

    // calcule le prochain point
    x += Math.cos(currentAngle) * length + rand(-jitter, jitter);
    y += Math.sin(currentAngle) * length + rand(-jitter, jitter);

    // clamp dans la zone globale du SVG
    x = Math.max(0, Math.min(width, x));
    y = Math.max(0, Math.min(height, y));

    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return points.join(" ");
}


// -------------------------------------------------------------
// GENERATION D'UN GROUPE <g>
// -------------------------------------------------------------
function generateGroup(groupKey) {
  const color = config.colors[groupKey];
  const strokeWidth = config.strokeWidth;

  let out = `  <g id="groupe-${groupKey}" data-group="${groupKey}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" fill="none">\n`;

  const count = config.groups[groupKey];

  for (let i = 0; i < count; i++) {
    const pts = generatePolyline(groupKey);
    out += `    <polyline class="p-${groupKey}" points="${pts}" />\n`;
  }

  out += `  </g>\n`;
  return out;
}


// -------------------------------------------------------------
// GENERATION DU SVG COMPLET
// -------------------------------------------------------------
function generateSVG() {
  let svg = "";
  svg += `<svg xmlns="http://www.w3.org/2000/svg" width="${config.width}" height="${config.height}" viewBox="0 0 ${config.width} ${config.height}" fill="none">\n`;

  for (const groupKey of Object.keys(config.groups)) {
    svg += generateGroup(groupKey);
  }

  svg += `</svg>\n`;

  return svg;
}


// -------------------------------------------------------------
// ECRITURE FICHIER
// -------------------------------------------------------------
const svgContent = generateSVG();
fs.writeFileSync("output.svg", svgContent);

console.log("✔️  SVG généré : output.svg");
