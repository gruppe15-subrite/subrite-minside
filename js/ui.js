/* ============================================================
   ui.js — byggeklosser alle sidene kan bruke

   KI-bruk: skrevet med hjelp av Claude Anthropic.
   KI foreslo bekreftelsesdialogen og tekstsikringen, for å
   slippe å gjenta samme kode på hver side.
   Jeg skrev koden inn selv og rettet underveis. Merknaden gjelder det
   jeg har skrevet i denne fila, ikke andres senere endringer.
   ============================================================ */

export function bekreft({ tittel, tekst, bekreftTekst = "Ja", avbrytTekst = "Nei, behold", fare = false }) {
  return new Promise((giSvar) => {
    const bakgrunn = document.createElement("div");
    bakgrunn.className = "bekreft-bakgrunn";
    bakgrunn.innerHTML = `
      <div class="bekreft" role="dialog" aria-modal="true">
        <h3>${tittel}</h3>
        <p>${tekst}</p>
        <div class="knapperad">
          <button class="${fare ? "knapp-fare" : "knapp"}" data-svar="ja">${bekreftTekst}</button>
          <button class="knapp-sekundar" data-svar="nei">${avbrytTekst}</button>
        </div>
      </div>`;

    function lukk(svar) {
      bakgrunn.remove();
      document.removeEventListener("keydown", vedTast);
      giSvar(svar);
    }

    function vedTast(hendelse) {
      if (hendelse.key === "Escape") lukk(false);
    }

    bakgrunn.addEventListener("click", (hendelse) => {
      const knapp = hendelse.target.closest("[data-svar]");
      if (knapp) return lukk(knapp.dataset.svar === "ja");
      if (hendelse.target === bakgrunn) lukk(false);
    });
    document.addEventListener("keydown", vedTast);

    document.body.appendChild(bakgrunn);
    bakgrunn.querySelector(fare ? "[data-svar='nei']" : "[data-svar='ja']").focus();
  });
}

/**
 * Gjør tekst trygg å sette inn i HTML: tegn som < og > blir gjort om
 * til vanlig tekst, så nettleseren ikke tror de er HTML-kode.
 * Alt en bruker har skrevet må gjennom denne. Uten den kan et familiemedlem hete <img onerror=...> og
 * kjøre kode hos alle andre i husstanden.
 */
export function tryggTekst(tekst) {
  return String(tekst ?? "").replace(/[&<>"']/g, (tegn) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[tegn]));
}

/** Kort beskjed nedert på skjermen etter en handling */
export function beskjed(tekst) {
  document.querySelector(".beskjed")?.remove(); 
  const boble = document.createElement("div"); 
  boble.className = "beskjed"; 
  boble.setAttribute("role", "status"); 
  boble.textContent = tekst; 
  document.body.appendChild(boble); 
  setTimeout(() => boble.remove(), 4000); 
}

