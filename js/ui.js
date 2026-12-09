/* ============================================================
   ui.js — byggeklosser alle sidene kan bruke
   ============================================================ */

export function bekreft({ tittel, tekst, bekreftTekst = "Ja", avbrytTekst = "Nei, behold", fare = false }) {
  return new Promise((resolve) => {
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
      resolve(svar);
    }

    function vedTast(e) {
      if (e.key === "Escape") lukk(false);
    }

    bakgrunn.addEventListener("click", (e) => {
      const knapp = e.target.closest("[data-svar]");
      if (knapp) return lukk(knapp.dataset.svar === "ja");
      if (e.target === bakgrunn) lukk(false);
    });
    document.addEventListener("keydown", vedTast);

    document.body.appendChild(bakgrunn);
    bakgrunn.querySelector(fare ? "[data-svar='nei']" : "[data-svar='ja']").focus();
  });
}

/**
 * Alt en bruker har skrevet må escapes før det blir HTML.
 * Uten dette kan et familiemedlem hete <img onerror=...> og
 * kjøre kode hos alle andre i husstanden.
 */
export function esc(tekst) {
  return String(tekst ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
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

