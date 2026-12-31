(() => {
  'use strict';

  const DATA_URL = './videos.json';
  const BATCH_SIZE = 8;
  const CATEGORY_LABELS = {
    motion: 'Motion Design',
    walkthrough: 'Walkthrough',
    'ai-ad': 'AI Ad'
  };

  function driveFileId(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value.trim());
      if (url.protocol !== 'https:' || !['drive.google.com', 'www.drive.google.com'].includes(url.hostname)) return '';
      const pathMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = pathMatch?.[1] || url.searchParams.get('id') || '';
      return /^[a-zA-Z0-9_-]{10,}$/.test(id) ? id : '';
    } catch (_) {
      return '';
    }
  }

  function safePoster(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const url = new URL(value.trim(), window.location.href);
      if (url.protocol !== 'https:' && url.origin !== window.location.origin) return '';
      return url.href;
    } catch (_) { return ''; }
  }

  function categoryLabel(category) {
    return CATEGORY_LABELS[category] || 'Motion Design';
  }

  function make(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function createModal() {
    let modal = document.getElementById('drive-video-modal');
    if (modal) return modal;
    modal = make('div', 'drive-modal');
    modal.id = 'drive-video-modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = '<div class="drive-modal__backdrop" data-close-modal></div><section class="drive-modal__panel" role="dialog" aria-modal="true" aria-labelledby="drive-modal-title"><header class="drive-modal__bar"><div class="drive-modal__heading"><span class="drive-modal__eyebrow">GOOGLE DRIVE PREVIEW</span><h2 id="drive-modal-title">Video preview</h2></div><button class="drive-modal__close" type="button" aria-label="Close video" data-close-modal>×</button></header><div class="drive-modal__screen"><iframe title="Google Drive video preview" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></section>';
    document.body.appendChild(modal);
    modal.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
    return modal;
  }

  function openModal(video) {
    const id = driveFileId(video.driveUrl);
    if (!id) return;
    const modal = createModal();
    modal.querySelector('#drive-modal-title').textContent = video.title;
    const iframe = modal.querySelector('iframe');
    iframe.src = `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('video-modal-open');
    modal.querySelector('.drive-modal__close').focus();
  }

  function closeModal() {
    const modal = document.getElementById('drive-video-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    const iframe = modal.querySelector('iframe');
    iframe.src = 'about:blank';
    document.body.classList.remove('video-modal-open');
  }

  function createVideoCard(video, big = false) {
    const card = make('div', `card reveal tilt${big ? ' big' : ''}`);
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.dataset.videoCard = video.id;
    card.setAttribute('aria-label', `Play ${video.title}`);

    const thumb = make('div', 'thumb');
    const posterUrl = safePoster(video.poster) || `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveFileId(video.driveUrl))}&sz=w1600`;
    const img = make('img');
    img.alt = `${video.title} video thumbnail`;
    img.loading = 'lazy';
    img.referrerPolicy = 'no-referrer';
    img.src = posterUrl;
    img.onerror = () => img.remove();
    thumb.appendChild(img);


    const play = make('span', 'play');
play.setAttribute('aria-hidden', 'true');

const drive = make('span', 'drive-pill');
drive.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24"
         aria-hidden="true">
        <use href="#i-drive"></use>
    </svg>
    <span>DRIVE</span>
`;
const meta = make('div', 'meta');
const text = make('div');
text.appendChild(make('h3', '', video.title));
    if (video.description) text.appendChild(make('p', '', video.description));
    meta.appendChild(text);
    meta.appendChild(make('span', 'chip', categoryLabel(video.category)));
    card.append(thumb, drive, play, meta);
    card.addEventListener('click', () => openModal(video));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModal(video);
      }
    });
    return card;
  }

  function createSeeMoreCard() {
    const card = make('a', 'card see-more-card reveal tilt');
    card.href = 'videos.html';
    card.setAttribute('aria-label', 'See more videos');
    const thumb = make('div', 'thumb');
    const arrow = make('span', 'see-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
    const meta = make('div', 'meta');
    const words = make('div');
    words.appendChild(make('h3', '', 'More work. More motion.'));
    words.appendChild(make('p', '', 'Explore the full video collection, from motion design to walkthroughs and AI ads.'));
    meta.append(words, make('span', 'chip o', 'See more'));
    thumb.appendChild(arrow);
    card.append(thumb, meta);
    return card;
  }

  function addRevealBehaviour(root) {
    const items = root.querySelectorAll('.reveal:not(.in)');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.08 });
    items.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 0.06}s`;
      observer.observe(el);
    });
  }

  function addTiltBehaviour(root) {
    if (window.matchMedia('(hover:none)').matches) return;
    root.querySelectorAll('.tilt:not([data-tilt-ready])').forEach(card => {
      card.dataset.tiltReady = '1';
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1200px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  function publishedVideos(data) {
    const list = Array.isArray(data?.videos) ? data.videos : [];
    return list.filter(video => video && typeof video.title === 'string' && driveFileId(video.driveUrl));
  }

  function renderHome(data) {
    const grid = document.querySelector('[data-home-work]');
    if (!grid) return;
    grid.replaceChildren();
    const videos = publishedVideos(data);
    const featuredId = data?.home?.featuredId;
    const secondaryId = data?.home?.secondaryId;
    const featured = videos.find(video => video.id === featuredId);
    const secondary = videos.find(video => video.id === secondaryId && video.id !== featured?.id);
    if (featured) grid.appendChild(createVideoCard(featured, true));
    if (secondary) grid.appendChild(createVideoCard(secondary));
    if (!featured && !secondary) {
      const empty = make('div', 'work-empty', 'New video previews are being added. Check the full collection for the latest work.');
      grid.appendChild(empty);
    }
    grid.appendChild(createSeeMoreCard());
    addRevealBehaviour(grid);
    addTiltBehaviour(grid);
  }

  function renderGallery(data) {
    const gallery = document.querySelector('[data-video-gallery]');
    if (!gallery) return;
    const grid = gallery.querySelector('[data-gallery-grid]');
    const empty = gallery.querySelector('[data-gallery-empty]');
    const counter = gallery.querySelector('[data-gallery-count]');
    const sentinel = gallery.querySelector('[data-gallery-sentinel]');
    const filters = [...gallery.querySelectorAll('[data-filter]')];
    const videos = publishedVideos(data);
    let activeFilter = 'all';
    let visible = 0;
    let current = [];

    function makeBatch() {
      const batch = current.slice(visible, visible + BATCH_SIZE);
      batch.forEach(video => grid.appendChild(createVideoCard(video)));
      visible += batch.length;
      counter.textContent = current.length ? `Showing ${visible} of ${current.length} videos` : '0 videos';
      if (visible >= current.length && observer) observer.disconnect();
      addRevealBehaviour(grid);
      addTiltBehaviour(grid);
    }

    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting) && visible < current.length) makeBatch();
    }, { rootMargin: '500px 0px' }) : null;

    function applyFilter(filter) {
      activeFilter = filter;
      current = filter === 'all' ? videos : videos.filter(video => video.category === filter);
      current = [...current];
      visible = 0;
      grid.replaceChildren();
      empty.hidden = current.length > 0;
      if (!current.length) {
        empty.textContent = videos.length ? 'No videos in this category yet.' : 'The video collection is being prepared. New Google Drive videos will appear here.';
      }
      filters.forEach(button => {
        const selected = button.dataset.filter === activeFilter;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      if (observer) { observer.disconnect(); observer.observe(sentinel); }
      if (current.length) makeBatch();
    }

    filters.forEach(button => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
    applyFilter('all');
  }

  async function init() {
    try {
      const response = await fetch(DATA_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load videos.json (${response.status})`);
      const data = await response.json();
      renderHome(data);
      renderGallery(data);
    } catch (error) {
      console.error('Portfolio video data error:', error);
      const home = document.querySelector('[data-home-work]');
      if (home) home.innerHTML = '<div class="work-empty">Video previews could not load. Please check that videos.json is present in the site root.</div>';
      const empty = document.querySelector('[data-gallery-empty]');
      if (empty) { empty.hidden = false; empty.textContent = 'Video previews could not load. Please check videos.json.'; }
    }
  }

  init();
})();
