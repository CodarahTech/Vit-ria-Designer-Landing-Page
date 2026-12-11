/* =========================================================
   VITÓRIA — Designer Gráfica · motion
   GSAP + ScrollTrigger + Lenis (via CDN)
   ========================================================= */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const motion = hasGSAP && !reduced;

  root.classList.add(motion ? 'motion' : 'no-motion');
  if (reduced) root.classList.add('reduced');

  /* ---------- utilidades que valem com ou sem motion ---------- */

  const mockups = {
    'amari-studio': ['Ecobag com a marca', 'Logotipo no celular', 'Composição da marca no tablet'],
    brilhar: ['Cartela expositora de joias', 'Caixa com padrão gráfico'],
    'kelson-nogueira': ['Marca sobre papel texturizado', 'Mochila saco com a marca'],
    'larissa-souza': ['Aplicação em fachada', 'Aplicação em caneca'],
    'lorhanna-lima': ['Papelaria na prancheta', 'Composição da marca sobre retrato'],
    'paula-santos': ['Composição editorial de beleza', 'Marca em papel texturizado'],
  };
  const archiveDetails = {
    'rejane-limeira': [
      { src: 'assets/mais-trabalhos/rejane-limeira-beleza-ecobag-na-cadeira.jpg', alt: 'Ecobag com o logotipo de Rejane Limeira pendurada em cadeira de madeira' },
      { src: 'assets/mais-trabalhos/rejane-limeira-beleza-ecobag-na-espreguicadeira.jpg', alt: 'Ecobag com o logotipo de Rejane Limeira sobre uma espreguiçadeira' },
    ],
    'paloma-carmo': [
      { src: 'assets/mais-trabalhos/paloma-carmo-nutricionista-papelaria-verde.jpg', alt: 'Papelaria verde com o monograma de Paloma Carmo' },
      { src: 'assets/mais-trabalhos/paloma-carmo-nutricionista-logo-relevo.jpg', alt: 'Monograma de Paloma Carmo em relevo sobre papel claro' },
    ],
    'maria-bella': [
      { src: 'assets/mais-trabalhos/maria-bella-moda-feminina-etiquetas.jpg', alt: 'Etiquetas rosa e vermelha da marca Maria Bella' },
    ],
    'isa-maria': [
      { src: 'assets/mais-trabalhos/isa-maria-doceria-caneca-personalizada.jpg', alt: 'Caneca branca com o logotipo rosa da doceria Isa Maria' },
    ],
    'grupo-de-espadeiros': [
      { src: 'assets/mais-trabalhos/grupo-de-espadeiros-sao-joao-2026-estampa-tradicao-nao-e-crime.jpg', alt: 'Detalhe da estampa amarela “Tradição não é crime” na camisa azul' },
    ],
  };
  const coverImage = (link) => ({ src: link.getAttribute('href'), alt: $('img', link).alt });
  const archiveGalleries = new Map($$('[data-portfolio-archive]').map((link) => [
    link, [coverImage(link), ...archiveDetails[link.dataset.portfolioArchive]],
  ]));
  const portfolioLinks = $$('[data-portfolio], [data-portfolio-archive], [data-portfolio-image]');
  const portfolioCount = $('[data-portfolio-count]');
  portfolioCount.dataset.to = String(portfolioLinks.length);
  portfolioCount.textContent = portfolioCount.dataset.to;
  const mockupBase = (project, index) => `${project}-${index + 1}`;
  setupPortfolio();

  const track = $('.projects__track');
  const projects = $$('.project', track);
  const projIndexEl = $('.js-proj-index');
  function setProjectIndex(index) { projIndexEl.textContent = String(index).padStart(2, '0'); }

  const projectRail = $('.projects__cards', track);
  const projectArrows = $('.projects__arrows');
  const [previousProject, nextProject] = $$('button', projectArrows);
  const narrowProjects = window.matchMedia('(max-width: 760px)');
  const selectedProject = () => Math.max(0, Math.min(projects.length - 1, Math.round(projectRail.scrollLeft / projectRail.clientWidth)));
  const updateProjectArrows = () => {
    if (!narrowProjects.matches) return;
    const index = selectedProject();
    setProjectIndex(index + 1);
    previousProject.setAttribute('aria-disabled', String(index === 0));
    nextProject.setAttribute('aria-disabled', String(index === projects.length - 1));
  };
  const syncProjectGallery = () => {
    projectArrows.hidden = !narrowProjects.matches;
    updateProjectArrows();
  };
  function stepProject(direction) {
    const index = selectedProject() + direction;
    if (index < 0 || index >= projects.length) return;
    projectRail.scrollTo({ left: index * projectRail.clientWidth, behavior: reduced ? 'instant' : 'smooth' });
  }
  projectRail.classList.add('is-carousel');
  projectRail.addEventListener('scroll', updateProjectArrows, { passive: true });
  previousProject.addEventListener('click', () => stepProject(-1));
  nextProject.addEventListener('click', () => stepProject(1));
  narrowProjects.addEventListener('change', syncProjectGallery);
  syncProjectGallery();

  const mobileMenu = $('.header__menu');
  $$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => {
    mobileMenu.open = false;
    const section = $(link.hash);
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }));
  mobileMenu.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !mobileMenu.open) return;
    event.preventDefault();
    mobileMenu.open = false;
    $('summary', mobileMenu).focus();
  });

  // Links com texto duplicado (o segundo desliza por baixo no hover)
  $$('.roll').forEach((el) => {
    const text = el.textContent.trim();
    el.innerHTML = `<span class="roll__inner" data-text="${text}">${text}</span>`;
  });

  // Paginação dos depoimentos (bolinhas)
  const tCards = $$('.t-card');
  const dotsWrap = $('.t-dots');
  tCards.forEach(() => dotsWrap.appendChild(document.createElement('span')));

  // Palavras do "Sobre" (para iluminar uma a uma)
  $$('.js-words').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  });

  if (!motion) {
    // Sem motion: mostra valores finais e usa rolagem nativa
    $$('.js-counter').forEach((el) => (el.textContent = el.dataset.to));
    $$('.js-pillar').forEach((el) => (el.textContent = String(el.dataset.to).padStart(2, '0')));
    $$('[data-scroll-to]').forEach((a) => a.addEventListener('click', (e) => {
      const t = $(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
    }));
    setupCarousel(null);
    return;
  }

  /* =========================================================
     MOTION
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis (smooth scroll) ---------- */
  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToTarget = (target) => {
    const section = $(target);
    if (!section) return;
    if (lenis) {
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const destination = section.getBoundingClientRect().top + window.scrollY - margin;
      lenis.scrollTo(destination, { duration: 1.6 });
    } else section.scrollIntoView({ behavior: 'smooth' });
  };
  $$('[data-scroll-to]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToTarget(a.getAttribute('href'));
  }));

  /* ---------- Cursor customizado ---------- */
  if (finePointer) {
    root.classList.add('has-cursor');
    const cursor = $('.cursor');
    const ring = $('.cursor__ring');
    const dot = $('.cursor__dot');
    const label = $('.cursor__label');
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { ...pos };
    const setDotX = gsap.quickSetter(dot, 'x', 'px');
    const setDotY = gsap.quickSetter(dot, 'y', 'px');
    const setRingX = gsap.quickSetter(ring, 'x', 'px');
    const setRingY = gsap.quickSetter(ring, 'y', 'px');

    window.addEventListener('pointermove', (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      setDotX(pos.x); setDotY(pos.y);
    });
    gsap.ticker.add(() => {
      const k = 1 - Math.pow(0.82, gsap.ticker.deltaRatio()); // atraso suave
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      setRingX(ringPos.x); setRingY(ringPos.y);
    });
    document.addEventListener('pointerover', (e) => {
      const textEl = e.target.closest('[data-cursor]');
      const hoverEl = e.target.closest('a, button, [data-cursor-hover]');
      cursor.classList.toggle('is-text', !!textEl);
      cursor.classList.toggle('is-hover', !textEl && !!hoverEl);
      if (textEl) label.textContent = textEl.dataset.cursor;
    });
    window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => gsap.to(cursor, { opacity: 0, duration: .3 }));
    document.addEventListener('mouseenter', () => gsap.to(cursor, { opacity: 1, duration: .3 }));
  }

  /* ---------- Botões magnéticos ---------- */
  if (finePointer) {
    $$('.magnetic').forEach((el) => {
      const inner = el.firstElementChild;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        gsap.to(el, { x: dx * 0.35, y: dy * 0.35, duration: .6, ease: 'power3.out' });
        if (inner) gsap.to(inner, { x: dx * 0.18, y: dy * 0.18, duration: .6, ease: 'power3.out' });
      });
      el.addEventListener('pointerleave', () => {
        gsap.to([el, inner], { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)' });
      });
    });
  }

  /* ---------- Hover dos pilares: preenchimento parte de onde o mouse entrou ---------- */
  $$('.pillar').forEach((p) => {
    p.addEventListener('pointerenter', (e) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      p.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  });

  /* ---------- Estados iniciais do hero (escondidos atrás do loader) ---------- */
  const chars = $$('.hero__title .char');
  gsap.set(chars, { y: 185 });
  gsap.set(['.hero__phrase', '.hero__top', '.scroll-ind'], { y: 30, opacity: 0 });
  gsap.set('.header', { y: -40, opacity: 0 });

  /* =========================================================
     1. LOADER
     ========================================================= */
  function runLoader() {
    document.body.classList.add('is-loading');
    const paths = $$('.loader__svg .draw');
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
    const count = { v: 0 };
    const countEl = $('.js-count');

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => {
        $('.loader').style.display = 'none';
        document.body.classList.remove('is-loading');
        lenis?.start();
        ScrollTrigger.refresh();
      },
    });

    tl.to(paths, { strokeDashoffset: 0, duration: 1.7, stagger: 0.22 }, 0)
      .to(count, {
        v: 200, duration: 2.6, ease: 'power3.inOut',
        onUpdate: () => (countEl.textContent = String(Math.round(count.v)).padStart(3, '0')),
      }, 0)
      .to('.draw--fill', { fill: 'rgba(80,71,40,.25)', duration: .6 }, 1.6)
      .to('.loader__img', { opacity: 1, duration: .7, ease: 'power2.out' }, 2.1)
      .to('.loader__svg', { opacity: 0, duration: .5 }, 2.3)
      .to('.loader__content', { y: -20, opacity: 0, scale: .96, duration: .6, ease: 'power3.in' }, 2.85)
      // cortina abrindo
      .to('.loader__panel--top', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, 3.2)
      .to('.loader__panel--bottom', { yPercent: 100, duration: 1.2, ease: 'expo.inOut' }, 3.2)
      .add(heroIntro(), 3.65);
  }

  /* =========================================================
     2. HERO
     ========================================================= */
  function heroIntro() {
    return gsap.timeline()
      .to(chars, { y: 0, duration: 1.5, stagger: 0.075, ease: 'expo.out' }, 0)
      .to(['.hero__top', '.hero__phrase', '.scroll-ind'], { y: 0, opacity: 1, duration: 1.2, stagger: 0.1, ease: 'expo.out' }, 0.7)
      .to('.header', { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out' }, 0.8);
  }

  /* =========================================================
     PINS (criados primeiro, para os outros gatilhos medirem certo)
     ========================================================= */

  /* ---------- 6. Projetos: scroll horizontal ---------- */
  const hDist = () => Math.max(0, track.scrollWidth - innerWidth);
  const projectMedia = gsap.matchMedia();
  projectMedia.add('(min-width: 761px)', () => {
    const skewTo = gsap.quickTo(projects, 'skewX', { duration: 0.5, ease: 'power3.out' });
    const hTween = gsap.to(track, {
      x: () => -hDist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.projects',
        start: 'top top',
        end: () => '+=' + hDist(),
        pin: true,
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate(self) {
          setProjectIndex(Math.min(projects.length, Math.max(1, Math.ceil(self.progress * projects.length))));
          skewTo(gsap.utils.clamp(-4, 4, self.getVelocity() / -500));
        },
        onScrubComplete: () => skewTo(0),
      },
    });
    const revealFocusedProject = (event) => {
      const card = event.target.closest('.project');
      if (!card || !hDist()) return;
      const { left, right } = card.getBoundingClientRect();
      if (left >= 0 && right <= innerWidth) return;
      const trigger = hTween.scrollTrigger;
      const offset = card.offsetLeft - (innerWidth - card.offsetWidth) / 2;
      const progress = gsap.utils.clamp(0, 1, offset / hDist());
      const position = trigger.start + (trigger.end - trigger.start) * progress;
      if (lenis) lenis.scrollTo(position, { immediate: true });
      else window.scrollTo(0, position);
    };
    track.addEventListener('focusin', revealFocusedProject);
    projects.forEach((card) => {
      gsap.fromTo($('.project__inner', card), { xPercent: -9 }, {
        xPercent: 9, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true },
      });
    });
    gsap.from(['.projects__intro', ...projects], {
      y: 100, opacity: 0, duration: 1.4, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.projects', start: 'top 65%' },
    });
    return () => track.removeEventListener('focusin', revealFocusedProject);
  });

  /* ---------- 6b. Galeria em anel 3D ---------- */
  const ringSection = $('.ring-section');
  const ringFrame = $('.ring-section__pin', ringSection);
  const ringStage = $('.ring-stage', ringFrame);
  const ring = $('.ring', ringStage);
  const [previousRingButton, nextRingButton] = $$('[data-ring-step]', ringSection);
  const ringProjects = [
    {
      name: 'Charme',
      images: ['assets/portfolio/anel/charme-1.jpg', 'assets/portfolio/anel/charme-2.jpg'],
    },
    {
      name: 'Dany Silva',
      images: ['assets/portfolio/anel/dany-silva-1.jpg', 'assets/portfolio/anel/dany-silva-2.jpg'],
    },
    {
      name: 'Dra. Mayara Miranda',
      images: ['assets/portfolio/anel/dra-mayara-miranda-1.jpg', 'assets/portfolio/anel/dra-mayara-miranda-2.jpg'],
    },
    {
      name: 'Larissa Silva',
      images: ['assets/portfolio/anel/larissa-silva-1.jpg', 'assets/portfolio/anel/larissa-silva-2.jpg'],
    },
    {
      name: 'Mariana Espíndola',
      images: [
        'assets/portfolio/anel/mariana-espindola-1.jpg',
        'assets/portfolio/anel/mariana-espindola-2.jpg',
        'assets/portfolio/anel/mariana-espindola-3.jpg',
      ],
    },
  ];
  const ringItems = ringProjects.flatMap(({ name, images }) =>
    images.map((src) => ({ src, name })),
  );
  const N = ringItems.length;
  const ringStep = 360 / N;
  const ringName = $('.ring-controls__name', ringSection);
  const ringCount = $('.ring-controls__count', ringSection);
  const ringAnnouncement = $('.ring-controls__announcement', ringSection);
  const ringImages = ringItems.map(({ src, name }) => {
    const panel = document.createElement('div');
    panel.className = 'ring__panel';
    const image = document.createElement('img');
    image.src = src;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = name;
    panel.append(image, label);
    ring.appendChild(panel);
    return image;
  });
  if ('IntersectionObserver' in window) {
    const warmRing = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      ringImages.forEach(image => { image.loading = 'eager'; });
      warmRing.disconnect();
    }, { rootMargin: '900px 0px' });
    warmRing.observe(ringSection);
  }
  let ringRadius = 0;
  const ringTilt = -8;
  let ringLift = 0;
  let lastRingAngle;
  let displayedRingItem = -1;
  let ringPinTop = 0;
  const ringScrollRange = () => {
    const frameHeight = ringFrame.offsetHeight;
    const leadIn = frameHeight * 0.15;
    const hold = ringPinTop ? 0 : frameHeight * 0.25;
    const exitGap = ringPinTop ? frameHeight + ringPinTop + 88 : frameHeight;
    const bounds = ringSection.getBoundingClientRect();
    return {
      start: window.scrollY + bounds.top - ringPinTop + leadIn,
      distance: Math.max(1, bounds.height - exitGap + ringPinTop - leadIn - hold),
    };
  };
  const updateRing = () => {
    const { start, distance } = ringScrollRange();
    const progress = Math.min(1, Math.max(0, (window.scrollY - start) / distance));
    const position = progress * (N - 1);
    const angle = -position * ringStep;
    if (angle === lastRingAngle) return;
    lastRingAngle = angle;
    ring.style.transform = `translate3d(0, ${ringLift}px, ${-ringRadius}px) rotateX(${ringTilt}deg) rotateY(${angle}deg)`;
    const index = Math.round(position);
    if (index === displayedRingItem) return;
    displayedRingItem = index;
    ringName.textContent = ringItems[index].name;
    ringCount.textContent = `${String(index + 1).padStart(2, '0')} / ${N}`;
    previousRingButton.setAttribute('aria-disabled', String(index === 0));
    nextRingButton.setAttribute('aria-disabled', String(index === N - 1));
  };
  const layoutRing = () => {
    ringPinTop = parseFloat(getComputedStyle(ringFrame).top) || 0;
    const pw = Math.min(290, innerWidth * 0.43, (ringStage.clientHeight * 0.88) / 1.3);
    ringRadius = (pw / 2) / Math.tan(Math.PI / N) * 1.12;
    // Center the front of the tilted ring within its grid row.
    ringLift = ringRadius * Math.sin(ringTilt * Math.PI / 180);
    ring.style.setProperty('--pw', pw + 'px');
    $$('.ring__panel', ring).forEach((p, i) => {
      p.style.transform = `rotateY(${ringStep * i}deg) translateZ(${ringRadius}px)`;
    });
    lastRingAngle = undefined;
    updateRing();
  };
  layoutRing();
  window.addEventListener('scroll', updateRing, { passive: true });
  ScrollTrigger.addEventListener('refresh', layoutRing);
  function stepRing(direction) {
    const index = displayedRingItem + direction;
    if (index < 0 || index >= N) return;
    const { start, distance } = ringScrollRange();
    const destination = start + distance * index / (N - 1);
    if (lenis) lenis.scrollTo(destination, { duration: .45 });
    else window.scrollTo({ top: destination, behavior: 'smooth' });
    ringAnnouncement.textContent = `${ringItems[index].name}, imagem ${index + 1} de ${N}.`;
  }
  $$('[data-ring-step]', ringSection).forEach(button => {
    button.addEventListener('click', () => stepRing(Number(button.dataset.ringStep)));
  });
  let ringGesture;
  ringStage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    ringGesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    ringStage.setPointerCapture(event.pointerId);
  });
  ringStage.addEventListener('pointerup', event => {
    if (ringGesture?.id !== event.pointerId) return;
    const dx = event.clientX - ringGesture.x;
    const dy = event.clientY - ringGesture.y;
    ringGesture = undefined;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) stepRing(dx < 0 ? 1 : -1);
  });
  ringStage.addEventListener('lostpointercapture', () => { ringGesture = undefined; });
  gsap.from('.ring-section__head', {
    y: 60, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.ring-section', start: 'top 60%' },
  });

  /* =========================================================
     DEMAIS GATILHOS
     ========================================================= */

  /* ---------- Transição de cor de fundo entre seções ---------- */
  const setTheme = (bg, fg) => {
    gsap.to(root, { '--bg': bg, '--fg': fg, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
    const dark = ['#2D2E1C', '#504728', '#59603F', '#604C41'].includes(bg.toUpperCase());
    root.classList.toggle('is-dark', dark);
  };
  const themedSections = $$('[data-bg]');
  let themeStops = [];
  let activeTheme;
  const updateTheme = (self) => {
    const point = self.scroll() + innerHeight * 0.55;
    const next = themeStops.findLast(stop => stop.top <= point)?.section ?? themedSections[0];
    if (next === activeTheme) return;
    activeTheme = next;
    setTheme(next.dataset.bg, next.dataset.fg);
  };
  ScrollTrigger.create({
    start: 0, end: 'max',
    onRefresh(self) {
      const y = self.scroll();
      themeStops = themedSections.map(section => {
        const wrapper = section.parentElement;
        const anchor = wrapper.classList.contains('pin-spacer') ? wrapper : section;
        return { section, top: anchor.getBoundingClientRect().top + y };
      });
      updateTheme(self);
    },
    onUpdate: updateTheme,
  });

  /* ---------- Header: some ao descer, volta ao subir ---------- */
  const header = $('.header');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle('is-scrolled', y > 80);
      header.classList.toggle('is-hidden', y > innerHeight * 0.6 && self.direction === 1);
    },
  });

  /* ---------- Barra de progresso ---------- */
  const bar = $('.progress__bar');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      gsap.set(bar, { scaleX: self.progress });
      // "scrollbar dinâmica": engrossa com a velocidade
      gsap.to('.progress', { height: 2 + Math.min(6, Math.abs(self.getVelocity()) / 600), duration: .3, overwrite: 'auto' });
    },
  });

  /* ---------- Hero: parallax de saída ---------- */
  chars.forEach((c, i) => {
    gsap.to(c.parentElement, {
      yPercent: -18 - (i % 3) * 14,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  });
  gsap.to('.hero__bottom', {
    opacity: 0, y: -60, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true },
  });

  /* ---------- 3. Marquee reagindo ao scroll ---------- */
  const mTrack = $('.marquee__track');
  const wrap = gsap.utils.wrap(-50, 0);
  let mPos = 0, mDir = 1, mBoost = 0;
  gsap.ticker.add(() => {
    mBoost *= 0.92;
    mPos = wrap(mPos - (0.03 + mBoost) * mDir * gsap.ticker.deltaRatio());
    gsap.set(mTrack, { xPercent: mPos });
  });
  ScrollTrigger.create({
    onUpdate: (self) => {
      mDir = self.direction;
      mBoost = Math.min(0.6, Math.abs(self.getVelocity()) / 8000);
    },
  });

  /* ---------- 4. Sobre ---------- */
  gsap.to('.about__photo', {
    clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.about__photo', start: 'top 80%' },
  });
  gsap.fromTo('.about__photo-inner', { yPercent: -2.5, scale: 1.06 }, {
    yPercent: 2.5, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.about__photo', start: 'top bottom', end: 'bottom top', scrub: true },
  });
  gsap.to('.about__lead .w', {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.about__lead', start: 'top 80%', end: 'bottom 40%', scrub: true },
  });
  $$('.js-counter').forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.to, duration: 2, ease: 'power3.out',
      onUpdate: () => (el.textContent = Math.round(o.v)),
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  /* ---------- Títulos com reveal ---------- */
  $$('.reveal-up').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* ---------- 5. Serviços: linhas e contadores ---------- */
  const pillars = $$('.pillar');
  gsap.set(pillars, { y: 70, opacity: 0 });
  ScrollTrigger.create({
    trigger: '.pillars', start: 'top 75%', once: true,
    onEnter: () => {
      gsap.to('.pillar__line', { scaleX: 1, duration: 1.4, stagger: 0.2, ease: 'expo.inOut' });
      gsap.to(pillars, { y: 0, opacity: 1, duration: 1.3, stagger: 0.15, ease: 'expo.out' });
      $$('.js-pillar').forEach((el, i) => {
        const o = { v: 0 };
        gsap.to(o, {
          v: +el.dataset.to, duration: 1.2, delay: 0.3 + i * 0.2, ease: 'power2.out',
          onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, '0')),
        });
      });
    },
  });

  /* ---------- 7. Processo: timeline ---------- */
  gsap.to('.timeline__line', {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 60%', end: 'bottom 60%', scrub: true },
  });
  $$('.step').forEach((step, i) => {
    gsap.fromTo(step, { opacity: 0, x: (i % 2 ? 60 : -60) * (innerWidth < 900 ? 0 : 1), y: 30 }, {
      opacity: 1, x: 0, y: 0, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: step, start: 'top 80%' },
    });
    ScrollTrigger.create({ trigger: step, start: 'top 60%', toggleClass: { targets: step, className: 'is-active' } });
  });

  /* ---------- 9. Contato ---------- */
  gsap.from('.contact__title .line > span', {
    yPercent: 135, duration: 1.4, stagger: 0.12, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact__title', start: 'top 80%' },
  });
  gsap.from('.contact__actions > *', {
    y: 40, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact__actions', start: 'top 90%' },
  });

  /* ---------- 10. Footer ---------- */
  gsap.from('.footer__logo', {
    y: 60, opacity: 0, duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: '.footer', start: 'top 85%' },
  });

  /* ---------- 8. Depoimentos ---------- */
  setupCarousel(gsap);

  /* ---------- Refresh ---------- */
  ScrollTrigger.sort();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  runLoader();

  function setupPortfolio() {
    const viewer = $('.portfolio-viewer');
    if (typeof viewer.showModal !== 'function') return;
    const title = $('#portfolio-title', viewer);
    const category = $('.portfolio-viewer__category', viewer);
    const frame = $('.portfolio-viewer__frame', viewer);
    const caption = $('figcaption', viewer);
    const counter = $('.portfolio-viewer__count', viewer);
    const controls = $('.portfolio-viewer__controls', viewer);
    let opener;
    let images;
    let index;

    function showMockup(step = 0) {
      index = (index + step + images.length) % images.length;
      const { src, alt, fallback } = images[index];
      const image = document.createElement('img');
      image.alt = opener.dataset.portfolio ? `${title.textContent} — ${alt}` : alt;
      image.decoding = 'async';
      image.addEventListener('load', () => image.classList.add('is-ready'), { once: true });
      if (fallback) {
        image.addEventListener('error', () => { image.src = fallback; }, { once: true });
      }
      image.src = src;
      frame.replaceChildren(image);
      caption.textContent = alt;
      counter.textContent = `${index + 1} / ${images.length}`;
      controls.hidden = images.length === 1;
    }

    portfolioLinks.forEach((link) => link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const project = link.dataset.portfolio;
      index = 0;
      if (project) {
        const cover = Number(link.getAttribute('href').match(/-(\d+)\.jpeg$/)?.[1]);
        if (!cover) return;
        index = cover - 1;
        images = mockups[project].map((alt, position) => {
          const file = mockupBase(project, position);
          return { src: `assets/portfolio/${file}.jpg`, alt, fallback: `assets/projetos/${file}.jpeg` };
        });
      } else {
        images = archiveGalleries.get(link) ?? [coverImage(link)];
      }
      opener = link;
      title.textContent = $('h3', link).textContent;
      category.textContent = $('[data-portfolio-category]', link).textContent;
      event.preventDefault();
      showMockup();
      viewer.showModal();
    }));
    $$('[data-portfolio-step]', viewer).forEach((button) => button.addEventListener('click', () => {
      showMockup(Number(button.dataset.portfolioStep));
    }));
    viewer.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        viewer.close();
        return;
      }
      if (controls.hidden || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      showMockup(event.key === 'ArrowLeft' ? -1 : 1);
    });
    viewer.addEventListener('click', (event) => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
      frame.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
  }

  /* =========================================================
     Carrossel com arrastar e física de mola
     ========================================================= */
  function setupCarousel(g) {
    const viewport = $('.t-viewport');
    const tTrack = $('.t-track');
    const dots = $$('.t-dots span');
    let index = 0;

    const snaps = () => {
      const max = Math.max(0, tTrack.scrollWidth - viewport.clientWidth);
      return tCards.map((c) => -Math.min(c.offsetLeft, max));
    };
    const setDots = () => dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
    setDots();

    if (!g) {
      // sem motion: rolagem horizontal nativa + botões
      $$('.t-btn').forEach((b) => b.addEventListener('click', () => {
        index = Math.max(0, Math.min(tCards.length - 1, index + +b.dataset.dir));
        viewport.scrollTo({ left: tCards[index].offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
        setDots();
      }));
      return;
    }

    // estado da mola
    let x = 0, v = 0, target = 0, dragging = false, lastX = 0, lastT = 0;
    const K = 160;                       // rigidez
    const C = 2 * Math.sqrt(K) * 0.62;   // amortecimento (< 1 = leve "quique")

    const goTo = (i) => {
      const s = snaps();
      index = Math.max(0, Math.min(s.length - 1, i));
      target = s[index];
      setDots();
    };

    g.ticker.add((time, delta) => {
      const dt = Math.min(0.032, delta / 1000);
      if (!dragging) {
        const a = K * (target - x) - C * v;
        v += a * dt;
        x += v * dt;
      }
      tTrack.style.transform = `translate3d(${x}px,0,0)`;
      const tilt = Math.max(-5, Math.min(5, -v / 220));
      tCards.forEach((c) => (c.style.transform = `skewX(${tilt}deg)`));
    });

    viewport.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || (e.pointerType === 'mouse' && e.target.closest('.t-card p, .t-card strong'))) return;
      dragging = true;
      lastX = e.clientX; lastT = performance.now(); v = 0;
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      let dx = e.clientX - lastX;
      const s = snaps();
      const min = s[s.length - 1];
      if (x > 0 || x < min) dx *= 0.35;  // elástico nas bordas
      x += dx;
      v = (dx / Math.max(1, now - lastT)) * 1000;
      lastX = e.clientX; lastT = now;
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      const projected = x + v * 0.22;
      const s = snaps();
      let best = 0;
      s.forEach((p, i) => { if (Math.abs(p - projected) < Math.abs(s[best] - projected)) best = i; });
      goTo(best);
    };
    viewport.addEventListener('pointerup', release);
    viewport.addEventListener('pointercancel', release);
    viewport.addEventListener('lostpointercapture', release);

    $$('.t-btn').forEach((b) => b.addEventListener('click', () => {
      goTo(index + +b.dataset.dir);
      v += -b.dataset.dir * 600; // empurrão extra para sentir a mola
    }));
    window.addEventListener('resize', () => goTo(index));
  }
})();
