// config.js - Configuration par défaut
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
      count: 5,
      cross: 0,
      startZoneMin: 0,
      startZoneMax: 0,
      endZoneMin: 100,
      endZoneMax: 100,
      startR: 12,
      endR: 12,
      bodySpread: 20,
      jitter: 5,
      smooth: 60
    },
    rouge: {
      label: "Groupe Rouge",
      color: "#E53E3E",
      stroke: 4.8,
      count: 5,
      cross: 0,
      startZoneMin: 0,
      startZoneMax: 0,
      endZoneMin: 100,
      endZoneMax: 100,
      startR: 20,
      endR: 20,
      bodySpread: 25,
      jitter: 5,
      smooth: 60
    },
    bleu: {
      label: "Groupe Bleu",
      color: "#3182CE",
      stroke: 3,
      count: 5,
      cross: 0,
      startZoneMin: 0,
      startZoneMax: 0,
      endZoneMin: 100,
      endZoneMax: 100,
      startR: 15,
      endR: 15,
      bodySpread: 20,
      jitter: 5,
      smooth: 60
    },
    vert: {
      label: "Groupe Vert",
      color: "#38A169",
      stroke: 5.8,
      count: 5,
      cross: 0,
      startZoneMin: 0,
      startZoneMax: 0,
      endZoneMin: 100,
      endZoneMax: 100,
      startR: 10,
      endR: 10,
      bodySpread: 15,
      jitter: 5,
      smooth: 60
    },
    violet: {
      label: "Groupe Violet",
      color: "#805AD5",
      stroke: 3,
      count: 5,
      cross: 0,
      startZoneMin: 0,
      startZoneMax: 0,
      endZoneMin: 100,
      endZoneMax: 100,
      startR: 20,
      endR: 20,
      bodySpread: 20,
      jitter: 5,
      smooth: 60
    }
  }
};
