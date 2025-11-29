// ui.js - Interface utilisateur

const APP = window.APP_CONFIG;
const groupKeys = Object.keys(APP.groups);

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

      <label>Ratio de croisements (%)</label>
      <input type="number" id="${key}-cross" min="0" max="100" value="${def.cross}">

      <h3>Zones sur le tracé de référence</h3>
      <small style="font-size:11px;color:#555;display:block;margin-bottom:8px;">
        Où les courbes démarrent et finissent sur le tracé (0% = début, 100% = fin)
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

      <h3>Dispersion autour du tracé</h3>
      <small style="font-size:11px;color:#555;display:block;margin-bottom:8px;">
        Contrôle l'écart des courbes par rapport au tracé de référence
      </small>
      <div class="field-row">
        <div>
          <label>Rayon départ (px)</label>
          <input type="number" id="${key}-startR" min="0" max="500" value="${def.startR}">
        </div>
        <div>
          <label>Rayon arrivée (px)</label>
          <input type="number" id="${key}-endR" min="0" max="500" value="${def.endR}">
        </div>
      </div>
      <label>Dispersion corps (%)</label>
      <input type="number" id="${key}-bodySpread" min="0" max="100" value="${def.bodySpread ?? 20}">
      
      <label>Jitter (px)</label>
      <input type="number" id="${key}-jitter" min="0" max="200" value="${def.jitter}">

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
    color:        val("color") || def.color,
    stroke:       parseFloat(val("stroke")) || def.stroke,
    count:        parseInt(val("count")) || def.count,
    crossRatio:   clamp((parseFloat(val("cross")) ?? def.cross) / 100, 0, 1),
    // Zones sur le tracé
    startZoneMin: clamp((parseFloat(val("startZoneMin")) ?? def.startZoneMin ?? 0) / 100, 0, 1),
    startZoneMax: clamp((parseFloat(val("startZoneMax")) ?? def.startZoneMax ?? 20) / 100, 0, 1),
    endZoneMin:   clamp((parseFloat(val("endZoneMin")) ?? def.endZoneMin ?? 80) / 100, 0, 1),
    endZoneMax:   clamp((parseFloat(val("endZoneMax")) ?? def.endZoneMax ?? 100) / 100, 0, 1),
    // Dispersion
    startR:       Math.max(0, parseFloat(val("startR")) ?? def.startR),
    endR:         Math.max(0, parseFloat(val("endR")) ?? def.endR),
    bodySpread:   clamp((parseFloat(val("bodySpread")) ?? def.bodySpread ?? 20) / 100, 0, 1),
    jitter:       parseFloat(val("jitter")) ?? def.jitter,
    // Lissage
    smooth:       clamp((parseFloat(val("smooth")) ?? def.smooth) / 100, 0, 1)
  };
}
