/* ==========================================================================
   AR Creations — Simple Blog & Prompts Engine
   ========================================================================== */
(function () {
  const data = window.BLOG_DATA || { posts: [] };
  const posts = data.posts || [];
  let currentPostIndex = -1;

  const els = {
    allGrid: document.getElementById('all-posts-grid'),
    modal: document.getElementById('reader-modal'),
    readerCat: document.getElementById('reader-cat'),
    readerTitle: document.getElementById('reader-title'),
    readerHeroImg: document.getElementById('reader-hero-img'),
    readerBody: document.getElementById('reader-body'),
    readerScroll: document.getElementById('reader-scroll'),
    readerClose: document.getElementById('reader-close'),
    readerPrev: document.getElementById('reader-prev'),
    readerNext: document.getElementById('reader-next')
  };

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy') ? resolve() : reject();
      } catch (e) {
        reject(e);
      }
      ta.remove();
    });
  }

  function attachCopyButtons(root = document) {
    root.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.copy-prompt-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-prompt-btn';
      btn.textContent = 'Copy Prompt';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const clone = pre.cloneNode(true);
        const existing = clone.querySelector('.copy-prompt-btn');
        if (existing) existing.remove();
        copyText(clone.innerText.trim()).then(() => {
          btn.textContent = 'Copied \u2713';
          btn.classList.add('is-copied');
          setTimeout(() => {
            btn.textContent = 'Copy Prompt';
            btn.classList.remove('is-copied');
          }, 1800);
        });
      });
      pre.appendChild(btn);
    });
  }

  function createPostCard(post) {
    const card = document.createElement('article');
    card.className = 'post-card';
    const catLabel = (post.categoryNames && post.categoryNames[0]) || 'Blog';
    const thumbHtml = post.image
      ? `<img src="${post.image}" alt="${post.title.replace(/"/g, '&quot;')}" loading="lazy">`
      : `<div class="post-card__fallback">${catLabel.toUpperCase()}</div>`;
    const promptPill = post.promptCount > 0
      ? `<span class="post-card__prompts">${post.promptCount} Prompt${post.promptCount > 1 ? 's' : ''}</span>`
      : '';

    card.innerHTML = `
      <div class="post-card__thumb">
        ${thumbHtml}
        <span class="post-card__cat">${catLabel}</span>
        ${promptPill}
      </div>
      <div class="post-card__body">
        <div class="post-card__meta">
          <span>${post.date}</span>
          <span>${(post.tagNames || []).slice(0, 2).join(' \u2022 ')}</span>
        </div>
        <h2 class="post-card__title">${post.title}</h2>
        <p class="post-card__excerpt">${post.excerpt}</p>
        <div class="post-card__foot">
          ${post.promptCount > 0 ? 'Read & Copy Prompt \u2197' : 'Read Article \u2197'}
        </div>
      </div>
    `;
    card.addEventListener('click', () => openPostBySlug(post.slug));
    return card;
  }

  function renderAllPosts() {
    if (!els.allGrid) return;
    els.allGrid.innerHTML = '';
    posts.forEach((p) => els.allGrid.appendChild(createPostCard(p)));
  }

  function openPostBySlug(slug) {
    const idx = posts.findIndex((p) => p.slug === slug);
    if (idx === -1) return;
    currentPostIndex = idx;
    const post = posts[idx];

    els.readerCat.textContent = (post.categoryNames && post.categoryNames[0]) || 'Blog';
    els.readerTitle.textContent = post.title;

    if (post.image) {
      els.readerHeroImg.src = post.image;
      els.readerHeroImg.alt = post.title;
      els.readerHeroImg.hidden = false;
    } else {
      els.readerHeroImg.hidden = true;
    }

    els.readerBody.innerHTML = post.content;
    els.readerBody.querySelectorAll('a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href.includes('dhizign.com/work-with-me')) {
        a.setAttribute('href', '../index.html#contact');
      } else if (href.includes('dhizign.com/blog')) {
        a.setAttribute('href', '#');
        a.addEventListener('click', (e) => { e.preventDefault(); closeReader(); });
      } else if (href.startsWith('http')) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });

    attachCopyButtons(els.readerBody);
    els.readerScroll.scrollTop = 0;
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const url = new URL(window.location);
    url.searchParams.set('post', post.slug);
    history.replaceState({}, '', url);
  }

  function closeReader() {
    els.modal.hidden = true;
    document.body.style.overflow = '';
    const url = new URL(window.location);
    url.searchParams.delete('post');
    history.replaceState({}, '', url);
  }

  if (els.readerClose) els.readerClose.addEventListener('click', closeReader);
  if (els.modal) {
    els.modal.addEventListener('click', (e) => {
      if (e.target === els.modal) closeReader();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && els.modal && !els.modal.hidden) closeReader();
  });

  if (els.readerPrev) {
    els.readerPrev.addEventListener('click', () => {
      if (!posts.length) return;
      openPostBySlug(posts[(currentPostIndex - 1 + posts.length) % posts.length].slug);
    });
  }

  if (els.readerNext) {
    els.readerNext.addEventListener('click', () => {
      if (!posts.length) return;
      openPostBySlug(posts[(currentPostIndex + 1) % posts.length].slug);
    });
  }

  renderAllPosts();

  const initialSlug = new URLSearchParams(window.location.search).get('post');
  if (initialSlug) openPostBySlug(initialSlug);
})();
