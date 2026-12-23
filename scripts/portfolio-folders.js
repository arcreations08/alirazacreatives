/* ==========================================================================
   Ali Raza Creatives — Folder-Based Video Portfolio Engine
   - Outer view: Compact category folder cards (just like Fashion Campaigns)
   - Click folder: Opens INSIDE that category with Left -> Right scroll sequence
   - Scroll to bottom inside folder: Automatically opens the NEXT category folder
   ========================================================================== */
(() => {
  const DATA = window.AR_PORTFOLIO;
  const container = document.getElementById('pf-folders-root');
  if (!container || !DATA || !Array.isArray(DATA.videos)) return;

  const categories = (DATA.categories || []).filter((c) => c.id !== 'all');
  const groups = categories
    .map((cat) => ({
      id: cat.id,
      label: cat.label,
      videos: DATA.videos.filter((v) => v.category === cat.id)
    }))
    .filter((g) => g.videos.length > 0);

  let activeGroupIdx = -1;
  let bottomTimer = null;
  let switching = false;

  function renderFoldersList() {
    activeGroupIdx = -1;
    window.__DISABLE_GLOBAL_NEXT_PAGE = false;
    container.className = 'fc-folders-grid';
    container.innerHTML = '';

    groups.forEach((group, idx) => {
      const cover = group.videos[0];
      const card = document.createElement('article');
      card.className = 'fc-folder-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.innerHTML = `
        <div class="fc-folder-media" style="position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--bg-secondary);">
          <img src="${cover.tpath}" alt="${group.label}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" />
          <video class="project-card__video" muted loop playsinline preload="none" data-src="${cover.vpath}"></video>
        </div>
        <div class="fc-folder-meta">
          <div>
            <span class="fc-seq-index">${String(idx + 1).padStart(2, '0')}</span>
            <h2 class="fc-folder-title">${group.label}</h2>
          </div>
          <span class="fc-folder-cta">View (${group.videos.length}) &rarr;</span>
        </div>
      `;
      const vid = card.querySelector('video');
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
      const openThis = () => openFolder(idx);
      card.addEventListener('click', openThis);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openThis();
        }
      });
      container.appendChild(card);
    });
  }

  function openFolder(idx) {
    if (idx < 0 || idx >= groups.length) return;
    activeGroupIdx = idx;
    switching = false;
    window.__DISABLE_GLOBAL_NEXT_PAGE = true;
    const group = groups[idx];

    container.className = 'fc-inside-view';
    container.innerHTML = '';

    const topbar = document.createElement('div');
    topbar.className = 'fc-inside-topbar';
    topbar.innerHTML = `
      <div>
        <span class="eyebrow">${String(idx + 1).padStart(2, '0')} / ${String(groups.length).padStart(2, '0')}</span>
        <h2 class="fc-inside-title">${group.label}</h2>
      </div>
      <button type="button" class="btn btn--secondary btn--sm" id="pf-back-btn">&larr; Previous Work</button>
    `;
    container.appendChild(topbar);

    document.getElementById('pf-back-btn').addEventListener('click', () => {
      renderFoldersList();
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const seqList = document.createElement('div');
    seqList.className = 'fc-sequence-list';

    group.videos.forEach((v, i) => {
      const sideClass = i % 2 === 0 ? 'is-left' : 'is-right';
      const card = document.createElement('article');
      card.className = `fc-seq-item ${sideClass}`;
      card.innerHTML = `
        <div class="fc-seq-media project-card__media" style="aspect-ratio: 16 / 9;">
          <img src="${v.tpath}" alt="${v.title}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" />
          <video class="project-card__video" muted loop playsinline preload="none" data-src="${v.vpath}"></video>
        </div>
        <div class="fc-seq-caption">
          <h3 class="fc-seq-title">${v.title}</h3>
          <span class="fc-seq-index">${v.tag || ''}</span>
        </div>
      `;
      const vid = card.querySelector('video');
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
      card.addEventListener('click', () => {
        // Trigger existing cinema theater modal if available
        const modal = document.getElementById('case-modal');
        const tv = document.getElementById('theater-video');
        const tt = document.getElementById('modal-title');
        const tg = document.getElementById('modal-tag');
        const ts = document.getElementById('modal-summary');
        const ti = document.getElementById('theater-impact');
        if (modal && tv) {
          tv.src = v.vpath;
          if (tt) tt.textContent = v.title;
          if (tg) tg.textContent = v.tag || group.label;
          if (ts) ts.textContent = v.desc || '';
          if (ti) ti.textContent = v.impact || '';
          modal.hidden = false;
          requestAnimationFrame(() => modal.classList.add('is-open'));
          document.body.style.overflow = 'hidden';
          tv.play().catch(() => {});
        }
      });
      seqList.appendChild(card);
    });

    container.appendChild(seqList);

    // Smooth scroll to the opened folder
    setTimeout(() => {
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);

    // Alternating Left / Right GSAP ScrollTrigger animation
    if (window.gsap && window.ScrollTrigger && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      seqList.querySelectorAll('.fc-seq-item').forEach((el) => {
        const isLeft = el.classList.contains('is-left');
        gsap.fromTo(
          el,
          { x: isLeft ? -75 : 75, y: 45, opacity: 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true }
          }
        );
      });
      ScrollTrigger.refresh();
    }
  }

  // When inside a folder and user scrolls to the bottom -> open NEXT folder silently
  const checkFolderBottom = () => {
    if (activeGroupIdx === -1 || switching) return;
    const docH = document.documentElement.scrollHeight;
    const atBottom = window.innerHeight + window.scrollY >= docH - 12;
    if (atBottom && docH > window.innerHeight + 160) {
      if (!bottomTimer) {
        bottomTimer = setTimeout(() => {
          switching = true;
          bottomTimer = null;
          const nextIdx = (activeGroupIdx + 1) % groups.length;
          const curtain = document.querySelector('.cinema-curtain');
          if (curtain) curtain.classList.add('is-entering');
          setTimeout(() => {
            openFolder(nextIdx);
            if (curtain) curtain.classList.remove('is-entering');
          }, 360);
        }, 550);
      }
    } else if (bottomTimer) {
      clearTimeout(bottomTimer);
      bottomTimer = null;
    }
  };

  // Ensure modal close always restores body scroll cleanly
  const modalEl = document.getElementById('case-modal');
  const tvEl = document.getElementById('theater-video');
  const closeBtnEl = document.getElementById('modal-close');
  const closeModalSafe = () => {
    if (!modalEl) return;
    modalEl.classList.remove('is-open');
    modalEl.hidden = true;
    document.body.style.overflow = '';
    if (tvEl) {
      tvEl.pause();
      tvEl.removeAttribute('src');
      tvEl.load();
    }
  };
  if (closeBtnEl) closeBtnEl.addEventListener('click', closeModalSafe);
  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModalSafe();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl && !modalEl.hidden) closeModalSafe();
  });

  window.addEventListener('scroll', checkFolderBottom, { passive: true });
  renderFoldersList();
})();
