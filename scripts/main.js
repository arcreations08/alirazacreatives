/* ==========================================================================
   AR Creations — Multi-Page Studio Engine (Home & Portfolio)
   - Light / Dark Theme Switcher
   - Hero Spotlight, Kinetic Word Reveal & Specialty Rotator
   - Featured Coverflow Carousel (index.html)
   - Full Filterable Video Portfolio Grid (portfolio.html)
   - 4K Cinema Theater Modal + Whimsy Lab + Web Audio Synth
   ========================================================================== */

(() => {
  const DATA = window.AR_PORTFOLIO;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* 0. Preloader */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    if (prefersReducedMotion) preloader.remove();
    else {
      window.addEventListener('load', () => setTimeout(() => preloader.classList.add('is-done'), 360));
      setTimeout(() => preloader.classList.add('is-done'), 1200);
    }
  }

  /* 1. Optional Web Audio Synth */
  let sfxEnabled = false;
  let audioCtx = null;
  const soundToggle = document.getElementById('sound-toggle');

  function playTone(freq = 520, duration = 0.08, type = 'sine', gainVal = 0.05) {
    if (!sfxEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, audioCtx.currentTime + duration);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {}
  }

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      soundToggle.setAttribute('aria-pressed', String(sfxEnabled));
      soundToggle.textContent = sfxEnabled ? 'SFX: On' : 'SFX: Off';
      if (sfxEnabled) playTone(660, 0.12, 'triangle', 0.06);
    });
  }

  /* 2. Theme Management (Light / Dark Only) */
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll('[data-theme-choice]');

  function applyTheme(choice) {
    const mode = choice === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', mode);
    localStorage.setItem('portfolio-theme', mode);
    themeButtons.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === mode)));
  }

  applyTheme(localStorage.getItem('portfolio-theme') || 'dark');
  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeChoice);
      playTone(480, 0.07);
    });
  });

  /* 3. Mobile Nav */
  const mobileToggle = document.getElementById('mobile-toggle');
  const primaryNav = document.getElementById('primary-nav');
  if (mobileToggle && primaryNav) {
    mobileToggle.addEventListener('click', () => {
      const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('is-open', !expanded);
    });
    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('is-open');
      });
    });
  }

  /* 4. Hero Spotlight, Word Split & Rotator */
  const heroScrim = document.getElementById('hero-scrim');
  const heroSection = document.getElementById('top');
  if (heroScrim && heroSection && finePointer && !prefersReducedMotion) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      heroScrim.style.setProperty('--spot-x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      heroScrim.style.setProperty('--spot-y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    });
  }

  const heroHeadline = document.getElementById('hero-headline');
  if (heroHeadline && !prefersReducedMotion) {
    let wordIndex = 0;
    const nodes = Array.from(heroHeadline.childNodes);
    heroHeadline.innerHTML = '';
    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) heroHeadline.appendChild(document.createTextNode(part));
          else {
            const outer = document.createElement('span');
            outer.className = 'reveal-word';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--word-i', wordIndex++);
            outer.appendChild(inner);
            heroHeadline.appendChild(outer);
          }
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const outer = document.createElement('span');
        outer.className = 'reveal-word';
        const clone = node.cloneNode(true);
        clone.style.setProperty('--word-i', wordIndex++);
        outer.appendChild(clone);
        heroHeadline.appendChild(outer);
      }
    });
  }

  const rotatorEl = document.getElementById('specialty-rotator');
  if (rotatorEl && DATA?.creator?.subtitles?.length) {
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % DATA.creator.subtitles.length;
      rotatorEl.textContent = DATA.creator.subtitles[idx];
    }, 2600);
  }

  /* 5. Featured Coverflow Carousel (Home Page) */
  const cfStage = document.getElementById('coverflow-stage');
  const cfPrev = document.getElementById('cf-prev');
  const cfNext = document.getElementById('cf-next');
  const cfCounter = document.getElementById('cf-counter');
  const FASHION_ITEMS = (window.FASHION_CAMPAIGNS || []);
  const fashionHighlights = ['BLUSH MEADOW', 'RUST AND ROSE', 'THREAD & LIGHT']
    .map((name) => {
      const match = FASHION_ITEMS.find((f) => f.category === name && f.title.toLowerCase() !== 'header')
        || FASHION_ITEMS.find((f) => f.category === name);
      if (!match) return null;
      return {
        id: `fashion-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        title: name,
        tag: 'FASHION CAMPAIGN',
        tpath: encodeURI(match.src),
        vpath: '',
        href: 'fashion-campaigns.html'
      };
    })
    .filter(Boolean);

  const cfItems = [
    ...fashionHighlights,
    ...(DATA ? [DATA.videos[0], DATA.videos[4], DATA.videos[11], DATA.videos[19], DATA.videos[25]].filter(Boolean) : [])
  ];
  let cfIndex = Math.min(1, Math.max(0, cfItems.length - 1));

  function renderCoverflow() {
    if (!cfStage || !cfItems.length) return;
    cfStage.innerHTML = cfItems
      .map(
        (item, idx) => `
        <div class="coverflow-card" data-cf-idx="${idx}" data-video-id="${item.id}" ${item.href ? `data-href="${item.href}"` : ''}>
          <img src="${item.tpath}" alt="${item.title}" />
          ${item.vpath ? `<video muted loop playsinline preload="none" data-src="${item.vpath}"></video>` : ''}
        </div>`
      )
      .join('');

    cfStage.querySelectorAll('.coverflow-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.cfIdx);
        if (idx === cfIndex) {
          if (card.dataset.href) {
            window.location.href = card.dataset.href;
          } else {
            openTheater(card.dataset.videoId, card);
          }
        } else {
          cfIndex = idx;
          updateCoverflowPositions();
          playTone(500, 0.06);
        }
      });
    });

    updateCoverflowPositions();
  }

  function updateCoverflowPositions() {
    if (!cfStage) return;
    const cards = cfStage.querySelectorAll('.coverflow-card');
    cards.forEach((card, idx) => {
      let offset = idx - cfIndex;
      if (offset > cfItems.length / 2) offset -= cfItems.length;
      if (offset < -cfItems.length / 2) offset += cfItems.length;

      const abs = Math.abs(offset);
      const vid = card.querySelector('video');
      card.classList.toggle('is-center', offset === 0);

      if (abs > 3) {
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        card.style.transform = 'translate3d(0, 60px, 0) scale(0.75)';
      } else {
        // Rik Samanta curved & gently tilted portrait arc
        const tx = offset * 255;
        const ty = abs * abs * 12;
        const rz = offset * 4.2;
        const scale = offset === 0 ? 1.04 : Math.max(0.84, 1 - abs * 0.06);
        card.style.opacity = abs <= 2 ? '1' : '0.45';
        card.style.pointerEvents = 'auto';
        card.style.zIndex = String(10 - abs);
        card.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateZ(${rz}deg) scale(${scale})`;
      }

      if (vid) {
        if (offset === 0) {
          if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
          vid.classList.add('is-ready');
          vid.play().catch(() => {});
        } else {
          vid.classList.remove('is-ready');
          vid.pause();
        }
      }
    });
    if (cfCounter) cfCounter.textContent = `${cfIndex + 1} / ${cfItems.length}`;
  }

  if (cfPrev) cfPrev.addEventListener('click', () => { cfIndex = (cfIndex - 1 + cfItems.length) % cfItems.length; updateCoverflowPositions(); playTone(460, 0.06); });
  if (cfNext) cfNext.addEventListener('click', () => { cfIndex = (cfIndex + 1) % cfItems.length; updateCoverflowPositions(); playTone(520, 0.06); });
  renderCoverflow();

  // Auto-rotate showcase continuously
  if (cfStage && cfItems.length > 1 && !prefersReducedMotion) {
    setInterval(() => {
      cfIndex = (cfIndex + 1) % cfItems.length;
      updateCoverflowPositions();
    }, 1600);
  }

  /* 6. Portfolio Page Grid (portfolio.html) & Testimonials (index.html) */
  const filterContainer = document.getElementById('filter-pills');
  const projectsGrid = document.getElementById('projects-grid');
  const testimonialsGrid = document.getElementById('testimonials-grid');
  let activeFilter = 'all';

  function renderFilters() {
    if (!filterContainer || !DATA) return;
    filterContainer.innerHTML = DATA.categories
      .map((cat) => `<button class="filter-pill" type="button" data-filter="${cat.id}" aria-pressed="${cat.id === activeFilter}">${cat.label}</button>`)
      .join('');
    filterContainer.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        renderFilters();
        renderProjects();
        playTone(540, 0.06);
      });
    });
  }

  function renderProjects() {
    if (!projectsGrid || !DATA) return;
    const filtered = activeFilter === 'all' ? DATA.videos : DATA.videos.filter((v) => v.category === activeFilter);

    projectsGrid.innerHTML = filtered
      .map((v) => `
        <article class="project-card tilt-card is-visible" data-category="${v.category}">
          <div class="tilt-card__glare"></div>
          <div class="project-card__media">
            <img src="${v.tpath}" alt="${v.title}" loading="lazy" />
            <video class="project-card__video" muted loop playsinline preload="none" data-src="${v.vpath}"></video>
            <span class="project-card__tag">${v.badge}</span>
          </div>
          <div class="project-card__body">
            <h3 class="project-card__title">${v.title}</h3>
            <p class="project-card__desc">${v.desc}</p>
            <div class="project-card__meta">
              <span class="tech-chip">${v.tag}</span>
              <span class="tech-chip">${v.category.toUpperCase()}</span>
            </div>
            <div class="project-card__footer">
              <span class="project-card__impact">${v.impact}</span>
              <button class="btn btn--secondary btn--sm" type="button" data-video-id="${v.id}">&#9654; Watch Film</button>
            </div>
          </div>
        </article>`
      )
      .join('');

    projectsGrid.querySelectorAll('[data-video-id]').forEach((btn) => {
      btn.addEventListener('click', () => openTheater(btn.dataset.videoId, btn));
    });
    projectsGrid.querySelectorAll('.project-card').forEach((card) => {
      const vid = card.querySelector('.project-card__video');
      if (vid) {
        card.addEventListener('mouseenter', () => {
          if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
          vid.classList.add('is-ready');
          vid.play().catch(() => {});
        });
        card.addEventListener('mouseleave', () => {
          vid.classList.remove('is-ready');
          vid.pause();
        });
      }
    });
  }

  if (testimonialsGrid && DATA) {
    testimonialsGrid.innerHTML = DATA.testimonials
      .map((t) => `<article class="testimonial-card"><blockquote>"${t.text}"</blockquote><div class="testimonial-author"><strong>${t.author}</strong><span>${t.role}</span></div></article>`)
      .join('');
  }

  renderFilters();
  renderProjects();

  /* 7. Scroll Progress, Reveals, Cursor & Constellation */
  const progressBar = document.getElementById('scroll-progress-bar');
  function updateScrollProgress() {
    if (!progressBar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0})`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  let auroraTrailEnabled = false;
  const trailToggle = document.getElementById('trail-toggle');
  if (trailToggle) {
    trailToggle.addEventListener('click', () => {
      auroraTrailEnabled = !auroraTrailEnabled;
      trailToggle.setAttribute('aria-pressed', String(auroraTrailEnabled));
      trailToggle.textContent = auroraTrailEnabled ? 'Aurora Trail: On' : 'Aurora Trail: Off';
      playTone(auroraTrailEnabled ? 720 : 380, 0.09);
    });
  }

  if (finePointer && !prefersReducedMotion) {
    const cursor = document.getElementById('cursor-follower');
    let cx = -100, cy = -100, tx = -100, ty = -100, lastSparkle = 0;
    const sparkleColors = ['#00f5d4', '#ff006e', '#ffbe0b', '#34d399'];

    window.addEventListener('mousemove', (e) => {
      if (cursor) {
        tx = e.clientX - cursor.offsetWidth / 2;
        ty = e.clientY - cursor.offsetHeight / 2;
        cursor.classList.add('is-active');
      }
      if (auroraTrailEnabled && performance.now() - lastSparkle > 26) {
        lastSparkle = performance.now();
        const dot = document.createElement('span');
        dot.className = 'sparkle-dot';
        dot.style.left = `${e.clientX - 3}px`;
        dot.style.top = `${e.clientY - 3}px`;
        dot.style.backgroundColor = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
        document.body.appendChild(dot);
        setTimeout(() => dot.remove(), 650);
      }
    });

    if (cursor) {
      function animateCursor() {
        cx += (tx - cx) * 0.2;
        cy += (ty - cy) * 0.2;
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        requestAnimationFrame(animateCursor);
      }
      requestAnimationFrame(animateCursor);
    }
  }

  const canvas = document.getElementById('constellation-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0;
    const pointer = { x: -9999, y: -9999 };
    const particles = [];
    const COUNT = window.innerWidth < 768 ? 26 : 54;
    function resize() { width = canvas.width = window.innerWidth; height = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; });
    for (let i = 0; i < COUNT; i++) {
      particles.push({ x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45, r: Math.random() * 1.8 + 0.8 });
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute('data-theme') === 'light';
      const dotColor = isLight ? 'rgba(0, 180, 216, 0.35)' : 'rgba(0, 245, 212, 0.42)';
      const lineBase = isLight ? '0, 180, 216' : '0, 245, 212';
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = dotColor; ctx.fill();
        const distP = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (distP < 150) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(${lineBase}, ${(1 - distP / 150) * 0.35})`; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* 8. 4K Theater Modal */
  const modal = document.getElementById('case-modal');
  const modalClose = document.getElementById('modal-close');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const theaterVideo = document.getElementById('theater-video');
  const theaterImpact = document.getElementById('theater-impact');
  const theaterPrev = document.getElementById('theater-prev');
  const theaterNext = document.getElementById('theater-next');
  const theaterSpeed = document.getElementById('theater-speed');
  const speeds = [1, 1.25, 1.5, 0.75];
  let speedIdx = 0, currentVideoIndex = 0, lastTrigger = null;

  function loadTheaterIndex(index) {
    if (!DATA?.videos?.length) return;
    currentVideoIndex = (index + DATA.videos.length) % DATA.videos.length;
    const item = DATA.videos[currentVideoIndex];
    modalTag.textContent = `${item.tag} · ${item.badge}`;
    modalTitle.textContent = item.title;
    modalSummary.textContent = item.desc;
    theaterImpact.textContent = item.impact;
    theaterVideo.poster = item.tpath;
    theaterVideo.src = item.vpath;
    theaterVideo.playbackRate = speeds[speedIdx];
    theaterVideo.play().catch(() => {});
  }

  function openTheater(id, trigger) {
    if (!modal || !DATA) return;
    const index = DATA.videos.findIndex((v) => v.id === id);
    if (index === -1) return;
    lastTrigger = trigger;
    loadTheaterIndex(index);
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    modalClose.focus();
    playTone(620, 0.09);
  }

  function closeModal() {
    if (!modal) return;
    theaterVideo.pause();
    theaterVideo.removeAttribute('src');
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; if (lastTrigger) lastTrigger.focus(); }, 220);
  }

  if (theaterSpeed) theaterSpeed.addEventListener('click', () => { speedIdx = (speedIdx + 1) % speeds.length; theaterVideo.playbackRate = speeds[speedIdx]; theaterSpeed.textContent = `Speed: ${speeds[speedIdx]}x`; });
  if (theaterPrev) theaterPrev.addEventListener('click', () => loadTheaterIndex(currentVideoIndex - 1));
  if (theaterNext) theaterNext.addEventListener('click', () => loadTheaterIndex(currentVideoIndex + 1));
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  }

  /* 9. Whimsy Lab */
  const waveTextEl = document.getElementById('wave-text');
  const sandboxInput = document.getElementById('sandbox-input');
  function renderWaveText(value) {
    if (!waveTextEl) return;
    waveTextEl.innerHTML = '';
    Array.from((value || 'AR CREATIONS').toUpperCase()).forEach((ch, idx) => {
      const span = document.createElement('span');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.setProperty('--char-i', idx);
      waveTextEl.appendChild(span);
    });
  }
  renderWaveText('AR CREATIONS');
  if (sandboxInput) sandboxInput.addEventListener('input', (e) => renderWaveText(e.target.value));

  function spawnConfetti(x, y, count = 24) {
    if (prefersReducedMotion) return;
    const colors = ['#00f5d4', '#ff006e', '#ffbe0b', '#34d399'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const distance = 60 + Math.random() * 110;
      piece.style.left = `${x}px`; piece.style.top = `${y}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty('--tx', `${Math.cos(angle) * distance}px`);
      piece.style.setProperty('--ty', `${Math.sin(angle) * distance - 30}px`);
      piece.style.setProperty('--rot', `${Math.random() * 540 - 270}deg`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 1450);
    }
  }

  const orbToy = document.getElementById('kinetic-orb-toy');
  const whimsyStatus = document.getElementById('whimsy-status');
  let burstCount = 0;

  function triggerBurst() {
    if (!orbToy) return;
    burstCount += 1;
    const rect = orbToy.getBoundingClientRect();
    spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
    playTone(580 + (burstCount % 4) * 90, 0.14, 'triangle', 0.06);
    if (whimsyStatus) whimsyStatus.textContent = `Kinetic burst #${burstCount} launched!`;
  }

  if (orbToy) orbToy.addEventListener('click', triggerBurst);
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'k' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) triggerBurst();
  });

  document.querySelectorAll('[data-aura]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const aura = btn.dataset.aura;
      const map = { indigo: '#00f5d4', coral: '#ff006e', amber: '#ffbe0b' };
      root.style.setProperty('--brand-indigo', map[aura] || '#00f5d4');
      playTone(640, 0.08);
      if (whimsyStatus) whimsyStatus.textContent = `Switched live accent token to ${aura}!`;
    });
  });

  /* 10. Contact Form & Year */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();
      if (!name || !email.includes('@') || !message) {
        formFeedback.textContent = 'Please fill in your name, a valid email, and your project vision.';
        formFeedback.className = 'form-feedback';
        return;
      }
      formFeedback.textContent = `Thanks, ${name}! Your brief for Ali Raza is ready — expect a reply within 24 hours.`;
      formFeedback.className = 'form-feedback form-feedback--success';
      const btnRect = contactForm.querySelector('button[type="submit"]').getBoundingClientRect();
      spawnConfetti(btnRect.left + btnRect.width / 2, btnRect.top, 28);
      playTone(760, 0.16, 'triangle', 0.06);
      contactForm.reset();
    });
  }

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
