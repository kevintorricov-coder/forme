document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".navbar__link");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("is-active"));
      link.classList.add("is-active");

      if (navMenu && navToggle) {
        navMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  // Entrada sutil de la cita inspiracional al cargar o entrar en pantalla
  const contenedorCita = document.querySelector(".cita-contenedor");

  if (contenedorCita) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observador.observe(contenedorCita);
  }
});
document.addEventListener("DOMContentLoaded", () => {
  const descripcionServicios = document.querySelector(".nuestros-servicios__descripcion");
  if (!descripcionServicios) return;

  if ("IntersectionObserver" in window) {
    const observadorServicios = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("is-visible");
            observadorServicios.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    observadorServicios.observe(descripcionServicios);
  } else {
    descripcionServicios.classList.add("is-visible");
  }
});