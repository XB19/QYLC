/* =====================================================================
   QYLC 2026 — MAIN.JS
   Comportements dynamiques du site : révélation au scroll, compteurs,
   compte à rebours, diaporama hero, galerie défilante, slider de
   témoignages, navbar, FAQ animée, retour en haut, formulaires.
   Toutes les fonctions se protègent elles-mêmes (elles ne s'exécutent
   que si les éléments existent), le fichier est donc partagé par
   toutes les pages du site sans jamais lever d'erreur.
   ===================================================================== */

(function () {
    "use strict";

    const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------------------------------------------------------------
       UTILITAIRES
    --------------------------------------------------------------- */

    function pad(n) {
        return String(n).padStart(2, "0");
    }

    function formatNumber(n) {
        return Math.round(n).toLocaleString("fr-FR");
    }

    function easeOutExpo(t) {
        return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    /* ---------------------------------------------------------------
       PRÉCHARGEMENT / ENTRÉE DE PAGE
    --------------------------------------------------------------- */

    function initPageEntrance() {
        // Active les comportements qui nécessitent JS (ex. accordéon FAQ),
        // sans jamais cacher le contenu tant que JS n'a pas fini de charger.
        document.documentElement.classList.add("js-ready");
    }

    /* ---------------------------------------------------------------
       MENU MOBILE
    --------------------------------------------------------------- */

    function initMobileMenu() {
        const menuBtn = document.querySelector(".mobile-menu-btn");
        const mobileMenu = document.querySelector(".mobile-menu");

        if (!menuBtn || !mobileMenu) return;

        menuBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("active");
            menuBtn.classList.toggle("active");
        });

        mobileMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                mobileMenu.classList.remove("active");
                menuBtn.classList.remove("active");
            });
        });
    }

    /* ---------------------------------------------------------------
       NAVBAR — rétrécit et s'assombrit légèrement au scroll
    --------------------------------------------------------------- */

    function initNavbarScroll() {
        const navbar = document.querySelector(".navbar");
        if (!navbar) return;

        const toggle = () => {
            navbar.classList.toggle("scrolled", window.scrollY > 30);
        };

        toggle();
        window.addEventListener("scroll", toggle, { passive: true });
    }

    /* ---------------------------------------------------------------
       RÉVÉLATION AU SCROLL (fade + slide en cascade)
    --------------------------------------------------------------- */

    function initScrollReveal() {
        const targets = document.querySelectorAll(
            "section:not(.hero):not(.page-hero), .reveal, .axe-card, .step-card, .award-card, " +
            ".stat-box, .gallery-track, .faq-column, .about-grid, .testimonial-card"
        );

        if (!targets.length) return;

        targets.forEach((el) => el.classList.add("reveal"));

        // Cascade automatique dans les grilles (léger décalage par enfant)
        document
            .querySelectorAll(".axes-grid, .steps-grid, .awards-grid, .stats-grid, .criteria-grid, .prize-table tbody tr, .apply-steps, .about-values, .laureates-grid, .editions-grid")
            .forEach((group) => {
                Array.from(group.children).forEach((child, i) => {
                    child.classList.add("reveal", "reveal-child");
                    child.style.transitionDelay = REDUCE_MOTION ? "0ms" : `${Math.min(i * 90, 450)}ms`;
                });
            });

        if (REDUCE_MOTION || !("IntersectionObserver" in window)) {
            targets.forEach((el) => el.classList.add("in-view"));
            document.querySelectorAll(".reveal-child").forEach((el) => el.classList.add("in-view"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("in-view");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
        );

        document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    }

    /* ---------------------------------------------------------------
       COMPTEURS ANIMÉS (statistiques, montants...)
       Marquage : <span class="counter" data-target="100" data-prefix="+"
                  data-suffix=""></span>
    --------------------------------------------------------------- */

    function animateCounter(el) {
        const target = parseFloat(el.dataset.target || el.textContent.replace(/[^\d.-]/g, "")) || 0;
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";
        const duration = REDUCE_MOTION ? 0 : Math.min(1800, 600 + target);
        const finalText = prefix + formatNumber(target) + suffix;

        // Réserve la largeur finale du nombre avant d'animer : sans ça, le
        // texte qui grandit (ex. "0" -> "1 000 000 FCFA") fait sauter tout
        // ce qui est centré ou tabulé autour de lui pendant l'animation.
        el.style.display = "inline-block";
        el.textContent = finalText;
        el.style.minWidth = el.offsetWidth + "px";

        if (duration === 0) {
            el.textContent = finalText;
            return;
        }

        el.textContent = prefix + formatNumber(0) + suffix;

        const start = performance.now();

        function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const value = target * easeOutExpo(progress);
            el.textContent = prefix + formatNumber(value) + suffix;

            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = finalText;
            }
        }

        requestAnimationFrame(tick);
    }

    function initCounters() {
        const counters = document.querySelectorAll(".counter[data-target]");
        if (!counters.length) return;

        if (!("IntersectionObserver" in window)) {
            counters.forEach(animateCounter);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.4 }
        );

        counters.forEach((el) => observer.observe(el));
    }

    /* ---------------------------------------------------------------
       COMPTE À REBOURS
       Marquage : <div class="countdown" data-deadline="2026-08-08T00:00:00">
                     <div class="cd-box" data-unit="days">...</div>
                     <div class="cd-box" data-unit="hours">...</div>
                     <div class="cd-box" data-unit="minutes">...</div>
                     <div class="cd-box" data-unit="seconds">...</div>
                  </div>
    --------------------------------------------------------------- */

    function initCountdowns() {
        const widgets = document.querySelectorAll(".countdown[data-deadline]");
        if (!widgets.length) return;

        widgets.forEach((widget) => {
            const deadline = new Date(widget.dataset.deadline).getTime();
            const days = widget.querySelector('[data-unit="days"] .cd-value');
            const hours = widget.querySelector('[data-unit="hours"] .cd-value');
            const minutes = widget.querySelector('[data-unit="minutes"] .cd-value');
            const seconds = widget.querySelector('[data-unit="seconds"] .cd-value');
            const doneLabel = widget.dataset.doneLabel || "C'est le grand jour !";

            function render() {
                const diff = deadline - Date.now();

                if (isNaN(deadline) || diff <= 0) {
                    widget.classList.add("countdown-done");
                    widget.innerHTML = `<span class="countdown-finished">${doneLabel}</span>`;
                    clearInterval(timer);
                    return;
                }

                const d = Math.floor(diff / (1000 * 60 * 60 * 24));
                const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
                const m = Math.floor((diff / (1000 * 60)) % 60);
                const s = Math.floor((diff / 1000) % 60);

                if (days) days.textContent = pad(d);
                if (hours) hours.textContent = pad(h);
                if (minutes) minutes.textContent = pad(m);
                if (seconds) seconds.textContent = pad(s);
            }

            render();
            const timer = setInterval(render, 1000);
        });
    }

    /* ---------------------------------------------------------------
       DIAPORAMA HERO (fondu enchaîné professionnel)
    --------------------------------------------------------------- */

    function initHeroSlideshow() {
        const stage = document.querySelector(".hero-slides");
        if (!stage) return;

        const slides = Array.from(stage.querySelectorAll(".hero-slide"));
        if (slides.length < 2) return;

        let index = slides.findIndex((s) => s.classList.contains("active"));
        if (index < 0) index = 0;

        if (REDUCE_MOTION) return;

        setInterval(() => {
            slides[index].classList.remove("active");
            index = (index + 1) % slides.length;
            slides[index].classList.add("active");
        }, 5500);
    }

    /* ---------------------------------------------------------------
       PARALLAXE DOUCE DU HALO HERO (suit la souris, desktop uniquement)
    --------------------------------------------------------------- */

    function initHeroParallax() {
        const hero = document.querySelector(".hero");
        const glow = document.querySelector(".hero-glow");
        if (!hero || !glow || REDUCE_MOTION || window.matchMedia("(max-width: 768px)").matches) return;

        hero.addEventListener("mousemove", (e) => {
            const rect = hero.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            glow.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
        });

        hero.addEventListener("mouseleave", () => {
            glow.style.transform = "translate(0, 0)";
        });
    }

    /* ---------------------------------------------------------------
       GALERIE DÉFILANTE (marquee infini, pause au survol / hors écran)
    --------------------------------------------------------------- */

    function initGalleryMarquee() {
        const tracks = document.querySelectorAll(".gallery-track");
        if (!tracks.length) return;

        tracks.forEach((track) => {
            // Duplique le contenu une fois pour un défilement parfaitement continu
            if (!track.dataset.cloned) {
                track.insertAdjacentHTML("beforeend", track.innerHTML);
                track.dataset.cloned = "true";
            }
        });

        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                entry.target.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
            });
        });

        tracks.forEach((track) => observer.observe(track));
    }

    /* ---------------------------------------------------------------
       SLIDER DE TÉMOIGNAGES
    --------------------------------------------------------------- */

    function initTestimonialSlider() {
        const wrapper = document.querySelector(".testimonials");
        if (!wrapper) return;

        const slides = Array.from(wrapper.querySelectorAll(".testimonial-card"));
        const nav = wrapper.querySelector(".testimonial-nav");
        const dotsWrap = wrapper.querySelector(".slider-dots");

        if (slides.length <= 1) {
            if (nav) nav.style.display = "none";
            if (dotsWrap) dotsWrap.style.display = "none";
            return;
        }

        let current = slides.findIndex((s) => s.classList.contains("active"));
        if (current < 0) current = 0;

        const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll("span")) : [];

        function show(i) {
            slides[current].classList.remove("active");
            slides[current].style.display = "none";
            if (dots[current]) dots[current].classList.remove("active");

            current = (i + slides.length) % slides.length;

            slides[current].classList.add("active");
            slides[current].style.display = "flex";
            if (dots[current]) dots[current].classList.add("active");
        }

        slides.forEach((s, i) => {
            s.classList.toggle("active", i === current);
            s.style.display = i === current ? "flex" : "none";
        });
        dots.forEach((d, i) => d.classList.toggle("active", i === current));

        const prevBtn = wrapper.querySelector(".testimonial-nav button:first-child");
        const nextBtn = wrapper.querySelector(".testimonial-nav button:last-child");

        if (prevBtn) prevBtn.addEventListener("click", () => show(current - 1));
        if (nextBtn) nextBtn.addEventListener("click", () => show(current + 1));

        dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));

        if (!REDUCE_MOTION) {
            let auto = setInterval(() => show(current + 1), 7000);
            wrapper.addEventListener("mouseenter", () => clearInterval(auto));
            wrapper.addEventListener("mouseleave", () => {
                auto = setInterval(() => show(current + 1), 7000);
            });
        }
    }

    /* ---------------------------------------------------------------
       FAQ — ouverture animée en accordéon
    --------------------------------------------------------------- */

    function initFaqAccordion() {
        const items = document.querySelectorAll(".faq-column details");
        if (!items.length) return;

        items.forEach((item) => {
            const summary = item.querySelector("summary");
            const panel = item.querySelector("p");
            if (!summary || !panel) return;

            summary.addEventListener("click", (e) => {
                e.preventDefault();

                const isOpen = item.hasAttribute("open");

                items.forEach((other) => {
                    if (other !== item && other.hasAttribute("open")) {
                        closeItem(other);
                    }
                });

                if (isOpen) {
                    closeItem(item);
                } else {
                    openItem(item);
                }
            });
        });

        function openItem(item) {
            const panel = item.querySelector("p");
            item.setAttribute("open", "");
            panel.style.height = "auto";
            const h = panel.offsetHeight;
            panel.style.height = "0px";
            panel.offsetHeight; // reflow
            panel.style.height = h + "px";
            panel.addEventListener(
                "transitionend",
                () => {
                    panel.style.height = "auto";
                },
                { once: true }
            );
        }

        function closeItem(item) {
            const panel = item.querySelector("p");
            panel.style.height = panel.offsetHeight + "px";
            panel.offsetHeight; // reflow
            panel.style.height = "0px";
            panel.addEventListener(
                "transitionend",
                () => {
                    item.removeAttribute("open");
                },
                { once: true }
            );
        }
    }

    /* ---------------------------------------------------------------
       BOUTON RETOUR EN HAUT
    --------------------------------------------------------------- */

    function initBackToTop() {
        const btn = document.createElement("button");
        btn.className = "back-to-top";
        btn.setAttribute("aria-label", "Retour en haut de page");
        btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
        document.body.appendChild(btn);

        window.addEventListener(
            "scroll",
            () => {
                btn.classList.toggle("visible", window.scrollY > 500);
            },
            { passive: true }
        );

        btn.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: REDUCE_MOTION ? "auto" : "smooth" });
        });
    }

    /* ---------------------------------------------------------------
       TOASTS (retour visuel pour les formulaires)
    --------------------------------------------------------------- */

    function showToast(message, type) {
        let host = document.querySelector(".toast-host");

        if (!host) {
            host = document.createElement("div");
            host.className = "toast-host";
            document.body.appendChild(host);
        }

        const toast = document.createElement("div");
        toast.className = "toast" + (type ? " toast-" + type : "");
        toast.textContent = message;
        host.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add("show"));

        setTimeout(() => {
            toast.classList.remove("show");
            setTimeout(() => toast.remove(), 400);
        }, 4200);
    }

    /* ---------------------------------------------------------------
       FORMULAIRES — newsletter (simulée côté client) + contact
       (le formulaire de contact est un vrai POST serveur : on se
       contente ici de désactiver le bouton pendant l'envoi)
    --------------------------------------------------------------- */

    function initForms() {
        document.querySelectorAll(".footer form").forEach((form) => {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                const input = form.querySelector("input[type='email']");
                if (input && input.value) {
                    showToast("Merci ! Vous êtes inscrit(e) à la newsletter QYLC.", "success");
                    form.reset();
                }
            });
        });

        const contactForm = document.querySelector(".contact-form");
        if (contactForm) {
            contactForm.addEventListener("submit", () => {
                const btn = contactForm.querySelector("button[type='submit']");
                if (btn) {
                    btn.disabled = true;
                    btn.textContent = "Envoi en cours...";
                }
            });
        }
    }

    /* ---------------------------------------------------------------
       CONFETTIS (célébration lors d'une soumission réussie)
    --------------------------------------------------------------- */

    function launchConfetti(canvas) {
        const ctx = canvas.getContext("2d");
        const dpr = window.devicePixelRatio || 1;

        function resize() {
            canvas.width = canvas.offsetWidth * dpr;
            canvas.height = canvas.offsetHeight * dpr;
        }
        resize();

        const colors = ["#F68B1F", "#FFD600", "#2F1CCF", "#ffffff", "#A84724"];
        const particles = Array.from({ length: 140 }, () => ({
            x: Math.random() * canvas.width,
            y: -20 * dpr - Math.random() * canvas.height * 0.5,
            size: (Math.random() * 7 + 4) * dpr,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedY: (Math.random() * 2.5 + 2) * dpr,
            speedX: (Math.random() - 0.5) * 2 * dpr,
            rotation: Math.random() * 360,
            spin: (Math.random() - 0.5) * 10,
            shape: Math.random() > 0.5 ? "rect" : "circle",
        }));

        let frame = 0;
        const maxFrames = 260;
        let cancelled = false;

        function tick() {
            if (cancelled) return;

            frame++;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p) => {
                p.y += p.speedY;
                p.x += p.speedX + Math.sin(frame / 15 + p.x) * 0.6;
                p.rotation += p.spin;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;

                if (p.shape === "rect") {
                    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            });

            if (frame < maxFrames) {
                requestAnimationFrame(tick);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }

        requestAnimationFrame(tick);

        return () => {
            cancelled = true;
        };
    }

    /* ---------------------------------------------------------------
       POP-UP DE CONFIRMATION (candidature envoyée avec succès)
    --------------------------------------------------------------- */

    function initSuccessModal() {
        const modal = document.getElementById("successModal");
        if (!modal) return;

        const canvas = modal.querySelector(".confetti-canvas");
        const closeBtn = modal.querySelector(".modal-close");
        const okBtn = modal.querySelector(".modal-ok");
        let stopConfetti = null;

        function close() {
            modal.classList.remove("show");
            document.body.classList.remove("modal-open");
            if (stopConfetti) stopConfetti();
        }

        function open() {
            modal.classList.add("show");
            document.body.classList.add("modal-open");
            if (canvas && !REDUCE_MOTION) {
                stopConfetti = launchConfetti(canvas);
            }
        }

        if (closeBtn) closeBtn.addEventListener("click", close);
        if (okBtn) okBtn.addEventListener("click", close);

        modal.addEventListener("click", (e) => {
            if (e.target === modal) close();
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && modal.classList.contains("show")) close();
        });

        requestAnimationFrame(open);
    }

    /* ---------------------------------------------------------------
       SURLIGNAGE DU LIEN DE NAVIGATION ACTIF (filet de sécurité JS,
       le rendu principal est fait côté Django dans nav.html)
    --------------------------------------------------------------- */

    function initActiveNav() {
        const path = window.location.pathname.replace(/\/$/, "") || "/";

        document.querySelectorAll(".nav-menu a, .mobile-menu a").forEach((link) => {
            try {
                const linkPath = new URL(link.href).pathname.replace(/\/$/, "") || "/";
                if (linkPath === path) {
                    link.classList.add("active");
                }
            } catch (err) {
                /* liens ancre (#) ignorés */
            }
        });
    }

    /* ---------------------------------------------------------------
       INITIALISATION GLOBALE
    --------------------------------------------------------------- */

    document.addEventListener("DOMContentLoaded", () => {
        initPageEntrance();
        initMobileMenu();
        initNavbarScroll();
        initScrollReveal();
        initCounters();
        initCountdowns();
        initHeroSlideshow();
        initHeroParallax();
        initGalleryMarquee();
        initTestimonialSlider();
        initFaqAccordion();
        initBackToTop();
        initForms();
        initSuccessModal();
        initActiveNav();
    });
})();
