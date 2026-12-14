/**
 * SONIC WIKI - App
 * Handles data loading, filtering, search, modal, emeralds, animations and UI interactions.
 */
(() => {
  'use strict';

  // ---------- State ----------
  const state = {
    items: [],
    emeralds: [],
    filter: 'all',
    query: '',
    activeEmeraldId: null,
    activatedEmeralds: new Set(),
  };

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const navbar = $('navbar');
  const navToggle = $('navToggle');
  const navMenu = $('navMenu');
  const themeToggle = $('themeToggle');
  const searchInput = $('searchInput');
  const searchKbd = $('searchKbd');
  const filtersWrap = $('filters');
  const cardsGrid = $('cardsGrid');
  const emptyState = $('emptyState');
  const resultsCount = $('resultsCount');
  const clearSearch = $('clearSearch');
  const heroFigure = $('heroFigure');

  // Modal
  const modal = $('modal');
  const modalBackdrop = $('modalBackdrop');
  const modalClose = $('modalClose');
  const modalMedia = $('modalMedia');
  const modalMediaGlow = $('modalMediaGlow');
  const modalImage = $('modalImage');
  const modalBadge = $('modalBadge');
  const modalCategory = $('modalCategory');
  const modalTitle = $('modalTitle');
  const modalDescription = $('modalDescription');
  const modalFirstAppearance = $('modalFirstAppearance');
  const modalAbilities = $('modalAbilities');
  const statSpeed = $('statSpeed');
  const statPower = $('statPower');
  const statIntel = $('statIntel');
  const statSpeedVal = $('statSpeedVal');
  const statPowerVal = $('statPowerVal');
  const statIntelVal = $('statIntelVal');

  // Emeralds
  const emeraldsGrid = $('emeraldsGrid');
  const emeraldInfoGem = $('emeraldInfoGem');
  const gemPreviewPoly = $('gemPreviewPoly');
  const gemPreviewGrad = $('gemPreviewGrad');
  const emeraldInfoName = $('emeraldInfoName');
  const emeraldInfoMeaning = $('emeraldInfoMeaning');
  const emeraldInfoPower = $('emeraldInfoPower');
  const emeraldCount = $('emeraldCount');
  const emeraldsRingGlow = $('emeraldsRingGlow');
  const superBanner = $('superBanner');
  const emeraldsVisual = document.querySelector('.emeralds-visual');
  const emeraldInfoPanel = document.querySelector('.emerald-info');

  const backToTop = $('backToTop');
  const heroCanvas = $('heroCanvas');

  const CATEGORY_LABELS = {
    personajes: 'Personaje',
    juegos: 'Juego',
    zonas: 'Zona',
    powerups: 'Power-up',
  };

  // ---------- Init ----------
  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    setupTheme();
    setupNav();
    setupSearch();
    setupFilters();
    setupModal();
    setupBackToTop();
    setupReveal();
    setupHeroCanvas();
    setupCounters();
    setupHeroFallback();
    await loadData();
    renderEmeralds();
    applyFilters();
  }

  // ---------- Theme ----------
  function setupTheme() {
    const saved = localStorage.getItem('sonic-wiki-theme');
    if (saved === 'light') document.body.classList.add('light-theme');

    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      localStorage.setItem('sonic-wiki-theme', isLight ? 'light' : 'dark');
    });
  }

  // ---------- Nav ----------
  function setupNav() {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 10);
      backToTop.classList.toggle('visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when clicking a nav link
    navMenu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (!navMenu.classList.contains('open')) return;
      if (navbar.contains(e.target)) return;
      navMenu.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  }

  // ---------- Search ----------
  function setupSearch() {
    let debounceTimer = null;
    searchInput.addEventListener('input', (e) => {
      const value = e.target.value;
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        state.query = value.trim().toLowerCase();
        applyFilters();
      }, 120);
    });

    // Keyboard shortcut "/" to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !isFormField(document.activeElement)) {
        e.preventDefault();
        searchInput.focus();
      }
      if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        state.query = '';
        applyFilters();
        searchInput.blur();
      }
    });

    clearSearch.addEventListener('click', () => {
      searchInput.value = '';
      state.query = '';
      state.filter = 'all';
      syncFilterButtons();
      applyFilters();
      searchInput.focus();
    });
  }

  function isFormField(el) {
    if (!el) return false;
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
    if (el.isContentEditable) return true;
    return false;
  }

  // ---------- Filters ----------
  function setupFilters() {
    filtersWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      const filter = btn.dataset.filter;
      if (!filter) return;
      setFilter(filter);
    });
  }

  function setFilter(filter) {
    state.filter = filter;
    syncFilterButtons();
    applyFilters();

    // When selecting emeralds/powerups, also scroll to emeralds section a bit
    if (filter === 'emeralds') {
      const emeraldSection = document.getElementById('emeralds');
      if (emeraldSection) {
        const top = emeraldSection.getBoundingClientRect().top + window.scrollY - 100;
        const current = window.scrollY;
        // Only scroll if user is far above the section
        if (Math.abs(current - top) > 600) {
          // Don't force scroll; the section is below. Keep UX smooth by not jumping unexpectedly.
          // Instead we just show the filtered cards. The section is visible on page.
        }
      }
    }
  }

  function syncFilterButtons() {
    filtersWrap.querySelectorAll('.filter-btn').forEach((btn) => {
      const isActive = btn.dataset.filter === state.filter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });
  }

  function applyFilters() {
    const q = state.query;
    const filtered = state.items.filter((item) => {
      const matchesFilter = matchesCurrentFilter(item);
      if (!matchesFilter) return false;
      if (!q) return true;
      const hay = [
        item.name,
        item.short,
        item.description,
        item.category,
        item.tag,
        item.firstAppearance,
        ...(item.abilities || []),
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    renderCards(filtered);
    updateResultsCount(filtered.length, state.items.length);
  }

  function matchesCurrentFilter(item) {
    switch (state.filter) {
      case 'all': return true;
      case 'personajes': return item.category === 'personajes';
      case 'juegos': return item.category === 'juegos';
      case 'zonas': return item.category === 'zonas';
      case 'emeralds': return item.category === 'powerups';
      default: return true;
    }
  }

  function updateResultsCount(shown, total) {
    const label = shown === 1 ? 'resultado' : 'resultados';
    const filterNote = state.filter !== 'all' ? ' (filtrado)' : '';
    resultsCount.textContent = `${shown} ${label}${filterNote}`;
  }

  // ---------- Data ----------
  async function loadData() {
    try {
      const res = await fetch('data.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('No se pudo cargar data.json');
      const data = await res.json();
      state.items = Array.isArray(data.items) ? data.items : [];
      state.emeralds = Array.isArray(data.emeralds) ? data.emeralds : [];
    } catch (err) {
      console.error('Error cargando datos:', err);
      showDataError();
    }
  }

  function showDataError() {
    cardsGrid.innerHTML = '';
    emptyState.hidden = false;
    emptyState.innerHTML = `
      <div class="empty-icon" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="72" height="72" fill="none"><circle cx="32" cy="32" r="22" stroke="#E53935" stroke-width="5" opacity="0.6"/><path d="M24 38h16" stroke="#6B7280" stroke-width="2.5" stroke-linecap="round"/><circle cx="25" cy="28" r="2.5" fill="#6B7280"/><circle cx="39" cy="28" r="2.5" fill="#6B7280"/></svg>
      </div>
      <h3>No se pudo cargar la wiki</h3>
      <p>Ocurrió un error al leer <code>data.json</code>. Recarga la página o verifica el servidor local.</p>
      <button class="btn btn-ghost btn-small" onclick="window.location.reload()">Reintentar</button>
    `;
  }

  // ---------- Render Cards ----------
  function renderCards(items) {
    cardsGrid.innerHTML = '';

    if (!items.length) {
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;

    items.forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'card card-enter';
      card.tabIndex = 0;
      card.dataset.id = item.id;
      card.style.animationDelay = `${Math.min(index * 35, 350)}ms`;
      card.style.setProperty('--card-glow', hexToRGBA(item.color || '#0066FF', 0.28));

      const catLabel = CATEGORY_LABELS[item.category] || 'Entrada';
      const safeImg = escapeHTML(item.image || '');
      const safeName = escapeHTML(item.name || '');
      const safeShort = escapeHTML(item.short || '');
      const safeTag = escapeHTML(item.tag || catLabel);

      card.innerHTML = `
        <div class="card-media">
          <span class="card-category">${safeTag}</span>
          <img class="card-image" src="${safeImg}" alt="${safeName}" loading="lazy" decoding="async">
        </div>
        <div class="card-body">
          <p class="card-type">${escapeHTML(catLabel)}</p>
          <h3 class="card-name">${safeName}</h3>
          <p class="card-desc">${safeShort}</p>
          <span class="card-cta">
            Ver ficha
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
        </div>
      `;

      // Image fallback
      const img = card.querySelector('.card-image');
      img.addEventListener('error', () => handleImageError(img, item), { once: true });

      card.addEventListener('click', () => openModal(item));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(item);
        }
      });

      cardsGrid.appendChild(card);
    });
  }

  function handleImageError(img, item) {
    // Fallback to a local SVG based on category
    const fallbacks = {
      personajes: 'assets/sonic.svg',
      juegos: 'assets/sonic.svg',
      zonas: 'assets/sonic-hero.png',
      powerups: 'assets/sonic.svg',
    };
    const fallback = fallbacks[item.category] || 'assets/sonic.svg';
    if (img.dataset.fallbackApplied === '1') {
      // final fallback: inline SVG placeholder
      img.style.display = 'none';
      const parent = img.parentElement;
      if (parent && !parent.querySelector('.img-fallback')) {
        const ph = document.createElement('div');
        ph.className = 'img-fallback';
        ph.innerHTML = fallbackRingSVG(item.color || '#0066FF');
        ph.style.cssText = 'width:70%;max-width:180px;position:relative;z-index:1;';
        parent.appendChild(ph);
      }
      return;
    }
    img.dataset.fallbackApplied = '1';
    img.src = fallback;
  }

  function fallbackRingSVG(color) {
    const c = escapeHTML(color || '#FFD700');
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><radialGradient id="g1" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="${c}" stop-opacity="0.9"/><stop offset="100%" stop-color="${c}" stop-opacity="0.2"/></radialGradient></defs>
      <circle cx="60" cy="60" r="46" fill="none" stroke="url(#g1)" stroke-width="14"/>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="10 12"/>
      <circle cx="60" cy="60" r="20" fill="${c}" fill-opacity="0.12"/>
    </svg>`;
  }

  // ---------- Modal ----------
  function setupModal() {
    modalBackdrop.addEventListener('click', closeModal);
    modalClose.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });
  }

  let lastFocusedBeforeModal = null;

  function openModal(item) {
    lastFocusedBeforeModal = document.activeElement;

    modalCategory.textContent = (CATEGORY_LABELS[item.category] || 'Entrada').toUpperCase();
    modalTitle.textContent = item.name || '';
    modalDescription.textContent = item.description || item.short || '';
    modalFirstAppearance.textContent = item.firstAppearance || '—';
    modalBadge.textContent = item.tag || CATEGORY_LABELS[item.category] || '';

    // Image
    modalImage.src = item.image || 'assets/sonic.svg';
    modalImage.alt = item.name || 'Imagen';
    modalImage.onerror = () => {
      modalImage.onerror = null;
      modalImage.src = 'assets/sonic.svg';
    };

    // Color accents
    const color = item.color || '#0066FF';
    modalMedia.style.background = `radial-gradient(circle at 50% 35%, ${hexToRGBA(color, 0.35)}, transparent 60%), linear-gradient(180deg, var(--bg-elev-2), var(--bg-soft))`;
    modalMediaGlow.style.background = `radial-gradient(circle, ${hexToRGBA(color, 0.5)} 0%, transparent 70%)`;
    modalBadge.style.borderColor = hexToRGBA(color, 0.5);
    modalBadge.style.color = color;

    // Abilities
    modalAbilities.innerHTML = '';
    (item.abilities || []).forEach((ab) => {
      const li = document.createElement('li');
      li.textContent = ab;
      modalAbilities.appendChild(li);
    });

    // Reset stats then animate
    setStat(statSpeed, statSpeedVal, 0);
    setStat(statPower, statPowerVal, 0);
    setStat(statIntel, statIntelVal, 0);

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Animate bars on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const stats = item.stats || { speed: 50, power: 50, intelligence: 50 };
        setStat(statSpeed, statSpeedVal, stats.speed || 0);
        setStat(statPower, statPowerVal, stats.power || 0);
        setStat(statIntel, statIntelVal, stats.intelligence || 0);
      });
    });

    // Focus close button
    modalClose.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    // reset bars
    setStat(statSpeed, statSpeedVal, 0);
    setStat(statPower, statPowerVal, 0);
    setStat(statIntel, statIntelVal, 0);
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }
  }

  function setStat(barEl, valEl, value) {
    const v = Math.max(0, Math.min(100, Number(value) || 0));
    barEl.style.width = v + '%';
    valEl.textContent = String(v);
  }

  // ---------- Chaos Emeralds ----------
  function renderEmeralds() {
    emeraldsGrid.innerHTML = '';
    state.emeralds.forEach((em, index) => {
      const btn = document.createElement('button');
      btn.className = 'emerald-btn';
      btn.type = 'button';
      btn.dataset.emeraldId = em.id;
      btn.style.setProperty('--gem-color', em.color);
      btn.setAttribute('aria-label', `${em.name}. ${em.meaning}`);
      btn.setAttribute('aria-pressed', 'false');
      btn.title = em.name;

      btn.innerHTML = `
        ${emeraldSVG(em.color, em.id)}
        <span class="emerald-name-label">${escapeHTML(shortEmeraldName(em.name))}</span>
      `;

      btn.addEventListener('click', () => selectEmerald(em.id));
      emeraldsGrid.appendChild(btn);

      // Staggered entrance
      btn.style.opacity = '0';
      btn.style.transform = 'translateY(12px)';
      setTimeout(() => {
        btn.style.transition = 'opacity 0.4s ease, transform 0.4s ease, border-color 0.28s ease, background 0.28s ease, box-shadow 0.28s ease';
        btn.style.opacity = '1';
        btn.style.transform = '';
      }, 80 + index * 60);
    });

    updateEmeraldCounter();
  }

  function emeraldSVG(color, id) {
    const c = escapeHTML(color);
    const gid = 'g_' + escapeHTML(id);
    const gid2 = 'g2_' + escapeHTML(id);
    return `
      <svg class="emerald-gem" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${c}" stop-opacity="1"/>
            <stop offset="100%" stop-color="${c}" stop-opacity="0.55"/>
          </linearGradient>
          <linearGradient id="${gid2}" x1="0%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.7"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <!-- outer glow shape -->
        <polygon points="50,5 88,32 76,88 24,88 12,32" fill="${c}" opacity="0.18"/>
        <!-- main gem -->
        <polygon points="50,10 82,35 72,82 28,82 18,35" fill="url(#${gid})" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- facets -->
        <polygon points="50,10 68,35 50,48 32,35" fill="url(#${gid2})" opacity="0.9"/>
        <polygon points="18,35 32,35 50,48 28,82" fill="#000" opacity="0.12"/>
        <polygon points="82,35 68,35 50,48 72,82" fill="#000" opacity="0.22"/>
        <polygon points="28,82 50,48 72,82" fill="#000" opacity="0.05"/>
        <!-- highlight -->
        <path d="M38 22 L50 14 L58 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
        <circle cx="42" cy="28" r="2.5" fill="#fff" opacity="0.6"/>
      </svg>
    `;
  }

  function shortEmeraldName(name) {
    return name.replace('Esmeralda ', '').trim();
  }

  function selectEmerald(id) {
    const em = state.emeralds.find((e) => e.id === id);
    if (!em) return;

    state.activeEmeraldId = id;
    state.activatedEmeralds.add(id);

    // Update buttons
    emeraldsGrid.querySelectorAll('.emerald-btn').forEach((btn) => {
      const isActive = btn.dataset.emeraldId === id;
      const isOn = state.activatedEmeralds.has(btn.dataset.emeraldId);
      btn.classList.toggle('active', isActive);
      btn.classList.toggle('activated', isOn);
      btn.setAttribute('aria-pressed', String(isActive));
    });

    // Update info panel
    emeraldInfoName.textContent = em.name;
    emeraldInfoMeaning.textContent = em.meaning;
    emeraldInfoPower.textContent = em.power;

    // Update gem preview
    gemPreviewPoly.setAttribute('fill', em.color);
    const stops = gemPreviewGrad.querySelectorAll('stop');
    if (stops.length >= 2) {
      stops[0].setAttribute('stop-color', lightenHex(em.color, 0.35));
      stops[1].setAttribute('stop-color', em.color);
    }

    emeraldInfoPanel.style.setProperty('--gem-accent', `linear-gradient(90deg, ${em.color}, ${lightenHex(em.color, 0.4)})`);
    emeraldInfoPanel.style.setProperty('--gem-accent-solid', em.color);
    emeraldInfoGem.style.filter = `drop-shadow(0 0 18px ${hexToRGBA(em.color, 0.7)}) drop-shadow(0 10px 20px rgba(0,0,0,0.3))`;

    // Pop animation
    emeraldInfoGem.classList.remove('pop');
    void emeraldInfoGem.offsetWidth; // reflow
    emeraldInfoGem.classList.add('pop');

    updateEmeraldCounter();
    checkSuperSonic();
  }

  function updateEmeraldCounter() {
    emeraldCount.textContent = String(state.activatedEmeralds.size);
  }

  function checkSuperSonic() {
    const all = state.activatedEmeralds.size >= 7;
    emeraldsVisual.classList.toggle('all-active', all);
    superBanner.classList.toggle('unlocked', all);

    if (all) {
      superBanner.querySelector('.super-banner-title').textContent = '¡SUPER SONIC DESBLOQUEADO!';
      superBanner.querySelector('.super-banner-text').innerHTML = 'Las 7 Chaos Emeralds han sido reunidas. <strong>¡El poder dorado de Super Sonic está activo!</strong> Gotta go fast.';
      // Turn hero figure golden-ish via CSS filter if it's the default
      if (heroFigure && !heroFigure.dataset.fallbackApplied) {
        heroFigure.style.filter = 'drop-shadow(0 20px 40px rgba(0,0,0,0.45)) drop-shadow(0 0 40px rgba(255, 215, 0, 0.7)) sepia(0.25) saturate(1.4) brightness(1.1)';
      }
    }
  }

  // ---------- Reveal on scroll ----------
  function setupReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    elements.forEach((el) => observer.observe(el));
  }

  // ---------- Hero counters ----------
  function setupCounters() {
    const counters = document.querySelectorAll('.stat-num[data-count]');
    if (!('IntersectionObserver' in window)) {
      counters.forEach((c) => (c.textContent = c.dataset.count));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => obs.observe(c));
  }

  function animateCounter(el) {
    const target = Number(el.dataset.count) || 0;
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    }
    requestAnimationFrame(tick);
  }

  // ---------- Back to top ----------
  function setupBackToTop() {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Hero image fallback ----------
  function setupHeroFallback() {
    if (!heroFigure) return;
    heroFigure.addEventListener('error', () => {
      heroFigure.dataset.fallbackApplied = '1';
      heroFigure.src = 'assets/sonic.svg';
    }, { once: true });
  }

  // ---------- Hero Canvas (speed particles + rings) ----------
  function setupHeroCanvas() {
    if (!heroCanvas) return;
    const ctx = heroCanvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, particles = [], rings = [], rafId = null;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    function resize() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.floor(rect.width);
      h = Math.floor(rect.height);
      heroCanvas.width = Math.floor(w * dpr);
      heroCanvas.height = Math.floor(h * dpr);
      heroCanvas.style.width = w + 'px';
      heroCanvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticles() {
      particles = [];
      const count = Math.min(70, Math.floor((w * h) / 18000));
      for (let i = 0; i < count; i++) {
        particles.push(makeParticle(true));
      }
    }

    function makeParticle(randomX) {
      const speed = 0.6 + Math.random() * 2.2;
      return {
        x: randomX ? Math.random() * w : w + Math.random() * 100,
        y: Math.random() * h,
        len: 30 + Math.random() * 120,
        speed: speed,
        alpha: 0.08 + Math.random() * 0.22,
        thickness: 0.8 + Math.random() * 1.8,
        hue: Math.random() > 0.75 ? 'gold' : 'blue',
      };
    }

    function createRings() {
      rings = [];
      const count = 5;
      for (let i = 0; i < count; i++) {
        rings.push(makeRing(true));
      }
    }

    function makeRing(randomX) {
      return {
        x: randomX ? Math.random() * w : w + 80,
        y: h * 0.2 + Math.random() * h * 0.6,
        r: 10 + Math.random() * 18,
        speed: 0.4 + Math.random() * 1.1,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        alpha: 0.15 + Math.random() * 0.25,
      };
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      // Speed lines
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x -= p.speed * 2.2;
        if (p.x + p.len < -20) {
          particles[i] = makeParticle(false);
          particles[i].x = w + Math.random() * 120;
        }
        const grad = ctx.createLinearGradient(p.x, p.y, p.x + p.len, p.y);
        if (p.hue === 'gold') {
          grad.addColorStop(0, `rgba(255,215,0,0)`);
          grad.addColorStop(0.5, `rgba(255,215,0,${p.alpha})`);
          grad.addColorStop(1, `rgba(255,215,0,0)`);
        } else {
          grad.addColorStop(0, `rgba(0,140,255,0)`);
          grad.addColorStop(0.5, `rgba(0,140,255,${p.alpha})`);
          grad.addColorStop(1, `rgba(0,140,255,0)`);
        }
        ctx.strokeStyle = grad;
        ctx.lineWidth = p.thickness;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.len, p.y);
        ctx.stroke();
      }

      // Floating rings
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        r.x -= r.speed;
        r.rot += r.rotSpeed;
        r.y += Math.sin(r.rot * 1.5) * 0.15;
        if (r.x + r.r < -40) {
          rings[i] = makeRing(false);
          rings[i].x = w + 60;
        }
        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.rotate(r.rot);
        // ring
        ctx.beginPath();
        ctx.ellipse(0, 0, r.r, r.r * 0.85, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 215, 0, ${r.alpha})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        // inner shine
        ctx.beginPath();
        ctx.ellipse(-r.r * 0.2, -r.r * 0.2, r.r * 0.45, r.r * 0.3, -0.4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 245, 180, ${r.alpha * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (prefersReduced.matches) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      stop();
      resize();
      createParticles();
      createRings();
      draw();
    }

    function stop() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    // Init
    resize();
    createParticles();
    createRings();
    if (!prefersReduced.matches) draw();

    window.addEventListener('resize', () => {
      // debounce resize
      window.clearTimeout(resize._t);
      resize._t = window.setTimeout(() => {
        resize();
        createParticles();
        createRings();
      }, 150);
    });

    if (prefersReduced.addEventListener) {
      prefersReduced.addEventListener('change', () => { if (prefersReduced.matches) { stop(); ctx.clearRect(0,0,w,h); } else start(); });
    }
  }

  // ---------- Utilities ----------
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hexToRGBA(hex, alpha) {
    const clean = String(hex || '').replace('#', '').trim();
    const full = clean.length === 3
      ? clean.split('').map((ch) => ch + ch).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return `rgba(0, 102, 255, ${alpha})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function lightenHex(hex, amount) {
    const clean = String(hex || '').replace('#', '').trim();
    const full = clean.length === 3
      ? clean.split('').map((ch) => ch + ch).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return hex;
    let r = (num >> 16) & 255;
    let g = (num >> 8) & 255;
    let b = num & 255;
    r = Math.round(r + (255 - r) * amount);
    g = Math.round(g + (255 - g) * amount);
    b = Math.round(b + (255 - b) * amount);
    return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

})();
