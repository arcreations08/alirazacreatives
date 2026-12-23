/* ==========================================================================
   AR Creations — DesignStein-Inspired Cinema Motion Engine
   - Lenis Smooth Scroll synced with GSAP ScrollTrigger
   - Scroll-Triggered Parallax Depth & Card Stagger Waves
   - Split-Word Kinetic Heading Reveals
   - Specular 3D Hover-Reveal Planes
   - Seamless Page Transition Curtain
   ========================================================================== */
(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (prefersReduced) return;

  /* 1. Page Transition Curtain */
  const curtain = document.createElement('div');
  curtain.className = 'cinema-curtain';
  curtain.innerHTML = '<span class="cinema-curtain__label">ALI RAZA CREATIVES</span>';
  document.body.appendChild(curtain);

  // Reset curtain if user returns via browser Back/Forward cache
  window.addEventListener('pageshow', () => {
    curtain.classList.remove('is-entering');
  });

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      link.target === '_blank' ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey
    ) {
      return;
    }
    // Only intercept local HTML page transitions
    if (href.includes('.html') || href === '/' || href.endsWith('/')) {
      e.preventDefault();
      curtain.classList.add('is-entering');
      setTimeout(() => {
        window.location.href = link.href;
      }, 420);
    }
  });

  /* 2. Lenis Smooth Scroll + GSAP ScrollTrigger Sync */
  let lenis = null;
  if (typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5
    });

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // Smooth anchor links via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          lenis.scrollTo(targetEl, { offset: -80 });
        }
      });
    });
  }

  /* 3. GSAP + ScrollTrigger Motion Choreography */
  if (window.gsap && window.ScrollTrigger) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Hero Background Video Parallax Scrub
    const heroVid = document.querySelector('.hero-bg-video');
    if (heroVid) {
      gsap.to(heroVid, {
        yPercent: 18,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    }

    // Ambient Orbs Subtle Scroll Parallax
    gsap.utils.toArray('.ambient-orb').forEach((orb, idx) => {
      gsap.to(orb, {
        y: (idx % 2 === 0 ? -90 : 90),
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2
        }
      });
    });

    // Split-Word Kinetic Reveals on Section Titles (skip hero-headline which already splits)
    document.querySelectorAll('.section-title:not(#hero-headline)').forEach((heading) => {
      if (heading.dataset.dsSplit) return;
      heading.dataset.dsSplit = '1';
      const originalText = heading.innerHTML;
      // Only split plain-text or simple-span titles safely
      if (heading.children.length === 0) {
        const words = heading.textContent.trim().split(/\s+/);
        heading.innerHTML = words
          .map((w) => `<span class="ds-word-wrap"><span class="ds-word-inner">${w}</span></span>`)
          .join(' ');
        const inners = heading.querySelectorAll('.ds-word-inner');
        gsap.from(inners, {
          yPercent: 110,
          opacity: 0,
          duration: 0.75,
          stagger: 0.045,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 88%',
            once: true
          }
        });
      } else {
        gsap.from(heading, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 88%',
            once: true
          }
        });
      }
    });

    // Staggered Card Waves (Workflow, Tools, CTA)
    ['.workflow-steps .wf-card', '.tools-grid .tool-card', '.cta-split .cta-card'].forEach((selector) => {
      const items = gsap.utils.toArray(selector);
      if (!items.length) return;
      gsap.from(items, {
        y: 34,
        opacity: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: items[0].parentElement,
          start: 'top 85%',
          once: true
        }
      });
    });

    // Observe dynamically rendered cards (.project-card, .post-card) for scroll reveal
    const animateDynamicGrid = (grid) => {
      const cards = grid.querySelectorAll('.project-card:not([data-ds-anim]), .post-card:not([data-ds-anim])');
      if (!cards.length) return;
      cards.forEach((c) => (c.dataset.dsAnim = '1'));
      gsap.from(cards, {
        y: 36,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    };

    const gridObserver = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        if (m.addedNodes.length) animateDynamicGrid(m.target);
      });
    });

    ['projects-grid', 'image-prompts-grid', 'video-prompts-grid', 'all-posts-grid'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        animateDynamicGrid(el);
        gridObserver.observe(el, { childList: true });
      }
    });
  }

  /* 4. Specular Hover-Reveal & Subtle 3D Tilt on Cards */
  if (finePointer) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.project-card, .post-card, .wf-card, .tool-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  }
  /* 5. After-Hero Infinite Projects Ticker (riksamanta.com style) */
  const tickerTrack = document.getElementById('rik-ticker-track');
  if (tickerTrack && window.AR_PORTFOLIO && Array.isArray(window.AR_PORTFOLIO.videos)) {
    const items = window.AR_PORTFOLIO.videos.slice(0, 10);
    const doubled = [...items, ...items];
    doubled.forEach((p) => {
      const card = document.createElement('a');
      card.href = `portfolio.html?cat=${encodeURIComponent(p.category || 'all')}`;
      card.className = 'rik-ticker-card';
      card.innerHTML = `
        <div class="rik-ticker-card__media">
          <img src="${p.tpath}" alt="${(p.title || '').replace(/"/g, '&quot;')}" loading="lazy" />
        </div>
        <div class="rik-ticker-card__body">
          <h3 class="rik-ticker-card__title">${p.title}</h3>
          <span class="rik-ticker-card__tag">${p.tag || p.category}</span>
        </div>
      `;
      tickerTrack.appendChild(card);
    });
  }

  /* 6. Portfolio Fullscreen YouTube Showcase (riksamanta.com style) */
  const fsStack = document.getElementById('fs-reel-stack');
  if (fsStack) {
    const ytIds = [
      'Ni15Mt7wMuI',
      'J-RxQ4KP8-M',
      'h8wL2kjwQJM',
      'V_7zyI5JSKU',
      'Jvyj9PX8QBE'
    ];
    ytIds.forEach((id, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'fs-reel-frame';
      const thumb = document.createElement('img');
      thumb.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      thumb.alt = `AR Creations Production ${idx + 1}`;
      thumb.loading = 'lazy';
      const playBtn = document.createElement('div');
      playBtn.className = 'fs-reel-play';
      playBtn.innerHTML = '<span class="fs-reel-play__btn" aria-hidden="true">&#9654;</span>';
      wrap.appendChild(thumb);
      wrap.appendChild(playBtn);
      let iframe = null;
      const startPlay = (withSound) => {
        if (iframe) return;
        iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=${withSound ? 0 : 1}&loop=1&playlist=${id}&rel=0&modestbranding=1&playsinline=1${withSound ? '&controls=1' : ''}`;
        iframe.title = `AR Creations Production ${idx + 1}`;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        wrap.appendChild(iframe);
        playBtn.style.display = 'none';
      };
      const stopPlay = () => {
        if (iframe) { iframe.remove(); iframe = null; }
        playBtn.style.display = '';
      };
      wrap.addEventListener('mouseenter', () => startPlay(false));
      wrap.addEventListener('mouseleave', stopPlay);
      wrap.addEventListener('click', () => { stopPlay(); startPlay(true); });
      fsStack.appendChild(wrap);
    });

    if (window.gsap && window.ScrollTrigger) {
      const gsap = window.gsap;
      gsap.utils.toArray('.fs-reel-frame').forEach((frame) => {
        gsap.from(frame, {
          y: 40,
          scale: 0.97,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: frame,
            start: 'top 88%',
            once: true
          }
        });
      });
    }
  }

  /* 7. Scroll-to-Bottom -> Silent Auto-Open Next Page (Disabled inside folders) */
  const path = window.location.pathname.toLowerCase();
  let nextPage = null;
  if (path.endsWith('/blog/') || path.endsWith('/blog/index.html')) {
    nextPage = { url: '../index.html' };
  } else if (path.endsWith('/fashion-campaigns.html')) {
    nextPage = { url: 'blog/index.html' };
  } else if (path.endsWith('/portfolio.html')) {
    nextPage = { url: 'fashion-campaigns.html' };
  } else if (!path.endsWith('/about.html') && !path.endsWith('/privacy-policy.html') && !path.endsWith('/terms.html')) {
    nextPage = { url: 'portfolio.html' };
  }

  if (nextPage) {
    const pulse = document.createElement('div');
    pulse.className = 'next-page-pulse';
    pulse.setAttribute('aria-hidden', 'true');
    pulse.innerHTML = '<div class="next-page-pulse__line"></div>';
    document.body.appendChild(pulse);

    let nextTimer = null;
    let navigating = false;

    const checkBottom = () => {
      if (navigating || window.__DISABLE_GLOBAL_NEXT_PAGE) {
        pulse.classList.remove('is-active');
        return;
      }
      const docHeight = document.documentElement.scrollHeight;
      const atBottom = window.innerHeight + window.scrollY >= docHeight - 10;
      if (atBottom && docHeight > window.innerHeight + 120) {
        if (!nextTimer) {
          pulse.classList.add('is-active');
          nextTimer = setTimeout(() => {
            if (window.__DISABLE_GLOBAL_NEXT_PAGE) {
              pulse.classList.remove('is-active');
              return;
            }
            navigating = true;
            curtain.classList.add('is-entering');
            setTimeout(() => {
              window.location.href = nextPage.url;
            }, 420);
          }, 700);
        }
      } else if (nextTimer) {
        clearTimeout(nextTimer);
        nextTimer = null;
        pulse.classList.remove('is-active');
      }
    };

    window.addEventListener('scroll', checkBottom, { passive: true });
    if (lenis) lenis.on('scroll', checkBottom);
  }
})();
