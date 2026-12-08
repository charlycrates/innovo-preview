/**
 * INNOVO HOGAR — EDITORIAL HOMEPAGE CONTROLLER
 * Cortina GSAP, Header Scroll, Menú Móvil, Swipers, Acordeón, AOS y Formulario WhatsApp.
 */
document.addEventListener("DOMContentLoaded", () => {
  initIntroCurtain();
  initHeaderScroll();
  initMobileMenu();
  initSwipers();
  initAccordion();
  if (typeof window.initEditorialBeforeAfter === "function") {
    window.initEditorialBeforeAfter();
  }
  initConfigBindings();
  initContactForm();
  initAmbientVideos();
  initAOS();
});

/* --------------------------------------------------------------------------
   0. CORTINA DE INTRO GSAP (1ra visita por sesión + failsafe)
   -------------------------------------------------------------------------- */
function initIntroCurtain() {
  const curtain = document.getElementById("intro-curtain");
  const logo = document.getElementById("intro-logo");
  if (!curtain || !logo) return;

  const hideImmediate = () => {
    curtain.classList.add("is-hidden");
    curtain.setAttribute("aria-hidden", "true");
  };

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let alreadyShown = false;
  try {
    alreadyShown = sessionStorage.getItem("innovoIntroShown") === "1";
  } catch (_err) {
    alreadyShown = false;
  }

  if (prefersReduced || alreadyShown) {
    hideImmediate();
    return;
  }

  if (typeof window.gsap === "undefined") {
    hideImmediate();
    return;
  }

  try {
    sessionStorage.setItem("innovoIntroShown", "1");
  } catch (_err) {
    // Strict privacy modes may block sessionStorage; proceed without persisting
  }

  const text = logo.textContent.trim();
  logo.textContent = "";
  const spans = [];
  for (const ch of text) {
    const span = document.createElement("span");
    span.textContent = ch;
    logo.appendChild(span);
    spans.push(span);
  }

  const introLockup = curtain.querySelector(".intro-lockup");
  const introMark = curtain.querySelector(".intro-mark");
  const introRule = curtain.querySelector(".intro-rule");
  const introTagline = curtain.querySelector(".intro-tagline");

  const failsafe = window.setTimeout(hideImmediate, 3200);

  const tl = window.gsap.timeline({
    onComplete: () => {
      window.clearTimeout(failsafe);
      hideImmediate();
    }
  });

  if (introMark) {
    tl.to(introMark, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0);
  }

  tl.to(
    spans,
    {
      opacity: 1,
      duration: 0.5,
      stagger: 0.045,
      ease: "power2.out"
    },
    0.08
  );

  if (introRule || introTagline) {
    tl.to(
      [introRule, introTagline].filter(Boolean),
      { opacity: 1, duration: 0.45, stagger: 0.08, ease: "power2.out" },
      0.32
    );
  }

  tl.to({}, { duration: 0.25 })
    .to(
      introLockup || logo,
      {
        opacity: 0,
        duration: 0.7,
        ease: "power2.inOut"
      },
      "+=0"
    )
    .to(
      curtain,
      {
        xPercent: -100,
        duration: 1.15,
        ease: "power2.out"
      },
      "<"
    );
}

/* --------------------------------------------------------------------------
   1. HEADER SCROLL (>200px desktop / >100px móvil)
   -------------------------------------------------------------------------- */
