/* ============================================================
   data.js — testdata
   Én skaper, ett medlemskap. Formen her er kontrakten resten
   av koden forholder seg til.

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo formen på testdataene, for å gi resten av koden
   én fast kontrakt å forholde seg til.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

export const START = {
  bruker: { navn: "Kari" },

  skaper: {
    navn: "Emilie Voe Nereng",
    selskap: "Voe AS",
    organisasjonsnummer: "914 330 734",
  },

  medlemskap: {
    navn: "Familiemedlemskap",
    pris: 149,
    trekkdag: 1,
    aktivTil: "2026-12-15",
    status: "aktiv",            // aktiv | pauset | oppsagt
  },

  kort: {
    type: "Visa",
    sisteFire: "4924",
    utløperMåned: 11,
    utløperÅr: 2026,
  },

  familie: {
    plasser: 4,
    medlemmer: [
      { id: "m1", navn: "Kari", alder: 34, eier: true, farge: "#a8174b" },
      { id: "m2", navn: "Ola",  alder: 36,             farge: "#5b3fa8" },
      { id: "m3", navn: "Nora", alder: 17,             farge: "#9c5410", venter: true },
    ],
  },

  fakturaer: [
    { id: "f5", dato: "2026-12-01", beløp: 149, status: "ubetalt" },
    { id: "f4", dato: "2026-11-01", beløp: 149, status: "betalt" },
    { id: "f3", dato: "2026-10-01", beløp: 149, status: "betalt" },
    { id: "f2", dato: "2026-09-01", beløp: 149, status: "betalt" },
    { id: "f1", dato: "2026-08-01", beløp: 149, status: "betalt" },
  ],

  lagret: [
    { id: "l1", tittel: "Helgens grøtvafler", type: "Oppskrift", dato: "2026-11-28" },
    { id: "l2", tittel: "Slik styler jeg stua til jul", type: "Video", dato: "2026-11-14" },
    { id: "l3", tittel: "Spørretime november", type: "Podkast", dato: "2026-11-02" },
  ],

  spørsmål: [
    { id: "s1", spørsmål: "Når blir jeg trukket?",
      svar: "Den 1. hver måned. Du ser neste trekkdato på Oversikt." },
    { id: "s2", spørsmål: "Kan jeg dele medlemskapet?",
      svar: "Ja. Familiemedlemskapet har fire plasser. Du inviterer dem under Familie." },
    { id: "s3", spørsmål: "Hva skjer hvis kortet mitt utløper?",
      svar: "Trekket mislykkes, og du får beskjed på Min side. Du beholder tilgangen fram til datoen som står i varselet." },
    { id: "s4", spørsmål: "Hvordan sier jeg opp?",
      svar: "Under Abonnement. Du har tilgang ut perioden du har betalt for." },
  ],
};