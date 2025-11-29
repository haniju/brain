// config.js
window.APP_CONFIG = {
  global: {
    width: 1920,
    height: 1000,
    linecap: "round",
    linejoin: "round",
    bgTransparent: false,
    bgColor: "#000000"
  },
  groups: {
    jaune: {
      label: "Groupe Jaune",
      color: "#F6E05E",
      stroke: 2.8,
      count: 1,
      angle: 10,
      maxAngle: 0,
      jitter: 0,
      minPoints: 2,
      maxPoints: 8,
      segMin: 300,
      segMax: 300,
      cross: 10,       // %
      variation: 0,   // %
      // Zones sur le tracé de référence (en %)
      startZoneMin: 0,   // Les courbes démarrent entre 0% et 20% du tracé
      startZoneMax: 0,
      endZoneMin: 100;    // Les courbes finissent entre 80% et 100% du tracé
      endZoneMax: 100,
      // Rayons de dispersion (en px)
      startR: 0,
      endR: 0,
      smooth: 60       // %
    },
    rouge: {
      label: "Groupe Rouge",
      color: "#E53E3E",
      stroke: 4.8,
      count: 1,
      angle: -20,
      maxAngle: 0,
      jitter: 0,
      minPoints: 2,
      maxPoints: 8,
      segMin: 300,
      segMax: 300,
      cross: 10,
      variation: 0,
      startZoneMin: 0,
      startZoneMax: 0,
      endZoneMin: 100,
      endZoneMax: 100,
      startR: 0,
      endR: 0,
      smooth: 60
    },
    bleu: {
      label: "Groupe Bleu",
      color: "#3182CE",
      stroke: 3,
      count: 1,
      angle: 60,
      maxAngle: 90,
      jitter: 12,
      minPoints: 2,
      maxPoints: 8,
      segMin: 300,
      segMax: 300,
      cross: 10,
      variation: 40,
      startZoneMin: 0,
      startZoneMax: 20,
      endZoneMin: 100;
      endZoneMax: 100,
      startR: 30,
      endR: 30,
      smooth: 60
    },
    vert: {
      label: "Groupe Vert",
      color: "#38A169",
      stroke: 5.8,
      count: 1,
      angle: -45,
      maxAngle: 90,
      jitter: 12,
      minPoints: 2,
      maxPoints: 8,
      segMin: 300,
      segMax: 300,
      cross: 10,
      variation: 40,
      startZoneMin: 0,
      startZoneMax: 20,
      endZoneMin: 100;
      endZoneMax: 100,
      startR: 10,
      endR: 10,
      smooth: 60
    },
    violet: {
      label: "Groupe Violet",
      color: "#805AD5",
      stroke: 3,
      count: 1,
      angle: 100,
      maxAngle: 90,
      jitter: 12,
      minPoints: 2,
      maxPoints: 8,
      segMin: 300,
      segMax: 300,
      cross: 10,
      variation: 40,
      startZoneMin: 0,
      startZoneMax: 20,
      endZoneMin: 100;
      endZoneMax: 100,
      startR: 20,
      endR: 20,
      smooth: 60
    }
  }
};
