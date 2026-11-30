(function () {
  'use strict';

  window.__MAIN_INITIALIZED = true;

  const cfg = window.SITE_CONFIG || {};
  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];

  // =========================================================================
  // TOAST NOTIFICATION
  // =========================================================================
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // =========================================================================
  // MOBILE NAVIGATION DRAWER
  // =========================================================================
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia && window.matchMedia('(min-width: 821px)');
    const closeDrawerOnDesktop = () => {
      if (window.innerWidth > 820 && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    };
    if (desktopMedia) {
      if (typeof desktopMedia.addEventListener === 'function') {
        desktopMedia.addEventListener('change', (e) => {
          if (e.matches && mobileDrawer.classList.contains('is-open')) {
            setDrawerOpen(false);
          }
        });
      } else {
        window.addEventListener('resize', closeDrawerOnDesktop);
      }
    }
  }

  // =========================================================================
  // PREFILL SERVICE IN QUOTE FORM FROM PILLARS / MODAL
  // =========================================================================
  const serviceSelect = document.getElementById('quoteService');
  const scopeSelect = document.getElementById('quoteScope');
  const quoteSection = document.getElementById('wycena');

  function selectQuoteServiceAndScroll(serviceValue, scopeValue) {
    if (serviceSelect && serviceValue) {
      const hasOption = Array.from(serviceSelect.options).some((opt) => opt.value === serviceValue);
      if (hasOption) {
        serviceSelect.value = serviceValue;
      }
    }
    if (scopeSelect && scopeValue) {
      const hasScope = Array.from(scopeSelect.options).some((opt) => opt.value === scopeValue);
      if (hasScope) {
        scopeSelect.value = scopeValue;
      }
    }
    if (quoteSection) {
      quoteSection.scrollIntoView({ behavior: 'smooth' });
      const nameInput = document.getElementById('quoteName');
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    }
  }

  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const val = btn.getAttribute('data-select-service');
      const scopeVal = btn.getAttribute('data-select-scope');
      if (val) {
        e.preventDefault();
        selectQuoteServiceAndScroll(val, scopeVal);
      }
    });
  });

  // =========================================================================
  // PORTFOLIO GRID + FILTERS + MODAL LIGHTBOX
  // =========================================================================
  const projectsGrid = document.getElementById('projectsGrid');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const modalBackdrop = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalTitle = document.getElementById('modalTitle');
  const modalContext = document.getElementById('modalContext');
  const modalMedia = document.getElementById('modalMedia');
  const modalSummary = document.getElementById('modalSummary');
  const modalMeta = document.getElementById('modalMeta');
  const modalExternalBtn = document.getElementById('modalExternalBtn');
  const modalQuoteBtn = document.getElementById('modalQuoteBtn');

  let activeFilter = 'all';
  let lastFocusedEl = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function extractYouTubeId(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(val)) return val;
    try {
      const url = new URL(val);
      if (url.hostname === 'youtu.be') {
        const id = url.pathname.replace(/^\/+/, '').split('/')[0];
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
      }
      if (url.hostname.includes('youtube.com') || url.hostname.includes('youtube-nocookie.com')) {
        const v = url.searchParams.get('v');
        if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
        const parts = url.pathname.split('/').filter(Boolean);
        const idx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
        if (idx !== -1 && parts[idx + 1] && /^[A-Za-z0-9_-]{11}$/.test(parts[idx + 1])) {
          return parts[idx + 1];
        }
      }
    } catch (_) {
      // Not a valid URL
    }
    return '';
  }

  function renderProjectCard(project) {
    const ytId = extractYouTubeId(project.youtubeId);
    const ytThumb = ytId ? `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/maxresdefault.jpg` : '';
    const ytFallbackThumb = ytId ? `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg` : '';
    const thumbSrc = project.imageSrc || project.posterSrc || ytThumb || 'assets/img/real-youtube-longform.jpg';
    const isVertical = project.aspectRatio === '9-16';

    const deliverablesHtml = (project.deliverables || [])
      .map((d) => `<span class="tag-chip">${escapeHtml(d)}</span>`)
      .join('');

    let mediaHtml = '';
    if (project.videoSrc) {
      mediaHtml = `
        <button
          type="button"
          class="project-media ${isVertical ? 'project-media--vertical' : 'project-media--horizontal'}"
          data-open-project="${escapeHtml(project.id)}"
          aria-label="Odtwórz wideo i zobacz szczegóły projektu: ${escapeHtml(project.title)}"
        >
          <video
            class="project-video-loop"
            autoplay
            loop
            muted
            playsinline
            preload="metadata"
            poster="${escapeHtml(project.posterSrc || thumbSrc)}"
          >
            <source src="${escapeHtml(project.videoSrc)}" type="video/mp4" />
          </video>
          <div class="project-media-badge" aria-hidden="true">
            <span class="media-badge-dot"></span>
            <span>Podgląd 20s</span>
          </div>
          <div class="project-media-overlay" aria-hidden="true">
            <span class="project-play-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 3 20 12 6 21 6 3"></polygon>
              </svg>
            </span>
          </div>
        </button>
      `;
    } else {
      const onErrorAttr = ytFallbackThumb
        ? ` onerror="if(this.src!=='${escapeHtml(ytFallbackThumb)}'){this.src='${escapeHtml(ytFallbackThumb)}';}"`
        : '';
      mediaHtml = `
        <button
          type="button"
          class="project-media ${isVertical ? 'project-media--vertical' : 'project-media--horizontal'}"
          data-open-project="${escapeHtml(project.id)}"
          aria-label="Odtwórz wideo YouTube i zobacz szczegóły projektu: ${escapeHtml(project.title)}"
        >
          <img
            class="project-thumb-img"
            src="${escapeHtml(thumbSrc)}"
            alt="${escapeHtml(project.title)}"
            loading="lazy"${onErrorAttr}
          />
          <div class="project-media-badge" aria-hidden="true">
            <span class="media-badge-dot media-badge-dot--yt"></span>
            <span>YouTube 16:9</span>
          </div>
          <div class="project-media-overlay" aria-hidden="true">
            <span class="project-play-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 3 20 12 6 21 6 3"></polygon>
              </svg>
            </span>
          </div>
        </button>
      `;
    }

    return `
      <article class="project-card ${isVertical ? 'project-card--vertical' : 'project-card--horizontal'}" data-project-id="${escapeHtml(project.id)}">
        ${mediaHtml}

        <div class="project-body">
          <div class="project-meta-row">
            <span class="project-badge">${escapeHtml(project.categoryLabel)}</span>
            <span class="project-format">${escapeHtml(project.format)}</span>
          </div>

          <div>
            <div class="project-context">${escapeHtml(project.context)}</div>
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
          </div>

          <p class="project-summary">${escapeHtml(project.summary)}</p>

          <div class="project-tags">${deliverablesHtml}</div>

          <div class="project-actions">
            <button type="button" class="btn btn--secondary btn--sm" data-open-project="${escapeHtml(project.id)}">
              Odtwórz wideo
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderProjects() {
    if (!projectsGrid) return;
    const filtered = activeFilter === 'all'
      ? projects
      : projects.filter((p) => Array.isArray(p.categories) && p.categories.includes(activeFilter));

    if (filtered.length === 0) {
      projectsGrid.innerHTML = '<p class="section-lead">Brak realizacji w wybranej kategorii.</p>';
      return;
    }

    const horizontalProjects = filtered.filter((p) => p.aspectRatio !== '9-16');
    const verticalProjects = filtered.filter((p) => p.aspectRatio === '9-16');

    const sections = [];
    if (verticalProjects.length > 0) {
      const isVertCarousel = verticalProjects.length > 4;
      if (isVertCarousel) {
        sections.push(`
          <div class="yt-carousel-wrap" id="vertCarouselWrap">
            <button type="button" class="insta-nav-btn insta-nav-btn--prev yt-nav-btn" id="vertPrevBtn" aria-label="Poprzednie rolki">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <div class="projects-row projects-row--vertical is-carousel" id="vertCarousel" data-count="${verticalProjects.length}">
              ${verticalProjects.map(renderProjectCard).join('')}
            </div>
            <button type="button" class="insta-nav-btn insta-nav-btn--next yt-nav-btn" id="vertNextBtn" aria-label="Kolejne rolki">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        `);
      } else {
        sections.push(`
          <div class="projects-row projects-row--vertical" data-count="${verticalProjects.length}">
            ${verticalProjects.map(renderProjectCard).join('')}
          </div>
        `);
      }
    }
    if (horizontalProjects.length > 0) {
      const isCarousel = horizontalProjects.length > 2;
      if (isCarousel) {
        sections.push(`
          <div class="yt-carousel-wrap" id="ytCarouselWrap">
            <button type="button" class="insta-nav-btn insta-nav-btn--prev yt-nav-btn" id="ytPrevBtn" aria-label="Poprzednie filmy YouTube">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <div class="projects-row projects-row--horizontal is-carousel" id="ytCarousel" data-count="${horizontalProjects.length}">
              ${horizontalProjects.map(renderProjectCard).join('')}
            </div>
            <button type="button" class="insta-nav-btn insta-nav-btn--next yt-nav-btn" id="ytNextBtn" aria-label="Kolejne filmy YouTube">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        `);
      } else {
        sections.push(`
          <div class="projects-row projects-row--horizontal" data-count="${horizontalProjects.length}">
            ${horizontalProjects.map(renderProjectCard).join('')}
          </div>
        `);
      }
    }

    projectsGrid.innerHTML = sections.join('');

    initVideoObserver();
    cleanupRowCarousels();
    initAutoCarousel({
      trackId: 'vertCarousel',
      prevId: 'vertPrevBtn',
      nextId: 'vertNextBtn',
      cardSelector: '.project-card--vertical',
      gap: 18,
      speed: 20
    });
    initAutoCarousel({
      trackId: 'ytCarousel',
      prevId: 'ytPrevBtn',
      nextId: 'ytNextBtn',
      cardSelector: '.project-card--horizontal',
      gap: 22,
      speed: 24
    });
  }

  const activeCarouselCleanups = [];

  function cleanupRowCarousels() {
    while (activeCarouselCleanups.length) {
      const fn = activeCarouselCleanups.pop();
      try { fn(); } catch (_) {}
    }
  }

  function initAutoCarousel({ trackId, prevId, nextId, cardSelector, gap, speed }) {
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    if (!track) return;

    let rafId = null;
    let observer = null;
    let isHovered = false;
    let isDragging = false;
    let isVisible = true;
    let wasDragged = false;
    let startX = 0;
    let startScrollLeft = 0;
    let lastTime = 0;
    let pauseUntil = 0;
    let exactScroll = track.scrollLeft;

    const updateArrows = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (prevBtn) prevBtn.hidden = track.scrollLeft <= 6;
      if (nextBtn) nextBtn.hidden = track.scrollLeft >= maxScroll - 6;
    };

    const scrollByCard = (dir) => {
      const card = track.querySelector(cardSelector);
      const step = card ? (card.getBoundingClientRect().width + gap) : 420;
      pauseUntil = performance.now() + 2600;
      track.scrollBy({ left: dir * step, behavior: 'smooth' });
    };

    if (prevBtn) prevBtn.addEventListener('click', () => scrollByCard(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollByCard(1));

    track.addEventListener('mouseenter', () => { isHovered = true; });
    track.addEventListener('mouseleave', () => {
      isHovered = false;
      exactScroll = track.scrollLeft;
    });

    track.addEventListener('touchstart', () => { pauseUntil = performance.now() + 3500; }, { passive: true });
    track.addEventListener('wheel', () => {
      pauseUntil = performance.now() + 2500;
      exactScroll = track.scrollLeft;
    }, { passive: true });

    track.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDragging = true;
      wasDragged = false;
      startX = e.pageX - track.offsetLeft;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    const onMove = (e) => {
      if (!isDragging) return;
      const x = e.pageX - track.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 6) wasDragged = true;
      track.scrollLeft = startScrollLeft - walk;
      exactScroll = track.scrollLeft;
    };

    const stopDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('is-dragging');
      pauseUntil = performance.now() + 2200;
      exactScroll = track.scrollLeft;
      setTimeout(() => { wasDragged = false; }, 80);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', stopDrag);
    track.addEventListener('click', (e) => {
      if (wasDragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.15 });
      observer.observe(track);
    }

    const tick = (now) => {
      if (!document.body.contains(track)) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min(64, now - lastTime) / 1000;
      lastTime = now;

      const modalOpen = modalBackdrop && modalBackdrop.classList.contains('is-open');
      if (isVisible && !isHovered && !isDragging && !modalOpen && !document.hidden && now > pauseUntil) {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (maxScroll > 10) {
          exactScroll += speed * dt;
          if (exactScroll >= maxScroll) {
            exactScroll = 0;
            pauseUntil = now + 1800;
            track.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            track.scrollLeft = exactScroll;
          }
        }
      } else {
        exactScroll = track.scrollLeft;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    activeCarouselCleanups.push(() => {
      if (rafId) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('resize', updateArrows);
    });
  }

  let videoObserver = null;

  function initVideoObserver() {
    if (videoObserver) {
      videoObserver.disconnect();
    }
    const videos = document.querySelectorAll('.project-video-loop');
    if (!videos.length) return;

    if (!('IntersectionObserver' in window)) {
      videos.forEach((v) => {
        v.muted = true;
        v.defaultMuted = true;
        v.play().catch(() => {});
      });
      return;
    }

    videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          const isModalOpen = modalBackdrop && modalBackdrop.classList.contains('is-open');
          if (entry.isIntersecting && !isModalOpen && !document.hidden) {
            video.muted = true;
            video.defaultMuted = true;
            const playPromise = video.play();
            if (playPromise !== undefined) {
              playPromise.catch(() => {});
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.25 }
    );

    videos.forEach((v) => {
      v.muted = true;
      v.defaultMuted = true;
      videoObserver.observe(v);
    });
  }

  function pauseAllCardVideos() {
    document.querySelectorAll('.project-video-loop').forEach((v) => {
      v.pause();
    });
  }

  function resumeVisibleCardVideos() {
    if (modalBackdrop && modalBackdrop.classList.contains('is-open')) return;
    if (document.hidden) return;
    initVideoObserver();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseAllCardVideos();
    } else {
      resumeVisibleCardVideos();
    }
  });

  const instagramShowcase = document.getElementById('instagram-showcase');
  function updateShowcaseVisibility(filter) {
    if (!instagramShowcase) return;
    if (filter === 'all' || filter === 'social' || filter === 'reels') {
      instagramShowcase.style.display = '';
    } else {
      instagramShowcase.style.display = 'none';
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateShowcaseVisibility(activeFilter);
      renderProjects();
    });
  });

  function openProjectModal(projectId) {
    const project = projects.find((p) => p.id === projectId);
    if (!project || !modalBackdrop) return;

    lastFocusedEl = document.activeElement;
    pauseAllCardVideos();

    if (modalTitle) modalTitle.textContent = project.title;
    if (modalContext) modalContext.textContent = `${project.categoryLabel} • ${project.format}`;
    if (modalSummary) modalSummary.textContent = project.summary;

    if (modalMeta) {
      const chips = [...(project.deliverables || [])];
      if (project.software) chips.push(project.software);
      modalMeta.innerHTML = chips.map((item) => `<span class="tag-chip">${escapeHtml(item)}</span>`).join('');
    }

    if (modalMedia) {
      const ytId = extractYouTubeId(project.youtubeId);
      if (ytId) {
        modalMedia.innerHTML = `
          <div class="modal-embed-wrap">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0"
              title="${escapeHtml(project.title)}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
        `;
      } else if (project.modalVideoSrc || project.videoSrc) {
        const fullVideo = project.modalVideoSrc || project.videoSrc;
        const isVertical = project.aspectRatio === '9-16';
        modalMedia.innerHTML = `
          <div class="modal-video-wrap ${isVertical ? 'modal-video-wrap--vertical' : 'modal-video-wrap--horizontal'}">
            <video controls autoplay playsinline preload="auto" poster="${escapeHtml(project.posterSrc || '')}">
              <source src="${escapeHtml(fullVideo)}" type="video/mp4" />
              Twoja przeglądarka nie obsługuje odtwarzacza HTML5 wideo.
            </video>
          </div>
        `;
      } else {
        modalMedia.innerHTML = `
          <img
            src="${escapeHtml(project.imageSrc || 'assets/img/real-youtube-longform.jpg')}"
            alt="${escapeHtml(project.title)}"
            class="modal-still-img"
          />
        `;
      }
    }

    if (modalExternalBtn) {
      modalExternalBtn.href = project.externalUrl || cfg.behanceUrl || 'https://www.behance.net/vyso_creator';
      modalExternalBtn.textContent = (project.externalLabel || 'Zobacz na Behance') + ' ↗';
    }

    if (modalQuoteBtn) {
      modalQuoteBtn.setAttribute('data-modal-quote-service', project.quoteCategory || 'YouTube Long-form & Duże formaty');
      modalQuoteBtn.setAttribute('data-modal-quote-scope', project.quoteScope || '');
    }

    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal(restoreFocus = true) {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (modalMedia) modalMedia.innerHTML = '';
    resumeVisibleCardVideos();
    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  // Obsługa kliknięć w dowolne elementy otwierające projekty (karty oraz przyciski w sekcjach case study)
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-project]');
    if (trigger) {
      openProjectModal(trigger.getAttribute('data-open-project'));
    }
  });

  // Instagram showcase carousel (przeciąganie myszą + strzałki + swipe) + photo lightbox
  const instaCarousel = document.getElementById('instaCarousel');
  const instaPrevBtn = document.getElementById('instaPrevBtn');
  const instaNextBtn = document.getElementById('instaNextBtn');
  let instaDragged = false;

  if (instaCarousel) {
    let isDown = false;
    let isHovered = false;
    let isVisible = true;
    let startX = 0;
    let startScrollLeft = 0;
    let lastTime = 0;
    let pauseUntil = 0;
    let exactScroll = instaCarousel.scrollLeft;

    const updateInstaArrows = () => {
      const maxScroll = Math.max(0, instaCarousel.scrollWidth - instaCarousel.clientWidth);
      if (instaPrevBtn) instaPrevBtn.hidden = instaCarousel.scrollLeft <= 6;
      if (instaNextBtn) instaNextBtn.hidden = instaCarousel.scrollLeft >= maxScroll - 6;
    };

    const scrollInstaBy = (direction) => {
      const firstItem = instaCarousel.querySelector('.insta-item');
      const step = firstItem ? (firstItem.getBoundingClientRect().width + 16) : 340;
      pauseUntil = performance.now() + 2600;
      instaCarousel.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    if (instaPrevBtn) instaPrevBtn.addEventListener('click', () => scrollInstaBy(-1));
    if (instaNextBtn) instaNextBtn.addEventListener('click', () => scrollInstaBy(1));

    instaCarousel.addEventListener('mouseenter', () => { isHovered = true; });
    instaCarousel.addEventListener('mouseleave', () => {
      isHovered = false;
      exactScroll = instaCarousel.scrollLeft;
    });

    instaCarousel.addEventListener('touchstart', () => { pauseUntil = performance.now() + 3500; }, { passive: true });
    instaCarousel.addEventListener('wheel', () => {
      pauseUntil = performance.now() + 2500;
      exactScroll = instaCarousel.scrollLeft;
    }, { passive: true });

    instaCarousel.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      isDown = true;
      instaDragged = false;
      startX = e.pageX - instaCarousel.offsetLeft;
      startScrollLeft = instaCarousel.scrollLeft;
      instaCarousel.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - instaCarousel.offsetLeft;
      const walk = x - startX;
      if (Math.abs(walk) > 6) {
        instaDragged = true;
      }
      instaCarousel.scrollLeft = startScrollLeft - walk;
      exactScroll = instaCarousel.scrollLeft;
    });

    const stopDragging = () => {
      if (!isDown) return;
      isDown = false;
      instaCarousel.classList.remove('is-dragging');
      pauseUntil = performance.now() + 2200;
      exactScroll = instaCarousel.scrollLeft;
      setTimeout(() => {
        instaDragged = false;
      }, 60);
    };

    window.addEventListener('mouseup', stopDragging);
    instaCarousel.addEventListener('mouseleave', stopDragging);
    instaCarousel.addEventListener('scroll', updateInstaArrows, { passive: true });
    window.addEventListener('resize', updateInstaArrows);
    updateInstaArrows();

    if ('IntersectionObserver' in window) {
      const instaObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.15 });
      instaObs.observe(instaCarousel);
    }

    const tickInsta = (now) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min(64, now - lastTime) / 1000;
      lastTime = now;

      const modalOpen = modalBackdrop && modalBackdrop.classList.contains('is-open');
      if (isVisible && !isHovered && !isDown && !modalOpen && !document.hidden && now > pauseUntil) {
        const maxScroll = Math.max(0, instaCarousel.scrollWidth - instaCarousel.clientWidth);
        if (maxScroll > 10) {
          exactScroll += 18 * dt;
          if (exactScroll >= maxScroll) {
            exactScroll = 0;
            pauseUntil = now + 1800;
            instaCarousel.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            instaCarousel.scrollLeft = exactScroll;
          }
        }
      } else {
        exactScroll = instaCarousel.scrollLeft;
      }

      requestAnimationFrame(tickInsta);
    };

    requestAnimationFrame(tickInsta);
  }

  document.querySelectorAll('.insta-item').forEach((item) => {
    const handleOpenInsta = () => {
      if (instaDragged) return;
      const imgSrc = item.getAttribute('data-insta-img');
      const caption = item.getAttribute('data-insta-caption') || 'Fotografia z prowadzenia profilu gastronomicznego';
      if (!imgSrc || !modalBackdrop) return;

      lastFocusedEl = document.activeElement;
      pauseAllCardVideos();

      if (modalTitle) modalTitle.textContent = 'Fotografia na profil Instagram';
      if (modalContext) modalContext.textContent = 'Social Media & Gastro • Sesja fotograficzna potraw';
      if (modalSummary) modalSummary.textContent = caption;

      if (modalMeta) {
        modalMeta.innerHTML = `
          <span class="tag-chip">Fotografia kulinarna</span>
          <span class="tag-chip">Adobe Photoshop</span>
          <span class="tag-chip">Stylizacja potraw</span>
          <span class="tag-chip">Siatka Instagram</span>
        `;
      }

      if (modalMedia) {
        modalMedia.innerHTML = `
          <div class="modal-video-wrap">
            <img
              src="${escapeHtml(imgSrc)}"
              alt="${escapeHtml(caption)}"
              class="modal-still-img"
              style="max-height: 70vh; object-fit: contain; margin: 0 auto; display: block;"
            />
          </div>
        `;
      }

      if (modalExternalBtn) {
        modalExternalBtn.href = cfg.behanceUrl || 'https://www.behance.net/vyso_creator';
        modalExternalBtn.textContent = 'Zobacz portfolio Behance ↗';
      }

      if (modalQuoteBtn) {
        modalQuoteBtn.setAttribute('data-modal-quote-service', 'Kompleksowe prowadzenie profili (IG / TikTok / Shorts)');
        modalQuoteBtn.setAttribute('data-modal-quote-scope', 'Stałe prowadzenie profilu (koncepcja + montaż + publikacje)');
      }

      modalBackdrop.classList.add('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (modalCloseBtn) modalCloseBtn.focus();
    };

    item.addEventListener('click', handleOpenInsta);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpenInsta();
      }
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => closeProjectModal(true));
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeProjectModal(true);
    });
  }
  if (modalQuoteBtn) {
    modalQuoteBtn.addEventListener('click', () => {
      const targetService = modalQuoteBtn.getAttribute('data-modal-quote-service');
      const targetScope = modalQuoteBtn.getAttribute('data-modal-quote-scope');
      closeProjectModal(false);
      selectQuoteServiceAndScroll(targetService, targetScope);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!modalBackdrop || !modalBackdrop.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeProjectModal();
      return;
    }
    if (e.key === 'Tab') {
      const dialog = modalBackdrop.querySelector('.modal-dialog');
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], iframe, [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  renderProjects();

  // =========================================================================
  // FAQ ACCORDION
  // =========================================================================
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        const otherBtn = other.querySelector('.faq-trigger');
        const otherPanel = other.querySelector('.faq-panel');
        other.classList.remove('is-open');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.hidden = true;
      });
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
    });
  });

  // =========================================================================
  // COPY EMAIL QUICK ACTION
  // =========================================================================
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = cfg.email || 'karolwysocki.vyso@gmail.com';
      const copied = await copyText(email);
      if (copied) {
        showToast('Skopiowano adres e-mail: ' + email);
      } else {
        showToast('Adres e-mail: ' + email);
      }
    });
  }

  // =========================================================================
  // QUOTE FORM SUBMISSION (Web3Forms / Formspree + Safe Fallback)
  // =========================================================================
  const quoteForm = document.getElementById('quoteForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('quoteSubmitBtn');

  function buildMailtoPayload(data) {
    const recipient = cfg.email || 'karolwysocki.vyso@gmail.com';
    const subject = `[Wycena] ${data.service} | ${data.name}`;
    const bodyLines = [
      `Cześć Karol,`,
      ``,
      `proszę o indywidualną wycenę projektu:`,
      `- Imię / Marka: ${data.name}`,
      `- E-mail kontaktowy: ${data.email}`,
      `- Telefon / Social: ${data.contact || 'nie podano'}`,
      `- Wybrana usługa: ${data.service}`,
      `- Zakres współpracy: ${data.scope}`,
      ``,
      `Opis projektu:`,
      data.message
    ];
    const body = bodyLines.join('\n');
    const mailtoHref = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { mailtoHref, plainText: `${subject}\n\n${body}` };
  }

  function showFormStatus(type, htmlContent) {
    if (!formStatus) return;
    formStatus.className = 'form-status is-visible form-status--' + type;
    formStatus.innerHTML = htmlContent;
    try {
      formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (_) {}
  }

  function hasValidWeb3FormsKey() {
    const key = (cfg.web3formsAccessKey || '').trim();
    return key.length > 10 && key !== 'WKLEJ_TUTAJ_KLUCZ_WEB3FORMS';
  }

  function hasValidFormspreeEndpoint() {
    const ep = (cfg.formspreeEndpoint || '').trim();
    return ep.startsWith('https://formspree.io/f/');
  }

  if (quoteForm) {
    const nameEl = document.getElementById('quoteName');
    const emailEl = document.getElementById('quoteEmail');
    const contactEl = document.getElementById('quoteContact');
    const serviceEl = document.getElementById('quoteService');
    const scopeEl = document.getElementById('quoteScope');
    const messageEl = document.getElementById('quoteMessage');
    const consentEl = document.getElementById('quoteConsent');
    const consentRow = consentEl ? consentEl.closest('.consent-row') : null;

    function clearFieldErrors() {
      [nameEl, emailEl, messageEl].forEach((el) => {
        if (el) {
          el.classList.remove('is-invalid');
          el.removeAttribute('aria-invalid');
        }
      });
      if (consentRow) consentRow.classList.remove('is-invalid');
      if (consentEl) consentEl.removeAttribute('aria-invalid');
    }

    function markInvalid(el) {
      if (!el) return;
      el.classList.add('is-invalid');
      el.setAttribute('aria-invalid', 'true');
    }

    [nameEl, emailEl, messageEl].forEach((el) => {
      if (!el) return;
      el.addEventListener('input', () => {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
      });
    });

    if (consentEl) {
      consentEl.addEventListener('change', () => {
        if (consentEl.checked) {
          consentEl.removeAttribute('aria-invalid');
          if (consentRow) consentRow.classList.remove('is-invalid');
        }
      });
    }

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFieldErrors();

      const honeyInput = quoteForm.querySelector('input[name="_honey"]');
      const botCheck = quoteForm.querySelector('input[name="botcheck"]');
      if ((honeyInput && honeyInput.value.trim() !== '') || (botCheck && botCheck.checked)) {
        return;
      }

      const name = (nameEl?.value || '').trim();
      const email = (emailEl?.value || '').trim();
      const contact = (contactEl?.value || '').trim();
      const service = (serviceEl?.value || '').trim();
      const scope = (scopeEl?.value || '').trim();
      const message = (messageEl?.value || '').trim();
      const consent = Boolean(consentEl?.checked);

      if (!name || !email || !message) {
        if (!name) markInvalid(nameEl);
        if (!email) markInvalid(emailEl);
        if (!message) markInvalid(messageEl);
        const firstEmpty = !name ? nameEl : (!email ? emailEl : messageEl);
        if (firstEmpty) firstEmpty.focus();
        showFormStatus('error', 'Uzupełnij proszę wymagane pola: <strong>Imię / Marka</strong>, <strong>E-mail</strong> oraz <strong>Opis projektu</strong>.');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        markInvalid(emailEl);
        if (emailEl) emailEl.focus();
        showFormStatus('error', 'Podaj proszę poprawny adres e-mail, abym mógł odesłać wycenę.');
        return;
      }

      if (!consent) {
        if (consentEl) {
          consentEl.setAttribute('aria-invalid', 'true');
          consentEl.focus();
        }
        if (consentRow) consentRow.classList.add('is-invalid');
        showFormStatus('error', 'Zaznacz zgodę na kontakt zwrotny w sprawie przygotowania wyceny.');
        return;
      }

      const data = { name, email, contact, service, scope, message };
      const { mailtoHref, plainText } = buildMailtoPayload(data);

      // Wyślij przez Web3Forms, Formspree lub automatyczny bezkonfiguracyjny FormSubmit.co
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Wysyłanie zapytania...';
      }

      try {
        let response;
        if (hasValidWeb3FormsKey()) {
          response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: cfg.web3formsAccessKey.trim(),
              subject: `Nowe zapytanie o wycenę: ${service} (${name})`,
              from_name: name,
              replyto: email,
              Imie_lub_Marka: name,
              Email: email,
              Telefon_lub_Profil: contact || 'nie podano',
              Usluga: service,
              Zakres_Wspolpracy: scope,
              Opis_Projektu: message
            })
          });
        } else if (hasValidFormspreeEndpoint()) {
          response = await fetch(cfg.formspreeEndpoint.trim(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              name,
              email,
              contact: contact || 'nie podano',
              service,
              scope,
              message
            })
          });
        } else {
          // Domyślna wysyłka w tle bez wymogu ręcznych kluczy (FormSubmit.co)
          const targetEmail = cfg.email || 'karolwysocki.vyso@gmail.com';
          response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: `Nowe zapytanie o wycenę: ${service} (${name})`,
              _replyto: email,
              Imie_lub_Firma: name,
              Email: email,
              Telefon_lub_Social: contact || 'nie podano',
              Usluga: service,
              Zakres: scope,
              Opis_projektu: message
            })
          });
        }

        const resJson = await response.json().catch(() => ({}));
        if (response.ok && (resJson.success === true || resJson.success === 'true')) {
          showFormStatus(
            'success',
            '<strong>Dziękuję, zapytanie zostało wysłane!</strong> Odpowiem na Twój adres <strong>' +
              escapeHtml(email) +
              '</strong> najszybciej jak to możliwe (zazwyczaj w ciągu 24h).'
          );
          quoteForm.reset();
          clearFieldErrors();
          return;
        }

        // Gdy FormSubmit wysyła jednorazowy mail aktywacyjny do właściciela skrzynki
        if (resJson.message && resJson.message.toLowerCase().includes('activation')) {
          showFormStatus(
            'success',
            '<strong>Wiadomość przetworzona!</strong> Aby odebrać pierwsze zapytanie, otwórz swoją skrzynkę <strong>' +
              escapeHtml(cfg.email || 'karolwysocki.vyso@gmail.com') +
              '</strong> i kliknij w mailu jednorazowy przycisk <em>Activate Form</em>. Po tej jednej aktywacji każde kolejne zapytanie będzie wpadać prosto do skrzynki!'
          );
          quoteForm.reset();
          clearFieldErrors();
          return;
        }

        throw new Error(resJson.message || ('HTTP ' + response.status));
      } catch (_) {
        // Niezawodny fallback bez dziwnych komunikatów: wyślij natywną metodą POST prosto do skrzynki
        try {
          quoteForm.submit();
          return;
        } catch (submitErr) {
          showFormStatus(
            'error',
            'Nie udało się połączyć z serwerem poczty. Napisz do mnie bezpośrednio na <strong>' +
              escapeHtml(cfg.email || 'karolwysocki.vyso@gmail.com') +
              '</strong> lub przez przycisk <strong>WhatsApp</strong> powyżej.'
          );
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Wyślij zapytanie o wycenę';
        }
      }
    });
  }

  // =========================================================================
  // HERO STAGE AMBIENT SHOWREEL CYCLER (za logo MF)
  // =========================================================================
  const heroStageReel = document.getElementById('heroStageReel');
  const heroReelVideo = document.getElementById('heroReelVideo');
  const heroReelLabel = document.getElementById('heroReelLabel');

  if (heroStageReel && heroReelVideo) {
    const reelClips = [
      { src: 'assets/media/loop_yt_longform.mp4', poster: 'assets/media/loop_yt_longform_poster.jpg', label: 'YouTube Long-form' },
      { src: 'assets/media/loop_yt_challenge.mp4', poster: 'assets/media/loop_yt_challenge_poster.jpg', label: 'YouTube Duże Formaty' },
      { src: 'assets/media/loop_realestate_nadawki.mp4', poster: 'assets/media/loop_realestate_nadawki_poster.jpg', label: 'Realizacje Video 3D' }
    ];
    let clipIdx = 0;
    let heroVisible = true;

    heroReelVideo.muted = true;
    heroReelVideo.defaultMuted = true;
    heroReelVideo.play().catch(() => {});

    heroStageReel.addEventListener('click', () => {
      const target = document.getElementById('realizacje');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });

    if ('IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          heroVisible = entry.isIntersecting;
          if (heroVisible && !document.hidden) {
            heroReelVideo.play().catch(() => {});
          } else {
            heroReelVideo.pause();
          }
        });
      }, { threshold: 0.15 });
      heroObs.observe(heroStageReel);
    }

    setInterval(() => {
      if (!heroVisible || document.hidden) return;
      clipIdx = (clipIdx + 1) % reelClips.length;
      const nextClip = reelClips[clipIdx];
      heroReelVideo.classList.add('is-fading');
      setTimeout(() => {
        heroReelVideo.src = nextClip.src;
        heroReelVideo.poster = nextClip.poster;
        heroReelVideo.muted = true;
        heroReelVideo.defaultMuted = true;
        if (heroReelLabel) heroReelLabel.textContent = nextClip.label;
        heroReelVideo.play().catch(() => {});
        heroReelVideo.classList.remove('is-fading');
      }, 450);
    }, 4500);
  }

  window.__MAIN_INITIALIZED = true;
})();
