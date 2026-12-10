/**
 * INNOVO HOGAR — MOTOR INTERACTIVO DEL CUESTIONARIO (AUTOGUARDADO GOOGLE SHEETS)
 * ---------------------------------------------------------------------------
 * 1. Pega aquí abajo la URL /exec que obtengas al implementar
 *    scripts/google-apps-script/innovo_sheets_backend.gs en tu Google Sheet.
 * 2. Mientras SHEETS_WEBAPP_URL esté vacío, el cuestionario funciona 100% en
 *    modo local (localStorage) con cálculo en vivo de % y exportación manual.
 */
(function () {
  const BRIEF_CONFIG = {
    SHEETS_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbxo2qUgUI_rR2t_DRV_AFvNR4SPAYMY7EgoRmc2YXkpCa69Z7lmMH_izHUPOZLEzxag/exec",
    API_KEY: "innovo-brief-2026",
    STORAGE_KEY: "innovoBriefDraftV1"
  };

  // Campos base para medir el % real de avance (1 por pregunta relevante)
  const TRACKED_FIELDS = [
    "whatsapp",
    "email_contacto",
    "instagram_handle",
    "comunas",
    "fuera_santiago",
    "marca_inapi",
    "dominio_comprado",
    "identidad_frase",
    "anos_oficio",
    "taller_propio",
    "garantia_real",
    "plazos_reales",
    "visita_tecnica",
    "render_3d",
    "alcance_obra",
    "respuesta_horas",
    "medios_pago",
    "marcas_reales",
    "servicios_reales",
    "cliente_ideal",
    "ticket_referencial",
    "objeciones_clientes",
    "diferenciador_real",
    "flujo_post_contacto",
    "tono_vocabulario",
    "proj_nogal_comuna",
    "proj_grafito_comuna",
    "proj_roble_comuna",
    "proj_nordica_comuna",
    "proj_nordica_misma_obra",
    "proj_quincho_comuna",
    "proj_espacios_comuna",
    "antes_despues_opcion",
    "videos_y_fotos_hd",
    "foto_estudio_ok",
    "testimonios_reales",
    "logo_original_archivo",
    "mantener_eslogan",
    "equipo_nombres",
    "historia_innovo",
    "copia_correo_leads",
    "menu_servicios",
    "pauta_ads"
  ];

  const FIELD_LABELS = {
    whatsapp: "WhatsApp de recepción",
    email_contacto: "Correo de contacto",
    instagram_handle: "Instagram oficial",
    comunas: "Comunas de cobertura",
    otras_comunas: "Otras comunas",
    fuera_santiago: "Atención fuera de Santiago",
    marca_inapi: "Registro de marca INAPI (®)",
    dominio_comprado: "Dominio comprado en registros.com",
    identidad_frase: "Cómo definirse en la web",
    anos_oficio: "Años de experiencia reales",
    taller_propio: "Fabricación en taller propio",
    taller_comuna: "Comuna del taller / aclaración",
    garantia_real: "Garantía real ofrecida",
    plazos_reales: "Plazos reales de fabricación e instalación",
    visita_tecnica: "Visita técnica y medición",
    render_3d: "Diseño / render 3D",
    alcance_obra: "Alcance de remodelación",
    respuesta_horas: "Compromiso de respuesta",
    medios_pago: "Medios y etapas de pago",
    marcas_reales: "Marcas de herrajes, tableros y cubiertas",
    otras_marcas: "Otras marcas trabajadas",
    servicios_reales: "Servicios principales a ofrecer",
    otros_servicios: "Otros muebles especiales",
    cliente_ideal: "Perfil de cliente ideal",
    ticket_referencial: "Rango de inversión referencial (uso interno)",
    objeciones_clientes: "Top 3 miedos u objeciones de clientes",
    diferenciador_real: "Diferenciador frente a mueblistas y retail",
    flujo_post_contacto: "Qué ocurre tras recibir un WhatsApp",
    tono_vocabulario: "Tratamiento y modismos chilenos",
    proj_nogal_comuna: "Proyecto 1 (Nogal & Mármol) — Comuna",
    proj_nogal_detalle: "Proyecto 1 — Nombre/materiales/plazo",
    proj_grafito_comuna: "Proyecto 2 (Grafito & Roble) — Comuna",
    proj_grafito_detalle: "Proyecto 2 — Nombre/materiales/plazo",
    proj_roble_comuna: "Proyecto 3 (Roble & Cuarzo) — Comuna",
    proj_roble_detalle: "Proyecto 3 — Nombre/materiales/plazo",
    proj_nordica_comuna: "Proyecto 4 (Nórdica & Hormigón) — Comuna",
    proj_nordica_misma_obra: "Proyecto 4 — ¿Misma casa u obras distintas?",
    proj_nordica_detalle: "Proyecto 4 — Nombre/materiales/plazo",
    proj_quincho_comuna: "Proyecto 5 (Quincho Arquitectónico) — Comuna",
    proj_quincho_detalle: "Proyecto 5 — Detalles/materiales",
    proj_espacios_comuna: "Proyecto 6 (Baño, Vestidor & Bar) — Comuna",
    proj_espacios_detalle: "Proyecto 6 — ¿Separar o mantener juntos?",
    antes_despues_opcion: "Sección Antes & Después",
    videos_y_fotos_hd: "Videos adicionales o fotos originales sin comprimir",
    foto_estudio_ok: "Foto para sección El Estudio / Taller",
    testimonios_reales: "Testimonios reales de clientes",
    logo_original_archivo: "Archivo original del isotipo IH",
    mantener_eslogan: "Mantener eslogan 'Tu espacio, nuestra experiencia'",
    equipo_nombres: "Nombres y roles para Nosotros",
    historia_innovo: "Historia breve de Innovo Hogar",
    copia_correo_leads: "Respaldo de leads por correo",
    menu_servicios: "Visibilidad de SERVICIOS en menú superior",
    pauta_ads: "Campañas Meta Ads / Google Ads",
    comentarios_extra: "Observaciones adicionales"
  };

  let saveTimer = null;
  let lastTouchedField = "";
  let currentStatus = "draft";

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("q-form");
    if (!form) return;

    restoreLocalDraft(form);
    updateProgressUI(form);
    hydrateFromSheets(form);

    form.addEventListener("input", (e) => onFieldChanged(form, e.target));
    form.addEventListener("change", (e) => onFieldChanged(form, e.target));

    const whatsappBtn = document.getElementById("q-whatsapp-btn");
    if (whatsappBtn) {
      whatsappBtn.addEventListener("click", () => handleSendWhatsApp(form));
    }

    const copyBtn = document.getElementById("q-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => handleCopySummary(form));
    }

    const downloadBtn = document.getElementById("q-download-btn");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => handleDownloadJson(form));
    }
  });

  function onFieldChanged(form, targetEl) {
    if (targetEl && targetEl.name) {
      lastTouchedField = targetEl.name;
    }
    const payload = collectPayload(form, currentStatus);
    saveLocalDraft(payload);
    updateProgressUI(form);
    scheduleRemoteSave(payload);
  }

  function collectAnswers(form) {
    const answers = {};
    const fieldEls = form.querySelectorAll("input[name], textarea[name], select[name]");

    // Inicializar grupos conocidos
    fieldEls.forEach((el) => {
      const name = el.name;
      if (el.type === "checkbox") {
        if (!Array.isArray(answers[name])) answers[name] = [];
        if (el.checked) answers[name].push(el.value);
      } else if (el.type === "radio") {
        if (el.checked) answers[name] = el.value;
        else if (!(name in answers)) answers[name] = "";
      } else {
        answers[name] = el.value.trim();
      }
    });

    return answers;
  }

  function isAnswered(val) {
    if (Array.isArray(val)) return val.length > 0;
    return typeof val === "string" && val.trim().length > 0;
  }

  function computeProgress(answers) {
    let answered = 0;
    TRACKED_FIELDS.forEach((key) => {
      if (isAnswered(answers[key])) answered += 1;
    });
    const total = TRACKED_FIELDS.length;
    const pct = total ? Math.round((answered / total) * 100) : 0;
    return { answered, total, pct };
  }

  function collectPayload(form, statusOverride) {
    const answers = collectAnswers(form);
    const progress = computeProgress(answers);
    const items = Object.keys(answers).map((key) => {
      const el = form.querySelector(`[name="${CSS.escape(key)}"]`);
      const blockEl = el ? el.closest("[data-block-title]") : null;
      return {
        id: key,
        block: blockEl ? blockEl.getAttribute("data-block-title") : "General",
        label: FIELD_LABELS[key] || key,
        value: Array.isArray(answers[key]) ? answers[key].join(", ") : answers[key]
      };
    });

    return {
      type: "brief",
      key: BRIEF_CONFIG.API_KEY,
      status: statusOverride || (progress.pct === 100 ? "completed" : "in_progress"),
      updatedAt: new Date().toISOString(),
      lastField: FIELD_LABELS[lastTouchedField] || lastTouchedField || "Inicio",
      progress,
      answers,
      items
    };
  }

  function updateProgressUI(form) {
    const answers = collectAnswers(form);
    const { answered, total, pct } = computeProgress(answers);

    const pctEl = document.getElementById("q-pct");
    const countEl = document.getElementById("q-count");
    const fillEl = document.getElementById("q-progress-fill");

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (countEl) countEl.textContent = `${answered} de ${total} respuestas clave`;
    if (fillEl) fillEl.style.width = `${pct}%`;
  }

  function setSyncStatus(text, stateClass) {
    const el = document.getElementById("q-sync-status");
    if (!el) return;
    el.textContent = text;
    el.classList.remove("is-synced", "is-saving", "is-error");
    if (stateClass) el.classList.add(stateClass);
  }

  function saveLocalDraft(payload) {
    try {
      localStorage.setItem(BRIEF_CONFIG.STORAGE_KEY, JSON.stringify(payload));
      if (!BRIEF_CONFIG.SHEETS_WEBAPP_URL) {
        setSyncStatus("Borrador guardado automáticamente en este dispositivo", "is-synced");
      }
    } catch (_err) {
      // Ignorar si el almacenamiento local está bloqueado
    }
  }

  function restoreLocalDraft(form) {
    try {
      const raw = localStorage.getItem(BRIEF_CONFIG.STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.answers) {
        applyAnswersToForm(form, parsed.answers);
      }
      if (!BRIEF_CONFIG.SHEETS_WEBAPP_URL) {
        setSyncStatus("Borrador recuperado en este dispositivo", "is-synced");
      }
    } catch (_err) {
      // Ignorar datos inválidos
    }
  }

  function applyAnswersToForm(form, answers) {
    if (!answers || typeof answers !== "object") return;
    Object.entries(answers).forEach(([key, val]) => {
      const nodes = form.querySelectorAll(`[name="${CSS.escape(key)}"]`);
      if (!nodes.length) return;
      const first = nodes[0];

      if (first.type === "checkbox") {
        const list = Array.isArray(val)
          ? val
          : typeof val === "string" && val
            ? val.split(",").map((s) => s.trim())
            : [];
        nodes.forEach((cb) => {
          cb.checked = list.includes(cb.value);
        });
      } else if (first.type === "radio") {
        nodes.forEach((rb) => {
          rb.checked = rb.value === String(val);
        });
      } else if (typeof val === "string") {
        first.value = val;
      }
    });
  }

  async function hydrateFromSheets(form) {
    if (!BRIEF_CONFIG.SHEETS_WEBAPP_URL) return;
    setSyncStatus("Cargando avance guardado en Google Sheets...", "is-saving");

    try {
      const url = `${BRIEF_CONFIG.SHEETS_WEBAPP_URL}?action=read&key=${encodeURIComponent(BRIEF_CONFIG.API_KEY)}`;
      const res = await fetch(url, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.ok && data.answers) {
        const hasRemoteAnswers = Object.values(data.answers).some(
          (val) => typeof val === "string" && val.trim().length > 0
        );

        if (hasRemoteAnswers) {
          applyAnswersToForm(form, data.answers);
          updateProgressUI(form);
          saveLocalDraft(collectPayload(form, data.status || "in_progress"));
          setSyncStatus("Sincronizado con Google Sheets", "is-synced");
        } else if (computeProgress(collectAnswers(form)).answered > 1) {
          await postToSheets(collectPayload(form, currentStatus));
        } else {
          setSyncStatus("Conectado a Google Sheets", "is-synced");
        }
      } else {
        setSyncStatus("Conectado a Google Sheets", "is-synced");
      }
    } catch (_err) {
      setSyncStatus("No se pudo leer Sheets; usando borrador local", "is-error");
    }
  }

  function scheduleRemoteSave(payload) {
    if (!BRIEF_CONFIG.SHEETS_WEBAPP_URL) return;
    setSyncStatus("Guardando cambios en Google Sheets...", "is-saving");
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => postToSheets(payload), 1200);
  }

  async function postToSheets(payload) {
    if (!BRIEF_CONFIG.SHEETS_WEBAPP_URL) return false;
    try {
      const res = await fetch(BRIEF_CONFIG.SHEETS_WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.ok) {
        const hhmm = new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });
        setSyncStatus(`Guardado en Google Sheets (${hhmm})`, "is-synced");
        return true;
      }
      throw new Error((data && data.error) || "Error de backend");
    } catch (_err) {
      setSyncStatus("Error temporal al guardar en Sheets (respaldo local activo)", "is-error");
      return false;
    }
  }

  async function handleSendWhatsApp(form) {
    currentStatus = "completed";
    const payload = collectPayload(form, "completed");
    saveLocalDraft(payload);

    if (BRIEF_CONFIG.SHEETS_WEBAPP_URL) {
      setSyncStatus("Guardando respuestas...", "is-saving");
      await postToSheets(payload);
    }

    const text = buildPlainSummary(payload);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      }
    } catch (_err) {
      // Continuar aunque el navegador bloquee clipboard automático
    }

    const banner = document.getElementById("q-final-banner");
    const encoded = encodeURIComponent(text);

    if (encoded.length <= 3600) {
      const waUrl = `https://wa.me/?text=${encoded}`;
      if (banner) {
        banner.replaceChildren();
        const msg = document.createElement("span");
        msg.textContent = `¡Listo (${payload.progress.pct}% completado)! Se abrirá WhatsApp con tu resumen armado (y también lo copiamos al portapapeles). Si no abrió automático: `;
        const link = document.createElement("a");
        link.href = waUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Abrir WhatsApp aquí";
        link.style.color = "var(--accent-champagne)";
        link.style.textDecoration = "underline";
        banner.appendChild(msg);
        banner.appendChild(link);
        banner.classList.add("is-visible");
      }
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } else if (banner) {
      banner.textContent = `¡Listo (${payload.progress.pct}% completado)! Como escribiste bastante detalle, copiamos tu resumen completo al portapapeles: pégalo directo en WhatsApp (o usa 'Descargar (.JSON)').`;
      banner.classList.add("is-visible");
    }
  }

  function buildPlainSummary(payload) {
    const lines = [
      `CUESTIONARIO INNOVO HOGAR (${payload.progress.pct}% completado — ${payload.progress.answered}/${payload.progress.total})`,
      "=================================================="
    ];
    let lastBlock = "";
    payload.items.forEach((item) => {
      if (!item.value) return;
      if (item.block !== lastBlock) {
        lastBlock = item.block;
        lines.push("", `[${lastBlock.toUpperCase()}]`);
      }
      lines.push(`• ${item.label}: ${item.value}`);
    });
    return lines.join("\n");
  }

  async function handleCopySummary(form) {
    const payload = collectPayload(form, currentStatus);
    const text = buildPlainSummary(payload);
    const banner = document.getElementById("q-final-banner");
    try {
      await navigator.clipboard.writeText(text);
      if (banner) {
        banner.textContent = "Resumen copiado al portapapeles. Pégalo directo en WhatsApp o correo.";
        banner.classList.add("is-visible");
      }
    } catch (_err) {
      if (banner) {
        banner.textContent = "No pudimos acceder al portapapeles automático; usa 'Descargar respaldo (.JSON)'.";
        banner.classList.add("is-visible");
      }
    }
  }

  function handleDownloadJson(form) {
    const payload = collectPayload(form, currentStatus);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cuestionario-innovo-hogar-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
})();
