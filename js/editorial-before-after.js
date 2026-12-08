/**
 * INNOVO HOGAR — EDITORIAL BEFORE & AFTER COMPARATOR
 * Soporta arrastre con mouse/touch (Pointer Events), teclado (ArrowLeft/ArrowRight)
 * y cambio instantáneo entre transformaciones desde los tabs 0px.
 */
(function () {
  const BA_PROJECTS = {
    lascondes: {
      label: "Las Condes",
      before: "assets/img/editorial/ba-lascondes-before.webp",
      after: "assets/img/editorial/ba-lascondes-after.webp",
      altBefore: "Cocina Las Condes antes de la remodelación",
      altAfter: "Cocina Las Condes después de la remodelación a medida"
    },
    chicureo: {
      label: "Chicureo",
      before: "assets/img/editorial/ba-chicureo-before.webp",
      after: "assets/img/editorial/ba-chicureo-after.webp",
      altBefore: "Cocina Chicureo antes de la remodelación",
      altAfter: "Cocina Chicureo remodelada con isla central y mobiliario a medida"
    },
    vitacura: {
      label: "Vitacura",
      before: "assets/img/editorial/ba-vitacura-before.webp",
      after: "assets/img/editorial/ba-vitacura-after.webp",
      altBefore: "Cocina Vitacura antes de la remodelación",
      altAfter: "Cocina Vitacura remodelada en estética minimalista cálida"
    }
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  window.initEditorialBeforeAfter = function initEditorialBeforeAfter() {
    const stage = document.querySelector("[data-ba-stage]");
    if (!stage) return;

    const beforeImg = stage.querySelector("[data-ba-before]");
    const afterImg = stage.querySelector("[data-ba-after]");
    const handle = stage.querySelector("[data-ba-handle]");
    const tabs = document.querySelectorAll("[data-ba-project]");

    let currentPercent = 50;
    let isDragging = false;
    let switchTimer = null;

    const setPosition = (percent) => {
      currentPercent = clamp(percent, 2, 98);
      stage.style.setProperty("--ba-pos", `${currentPercent}%`);
      if (handle) {
        handle.setAttribute("aria-valuenow", String(Math.round(currentPercent)));
      }
    };

    const updateFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = ((clientX - rect.left) / rect.width) * 100;
      setPosition(ratio);
    };

    stage.addEventListener("pointerdown", (e) => {
      isDragging = true;
      stage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });

    stage.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      updateFromClientX(e.clientX);
    });

    const stopDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (stage.hasPointerCapture && stage.hasPointerCapture(e.pointerId)) {
        stage.releasePointerCapture(e.pointerId);
      }
    };

    stage.addEventListener("pointerup", stopDrag);
    stage.addEventListener("pointercancel", stopDrag);

    if (handle) {
      handle.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setPosition(currentPercent - 5);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setPosition(currentPercent + 5);
        } else if (e.key === "Home") {
          e.preventDefault();
          setPosition(5);
        } else if (e.key === "End") {
          e.preventDefault();
          setPosition(95);
        }
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-ba-project");
        const project = BA_PROJECTS[key];
        if (!project) return;

        tabs.forEach((btn) => {
          const active = btn === tab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", active ? "true" : "false");
        });

        stage.classList.add("is-switching");
        window.clearTimeout(switchTimer);
        switchTimer = window.setTimeout(() => {
          if (beforeImg) {
            beforeImg.src = project.before;
            beforeImg.alt = project.altBefore;
          }
          if (afterImg) {
            afterImg.src = project.after;
            afterImg.alt = project.altAfter;
          }
          setPosition(50);
          stage.classList.remove("is-switching");
          switchTimer = null;
        }, 160);
      });
    });

    setPosition(50);
  };
})();
