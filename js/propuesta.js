/**
 * INNOVO HOGAR - CONTROLADOR DE PROPUESTA COMERCIAL INTERACTIVA
 * Permite elegir entre las dos opciones de pago y enviar la aprobacion directa por WhatsApp.
 */
document.addEventListener("DOMContentLoaded", () => {
  const TARGET_PHONE = "56961238295";
  const OPTIONS = {
    "opcion-1": {
      label: "Opción 1: $295.000 al aprobar y $295.000 al publicar en vivo en innovohogar.cl",
      waText:
        "Hola! Revisé la propuesta web de Innovo Hogar ($590.000 CLP) y la apruebo con la Opción 1 ($295.000 al aprobar y $295.000 al publicar en vivo en innovohogar.cl). Avanzamos con el dominio!"
    },
    "opcion-2": {
      label: "Opción 2: $400.000 al aprobar y publicar en vivo en innovohogar.cl + $190.000 a 30 días",
      waText:
        "Hola! Revisé la propuesta web de Innovo Hogar ($590.000 CLP) y la apruebo con la Opción 2 ($400.000 al aprobar y publicar en vivo en innovohogar.cl, y $190.000 a los 30 días). Avanzamos con el dominio!"
    }
  };

  const optionCards = document.querySelectorAll(".p-pay-option[data-option]");
  const selectedLabelEl = document.getElementById("p-selected-label");
  const approveBtn = document.getElementById("p-approve-btn");
  const feedbackEl = document.getElementById("p-approve-feedback");
  const fallbackLink = document.getElementById("p-fallback-link");
  const doubtLink = document.getElementById("p-doubt-link");
  const printBtn = document.getElementById("p-print-btn");

  const buildWaUrl = (message) =>
    `https://wa.me/${TARGET_PHONE}?text=${encodeURIComponent(message)}`;

  if (doubtLink) {
    doubtLink.href = buildWaUrl(
      "Hola! Estuve viendo la propuesta web de Innovo Hogar y quiero hacerte una consulta puntual antes de aprobar."
    );
  }

  const syncSelection = (selectedKey) => {
    const cfg = OPTIONS[selectedKey] || OPTIONS["opcion-1"];
    const waUrl = buildWaUrl(cfg.waText);

    optionCards.forEach((card) => {
      const key = card.getAttribute("data-option");
      const input = card.querySelector('input[type="radio"]');
      const active = key === selectedKey;
      card.classList.toggle("is-selected", active);
      if (input) input.checked = active;
    });

    if (selectedLabelEl) {
      selectedLabelEl.textContent = `Modalidad seleccionada: ${cfg.label}`;
    }
    if (approveBtn) {
      approveBtn.href = waUrl;
    }
    if (fallbackLink) {
      fallbackLink.href = waUrl;
    }
  };

  optionCards.forEach((card) => {
    const input = card.querySelector('input[type="radio"]');
    const key = card.getAttribute("data-option");
    card.addEventListener("click", () => syncSelection(key));
    if (input) {
      input.addEventListener("change", () => {
        if (input.checked) syncSelection(key);
      });
    }
  });

  if (approveBtn && feedbackEl) {
    approveBtn.addEventListener("click", () => {
      feedbackEl.classList.add("is-visible");
    });
  }

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  syncSelection("opcion-1");
});
