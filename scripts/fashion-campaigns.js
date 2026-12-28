/* ==========================================================================
   Ali Raza Creatives — Folder-Based Fashion Campaigns Engine
   - Outer view: Compact Header cards (natural aspect ratio)
   - Inside Folder: Header.jfif visible at top + pure Left/Right images (NO text below)
   - Scroll to bottom inside folder: Automatically opens the NEXT campaign folder (no toast)
   ========================================================================== */
(() => {
  const items = window.FASHION_CAMPAIGNS || [];
  const container = document.getElementById('fc-grid');
  const countEl = document.getElementById('fc-count');
  const lb = document.getElementById('fc-lightbox');
  const lbImg = document.getElementById('fc-lb-img');
  const lbTitle = document.getElementById('fc-lb-title');
  const lbPrev = document.getElementById('fc-lb-prev');
  const lbNext = document.getElementById('fc-lb-next');
  const lbClose = document.getElementById('fc-lb-close');

  if (!container) return;

  if (!items.length) {
    if (countEl) countEl.textContent = '0 Editorial Campaigns';
    container.innerHTML = `
      <div class="fc-empty">
        <span class="eyebrow">Fashion Campains Folder Ready</span>
        <h2 class="section-title" style="margin-top: 0.75rem;">Drop Your Campaign Folders Here</h2>
      </div>
    `;
    return;
  }

  const campaigns = [];
  const byCat = new Map();
  items.forEach((item, globalIdx) => {
    const cat = item.category || 'Fashion Campaign';
    if (!byCat.has(cat)) {
      const group = { name: cat, header: null, looks: [] };
      byCat.set(cat, group);
      campaigns.push(group);
    }
    const g = byCat.get(cat);
    const entry = { ...item, globalIdx };
    if (item.title.toLowerCase() === 'header' && !g.header) {
      g.header = entry;
    } else {
      g.looks.push(entry);
    }
  });

  let currentIdx = 0;
  let activeCampIdx = -1;
  let bottomTimer = null;
  let switching = false;

  function renderFoldersList() {
    activeCampIdx = -1;
    window.__DISABLE_GLOBAL_NEXT_PAGE = false;
    container.className = 'fc-folders-grid';
    container.innerHTML = '';
    if (countEl) {
      countEl.textContent = `${campaigns.length} Campaigns \u2022 Click a campaign to open inside`;
    }

    campaigns.forEach((camp, campIdx) => {
      const headerEntry = camp.header || camp.looks[0];
      const looksCount = camp.header ? camp.looks.length : Math.max(0, camp.looks.length - 1);

      const card = document.createElement('article');
      card.className = 'fc-folder-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.innerHTML = `
        <img src="${encodeURI(headerEntry.src)}" alt="${headerEntry.alt || camp.name}" loading="lazy" />
        <div class="fc-folder-meta">
          <div>
            <span class="fc-seq-index">${String(campIdx + 1).padStart(2, '0')} // CAMPAIGN</span>
            <h2 class="fc-folder-title">${camp.name}</h2>
          </div>
          <span class="fc-folder-cta">Open (${looksCount}) &rarr;</span>
        </div>
      `;

      const openThis = () => openCampaignFolder(campIdx);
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

  function openCampaignFolder(campIdx) {
    if (campIdx < 0 || campIdx >= campaigns.length) return;
    activeCampIdx = campIdx;
    switching = false;
    window.__DISABLE_GLOBAL_NEXT_PAGE = true;
    const camp = campaigns[campIdx];
    const looks = camp.header ? camp.looks : camp.looks.slice(1);
    container.className = 'fc-inside-view';
    container.innerHTML = '';

    if (countEl) {
      countEl.textContent = `${camp.name}`;
    }

    const topbar = document.createElement('div');
    topbar.className = 'fc-inside-topbar';
    topbar.innerHTML = `
      <div>
        <span class="eyebrow">Campaign ${String(campIdx + 1).padStart(2, '0')} / ${String(campaigns.length).padStart(2, '0')}</span>
        <h2 class="fc-inside-title">${camp.name}</h2>
      </div>
      <button type="button" class="btn btn--secondary btn--sm" id="fc-back-btn">&larr; All Campaigns</button>
    `;
    container.appendChild(topbar);

    document.getElementById('fc-back-btn').addEventListener('click', () => {
      renderFoldersList();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    if (camp.header) {
      const headerWrap = document.createElement('div');
      headerWrap.className = 'fc-inside-header-img';
      headerWrap.style.marginBottom = 'clamp(3rem, 6vw, 5rem)';
      headerWrap.style.cursor = 'pointer';
      headerWrap.innerHTML = `
        <div class="fc-seq-media">
          <img src="${encodeURI(camp.header.src)}" alt="${camp.header.alt || camp.name}" loading="eager" />
        </div>
      `;
      headerWrap.addEventListener('click', () => openLightbox(camp.header.globalIdx));
      container.appendChild(headerWrap);
    }

    const seqList = document.createElement('div');
    seqList.className = 'fc-sequence-list';

    looks.forEach((look, idx) => {
      const sideClass = idx % 2 === 0 ? 'is-left' : 'is-right';
      const card = document.createElement('article');
      card.className = `fc-seq-item ${sideClass}`;
      card.innerHTML = `
        <div class="fc-seq-media">
          <img src="${encodeURI(look.src)}" alt="${look.alt || camp.name}" loading="lazy" />
        </div>
      `;
      card.addEventListener('click', () => openLightbox(look.globalIdx));
      seqList.appendChild(card);
    });

    container.appendChild(seqList);
    window.scrollTo({ top: 0, behavior: 'smooth' });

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

  // Scroll to bottom inside a campaign -> automatically open NEXT campaign silently
  const checkCampaignBottom = () => {
    if (activeCampIdx === -1 || switching) return;
    const docH = document.documentElement.scrollHeight;
    const atBottom = window.innerHeight + window.scrollY >= docH - 12;
    if (atBottom && docH > window.innerHeight + 160) {
      if (!bottomTimer) {
        bottomTimer = setTimeout(() => {
          switching = true;
          bottomTimer = null;
          const nextIdx = (activeCampIdx + 1) % campaigns.length;
          const curtain = document.querySelector('.cinema-curtain');
          if (curtain) curtain.classList.add('is-entering');
          setTimeout(() => {
            openCampaignFolder(nextIdx);
            if (curtain) curtain.classList.remove('is-entering');
          }, 360);
        }, 550);
      }
    } else if (bottomTimer) {
      clearTimeout(bottomTimer);
      bottomTimer = null;
    }
  };

  window.addEventListener('scroll', checkCampaignBottom, { passive: true });

  function openLightbox(idx) {
    if (!items.length) return;
    currentIdx = (idx + items.length) % items.length;
    const item = items[currentIdx];
    lbImg.src = encodeURI(item.src);
    lbImg.alt = item.alt || item.category;
    lbTitle.textContent = `${item.category} (${currentIdx + 1}/${items.length})`;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = '';
  }

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => openLightbox(currentIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => openLightbox(currentIdx + 1));
  if (lb) {
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (!lb || lb.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(currentIdx + 1);
  });

  renderFoldersList();
})();
