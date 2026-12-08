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