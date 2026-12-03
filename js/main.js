/**
 * O Porto do Rio de Janeiro — Interações Progressivas e Acessibilidade
 * - Gaveta de navegação mobile em <dialog> com scroll-snap e swipe nativo
 * - Controle acessível de pausar/reproduzir vídeo (WCAG 2.2.2)
 * - Rastreamento de capítulo ativo na navegação e na linha do tempo
 * - Fallbacks progressivos para navegadores sem Scroll-Driven Animations
 */
(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const noReducedMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');

    /* ----------------------------------------------------------------------
       1. Gaveta de Navegação Mobile (<dialog> + Scroll-Snap + Observer)
       ---------------------------------------------------------------------- */
    const drawer = document.getElementById('drawer');
    const openBtn = document.getElementById('drawer-open');
    const closeBtn = document.getElementById('drawer-close');

    if (drawer && openBtn && closeBtn) {
        const scroller = drawer.querySelector('.drawer-scroller');
        const sheet = drawer.querySelector('.drawer-sheet');
        let pendingHash = null;

        async function openDrawer() {
            if (drawer.open) return;
            drawer.showModal();

            if (!CSS.supports('scroll-initial-target', 'nearest')) {
                scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
                await new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve))
                );
            }

            scroller.scrollTo({ left: 0, behavior: 'auto' });
        }

        function closeDrawer() {
            if (!drawer.open) return;
            scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
        }

        function onDrawerOpened() {
            openBtn.setAttribute('aria-expanded', 'true');
        }

        function onDrawerClosed() {
            if (drawer.open) {
                drawer.close();
            }
            openBtn.setAttribute('aria-expanded', 'false');

            if (pendingHash) {
                const target = document.querySelector(pendingHash);
                pendingHash = null;
                if (target) {
                    target.scrollIntoView({
                        behavior: prefersReducedMotion.matches ? 'instant' : 'smooth',
                        block: 'start',
                    });
                }
            }
        }

        const visibleThreshold = Math.max(0.001, 1 / Math.max(window.innerWidth, 320));
        const drawerObserver = new IntersectionObserver(
            (entries) => {
                const entry = entries[entries.length - 1];
                if (!entry) return;
                if (entry.intersectionRatio < visibleThreshold) {
                    onDrawerClosed();
                } else if (entry.intersectionRatio >= 0.99) {
                    onDrawerOpened();
                }
            },
            { root: drawer, threshold: [visibleThreshold, 0.99] }
        );
        drawerObserver.observe(sheet);

        openBtn.addEventListener('click', openDrawer);
        closeBtn.addEventListener('click', closeDrawer);

        drawer.addEventListener('click', (event) => {
            if (!sheet.contains(event.target)) {
                closeDrawer();
            }
        });

        drawer.addEventListener('cancel', (event) => {
            if (event.cancelable) {
                event.preventDefault();
                closeDrawer();
            }
        });

        // Fecha suavemente a gaveta ao escolher um capítulo no menu mobile
        drawer.querySelectorAll('.drawer-links a[href^="#"]').forEach((link) => {
            link.addEventListener('click', (event) => {
                const hash = link.getAttribute('href');
                if (!hash) return;
                event.preventDefault();
                pendingHash = hash;
                closeDrawer();
            });
        });

        // Fallback do fade do backdrop quando animation-timeline não é suportado
        if (!CSS.supports('animation-timeline', 'scroll()')) {
            scroller.addEventListener(
                'scroll',
                () => {
                    const width = sheet.offsetWidth || 1;
                    const ratio = Math.min(1, Math.max(0, 1 - scroller.scrollLeft / width));
                    drawer.style.setProperty('--drawer-backdrop', ratio.toFixed(3));
                },
                { passive: true }
            );
        }

        // Fecha a gaveta caso o usuário expanda a janela para modo desktop
        const desktopMq = window.matchMedia('(min-width: 48rem)');
        desktopMq.addEventListener('change', (e) => {
            if (e.matches && drawer.open) {
                drawer.close();
                openBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. Controle Acessível do Vídeo de Abertura (WCAG 2.2.2)
       ---------------------------------------------------------------------- */
    const heroVideo = document.getElementById('video-abertura');
    const videoToggle = document.getElementById('video-toggle');

    if (heroVideo && videoToggle) {
        const syncVideoButton = () => {
            const paused = heroVideo.paused;
            videoToggle.classList.toggle('is-paused', paused);
            videoToggle.setAttribute(
                'aria-label',
                paused ? 'Reproduzir vídeo de abertura' : 'Pausar vídeo de abertura'
            );
        };

        // Respeita preferência de movimento reduzido pausando o vídeo inicialmente
        if (prefersReducedMotion.matches) {
            heroVideo.pause();
            syncVideoButton();
        }

        videoToggle.addEventListener('click', () => {
            if (heroVideo.paused) {
                const playPromise = heroVideo.play();
                syncVideoButton();
                if (playPromise && typeof playPromise.then === 'function') {
                    playPromise.then(syncVideoButton, syncVideoButton);
                }
            } else {
                heroVideo.pause();
                syncVideoButton();
            }
        });

        heroVideo.addEventListener('play', syncVideoButton);
        heroVideo.addEventListener('pause', syncVideoButton);
        syncVideoButton();
    }

    /* ----------------------------------------------------------------------
       3. Elevação do Cabeçalho e Rastreamento de Capítulo Ativo (Scrollspy)
       ---------------------------------------------------------------------- */
    const topBar = document.querySelector('.topo-site');
    const sections = Array.from(document.querySelectorAll('.percurso-historico > section[id]'));
    const navLinks = Array.from(
        document.querySelectorAll('.barra-navegacao a[href^="#"], .drawer-links a[href^="#"]')
    );

    if (topBar) {
        let ticking = false;
        const updateHeader = () => {
            topBar.classList.toggle('is-scrolled', window.scrollY > 24);
            ticking = false;
        };

        window.addEventListener(
            'scroll',
            () => {
                if (!ticking) {
                    requestAnimationFrame(updateHeader);
                    ticking = true;
                }
            },
            { passive: true }
        );
        updateHeader();
    }

    if (sections.length > 0) {
        const setActiveSection = (activeId) => {
            sections.forEach((sec) => {
                sec.dataset.active = sec.id === activeId ? 'true' : 'false';
            });

            // Destaca o link de navegação correspondente (mantendo o último capítulo navegável ativo quando em seções seguintes)
            const navIds = new Set(navLinks.map((a) => a.getAttribute('href')?.slice(1)));
            let matchedNavId = navIds.has(activeId) ? activeId : null;

            if (!matchedNavId) {
                const activeIndex = sections.findIndex((s) => s.id === activeId);
                for (let i = activeIndex; i >= 0; i -= 1) {
                    if (navIds.has(sections[i].id)) {
                        matchedNavId = sections[i].id;
                        break;
                    }
                }
            }

            navLinks.forEach((link) => {
                const targetId = link.getAttribute('href')?.slice(1);
                if (targetId && targetId === matchedNavId) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        };

        const sectionObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible.length > 0) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: '-20% 0px -55% 0px',
                threshold: [0.05, 0.25, 0.5],
            }
        );

        sections.forEach((sec) => sectionObserver.observe(sec));
        setActiveSection(sections[0].id);
    }

    /* ----------------------------------------------------------------------
       4. Fallbacks Progressivos para Scroll-Driven Animations
       ---------------------------------------------------------------------- */
    const supportsScrollTimeline = CSS.supports('animation-timeline', 'scroll()');
    const supportsViewTimeline = CSS.supports(
        '(animation-timeline: view()) and (animation-range: entry)'
    );

    // Fallback da barra de progresso e preenchimento da linha do tempo
    if (!supportsScrollTimeline && noReducedMotion.matches) {
        let rafId = null;
        const updateProgress = () => {
            const scrollable =
                document.documentElement.scrollHeight - window.innerHeight;
            const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
            document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
            rafId = null;
        };

        window.addEventListener(
            'scroll',
            () => {
                if (!rafId) {
                    rafId = requestAnimationFrame(updateProgress);
                }
            },
            { passive: true }
        );
        updateProgress();
    }

    // Fallback de revelação suave via Web Animations API (conteúdo sempre visível por padrão)
    if (!supportsViewTimeline && noReducedMotion.matches) {
        const revealTargets = document.querySelectorAll(
            '.prancha, .secao__cabecalho h2, .placa-tema, .marco-historico'
        );

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    observer.unobserve(el);

                    if (typeof el.animate === 'function') {
                        el.animate(
                            [
                                { opacity: 0.45, transform: 'translateY(18px)' },
                                { opacity: 1, transform: 'translateY(0)' },
                            ],
                            {
                                duration: 680,
                                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
                                fill: 'both',
                            }
                        );
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
        );

        revealTargets.forEach((el) => revealObserver.observe(el));
    }
})();