function initHeaderScroll() {
  const header = document.getElementById("ed-header");
  if (!header) return;

  const update = () => {
    const threshold = window.innerWidth <= 991 ? 100 : 200;
    header.classList.toggle("is-scrolled", window.scrollY > threshold);
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

/* --------------------------------------------------------------------------
   2. MENÚ MÓVIL FULL-SCREEN (menú -> abrir -> cerrar + GSAP stagger)
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById("ed-menu-toggle");
  const label = document.getElementById("ed-menu-label");
  const overlay = document.getElementById("ed-mobile-menu");
  if (!toggle || !label || !overlay) return;

  const links = overlay.querySelectorAll(".ed-mobile-link");
  let isOpen = false;
  let labelTimer = null;

  const setLabel = (text) => {
    clearTimeout(labelTimer);
    label.style.opacity = "0";
    labelTimer = window.setTimeout(() => {
      label.textContent = text;
      label.style.opacity = "1";
      labelTimer = null;
    }, 140);
  };

  const openMenu = () => {
    isOpen = true;
    document.body.classList.add("menu-open");
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    setLabel("cerrar");

    if (typeof window.gsap !== "undefined") {
      window.gsap.fromTo(
        links,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power2.out", delay: 0.12 }
      );
    }
  };

  const closeMenu = () => {
    isOpen = false;
    document.body.classList.remove("menu-open");
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    setLabel("menú");
  };

  toggle.addEventListener("click", () => {
    if (isOpen) closeMenu();
    else openMenu();
  });

  toggle.addEventListener("mouseenter", () => {
    if (!isOpen) setLabel("abrir");
  });

  toggle.addEventListener("mouseleave", () => {
    if (!isOpen) setLabel("menú");
  });

  links.forEach((link) => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 992 && isOpen) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   3. SWIPERS (Hero Fade, Proyectos 3-Col, Testimonios Fade, Marquee Marcas)
   -------------------------------------------------------------------------- */
function padTwo(num) {
  return String(num).padStart(2, "0");
}

function bindProgressControls(swiper, total, progressId, currentId, totalId) {
  if (!total || total <= 0) return;
  const fill = document.getElementById(progressId);
  const currentEl = document.getElementById(currentId);
  const totalEl = document.getElementById(totalId);

  if (totalEl) totalEl.textContent = padTwo(total);

  const sync = () => {
    const idx = (swiper.realIndex % total) + 1;
    if (currentEl) currentEl.textContent = padTwo(idx);
    if (fill) fill.style.width = `${(idx / total) * 100}%`;
  };

  swiper.on("slideChange", sync);
  sync();
}

function initSwipers() {
  if (typeof window.Swiper === "undefined") return;

  // 3A. Hero Full-Bleed Fade
  if (document.querySelector(".ed-hero-swiper")) {
    new window.Swiper(".ed-hero-swiper", {
      effect: "fade",
      fadeEffect: { crossFade: true },
      speed: 800,
      loop: true,
      allowTouchMove: false,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false
      },
      pagination: {
        el: ".ed-hero-pagination",
        clickable: true
      }
    });
  }

  // 3B. Carrusel de Proyectos 3 Columnas (4:5)
  const projectsEl = document.querySelector(".ed-projects-swiper");
  if (projectsEl) {
    const totalSlides = projectsEl.querySelectorAll(".swiper-slide").length;
    const projectsSwiper = new window.Swiper(".ed-projects-swiper", {
      slidesPerView: 1,
      spaceBetween: 0,
      speed: 1000,
      loop: true,
      autoplay: {
        delay: 3200,
        disableOnInteraction: false
      },
      breakpoints: {
        768: {
          slidesPerView: 2,
          spaceBetween: 25
        },
        992: {
          slidesPerView: 3,
          spaceBetween: 50
        }
      },
      navigation: {
        prevEl: "#ed-projects-prev",
        nextEl: "#ed-projects-next"
      }
    });
    bindProgressControls(
      projectsSwiper,
      totalSlides,
      "ed-projects-progress",
      "ed-projects-current",
      "ed-projects-total"
    );
  }

  // 3C. Testimonios Fade
  const testimonialsEl = document.querySelector(".ed-testimonials-swiper");
  if (testimonialsEl) {
    const totalQuotes = testimonialsEl.querySelectorAll(".swiper-slide").length;
    const testimonialsSwiper = new window.Swiper(".ed-testimonials-swiper", {
      effect: "fade",
      fadeEffect: { crossFade: true },
      speed: 1000,
      loop: true,
      autoplay: {
        delay: 7500,
        disableOnInteraction: false
      },
      navigation: {
        prevEl: "#ed-testimonials-prev",
        nextEl: "#ed-testimonials-next"
      }
    });
    bindProgressControls(
      testimonialsSwiper,
      totalQuotes,
      "ed-testimonials-progress",
      "ed-testimonials-current",
      "ed-testimonials-total"
    );
  }

  // 3D. Marquee Continuo Infinito de Marcas
  if (document.querySelector(".ed-marquee-swiper")) {
    new window.Swiper(".ed-marquee-swiper", {
      slidesPerView: "auto",
      loop: true,
      speed: 4500,
      allowTouchMove: false,
      autoplay: {
        delay: 0,
        disableOnInteraction: false
      }
    });
  }
}

/* --------------------------------------------------------------------------
   4. ACORDEÓN ACCESIBLE (LO QUE HACEMOS)
   -------------------------------------------------------------------------- */
function initAccordion() {
  const triggers = document.querySelectorAll(".ed-accordion-trigger");
  if (!triggers.length) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const targetId = btn.getAttribute("aria-controls");
      const targetPanel = targetId ? document.getElementById(targetId) : null;

      triggers.forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const otherId = other.getAttribute("aria-controls");
        const otherPanel = otherId ? document.getElementById(otherId) : null;
        if (otherPanel) otherPanel.classList.remove("is-open");
      });

      if (!expanded && targetPanel) {
        btn.setAttribute("aria-expanded", "true");
        targetPanel.classList.add("is-open");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. INYECCIÓN DINÁMICA DESDE INNOVO_CONFIG (FOOTER, INSTAGRAM Y COMUNAS)
   -------------------------------------------------------------------------- */
function initConfigBindings() {
  const cfg = window.INNOVO_CONFIG;
  if (!cfg) return;

  const phoneEl = document.getElementById("footer-phone");
  if (phoneEl) {
    phoneEl.textContent = cfg.phone;
    phoneEl.href = cfg.generateWhatsAppUrl(
      "Hola Innovo Hogar, estoy visitando su sitio web y me gustaría conversar sobre un proyecto."
    );
  }

  const emailEl = document.getElementById("footer-email");
  if (emailEl) {
    emailEl.textContent = cfg.email;
    emailEl.href = `mailto:${cfg.email}`;
  }

  const igFooterEl = document.getElementById("footer-instagram");
  if (igFooterEl) {
    igFooterEl.textContent = cfg.instagramHandle;
    igFooterEl.href = cfg.instagram;
  }

  document.querySelectorAll("[data-ig-link]").forEach((el) => {
    el.href = cfg.instagram;
  });

  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Poblar comunas en el select del formulario manteniendo las opciones extendidas
  const comunaSelect = document.getElementById("cc-comuna");
  if (comunaSelect && Array.isArray(cfg.coverage)) {
    const extraComunas = [
      "Huechuraba",
      "La Florida",
      "Maipú",
      "Puente Alto",
      "San Bernardo",
      "Macul",
      "San Miguel",
      "Región de Valparaíso",
      "Región de O'Higgins",
      "Otra región"
    ];
    const allComunas = [...cfg.coverage];
    extraComunas.forEach((c) => {
      if (!allComunas.includes(c)) allComunas.push(c);
    });

    allComunas.forEach((comuna) => {
      const opt = document.createElement("option");
      opt.value = comuna;
      opt.textContent = comuna;
      comunaSelect.appendChild(opt);
    });
  }
}

/* --------------------------------------------------------------------------
   6. FORMULARIO OSCURO (#contacto) — VALIDACIÓN INLINE + WHATSAPP
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("ed-contact-form");
  if (!form) return;

  const phoneInput = document.getElementById("cc-telefono");
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      const digits = phoneInput.value.replace(/\D/g, "");
      if (digits.length <= 3) {
        phoneInput.value = "+569 ";
        return;
      }
      const localDigits = digits.replace(/^569/, "").slice(0, 8);
      const formatted = localDigits ? `+569 ${localDigits}` : "+569 ";
      if (phoneInput.value !== formatted) {
        phoneInput.value = formatted;
      }
    });
  }

  const setGroupError = (groupEl, hasError) => {
    if (!groupEl) return;
    groupEl.classList.toggle("has-error", hasError);
  };

  const feedback = document.getElementById("cc-feedback");
  const feedbackLink = document.getElementById("cc-feedback-link");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (feedback) feedback.classList.remove("is-visible");

    const servicio = form.querySelector('input[name="servicio"]:checked');
    const tamano = form.querySelector('input[name="tamano"]:checked');
    const nombre = document.getElementById("cc-nombre");
    const email = document.getElementById("cc-email");
    const telefono = document.getElementById("cc-telefono");
    const comuna = document.getElementById("cc-comuna");
    const mensaje = document.getElementById("cc-mensaje");

    const checks = [
      { group: form.querySelector('[data-group="servicio"]'), ok: Boolean(servicio), focusEl: form.querySelector('input[name="servicio"]') },
      { group: form.querySelector('[data-group="tamano"]'), ok: Boolean(tamano), focusEl: form.querySelector('input[name="tamano"]') },
      { group: nombre.closest(".cc-group"), ok: nombre.value.trim().length >= 2, focusEl: nombre },
      { group: email.closest(".cc-group"), ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), focusEl: email },
      { group: telefono.closest(".cc-group"), ok: /^569\d{8}$/.test(telefono.value.replace(/\D/g, "")), focusEl: telefono },
      { group: comuna.closest(".cc-group"), ok: comuna.value.trim() !== "", focusEl: comuna },
      { group: mensaje.closest(".cc-group"), ok: mensaje.value.trim().length >= 5, focusEl: mensaje }
    ];

    let firstInvalid = null;
    checks.forEach((item) => {
      setGroupError(item.group, !item.ok);
      if (!item.ok && !firstInvalid) firstInvalid = item.focusEl;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const summary =
      `Hola Innovo Hogar, quiero conversar sobre un proyecto:\n\n` +
      `• Qué tengo en mente: ${servicio.value}\n` +
      `• Tamaño aproximado: ${tamano.value}\n` +
      `• Nombre: ${nombre.value.trim()}\n` +
      `• Correo: ${email.value.trim()}\n` +
      `• Teléfono: ${telefono.value.trim()}\n` +
      `• Comuna / Región: ${comuna.value}\n` +
      `• Mensaje: ${mensaje.value.trim()}`;

    const waUrl =
      window.INNOVO_CONFIG && typeof window.INNOVO_CONFIG.generateWhatsAppUrl === "function"
        ? window.INNOVO_CONFIG.generateWhatsAppUrl(summary)
        : `https://wa.me/56987654321?text=${encodeURIComponent(summary)}`;

    if (feedbackLink) feedbackLink.href = waUrl;
    if (feedback) feedback.classList.add("is-visible");

    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  // Limpiar error al interactuar
  form.querySelectorAll("input, select, textarea").forEach((el) => {
    const clear = () => setGroupError(el.closest(".cc-group"), false);
    el.addEventListener("input", clear);
    el.addEventListener("change", clear);
  });
}

/* --------------------------------------------------------------------------
   7. VIDEOS AMBIENTALES SILENCIOSOS (RESPETANDO REDUCED MOTION)
   -------------------------------------------------------------------------- */
function initAmbientVideos() {
  const videos = document.querySelectorAll(".ed-ambient-video");
  if (!videos.length) return;

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  videos.forEach((video) => {
    video.muted = true;
    video.defaultMuted = true;
    if (prefersReduced) {
      video.pause();
      video.removeAttribute("autoplay");
      return;
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  });
}

/* --------------------------------------------------------------------------
   8. AOS (Scroll Reveals Suaves)
   -------------------------------------------------------------------------- */
function initAOS() {
  if (typeof window.AOS === "undefined") {
    document.querySelectorAll("[data-aos]").forEach((el) => {
      el.removeAttribute("data-aos");
    });
    return;
  }
  window.AOS.init({
    once: true,
    duration: 900,
    easing: "ease-out",
    offset: 60
  });
}
