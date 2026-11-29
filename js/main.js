(function () {
  'use strict';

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

  function renderProjects() {
    if (!projectsGrid) return;
    const filtered = activeFilter === 'all'
      ? projects
      : projects.filter((p) => Array.isArray(p.categories) && p.categories.includes(activeFilter));

    if (filtered.length === 0) {
      projectsGrid.innerHTML = '<p class="section-lead">Brak realizacji w wybranej kategorii.</p>';
      return;
    }

    projectsGrid.innerHTML = filtered.map((project) => {
      const ytId = extractYouTubeId(project.youtubeId);
      const ytThumb = ytId ? `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg` : '';
      const thumbSrc = project.imageSrc || project.posterSrc || ytThumb || 'assets/img/real-youtube-longform.jpg';

      const deliverablesHtml = (project.deliverables || [])
        .map((d) => `<span class="tag-chip">${escapeHtml(d)}</span>`)
        .join('');

      return `
        <article class="project-card" data-project-id="${escapeHtml(project.id)}">
          <button
            type="button"
            class="project-media"
            data-open-project="${escapeHtml(project.id)}"
            aria-label="Otwórz szczegóły projektu: ${escapeHtml(project.title)}"
          >
            <img
              class="project-thumb-img"
              src="${escapeHtml(thumbSrc)}"
              alt="${escapeHtml(project.title)}"
              loading="lazy"
            />
          </button>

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
                Szczegóły
              </button>
              <a
                href="${escapeHtml(project.externalUrl || cfg.behanceUrl || 'https://www.behance.net/vyso_creator')}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn--ghost btn--sm"
              >
                ${escapeHtml(project.externalLabel || 'Zobacz na Behance')} ↗
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderProjects();
    });
  });

  function openProjectModal(projectId) {
    const project = projects.find((p) => p.id === projectId);
    if (!project || !modalBackdrop) return;

    lastFocusedEl = document.activeElement;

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
      } else if (project.previewType === 'local-video' && project.videoSrc) {
        modalMedia.innerHTML = `
          <div class="modal-video-wrap">
            <video controls playsinline preload="metadata" poster="${escapeHtml(project.posterSrc || '')}">
              <source src="${escapeHtml(project.videoSrc)}" type="video/mp4" />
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
    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (projectsGrid) {
    projectsGrid.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-project]');
      if (trigger) {
        openProjectModal(trigger.getAttribute('data-open-project'));
      }
    });
  }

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

      const botCheck = quoteForm.querySelector('input[name="botcheck"]');
      if (botCheck && botCheck.checked) {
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
        const copied = await copyText(plainText);
        showFallbackStatus(mailtoHref, plainText, true, copied);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Wyślij zapytanie o wycenę';
        }
      }
    });
  }

  function showFallbackStatus(mailtoHref, plainText, wasNetworkError, wasCopied) {
    const recipient = escapeHtml(cfg.email || 'karolwysocki.vyso@gmail.com');
    const waNumber = (cfg.whatsappNumber || '48536066410').replace(/\D/g, '');
    const waText = encodeURIComponent(plainText);
    const waHref = `https://wa.me/${waNumber}?text=${waText}`;
    const copyNotice = wasCopied
      ? 'Gotowy brief został również skopiowany do Twojego schowka. '
      : '';
    const intro = wasNetworkError
      ? `<strong>Bramka formularza jest w trakcie konfiguracji.</strong> ${copyNotice}Wybierz najwygodniejszy sposób, aby wysłać przygotowane zapytanie:`
      : `<strong>Twój brief jest gotowy do wysłania!</strong> ${copyNotice}Wybierz dogodny kanał kontaktu:`;

    showFormStatus(
      'fallback',
      `${intro}
      <div class="fallback-actions" style="display:flex; flex-wrap:wrap; gap:10px; margin-top:14px;">
        <a href="${escapeHtml(mailtoHref)}" class="btn btn--primary btn--sm" style="display:inline-flex; align-items:center; gap:6px;">
          <span>📩</span> Otwórz gotowego maila ↗
        </a>
        <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="btn btn--secondary btn--sm" style="display:inline-flex; align-items:center; gap:6px; color:#4ade80; border-color:rgba(74, 222, 128, 0.4);">
          <span>💬</span> Wyślij przez WhatsApp ↗
        </a>
        <button type="button" class="btn btn--secondary btn--sm" id="copyBriefBtn" style="display:inline-flex; align-items:center; gap:6px;">
          <span>📋</span> Kopiuj treść
        </button>
      </div>
      <p style="margin-top:12px; font-size:12px; opacity:0.75;">
        💡 Wskazówka: aby formularz wysyłał maile cicho w tle bez otwierania programu pocztowego, wklej darmowy klucz Web3Forms w pliku <code>assets/js/config.js</code>.
      </p>`
    );

    const copyBriefBtn = document.getElementById('copyBriefBtn');
    if (copyBriefBtn) {
      copyBriefBtn.addEventListener('click', async () => {
        const ok = await copyText(plainText);
        showToast(ok ? 'Skopiowano treść briefu do schowka!' : 'Użyj przycisków powyżej, aby wysłać zapytanie.');
      });
    }
  }
})();
