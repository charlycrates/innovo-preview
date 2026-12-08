/**
 * INNOVO HOGAR — CONTROLADOR DE PÁGINAS INTERIORES EDITORIALES
 * Gestiona el portafolio filtrable con patrón asimétrico (proyectos.html)
 * y la ficha técnica dinámica con lightbox accesible (proyecto.html).
 */
document.addEventListener("DOMContentLoaded", () => {
  initPortfolioPage();
  initCaseStudyPage();
});

/* --------------------------------------------------------------------------
   1. PORTAFOLIO ASIMÉTRICO Y FILTRABLE (proyectos.html)
   -------------------------------------------------------------------------- */
function initPortfolioPage() {
  const grid = document.getElementById("ed-portfolio-grid");
  if (!grid) return;

  const projects = Array.isArray(window.INNOVO_PROJECTS) ? window.INNOVO_PROJECTS : [];
  const filterBtns = document.querySelectorAll(".port-filter[data-filter]");
  const hasAOS = typeof window.AOS !== "undefined";

  // Actualizar contadores dinámicos en cada botón de filtro
  filterBtns.forEach((btn) => {
    const filterKey = btn.getAttribute("data-filter");
    const count =
      filterKey === "all"
        ? projects.length
        : projects.filter((project) => project.category === filterKey).length;
    const countEl = btn.querySelector(".port-filter-count");
    if (countEl) {
      countEl.textContent = `(${count})`;
    }
  });

  const renderProjects = (filter, isInitialRender) => {
    grid.replaceChildren();

    const filtered =
      filter === "all"
        ? projects
        : projects.filter((project) => project.category === filter);

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "ed-body-copy ed-portfolio-empty";
      empty.textContent = "No hay proyectos registrados en esta categoría por el momento.";
      grid.appendChild(empty);
      return;
    }

    filtered.forEach((project, idx) => {
      const posClass = "pos-" + ((idx % 4) + 1);

      const article = document.createElement("article");
      article.className = `portfolio-item ${posClass}`;
      article.setAttribute("data-category", project.category);

      if (isInitialRender && hasAOS) {
        article.setAttribute("data-aos", "fade-up");
      }

      const link = document.createElement("a");
      link.className = "portfolio-card-link";
      link.href = `proyecto.html?id=${encodeURIComponent(project.id)}`;

      const thumb = document.createElement("div");
      thumb.className = "portfolio-thumb";

      const img = document.createElement("img");
      img.src = project.coverImage;
      img.alt = project.title;
      img.loading = idx < 2 ? "eager" : "lazy";
      thumb.appendChild(img);

      const info = document.createElement("div");
      info.className = "portfolio-card-info";

      const title = document.createElement("h3");
      title.className = "portfolio-card-title";
      title.textContent = project.title;

      const caption = document.createElement("p");
      caption.className = "portfolio-card-caption";
      caption.textContent = project.caption || project.style;

      info.appendChild(title);
      info.appendChild(caption);

      link.appendChild(thumb);
      link.appendChild(info);
      article.appendChild(link);
      grid.appendChild(article);
    });

    if (window.AOS) {
      if (typeof window.AOS.refreshHard === "function") {
        window.AOS.refreshHard();
      }
      if (typeof window.AOS.refresh === "function") {
        window.AOS.refresh();
      }
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filterKey = btn.getAttribute("data-filter") || "all";

      filterBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", active ? "true" : "false");
      });

      renderProjects(filterKey, false);
    });
  });

  renderProjects("all", true);
}

/* --------------------------------------------------------------------------
   2. FICHA DE CASO DE ESTUDIO + LIGHTBOX ACCESIBLE (proyecto.html)
   -------------------------------------------------------------------------- */
function createArrowSvg() {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "24");
  svg.setAttribute("height", "12");
  svg.setAttribute("viewBox", "0 0 24 12");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("d", "M1 6H23M18 1L23 6L18 11");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1");
  path.setAttribute("stroke-linecap", "square");

  svg.appendChild(path);
  return svg;
}

