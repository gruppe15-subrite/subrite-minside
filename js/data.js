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
    { id: "trine",  navn: "Trine Matblogg",    pris: 79,  trekkdag: 3,  status: "aktiv", farge: "#2f7d4f", deltMed: ["Ida", "Nora"] },
    { id: "sophie", navn: "Sophie Elise",      pris: 149, trekkdag: 12, status: "aktiv", farge: "#b31e45", deltMed: ["Tobias", "Ida"] },
    { id: "maren",  navn: "Hundetrener Maren", pris: 90,  trekkdag: 20, status: "aktiv", farge: "#7a4bb8", deltMed: [] },
  ],

  familie: {
    plasser: 5,
    medlemmer: [
      { id: "m1", navn: "Isabell", rolle: "28 år", farge: "#0f5c57" },
      { id: "m2", navn: "Tobias",  rolle: "14 år", farge: "#5b3fa8" },
      { id: "m3", navn: "Ida",     rolle: "19 år", farge: "#9c5410" },
      { id: "m4", navn: "Nora",    rolle: "17 år", farge: "#9c2a8c", venter: true },
    ],
  },
}
