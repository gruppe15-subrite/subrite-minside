/* ============================================================
   data.js — testdata
   Byttes ut med ekte data fra et API senere. Formen her er
   kontrakten resten av koden forholder seg til.
   ============================================================ */

export const START = {
  bruker: { navn: "Mikael" },

  kort: {
    type: "DNB Mastercard",
    sisteFire: "4242",
    utloperManed: 11,
    utloperAar: 2026,
  },

  abonnementer: [
    { id: "trine",  navn: "Trine Matblogg",    pris: 79,  trekkdag: 3,  status: "aktiv", farge: "#4b9e5f", deltMed: ["Ida", "Nora"] },
    { id: "sophie", navn: "Sophie Elise",      pris: 149, trekkdag: 12, status: "aktiv", farge: "#e0365c", deltMed: ["Tobias", "Ida"] },
    { id: "maren",  navn: "Hundetrener Maren", pris: 90,  trekkdag: 20, status: "aktiv", farge: "#7a4bb8", deltMed: [] },
  ],

  familie: {
    plasser: 5,
    medlemmer: [
      { id: "m1", navn: "Isabell", rolle: "28 år",   farge: "#1f9d55" },
      { id: "m2", navn: "Tobias",  rolle: "14 år", farge: "#5b3fa8" },
      { id: "m3", navn: "Ida",     rolle: "19 år", farge: "#e07b2a" },
      { id: "m4", navn: "Nora",    rolle: "17 år", farge: "#c93fb5", venter: true },
    ],
  },
};
