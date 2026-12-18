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