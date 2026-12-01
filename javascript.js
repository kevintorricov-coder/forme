// ===================================================
// TEKISUR: HERO PARALLAX POR CAPAS & INTERACCIONES
// ===================================================

document.addEventListener('DOMContentLoaded', () => {
    // ---------- Elementos del Hero Parallax ----------
    const hero = document.getElementById('hero');
    if (!hero) return;

    const cielo = hero.querySelector('.c-cielo');
    const jinete = hero.querySelector('.c-jinete');
    const suelo = hero.querySelector('.c-suelo');
    const noche = hero.querySelector('.noche');
    const texto1 = hero.querySelector('.texto-1');
    const fraseCentral = hero.querySelector('.frase-central');
    const lema = hero.querySelector('.lema');
    const indicador = hero.querySelector('.indicador-scroll');

    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Funciones de Utilidad Matemática ----------
    const limitar = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
    const tramo = (p, ini, fin) => limitar((p - ini) / (fin - ini));
    const suavizar = (t) => t * t * (3 - 2 * t);

    // Progreso exacto del scroll a lo largo de la altura del hero
    function progresoScroll() {
        const rect = hero.getBoundingClientRect();
        const recorrido = hero.offsetHeight - window.innerHeight;
        if (recorrido <= 0) return 0;
        return limitar(-rect.top / recorrido);
    }

    // ---------- Mouse Tracking 100% Vertical (Efecto de Profundidad 3D) ----------
    let mouseY = 0, mouseYSuave = 0;

    window.addEventListener('mousemove', (e) => {
        const rect = hero.getBoundingClientRect();
        // Solo calcular movimiento vertical mientras el hero esté visible en el viewport
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2; // Rango vertical -1 a 1
        }
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
        mouseY = 0;
    });

    // ---------- Dibujar Cinemática según Progreso (0 a 1) ----------
    function dibujar(p) {
        const vh = window.innerHeight;
        const esPantallaPequena = window.innerWidth <= 900;

        // Factores de desplazamiento 100% vertical calibrados para interacción de capas
        const factorSuelo = esPantallaPequena ? 0.05 : 0.07;
        const factorJinete = esPantallaPequena ? 0.08 : 0.11;
        const factorCielo = esPantallaPequena ? 0.02 : 0.025;

        // 1. CAPAS: Movimiento estrictamente vertical (0px en X)
        if (cielo) {
            cielo.style.transform =
                `translate3d(0, ${(-p * vh * factorCielo).toFixed(1)}px, 0)`;
            const nCielo = suavizar(tramo(p, 0.20, 0.70));
            cielo.style.filter = `brightness(${1 - nCielo * 0.65}) hue-rotate(${nCielo * 160}deg)`;
        }

        if (suelo) {
            // Cerros vectorizados en segundo plano: interacción vertical fluida
            suelo.style.transform =
                `translate3d(0, ${(-p * vh * factorSuelo + mouseYSuave * -6).toFixed(1)}px, 0)`;
        }

        if (jinete) {
            // Jinete ampliado en primer plano: desplazamiento vertical a mayor velocidad
            jinete.style.transform =
                `translate3d(0, ${(-p * vh * factorJinete + mouseYSuave * -11).toFixed(1)}px, 0)`;
            const nJinete = suavizar(tramo(p, 0.16, 0.65));
            // Profundiza el contraste y la silueta del caballo al deslizar para destacar la frase central
            jinete.style.filter = `brightness(${1 - nJinete * 0.48}) contrast(${1 + nJinete * 0.28})`;
        }

        // 2. DEGRADADO DE CONTRASTE AL DESLIZAR (Contrasta con la silueta del caballo)
        if (noche) {
            const n = suavizar(tramo(p, 0.16, 0.65));
            noche.style.opacity = (n * 0.94).toFixed(3);
        }

        // 3. TEXTO 1: Ascenso vertical y hundimiento 3D en el eje Z
        if (texto1) {
            const t1 = suavizar(tramo(p, 0.00, 0.32));
            texto1.style.opacity = (1 - t1).toFixed(3);
            const distT1 = esPantallaPequena ? 0.20 : 0.28;
            const ty1 = (-t1 * vh * distT1).toFixed(1);
            const tz1 = (-t1 * 140).toFixed(1); // Se aleja en el espacio tridimensional
            const rx1 = (mouseYSuave * -8 + t1 * -10).toFixed(2); // Inclinación 3D vertical

            texto1.style.setProperty('--ty1', `${ty1}px`);
            texto1.style.setProperty('--tz1', `${tz1}px`);
            texto1.style.setProperty('--rx1', `${rx1}deg`);
            texto1.style.pointerEvents = t1 > 0.85 ? 'none' : 'auto';
        }

        // 4. LEMA INFERIOR: Se desplaza verticalmente hacia abajo y se desvanece
        if (lema) {
            const l = suavizar(tramo(p, 0.00, 0.25));
            lema.style.opacity = (1 - l).toFixed(3);
            lema.style.transform = `translate3d(0, ${(l * vh * 0.14).toFixed(1)}px, 0)`;
        }

        // 5. FRASE CENTRAL: Emerge en el medio al deslizar el parallax con degradado de contraste
        if (fraseCentral) {
            const fIn = suavizar(tramo(p, 0.35, 0.68));
            const fOut = suavizar(tramo(p, 0.86, 1.00));
            const opFrase = fIn * (1 - fOut * 0.85);
            fraseCentral.style.opacity = opFrase.toFixed(3);

            // Desplazamiento vertical fluido
            const tyFrase = ((1 - fIn) * 45 - fOut * 35 + mouseYSuave * -6).toFixed(1);
            fraseCentral.style.setProperty('--ty-frase', `${tyFrase}px`);
            fraseCentral.style.pointerEvents = opFrase > 0.2 ? 'auto' : 'none';
        }

        // 7. INDICADOR DE SCROLL: Se oculta en el scroll inicial
        if (indicador) {
            indicador.style.opacity = Math.max(0, 1 - p * 6).toFixed(2);
        }
    }

    // ---------- Bucle de Animación con Inercia Suave (Lerp) ----------
    let objetivo = progresoScroll();
    let actual = objetivo;

    window.addEventListener('scroll', () => {
        objetivo = progresoScroll();
    }, { passive: true });

    window.addEventListener('resize', () => {
        objetivo = progresoScroll();
    });
    window.addEventListener('orientationchange', () => {
        setTimeout(() => { objetivo = progresoScroll(); }, 150);
    });

    function animar() {
        const suavidad = reducirMovimiento ? 1 : 0.09;
        actual += (objetivo - actual) * suavidad;
        mouseYSuave += (mouseY - mouseYSuave) * 0.06;

        dibujar(actual);
        requestAnimationFrame(animar);
    }
    animar();

    // ===================================================
    // SECCIÓN 2: INTERACTIVE SCROLLYTELLING + GSAP SCROLLTRIGGER + SHOWCASE
    // ===================================================

    // Inicializar GSAP ScrollTrigger
    const tieneGSAP = typeof window.gsap !== 'undefined';
    const tieneScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

    if (tieneGSAP && tieneScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    // ===================================================
    // CATÁLOGO DE BOTELLAS: CARRUSEL HORIZONTAL CON CIRCULAR REVEAL
    // ===================================================
    //  CARRUSEL DE BOTELLAS 3D — Circular Reveal
    // ===================================================

    const PRODUCTOS_CARRUSEL = [
        {
            id: 'tekisur-blanco',
            codigo: 'blanco',
            numero: '01 / 03',
            nombre: 'Tekisur Blanco',
            categoria: 'DESTILADO JOVEN DE ALTURA',
            volumen: '750 ml · 38% Alc. Vol.',
            precioNum: 80,
            precio: '80 BS',
            tagline: '"Fresco, cristalino y montaraz. La esencia más viva del sur boliviano."',
            descripcion: 'Destilado puro en alambique tradicional de cobre con fruto silvestre de pascana. Cristalino, fresco y con pureza mineral de la sierra de Tarija.',
            imagen: 'Imagenes/Tekisur-Blanco-transparente.png',
            bgGradient: 'linear-gradient(145deg, #EDE0CB 0%, #D4B48A 50%, #B89364 100%)',
            textColor: '#1c0d04',
            textMuted: '#5c3a24',
            cardBg: 'rgba(255,255,255,0)',
            cardBorder: 'rgba(59,35,20,0.20)',
            btnBg: '#6B7A3A',
            btnColor: '#FFFFFF',
            dotActive: '#1c0d04',
            headerBg: 'rgba(59, 35, 20, 0.08)',
            headerBorder: 'rgba(59, 35, 20, 0.18)'
        },
        {
            id: 'tekisur-anejo',
            codigo: 'anejo',
            numero: '02 / 03',
            nombre: 'Tekisur Añejo',
            categoria: 'GRAN RESERVA ROBLE TOSTADO',
            volumen: '750 ml · 40% Alc. Vol.',
            precioNum: 100,
            precio: '100 BS',
            tagline: '"Madera noble, ámbar profundo y caricias cálidas de vainilla y humo."',
            descripcion: 'Madurado en selectas barricas de roble tostado. Tono ámbar imponente, vainilla, notas tostadas y final aterciopelado que perdura.',
            imagen: 'Imagenes/Tekisur-Anejo-transparente.png',
            bgGradient: 'linear-gradient(145deg, #34170A 0%, #542510 50%, #1A0903 100%)',
            textColor: '#F5EBE0',
            textMuted: '#c9a890',
            cardBg: 'rgba(255,255,255,0)',
            cardBorder: 'rgba(245,235,224,0.22)',
            btnBg: '#B8864B',
            btnColor: '#FFFFFF',
            dotActive: '#F5EBE0',
            headerBg: 'rgba(245, 235, 224, 0.09)',
            headerBorder: 'rgba(245, 235, 224, 0.22)'
        },
        {
            id: 'tekisur-reposado',
            codigo: 'reposado',
            numero: '03 / 03',
            nombre: 'Tekisur Reposado Bicentenario',
            categoria: 'EDICIÓN BICENTENARIO SUR',
            volumen: '750 ml · 38% Alc. Vol.',
            precioNum: 85,
            precio: '85 BS',
            tagline: '"El balance sublime entre la dulzura autóctona y el toque noble de la madera."',
            descripcion: 'Edición Bicentenario con reposo en madera curada. Miel silvestre, notas tostadas y especias suaves de los valles tarijeños.',
            imagen: 'Imagenes/Tekisur-Reposado-transparente.png',
            bgGradient: 'linear-gradient(145deg, #BA864F 0%, #D4A067 50%, #875121 100%)',
            textColor: '#1a0b02',
            textMuted: '#4a2c1a',
            cardBg: 'rgba(255,255,255,0)',
            cardBorder: 'rgba(46,26,15,0.20)',
            btnBg: '#7A4E2D',
            btnColor: '#F5EBE0',
            dotActive: '#1a0b02',
            headerBg: 'rgba(46, 26, 15, 0.08)',
            headerBorder: 'rgba(46, 26, 15, 0.18)'
        }
    ];

    const PRODUCTOS_TEKISUR = {
        blanco: PRODUCTOS_CARRUSEL[0],
        anejo: PRODUCTOS_CARRUSEL[1],
        reposado: PRODUCTOS_CARRUSEL[2]
    };

    let currentSlideIndex = 0;
    let isTransitioning = false;
    let variedadActual = 'blanco';
    const cantidadesTarjetas = { blanco: 1, anejo: 1, reposado: 1 };

    const seccionColeccion = document.getElementById('productos');
    const carruselBgBase = document.getElementById('carrusel-bg-base');
    const carruselBgReveal = document.getElementById('carrusel-bg-reveal');
    const carruselTrack = document.getElementById('carrusel-track');
    const tarjetasSlides = document.querySelectorAll('.carrusel-botella-wrap');
    const btnFlotanteNext = document.getElementById('btn-carrusel-next');
    const dotsNav = document.querySelectorAll('.carrusel-dot');

    const infoSlideNumero = document.getElementById('info-slide-numero');
    const infoSlideCat = document.getElementById('info-slide-cat');
    const infoSlideTitulo = document.getElementById('info-slide-titulo');
    const infoSlideVol = document.getElementById('info-slide-vol');
    const infoSlideDesc = document.getElementById('info-slide-desc');
    const infoSlidePrecio = document.getElementById('info-slide-precio');
    const btnComprarCarrusel = document.getElementById('btn-comprar-carrusel');
    const btnCarruselMinus = document.getElementById('btn-carrusel-minus');
    const btnCarruselPlus = document.getElementById('btn-carrusel-plus');
    const carruselQtyVal = document.getElementById('carrusel-qty-val');

    // Entrada con ScrollTrigger
    if (tieneGSAP && tieneScrollTrigger && !reducirMovimiento) {
        gsap.from('.carrusel-info-activa > *', {
            scrollTrigger: { trigger: '#productos', start: 'top 78%', toggleActions: 'play none none none' },
            y: 40, opacity: 0, duration: 0.85, stagger: 0.1, ease: 'power3.out'
        });
    }

    // Mouse Parallax 3D en la botella activa y tipografía flotante
    function iniciarParallaxBotella() {
        if (!seccionColeccion || reducirMovimiento) return;
        var panelInfo = document.getElementById('carrusel-info-activa');

        seccionColeccion.addEventListener('mousemove', function (e) {
            var botellaActiva = document.querySelector('.carrusel-botella-wrap.activa .botella-img-suelta');
            var rect = seccionColeccion.getBoundingClientRect();
            var cx = rect.left + rect.width / 2;
            var cy = rect.top + rect.height / 2;
            var dx = (e.clientX - cx) / (rect.width / 2);
            var dy = (e.clientY - cy) / (rect.height / 2);

            // Parallax 3D en la botella (rotación y ligero desplazamiento)
            if (botellaActiva) {
                var rotY = -6 + dx * 12;
                var rotX = 1 - dy * 6;
                var moveX = dx * 16;
                var moveY = dy * 12;
                if (tieneGSAP) {
                    gsap.to(botellaActiva, {
                        rotateY: rotY,
                        rotateX: rotX,
                        x: moveX,
                        y: moveY,
                        duration: 1.1,
                        ease: 'power2.out',
                        overwrite: 'auto'
                    });
                } else {
                    botellaActiva.style.transform = 'translate(' + moveX + 'px, ' + moveY + 'px) rotateY(' + rotY + 'deg) rotateX(' + rotX + 'deg)';
                }
            }

            // Parallax flotante sutil en la tipografía (capa contra-profundidad)
            if (panelInfo) {
                var infoX = -dx * 12;
                var infoY = -dy * 8;
                if (tieneGSAP) {
                    gsap.to(panelInfo, {
                        x: infoX,
                        y: infoY,
                        duration: 1.2,
                        ease: 'power2.out',
                        overwrite: 'auto'
                    });
                } else {
                    panelInfo.style.transform = 'translate(' + infoX + 'px, ' + infoY + 'px)';
                }
            }
        });

        seccionColeccion.addEventListener('mouseleave', function () {
            var botellaActiva = document.querySelector('.carrusel-botella-wrap.activa .botella-img-suelta');
            if (botellaActiva) {
                if (tieneGSAP) {
                    gsap.to(botellaActiva, { rotateY: -6, rotateX: 1, x: 0, y: 0, duration: 1.0, ease: 'power2.out', overwrite: 'auto' });
                } else {
                    botellaActiva.style.transform = 'rotateY(-6deg) rotateX(1deg)';
                }
            }
            if (panelInfo) {
                if (tieneGSAP) {
                    gsap.to(panelInfo, { x: 0, y: 0, duration: 1.0, ease: 'power2.out', overwrite: 'auto' });
                } else {
                    panelInfo.style.transform = 'none';
                }
            }
        });
    }
    iniciarParallaxBotella();

    // Desplazamiento del track (cada botella ocupa 100% del viewport)
    function actualizarOffsetTrack(index) {
        if (!carruselTrack || tarjetasSlides.length === 0) return;
        var firstSlide = tarjetasSlides[0];
        var slideWidth = firstSlide.offsetWidth;
        var style = window.getComputedStyle(carruselTrack);
        var gap = parseFloat(style.gap) || 35;
        var offset = index * (slideWidth + gap);
        if (tieneGSAP && !reducirMovimiento) {
            gsap.to(carruselTrack, { x: -offset, duration: 0.75, ease: 'power2.inOut', overwrite: 'auto' });
        } else {
            carruselTrack.style.transform = 'translateX(-' + offset + 'px)';
        }
    }

    // Cambiar slide con Circular Reveal
    function irASlide(nuevoIndex, event) {
        if (nuevoIndex === currentSlideIndex && !isTransitioning) return;
        if (isTransitioning) return;
        isTransitioning = true;
        currentSlideIndex = nuevoIndex;
        var nuevoSlide = PRODUCTOS_CARRUSEL[nuevoIndex];
        variedadActual = nuevoSlide.codigo;

        var clickX = 0, clickY = 0;
        if (event && event.clientX !== undefined && seccionColeccion) {
            var rect = seccionColeccion.getBoundingClientRect();
            clickX = event.clientX - rect.left;
            clickY = event.clientY - rect.top;
        } else if (seccionColeccion) {
            var rect = seccionColeccion.getBoundingClientRect();
            clickX = rect.width * 0.65;
            clickY = rect.height * 0.5;
        }

        var rectSec = seccionColeccion ? seccionColeccion.getBoundingClientRect() : { width: 1200, height: 700 };
        var maxDist = Math.hypot(
            Math.max(clickX, rectSec.width - clickX),
            Math.max(clickY, rectSec.height - clickY)
        ) + 80;

        // Circular Reveal del fondo
        if (carruselBgReveal) {
            carruselBgReveal.style.background = nuevoSlide.bgGradient;
            if (tieneGSAP && !reducirMovimiento) {
                gsap.fromTo(carruselBgReveal,
                    { clipPath: 'circle(0px at ' + clickX + 'px ' + clickY + 'px)' },
                    {
                        clipPath: 'circle(' + maxDist + 'px at ' + clickX + 'px ' + clickY + 'px)',
                        duration: 0.72, ease: 'power2.inOut',
                        onComplete: function () {
                            if (carruselBgBase) carruselBgBase.style.background = nuevoSlide.bgGradient;
                            carruselBgReveal.style.clipPath = 'circle(0px at 50% 50%)';
                            isTransitioning = false;
                        }
                    }
                );
            } else {
                setTimeout(function () {
                    if (carruselBgBase) carruselBgBase.style.background = nuevoSlide.bgGradient;
                    carruselBgReveal.style.clipPath = 'circle(0px at 50% 50%)';
                    isTransitioning = false;
                }, 720);
            }
        } else {
            isTransitioning = false;
        }

        // Mover track
        actualizarOffsetTrack(nuevoIndex);

        // Clases activa
        tarjetasSlides.forEach(function (el, idx) {
            el.classList.toggle('activa', idx === nuevoIndex);
            el.setAttribute('aria-selected', idx === nuevoIndex ? 'true' : 'false');
        });

        // Variables CSS de colores
        if (seccionColeccion) {
            seccionColeccion.classList.remove('slide-0', 'slide-1', 'slide-2');
            seccionColeccion.classList.add('slide-' + nuevoIndex);
            seccionColeccion.style.setProperty('--carrusel-text-color', nuevoSlide.textColor);
            seccionColeccion.style.setProperty('--carrusel-text-muted', nuevoSlide.textMuted);
            seccionColeccion.style.setProperty('--carrusel-card-bg', nuevoSlide.cardBg);
            seccionColeccion.style.setProperty('--carrusel-card-border', nuevoSlide.cardBorder);
            seccionColeccion.style.setProperty('--carrusel-btn-bg', nuevoSlide.btnBg);
            seccionColeccion.style.setProperty('--carrusel-btn-color', nuevoSlide.btnColor);
            seccionColeccion.style.setProperty('--carrusel-dot-active', nuevoSlide.dotActive);
            seccionColeccion.style.setProperty('--carrusel-header-bg', nuevoSlide.headerBg);
            seccionColeccion.style.setProperty('--carrusel-header-border', nuevoSlide.headerBorder);
        }

        // Animar textos sin fantasmas
        var textosAnimables = [
            infoSlideNumero, infoSlideCat, infoSlideTitulo,
            infoSlideVol, infoSlideDesc, infoSlidePrecio
        ].filter(Boolean);

        if (tieneGSAP && !reducirMovimiento) {
            gsap.killTweensOf(textosAnimables);
            gsap.to(textosAnimables, {
                opacity: 0, y: -12, duration: 0.18, ease: 'power2.in', overwrite: 'auto',
                onComplete: function () {
                    aplicarDatosTextos(nuevoSlide);
                    gsap.set(textosAnimables, { y: 14 });
                    gsap.to(textosAnimables, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out', overwrite: 'auto' });
                }
            });
        } else {
            aplicarDatosTextos(nuevoSlide);
        }

        // Dots
        dotsNav.forEach(function (dot, dIdx) {
            dot.classList.toggle('activo', dIdx === nuevoIndex);
            dot.setAttribute('aria-selected', dIdx === nuevoIndex ? 'true' : 'false');
        });

        if (carruselQtyVal) {
            carruselQtyVal.textContent = cantidadesTarjetas[nuevoSlide.codigo] || 1;
        }
    }

    function aplicarDatosTextos(slide) {
        if (infoSlideNumero) infoSlideNumero.textContent = slide.numero;
        if (infoSlideCat) infoSlideCat.textContent = slide.categoria;
        if (infoSlideTitulo) infoSlideTitulo.textContent = slide.nombre;
        if (infoSlideVol) infoSlideVol.textContent = slide.volumen;
        if (infoSlideDesc) infoSlideDesc.textContent = slide.descripcion;
        if (infoSlidePrecio) infoSlidePrecio.textContent = slide.precio;
        if (btnComprarCarrusel) {
            btnComprarCarrusel.setAttribute('data-variedad', slide.codigo);
            btnComprarCarrusel.setAttribute('data-nombre', slide.nombre);
            btnComprarCarrusel.setAttribute('data-precio', slide.precioNum);
            btnComprarCarrusel.setAttribute('data-imagen', slide.imagen);
            btnComprarCarrusel.setAttribute('aria-label', 'Comprar ' + slide.nombre + ' ahora');
        }
    }

    // Event Listeners
    // Clic directo en cualquiera de las botellas visibles para avanzar el carrusel
    tarjetasSlides.forEach(function (slide, sIdx) {
        slide.addEventListener('click', function (e) {
            if (sIdx !== currentSlideIndex) {
                irASlide(sIdx, e);
            }
        });
    });

    if (btnFlotanteNext) {
        btnFlotanteNext.addEventListener('click', function (e) {
            var siguiente = (currentSlideIndex + 1) % PRODUCTOS_CARRUSEL.length;
            irASlide(siguiente, e);
        });
    }

    dotsNav.forEach(function (dot) {
        dot.addEventListener('click', function (e) {
            var idx = parseInt(dot.dataset.slide, 10);
            if (!isNaN(idx)) irASlide(idx, e);
        });
        dot.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dot.click(); }
        });
    });

    if (btnCarruselMinus) {
        btnCarruselMinus.addEventListener('click', function () {
            if (cantidadesTarjetas[variedadActual] > 1) {
                cantidadesTarjetas[variedadActual]--;
                if (carruselQtyVal) carruselQtyVal.textContent = cantidadesTarjetas[variedadActual];
            }
        });
    }
    if (btnCarruselPlus) {
        btnCarruselPlus.addEventListener('click', function () {
            cantidadesTarjetas[variedadActual] = (cantidadesTarjetas[variedadActual] || 1) + 1;
            if (carruselQtyVal) carruselQtyVal.textContent = cantidadesTarjetas[variedadActual];
        });
    }

    if (btnComprarCarrusel) {
        btnComprarCarrusel.addEventListener('click', function () {
            var v = btnComprarCarrusel.dataset.variedad;
            var n = btnComprarCarrusel.dataset.nombre;
            var p = parseFloat(btnComprarCarrusel.dataset.precio);
            var img = btnComprarCarrusel.dataset.imagen;
            var qty = cantidadesTarjetas[v] || 1;
            if (typeof agregarAlCarrito === 'function') {
                agregarAlCarrito({ codigo: v, nombre: n, precio: p, imagen: img }, qty);
            }
            btnComprarCarrusel.classList.add('agregado');
            var textoBtn = btnComprarCarrusel.querySelector('.btn-carrito-texto');
            if (textoBtn) textoBtn.textContent = 'AGREGADO';
            setTimeout(function () {
                btnComprarCarrusel.classList.remove('agregado');
                if (textoBtn) textoBtn.textContent = 'COMPRAR AHORA';
            }, 2200);
        });
    }

    // Swipe táctil
    var touchStartX = 0;
    if (seccionColeccion) {
        seccionColeccion.addEventListener('touchstart', function (e) {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });
        seccionColeccion.addEventListener('touchend', function (e) {
            var diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) {
                var dir = diff > 0 ? 1 : -1;
                var idx = (currentSlideIndex + dir + PRODUCTOS_CARRUSEL.length) % PRODUCTOS_CARRUSEL.length;
                irASlide(idx, null);
            }
        }, { passive: true });
    }

    // Inicializar primer slide
    (function () {
        var primerSlide = PRODUCTOS_CARRUSEL[0];
        if (seccionColeccion) {
            seccionColeccion.style.setProperty('--carrusel-text-color', primerSlide.textColor);
            seccionColeccion.style.setProperty('--carrusel-text-muted', primerSlide.textMuted);
            seccionColeccion.style.setProperty('--carrusel-card-bg', primerSlide.cardBg);
            seccionColeccion.style.setProperty('--carrusel-card-border', primerSlide.cardBorder);
            seccionColeccion.style.setProperty('--carrusel-btn-bg', primerSlide.btnBg);
            seccionColeccion.style.setProperty('--carrusel-btn-color', primerSlide.btnColor);
            seccionColeccion.style.setProperty('--carrusel-dot-active', primerSlide.dotActive);
            seccionColeccion.style.setProperty('--carrusel-header-bg', primerSlide.headerBg);
            seccionColeccion.style.setProperty('--carrusel-header-border', primerSlide.headerBorder);
        }
        if (carruselBgBase) carruselBgBase.style.background = primerSlide.bgGradient;
        tarjetasSlides.forEach(function (el, idx) { el.classList.toggle('activa', idx === 0); });
        if (dotsNav[0]) dotsNav[0].classList.add('activo');
        aplicarDatosTextos(primerSlide);
    })();

    // Cerrar carrito si clic fuera del drawer
    document.addEventListener('click', function (e) {
        var cartDrawer = document.getElementById('cart-drawer');
        if (cartDrawer && cartDrawer.classList.contains('abierto') && !cartDrawer.contains(e.target)) {
            if (typeof cerrarDrawer === 'function') cerrarDrawer();
        }
    });
    var overlayDrawer = document.getElementById('cart-drawer-overlay');
    if (overlayDrawer) {
        overlayDrawer.addEventListener('click', function () {
            if (typeof cerrarDrawer === 'function') cerrarDrawer();
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            var cartDrawer = document.getElementById('cart-drawer');
            if (cartDrawer && cartDrawer.classList.contains('abierto')) {
                if (typeof cerrarDrawer === 'function') cerrarDrawer();
            }
        }
    });

    // Inicializar estado del carrito al cargar
    actualizarContadores();
    renderizarDrawerCarrito();

    // ===================================================
    // SECCIÓN HISTORIA: EFECTO REBOTE / SALTO AL HACER SCROLL
    // ===================================================
    const seccionHistoria = document.getElementById('historia');
    const columnaTexto = seccionHistoria ? seccionHistoria.querySelector('.columna-texto') : null;
    const columnaImagen = seccionHistoria ? seccionHistoria.querySelector('.columna-imagen') : null;

    if (seccionHistoria) {
        // Función para activar el salto/rebote
        const activarRebote = () => {
            if (!seccionHistoria.classList.contains('rebotar')) {
                seccionHistoria.classList.add('rebotar');
            }
        };

        // Verificación activa con IntersectionObserver
        if ('IntersectionObserver' in window) {
            const observerHistoria = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        activarRebote();
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '50px 0px 50px 0px'
            });
            observerHistoria.observe(seccionHistoria);
        }

        // Detección directa por scroll para máxima fiabilidad
        const verificarScrollHistoria = () => {
            const rect = seccionHistoria.getBoundingClientRect();
            const winH = window.innerHeight;
            if (rect.top < winH * 0.88 && rect.bottom > 0) {
                activarRebote();
            }

            // Movimiento dinámico de flotación de texto e imagen al hacer scroll
            if (rect.top < winH && rect.bottom > 0) {
                const scrollFactor = ((winH - rect.top) / (winH + rect.height) - 0.5) * 2;
                const translateYTexto = (scrollFactor * -14).toFixed(2);
                const translateYImg = (scrollFactor * 10).toFixed(2);
                if (columnaTexto) columnaTexto.style.setProperty('--scroll-historia-y', `${translateYTexto}px`);
                if (columnaImagen) columnaImagen.style.setProperty('--scroll-historia-img-y', `${translateYImg}px`);
            }
        };

        window.addEventListener('scroll', verificarScrollHistoria, { passive: true });
        // Comprobar inmediatamente al cargar la página
        verificarScrollHistoria();

        // Efecto interactivo suave de inclinación 3D (Tilt) con el mouse
        if (columnaTexto) {
            seccionHistoria.addEventListener('mousemove', (e) => {
                const rect = seccionHistoria.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                const tiltX = (y * -7).toFixed(2);
                const tiltY = (x * 9).toFixed(2);
                columnaTexto.style.transform = `perspective(1200px) translateY(var(--scroll-historia-y, 0px)) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
            });

            seccionHistoria.addEventListener('mouseleave', () => {
                columnaTexto.style.transform = 'perspective(1200px) translateY(var(--scroll-historia-y, 0px)) rotateX(0deg) rotateY(0deg)';
                columnaTexto.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
            });

            seccionHistoria.addEventListener('mouseenter', () => {
                columnaTexto.style.transition = 'none';
            });
        }
    }

    // ===================================================
    // CUARTA SECCIÓN: NOTAS DE SABOR — CARRUSEL
    // Clic en tarjeta o flechas → cambia fondo + título
    // ===================================================
    const seccionSabores = document.getElementById('cultura');
    if (seccionSabores) {

        const datos = [
            {
                titulo: "Pasacana",
                descripcion: "Dulzura silvestre de cactácea cosechada a 2.800 msnm en la serranía tarijeña. Perfil con notas de miel silvestre, recuerdos de agave montaraz, matices minerales de roca viva y un final sedoso de noble frescura."
            },
            {
                titulo: "Cítrico Tarijeño",
                descripcion: "Frescura botánica nacida en los huertos soleados del valle de Tarija. Destellos vivos de lima criolla, bergamota silvestre y piel de naranja macerada que despiertan el paladar con limpidez cristalina."
            },
            {
                titulo: "Hierbas Nativas",
                descripcion: "Carácter montaraz recolectado en quebradas pedregosas. Aromas campestres de muña de altura, cedrón andino y sutiles tonos anisados que aportan un fondo balsámico, terroso e indomable."
            },
            {
                titulo: "Roble & Vainilla",
                descripcion: "Maduración reposada en maderas nobles tostadas lentamente. Notas envolventes de vainilla de vaina, caramelo curado, especias cálidas de otoño y un halo tostado que confiere cuerpo y distinción."
            }
        ];

        const bgItems = Array.from(seccionSabores.querySelectorAll('.slider-bg-item'));
        const thumbCards = Array.from(seccionSabores.querySelectorAll('.thumb-card'));
        const tituloEl = document.getElementById('slider-titulo-ingrediente');
        const descEl = document.getElementById('slider-desc-ingrediente');
        const numActualEl = document.getElementById('slider-num-actual');
        const btnPrev = document.getElementById('btn-sabores-prev');
        const btnNext = document.getElementById('btn-sabores-next');

        let actual = 0;

        function irA(nuevoIdx) {
            // Ciclar correctamente entre 0-3
            nuevoIdx = ((nuevoIdx % datos.length) + datos.length) % datos.length;

            // 1. Cambiar imagen de fondo: quitar activo al anterior, poner al nuevo
            bgItems.forEach(function (item, i) {
                item.classList.toggle('activo', i === nuevoIdx);
            });

            // 2. Resaltar tarjeta activa (borde dorado)
            thumbCards.forEach(function (card, i) {
                card.classList.toggle('activo', i === nuevoIdx);
                card.setAttribute('aria-selected', i === nuevoIdx ? 'true' : 'false');
            });

            // 3. Actualizar contador numérico 01/04
            if (numActualEl) {
                numActualEl.textContent = String(nuevoIdx + 1).padStart(2, '0');
            }

            // 4. Actualizar título y descripción con fade suave
            var d = datos[nuevoIdx];
            if (tituloEl) {
                tituloEl.style.transition = 'opacity 0.25s';
                tituloEl.style.opacity = '0';
                setTimeout(function () {
                    tituloEl.textContent = d.titulo;
                    tituloEl.style.opacity = '1';
                }, 250);
            }
            if (descEl) {
                descEl.style.transition = 'opacity 0.25s';
                descEl.style.opacity = '0';
                setTimeout(function () {
                    descEl.textContent = d.descripcion;
                    descEl.style.opacity = '1';
                }, 300);
            }

            actual = nuevoIdx;
        }

        // Clic en cada tarjeta → ir a ese índice
        thumbCards.forEach(function (card, i) {
            card.addEventListener('click', function () {
                irA(i);
            });
        });

        // Flecha anterior <
        if (btnPrev) {
            btnPrev.addEventListener('click', function (e) {
                e.preventDefault();
                irA(actual - 1);
            });
        }

        // Flecha siguiente >
        if (btnNext) {
            btnNext.addEventListener('click', function (e) {
                e.preventDefault();
                irA(actual + 1);
            });
        }

        // Swipe táctil
        var txStart = 0;
        seccionSabores.addEventListener('touchstart', function (e) {
            txStart = e.changedTouches[0].screenX;
        }, { passive: true });
        seccionSabores.addEventListener('touchend', function (e) {
            var diff = e.changedTouches[0].screenX - txStart;
            if (Math.abs(diff) > 50) {
                irA(diff < 0 ? actual + 1 : actual - 1);
            }
        }, { passive: true });

        // Inicializar en slide 0
        irA(0);
    }
});