function initCaseStudyPage() {
  const caseRoot = document.getElementById("ed-case-study");
  if (!caseRoot) return;

  const projects = Array.isArray(window.INNOVO_PROJECTS) ? window.INNOVO_PROJECTS : [];
  if (!projects.length) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  let currentIndex = projects.findIndex((item) => item.id === requestedId);
  if (currentIndex === -1) currentIndex = 0;

  const project = projects[currentIndex];
  const nextProject = projects[(currentIndex + 1) % projects.length];

  document.title = `${project.title} | Portafolio Innovo Hogar`;

  // Hero del proyecto
  const heroImg = document.getElementById("case-hero-img");
  if (heroImg) {
    heroImg.src = project.heroImage;
    heroImg.alt = project.heroAlt || project.title;
  }

  const titleEl = document.getElementById("case-title");
  if (titleEl) {
    titleEl.textContent = project.title;
  }

  const subtitleEl = document.getElementById("case-subtitle");
  if (subtitleEl) {
    subtitleEl.textContent = project.subtitle || `${project.style} — ${project.location}`;
  }

  // Relato editorial
  const headingEl = document.getElementById("case-heading");
  if (headingEl) {
    headingEl.textContent = project.heading || project.style;
  }

  const narrativeEl = document.getElementById("case-narrative");
  if (narrativeEl) {
    narrativeEl.replaceChildren();
    const paragraphs = Array.isArray(project.narrative) ? project.narrative : [];
    paragraphs.forEach((paragraphText) => {
      const p = document.createElement("p");
      p.className = "ed-body-copy";
      p.textContent = paragraphText;
      narrativeEl.appendChild(p);
    });
  }

  // Especificaciones técnicas (4 columnas hairline)
  const specsEl = document.getElementById("case-specs");
  if (specsEl) {
    specsEl.replaceChildren();
    const specs = [
      { label: "Ubicación", value: project.location },
      { label: "Estilo", value: project.style },
      { label: "Superficie", value: project.dimensions },
      { label: "Plazo", value: project.timeframe }
    ];

    specs.forEach((spec) => {
      const item = document.createElement("div");
      item.className = "ed-spec-item";

      const labelEl = document.createElement("span");
      labelEl.className = "ed-spec-label";
      labelEl.textContent = spec.label;

      const valueEl = document.createElement("span");
      valueEl.className = "ed-spec-value";
      valueEl.textContent = spec.value || "";

      item.appendChild(labelEl);
      item.appendChild(valueEl);
      specsEl.appendChild(item);
    });
  }

  // Materiales principales
  const materialsEl = document.getElementById("case-materials");
  if (materialsEl) {
    const materials = Array.isArray(project.materials) ? project.materials : [];
    materialsEl.textContent = materials.length
      ? `Materiales principales: ${materials.join(" · ")}`
      : "";
  }

  // Lightbox accesible
  const galleryImages = Array.isArray(project.gallery) ? project.gallery : [];
  const galleryCaptions = Array.isArray(project.galleryCaptions) ? project.galleryCaptions : [];

  const lightbox = document.getElementById("ed-lightbox");
  const lbImg = document.getElementById("ed-lightbox-img");
  const lbCaption = document.getElementById("ed-lightbox-caption");
  const lbClose =
    document.getElementById("ed-lightbox-close") ||
    (lightbox ? lightbox.querySelector(".ed-lightbox-close") : null);
  const lbPrev =
    document.getElementById("ed-lightbox-prev") ||
    (lightbox ? lightbox.querySelector(".ed-lightbox-prev") : null);
  const lbNext =
    document.getElementById("ed-lightbox-next") ||
    (lightbox ? lightbox.querySelector(".ed-lightbox-next") : null);

  let activeSlide = 0;
  let isLightboxOpen = false;
  let lastTriggerEl = null;

  const renderLightboxSlide = (index) => {
    if (!galleryImages.length) return;
    const total = galleryImages.length;
    activeSlide = ((index % total) + total) % total;

    const src = galleryImages[activeSlide];
    const caption = galleryCaptions[activeSlide] || `${project.title} — Vista ${activeSlide + 1}`;
    const counter = `${String(activeSlide + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

    if (lbImg) {
      lbImg.src = src;
      lbImg.alt = caption;
    }
    if (lbCaption) {
      lbCaption.textContent = `${counter} — ${caption}`;
    }
  };

  const openLightbox = (index, triggerEl) => {
    if (!lightbox || !galleryImages.length) return;
    lastTriggerEl = triggerEl || document.activeElement;
    isLightboxOpen = true;
    renderLightboxSlide(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    if (lbClose) lbClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || !isLightboxOpen) return;
    isLightboxOpen = false;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  };

  if (lightbox) {
    if (galleryImages.length <= 1) {
      if (lbPrev) lbPrev.hidden = true;
      if (lbNext) lbNext.hidden = true;
    }

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => renderLightboxSlide(activeSlide - 1));
    if (lbNext) lbNext.addEventListener("click", () => renderLightboxSlide(activeSlide + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!isLightboxOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        renderLightboxSlide(activeSlide - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        renderLightboxSlide(activeSlide + 1);
      } else if (e.key === "Tab") {
        const focusables = [lbClose, lbPrev, lbNext].filter(
          (el) => el && !el.hidden && !el.disabled
        );
        if (!focusables.length) return;
        const idx = focusables.indexOf(document.activeElement);
        if (e.shiftKey && (idx <= 0 || idx === -1)) {
          e.preventDefault();
          focusables[focusables.length - 1].focus();
        } else if (!e.shiftKey && idx === focusables.length - 1) {
          e.preventDefault();
          focusables[0].focus();
        }
      }
    });
  }

  // Galería de fotografías del proyecto (y video ambiental 4:5 si el caso lo incluye)
  const galleryEl = document.getElementById("case-gallery");
  if (galleryEl) {
    galleryEl.replaceChildren();
    galleryImages.forEach((src, idx) => {
      const shotBtn = document.createElement("button");
      shotBtn.type = "button";
      shotBtn.className = idx === 0 ? "ed-case-shot ed-case-shot--wide" : "ed-case-shot";

      const caption = galleryCaptions[idx] || `${project.title} — Fotografía ${idx + 1}`;
      shotBtn.setAttribute("aria-label", `Ampliar fotografía: ${caption}`);

      const img = document.createElement("img");
      img.src = src;
      img.alt = caption;
      img.loading = idx === 0 ? "eager" : "lazy";
      shotBtn.appendChild(img);

      shotBtn.addEventListener("click", () => openLightbox(idx, shotBtn));
      galleryEl.appendChild(shotBtn);

      if (idx === 0 && project.video && project.video.src) {
        const videoWrap = document.createElement("figure");
        videoWrap.className = "ed-case-shot ed-case-shot--video";

        const prefersReduced =
          window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const video = document.createElement("video");
        video.className = "ed-ambient-video";
        video.autoplay = !prefersReduced;
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "metadata";
        if (project.video.poster) {
          video.poster = project.video.poster;
        }
        video.setAttribute(
          "aria-label",
          project.video.caption || `${project.title} — Recorrido en video`
        );

        const source = document.createElement("source");
        source.src = project.video.src;
        source.type = "video/mp4";
        video.appendChild(source);

        const badge = document.createElement("span");
        badge.className = "ed-media-badge";
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = "REEL";

        videoWrap.appendChild(video);
        videoWrap.appendChild(badge);
        galleryEl.appendChild(videoWrap);
      }
    });
  }

  // Enlace circular al siguiente proyecto
  const nextLink = document.getElementById("case-next-link");
  if (nextLink && nextProject) {
    nextLink.href = `proyecto.html?id=${encodeURIComponent(nextProject.id)}`;
    nextLink.replaceChildren();

    const nextText = document.createElement("span");
    nextText.textContent = nextProject.title;
    nextLink.appendChild(nextText);
    nextLink.appendChild(createArrowSvg());
  }

  if (window.AOS && typeof window.AOS.refresh === "function") {
    window.AOS.refresh();
  }
}
