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