document.addEventListener('DOMContentLoaded', () => {
    
    /* ==============================================
       1. INICIALIZACIÓN DE LIBRERÍAS (CON PROTECCIÓN)
       ============================================== */
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true
        });
    }

    if (typeof Lenis !== 'undefined') {
        // Lenis con configuración Premium (Movimiento fluido)
        const lenis = new Lenis({
            duration: 1.2, 
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
            direction: 'vertical', 
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 1,
            smoothTouch: false, // Desactivado en móvil para mejor usabilidad
            touchMultiplier: 2,
            infinite: false,
        });

        // Sincronizar Lenis con AOS para que las animaciones se disparen bien
        lenis.on('scroll', () => {
            if (typeof AOS !== 'undefined') {
                AOS.refresh();
            }
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }
/* ==============================================
   2. LÓGICA DEL MENÚ MÓVIL (Hamburguesa) - Scroll Lock
   ============================================== */
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const body = document.body; // Referencia al body

if (hamburger && navMenu) {
    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("active");
        
        // Bloquea o libera el scroll del fondo
        body.classList.toggle("menu-open");
    });

    document.querySelectorAll(".nav-menu li a").forEach(n => {
        n.addEventListener("click", () => {
            hamburger.classList.remove("active");
            navMenu.classList.remove("active");
            
            // Importante: Liberar el scroll al hacer click en un enlace
            body.classList.remove("menu-open");
        });
    });
}

    /* ==============================================
       3. NAVEGACIÓN ACTIVA CARTA (Scroll Spy)
       ============================================== */
    const navLinks = document.querySelectorAll('.cat-link');
    const sections = document.querySelectorAll('.menu-category');

    if (navLinks.length > 0 && sections.length > 0) {
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                if (pageYOffset >= (sectionTop - 180)) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (current && link.getAttribute('href').includes(current)) {
                    link.classList.add('active');
                }
            });
        });
    }

    /* ==============================================
       4. COOKIE BANNER LOGIC
       ============================================== */
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptBtn = document.getElementById('accept-cookies');

    if (cookieBanner && !localStorage.getItem('cookiesAccepted')) {
        setTimeout(() => {
            cookieBanner.classList.add('show');
        }, 2000);
    }

    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            localStorage.setItem('cookiesAccepted', 'true');
            cookieBanner.classList.remove('show');
        });
    }

    /* ==============================================
       5. ENVÍO DE RESERVAS (VERSIÓN ÚNICA - CASTELLANO)
       ============================================== */
    const form = document.getElementById('reserva-form');
    
    if (form) {
        // Eliminamos cualquier listener previo por seguridad
        form.onsubmit = null; 

        form.addEventListener('submit', function(event) {
            event.preventDefault();

            if (typeof emailjs === 'undefined') {
                alert('La librería no ha cargado.');
                return;
            }

            const btn = form.querySelector('.btn-submit');
            const originalText = btn.innerText;
            btn.innerText = 'ENVIANDO...'; // Traducido al castellano
            btn.disabled = true;

            const serviceID = 'service_xy9zce9'; 
            const templateID = 'template_adhm9xh'; 

            emailjs.sendForm(serviceID, templateID, this)
                .then(() => {
                    // Acción de éxito
                    form.style.display = 'none';
                    const intro = document.querySelector('.form-intro');
                    if (intro) intro.style.display = 'none';
                    
                    const successMsg = document.getElementById('form-success');
                    if (successMsg) {
                        successMsg.style.display = 'block';
                        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                })
                .catch((err) => {
                    console.error('Error:', err);
                    alert('Error en el envío.'); // Traducido al castellano
                    btn.innerText = originalText;
                    btn.disabled = false;
                });
        });
    }
});

/* ==============================================
   6. PRELOADER CINEMATOGRÁFICO (Control de Visitas)
   ============================================== */
const preloader = document.getElementById('elite-preloader');

// 1. Detectamos cómo ha llegado el usuario a la página
const navEntries = performance.getEntriesByType("navigation");
let isReload = false;
if (navEntries.length > 0 && navEntries[0].type === "reload") {
    isReload = true; // El usuario ha pulsado F5 o Recargar
}

// 2. Comprobamos si es su primera vez en esta sesión
const hasVisited = sessionStorage.getItem('elite_visited');

// 3. Lógica de decisión
if (isReload || !hasVisited) {
    // CASO A: Primera visita o recarga -> MOSTRAR ESPECTÁCULO DE 3 SEGUNDOS
    sessionStorage.setItem('elite_visited', 'true'); // Guardamos que ya ha entrado
    
    const preloaderStartTime = Date.now();
    const MINIMUM_LOAD_TIME = 3000; 
    const MAXIMUM_WAIT_TIME = 7000; 

    function revealWebsite() {
        if (preloader && !preloader.classList.contains('slide-up')) {
            preloader.classList.add('slide-up');
            
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 1200);
        }
    }

    window.addEventListener('load', () => {
        const timeElapsed = Date.now() - preloaderStartTime;
        const timeRemaining = Math.max(0, MINIMUM_LOAD_TIME - timeElapsed);
        setTimeout(revealWebsite, timeRemaining);
    });

    setTimeout(revealWebsite, MAXIMUM_WAIT_TIME);

} else {
    // CASO B: Navegación interna (viene de otra pestaña de tu web) -> OCULTAR AL INSTANTE
    if (preloader) {
        preloader.style.display = 'none';
    }
}

// Animación del contador del 0 al 100 en 3 segundos
const counterElement = document.querySelector('.loading-percentage');
if (counterElement && (!hasVisited || isReload)) {
    let count = 0;
    // 3000ms / 100 = 30ms por cada 1%
    const interval = setInterval(() => {
        count += 1;
        counterElement.textContent = count + '%';
        if (count >= 100) {
            clearInterval(interval);
        }
    }, 30);
}

let lastScrollY = window.scrollY;
const header = document.querySelector("header");
const root = document.documentElement;

// Función para manejar el scroll
const handleScroll = () => {
    const currentScrollY = window.scrollY;
    
    // Altura real de tu header (mídela, pero suele estar entre 60px y 80px)
    const headerRealHeight = "65px"; 

    // Si bajamos...
    if (currentScrollY > lastScrollY && currentScrollY > 100) {
        header.classList.add("header-hidden");
        root.style.setProperty('--header-height', '0px');
    } 
    // Si subimos...
    else {
        header.classList.remove("header-hidden");
        root.style.setProperty('--header-height', headerRealHeight);
    }

    lastScrollY = currentScrollY;
};

// SI USAS LENIS (Recomendado):
// Si tienes una instancia de Lenis llamada 'lenis', usa su propio evento:
if (typeof lenis !== 'undefined') {
    lenis.on('scroll', handleScroll);
} else {
    // Si no, usamos el scroll estándar
    window.addEventListener("scroll", handleScroll, { passive: true });
}