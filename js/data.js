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
        { id: "trine", navn: "Trine Matblogg", pris: 79, trekkdag: 3, status: "aktiv"}, 
        { id: "sophie", navn: "Sophie Elise", pris: 149, trekkdag: 12, status: "aktiv"}, 
        { id: "maren", navn: "Hundetrener Maren", pris: 90, trekkdag: 20, status: "aktiv"}  
    ],
};
