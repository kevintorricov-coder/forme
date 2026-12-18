// Base inicial de JavaScript para el proyecto FORME
document.addEventListener("DOMContentLoaded", () => {
  // --- Aquí agrega cada quien su código ---
});
/* ==========================================================================
   LÓGICA: Animación de entrada para sección "El proceso"
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const processHeader = document.querySelector('.forme-process-header');

  if (processHeader) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });

      observer.observe(processHeader);
    } else {
      // Fallback inmediato si el navegador no soporta IntersectionObserver
      processHeader.classList.add('is-visible');
    }
  }
});
// Desplazamiento suave (Smooth Scroll) para los enlaces del footer
document.addEventListener("DOMContentLoaded", () => {
  const footerLinks = document.querySelectorAll(".footer-nav-link");

  footerLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");

      // Solo intercepta el clic si es un ancla interna (empieza con #)
      if (targetId && targetId.startsWith("#")) {
        const targetSection = document.querySelector(targetId);

        if (targetSection) {
          e.preventDefault();
          targetSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      }
    });
  });
});
document.addEventListener("DOMContentLoaded", () => {
  const filterTags = document.querySelectorAll(".sec-filter-tag");
  const resetBtn = document.getElementById("btnResetFilters");
  const statusText = document.getElementById("filterStatus");

  if (!filterTags.length) return;

  function actualizarEstadoFiltros() {
    const activeTags = Array.from(filterTags).filter((tag) =>
      tag.classList.contains("is-active")
    );
    const activeValues = activeTags.map((tag) => tag.dataset.filter);
    const activeLabels = activeTags.map((tag) => tag.textContent.trim());

    if (activeTags.length > 0) {
      resetBtn.hidden = false;
      statusText.textContent = `Filtros activos: ${activeLabels.join(" · ")}`;
    } else {
      resetBtn.hidden = true;
      statusText.textContent =
        "Selecciona una o más etiquetas para adaptar las recomendaciones a tu contexto.";
    }

    // Opcional: si tus compañeros agregan atributos data-tags a las recomendaciones,
    // aquí puedes filtrarlas o escuchar este evento personalizado.
    document.dispatchEvent(
      new CustomEvent("forme:filtrosActualizados", {
        detail: { filtros: activeValues }
      })
    );
  }

  filterTags.forEach((tag) => {
    tag.addEventListener("click", () => {
      const isSelected = tag.classList.toggle("is-active");
      tag.setAttribute("aria-pressed", String(isSelected));
      actualizarEstadoFiltros();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      filterTags.forEach((tag) => {
        tag.classList.remove("is-active");
        tag.setAttribute("aria-pressed", "false");
      });
      actualizarEstadoFiltros();
    });
  }
});