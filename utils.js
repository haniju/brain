// utils.js - Fonctions utilitaires mathématiques

const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const degToRad = deg => deg * Math.PI / 180;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
