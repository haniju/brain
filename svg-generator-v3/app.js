// app.js - Point d'entrée principal

let lastSVG = "";

// ----- Preview -----
function updatePreview() {
  const svg = generateSVG();
  lastSVG = svg;
  document.getElementById("svg-container").innerHTML = svg;
}

// ----- Download SVG -----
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

// ----- Download PNG -----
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

// ----- Initialisation -----
document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  buildGroupPanels();
  applyGlobalDefaults();
  initRefEditors();
  hookGlobalButtons();
  updatePreview();
});
