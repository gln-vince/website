'use strict';

const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

(function initSiteLoader() {
  const loader = $('#site-loader');
  if (document.documentElement.classList.contains('site-visited')) {
    loader?.remove();
    document.documentElement.classList.add('site-ready');

    return;
  }
  if (!loader) {
    document.documentElement.classList.add('site-ready');

    return;
  }

  const startedAt = performance.now();
  let finished = false;
  let minimumTimer;
  const icon = $('.site-loader__icon', loader);
  function showLogo() {
    if (!icon || !icon.naturalWidth) return;
    loader.style.setProperty('--loader-mark', `url("${icon.currentSrc || icon.src}")`);
    loader.classList.add('has-active-mark');
  }
  if (icon?.complete) showLogo();
  else icon?.addEventListener('load', showLogo, { once: true });

  function hideLoader() {
    if (finished) return;
    finished = true;
    window.clearTimeout(minimumTimer);
    loader.classList.add('is-leaving');
    window.setTimeout(() => {
      loader.remove();
      document.documentElement.classList.add('site-ready');

    }, 300);
  }

  function pageLoaded() {
    const remaining = 850 - (performance.now() - startedAt);
    minimumTimer = window.setTimeout(hideLoader, Math.max(0, remaining));
  }

  if (document.readyState === 'complete') pageLoaded();
  else window.addEventListener('load', pageLoaded, { once: true });
})();

const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

(function initNav() {
  const nav = $('#nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

(function initMobileMenu() {
  const toggle = $('#navToggle');
  const menu   = $('#mobileMenu');
  if (!toggle || !menu) return;
  let open = false;
  menu.inert = true;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'mobileMenu');

  function setOpen(state) {
    open = state;
    menu.classList.toggle('open', open);
    menu.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    const [s0, s1] = $$('span', toggle);
    s0.style.transform = open ? 'rotate(45deg) translate(5px, 5px)'  : '';
    s1.style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
  }

  toggle.addEventListener('click', () => setOpen(!open));
  $$('.mobile-menu__link', menu).forEach(l => l.addEventListener('click', () => setOpen(false)));
})();

(function initReveal() {
  const elements = $$('.reveal-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  elements.forEach(el => observer.observe(el));
})();

(function initPhotoArrangements() {
  const grid = $('#workGrid');
  const work = grid?.closest('.work');
  if (!grid || !work) return;

  const controls = document.createElement('nav');
  controls.className = 'work-view-switch';
  controls.setAttribute('aria-label', 'Photo arrangement');
  controls.innerHTML = '<button type="button" data-arrangement="grid" aria-pressed="true" aria-label="Grid" title="Grid"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="6" height="7"/><rect x="15" y="3" width="6" height="7"/><rect x="3" y="14" width="6" height="7"/><rect x="15" y="14" width="6" height="7"/></svg></button>' +
    '<button type="button" data-arrangement="wall" aria-pressed="false" aria-label="Wall" title="Wall"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="7" height="9" transform="rotate(-8 5.5 9.5)"/><rect x="14" y="2" width="6" height="8" transform="rotate(8 17 6)"/><rect x="12" y="14" width="8" height="9" transform="rotate(-5 16 18.5)"/></svg></button>';
  work.appendChild(controls);
  let workVisible = false;
  let footerVisible = false;
  const footer = $('.footer');
  function updateControlsVisibility() {
    const bounds = footer?.getBoundingClientRect();
    footerVisible = Boolean(bounds && bounds.height > 0 && bounds.top < window.innerHeight && bounds.bottom > 0);
    const visible = workVisible && !footerVisible;
    controls.classList.toggle('is-visible', visible);
    controls.inert = !visible;
  }
  new IntersectionObserver(([entry]) => {
    workVisible = entry.isIntersecting;
    updateControlsVisibility();
  }, { rootMargin: '-12% 0px -12% 0px' }).observe(work);
  if (footer) {
    new IntersectionObserver(([entry]) => {
      footerVisible = entry.isIntersecting;
      updateControlsVisibility();
    }).observe(footer);
  }

  window.addEventListener('scroll', updateControlsVisibility, { passive: true });
  window.addEventListener('resize', updateControlsVisibility, { passive: true });

  const buttons = $$('[data-arrangement]', controls);
  const getItems = () => $$('.work__item', grid);
  const gridPhotoOrder = {
    '20260910-AGNANO': [9, 3, 11, 12, 5, 10, 1, 2, 4, 6, 8],
    '20260717-ROMA': [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    '20260323-EBOLI': [5, 6, 7, 8, 9, 10, 4, 3, 2, 1],
    '20260315-ROMA': [8, 7, 5, 2, 4, 10, 9, 3, 6, 1],
  };
  function applyGridPhotoOrder() {
    const items = getItems();
    items.forEach((item, index) => { item.style.order = String(index); });
    Object.entries(gridPhotoOrder).forEach(([group, sequence]) => {
      const members = new Map();
      items.forEach((item, index) => {
        const image = $('img.work__item-img', item);
        const source = decodeURIComponent(image?.getAttribute('src') || image?.getAttribute('data-fullsrc') || '');
        const match = source.match(new RegExp(`${group}-?(\\d+)(?:\\.[a-z0-9]+)?(?:$|[?#])`, 'i'));
        if (match) {
          const number = group === '20260717-ROMA' && /20260717-ROMA10\./i.test(source)
            ? 11
            : Number(match[1]);
          members.set(number, { item, index });
        }
      });
      const slots = [...members.values()].map(entry => entry.index).sort((a, b) => a - b);
      sequence.forEach((number, position) => {
        const entry = members.get(number);
        if (entry && slots[position] !== undefined) entry.item.style.order = String(slots[position]);
      });
    });
    groupGridByEvent(items);
  }
  function groupGridByEvent(items) {
    $$('.work-city-heading', grid).forEach(heading => heading.remove());
    const groups = new Map();
    [...items].sort((a, b) => Number(a.style.order) - Number(b.style.order)).forEach(item => {
      const city = item.dataset.city || '';
      const description = item.dataset.event || item.dataset.description || '';
      const image = $('img.work__item-img', item);
      const source = image?.getAttribute('data-fullsrc') || image?.getAttribute('src') || '';
      const match = (item.dataset.date || source).match(/(\d{4})[-_]?([01]\d)[-_]?([0-3]\d)/);
      const date = match ? `${match[3]}.${match[2]}.${match[1]}` : '';
      const yearMonth = match ? `${match[1]}-${match[2]}` : '';
      const monthly = Boolean(yearMonth && ((yearMonth >= '2024-09' && yearMonth <= '2025-06') || yearMonth === '2026-06'));
      const key = monthly ? `month|${match[1]}|${match[2]}` : [city, date, description].join('|');
      if (!groups.has(key)) groups.set(key, { city, date, description, monthly, photos: [] });
      groups.get(key).photos.push(item);
    });
    let order = 0;
    groups.forEach(({ city, date, description, monthly, photos }) => {
      const heading = document.createElement('h2');
      heading.className = 'work-city-heading';
      const [, month, year] = date.split('.');
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const dateLabel = month && year ? `${months[Number(month) - 1]} ${year}` : '';
      const monthlyNames = {
        'SEP 2024': 'Between Napoli and Tenerife',
        'OCT 2024': 'Milano',
        'NOV 2024': 'Napoli',
        'JUN 2025': 'Live at Stadio Diego Armando Maradona, Napoli',
        'JUN 2026': 'Napoli, studio sessions',
      };
      const fullMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const dateTitle = month && year ? `${fullMonths[Number(month) - 1]} ${year}` : '';
      let detail = monthly ? (monthlyNames[dateLabel] || '') : [description, city].filter(Boolean).join(', ');
      if (/\blive at\b/i.test(detail)) {
        const venue = (monthly ? detail.split(',').slice(0, -1).join(',') : description).replace(/^.*?\blive at\s*/i, '').trim();
        const location = monthly ? detail.split(',').at(-1).trim() : city;
        detail = [location, venue].filter(Boolean).join(', ');
      }
      if (!monthly && city.toLowerCase() === 'bari' && month === '03') detail += ' — 2 nights';
      const dateSpan = document.createElement('span');
      dateSpan.className = 'work-event-date';
      dateSpan.textContent = dateTitle;
      const detailSpan = document.createElement('span');
      detailSpan.className = 'work-event-detail';
      detailSpan.textContent = detail;
      heading.append(dateSpan, detailSpan);
      heading.style.order = String(order++);
      grid.appendChild(heading);
      photos.forEach(item => {
        item.dataset.archiveOrder = String(order);
        item.style.order = String(order++);
      });
    });
  }
  applyGridPhotoOrder();
  let arrangement = 'grid';
  let panX = 0;
  let panY = 0;
  let drag = null;
  let dragged = false;
  let suppressClickUntil = 0;
  let worldWidth = window.innerWidth;
  let worldHeight = window.innerHeight;
  let wallMotionX = 0;
  let wallMotionY = 0;
  let wallVelocityX = 0.006;
  let wallVelocityY = 0.003;
  let wallPointer = null;
  let wallMotionFrame = 0;
  let wallPointerActiveUntil = 0;
  let layoutSwitchToken = 0;

  function scatterItems(items, width, height, sizes, gap) {
    let placed = [];
    const ordered = sizes.map((size, index) => ({ ...size, index })).sort((a, b) => b.width - a.width);
    for (;;) {
      placed = [];
      let complete = true;
      for (const size of ordered) {
        let point = null;
        for (let attempt = 0; attempt < 400; attempt++) {
          const x = (Math.random() - 0.5) * Math.max(0, width - size.width);
          const y = (Math.random() - 0.5) * Math.max(0, height - size.height);
          const clear = placed.every(other =>
            Math.abs(x - other.x) >= (size.width + other.width) / 2 + gap ||
            Math.abs(y - other.y) >= (size.height + other.height) / 2 + gap
          );
          if (clear) { point = { ...size, x, y }; break; }
        }
        if (!point) { complete = false; break; }
        placed.push(point);
      }
      if (complete) break;
      width *= 1.08;
      height *= 1.08;
    }
    placed.forEach(point => {
      items[point.index].dataset.scatterX = point.x.toFixed(1);
      items[point.index].dataset.scatterY = point.y.toFixed(1);
    });
    return { width, height };
  }

  function layoutWall() {
    const items = getItems();
    const mobile = window.innerWidth <= 768;
    const cardWidth = 1.3 * (mobile
      ? Math.min(150, Math.max(96, window.innerWidth * 0.28))
      : Math.min(205, Math.max(118, window.innerWidth * 0.14)));
    const gap = mobile ? 22.4 : 32;
    const sizes = items.map((item, index) => {
      const variation = ((index + 1) * 0.61803398875) % 1;
      const width = cardWidth * (0.9 + variation * 0.3);
      item.style.setProperty('--wall-card-width', width.toFixed(2) + 'px');
      return { width, height: width * 1.25 };
    });
    const headerHeight = $('#nav')?.getBoundingClientRect().height || 72;
    const safeTop = headerHeight + 24;
    const usableHeight = Math.max(1, window.innerHeight - safeTop);
    const targetArea = Math.max(1, sizes.reduce((area, size) => area + (size.width + gap) * (size.height + gap), 0)) * 1.35;
    const aspect = window.innerWidth / usableHeight;
    worldWidth = Math.max(window.innerWidth * 1.3, Math.sqrt(targetArea * aspect));
    worldHeight = Math.max(usableHeight * 1.3, Math.sqrt(targetArea / aspect));
    const bounds = scatterItems(items, worldWidth, worldHeight, sizes, gap);
    worldWidth = bounds.width;
    worldHeight = bounds.height;
    grid.style.setProperty('--wall-height', window.innerHeight + 'px');
    grid.style.setProperty('--wall-safe-top', safeTop + 'px');
    grid.style.setProperty('--wall-center-offset', (safeTop / 2) + 'px');
    panX = clampWallPan(panX, 'x');
    panY = clampWallPan(panY, 'y');
    items.forEach(item => {
      item.dataset.wallX = item.dataset.scatterX || '0';
      item.dataset.wallY = item.dataset.scatterY || '0';
      item.style.setProperty('--wall-x', item.dataset.wallX + 'px');
      item.style.setProperty('--wall-y', item.dataset.wallY + 'px');
      item.style.setProperty('--wall-arrival-delay', (Math.random() * 0.65).toFixed(3) + 's');
    });
    grid.style.setProperty('--wall-pan-x', panX + 'px');
    grid.style.setProperty('--wall-pan-y', panY + 'px');
  }

  function clampWallPan(value, axis) {
    const worldSize = axis === 'x' ? worldWidth : worldHeight;
    const viewportSize = axis === 'x' ? window.innerWidth : window.innerHeight - (parseFloat(grid.style.getPropertyValue('--wall-safe-top')) || 0);
    const limit = Math.max(0, (worldSize - viewportSize) / 2 + 24);
    return Math.max(-limit, Math.min(limit, value));
  }

  function updateWallPointer(event) {
    if (wallPointer) {
      wallVelocityX += Math.max(-12, Math.min(12, wallPointer.x - event.clientX)) * 0.02;
      wallVelocityY += Math.max(-12, Math.min(12, wallPointer.y - event.clientY)) * 0.02;
      wallVelocityX = Math.max(-0.3, Math.min(0.3, wallVelocityX));
      wallVelocityY = Math.max(-0.3, Math.min(0.3, wallVelocityY));
    }
    wallPointerActiveUntil = performance.now() + 140;
    wallPointer = { x: event.clientX, y: event.clientY };
  }

  function animateWallMotion() {
    if (arrangement !== 'wall') { wallMotionFrame = 0; return; }
    const pointerMoving = performance.now() < wallPointerActiveUntil;
    const idleSpeedX = pointerMoving ? 0 : 0.006;
    const idleSpeedY = pointerMoving ? 0 : 0.003;
    const easing = pointerMoving ? 0.12 : 0.018;
    wallVelocityX += (idleSpeedX - wallVelocityX) * easing;
    wallVelocityY += (idleSpeedY - wallVelocityY) * easing;
    wallMotionX += wallVelocityX;
    wallMotionY += wallVelocityY;
    const motionLimit = 24;
    if (wallMotionX > motionLimit || wallMotionX < -motionLimit) {
      wallMotionX = Math.max(-motionLimit, Math.min(motionLimit, wallMotionX));
      wallVelocityX *= -0.2;
    }
    if (wallMotionY > motionLimit || wallMotionY < -motionLimit) {
      wallMotionY = Math.max(-motionLimit, Math.min(motionLimit, wallMotionY));
      wallVelocityY *= -0.2;
    }
    grid.style.setProperty('--wall-motion-x', wallMotionX.toFixed(2) + 'px');
    grid.style.setProperty('--wall-motion-y', wallMotionY.toFixed(2) + 'px');
    wallMotionFrame = requestAnimationFrame(animateWallMotion);
  }

  function setArrangement(next) {
    grid.classList.add('is-layout-reset');
    arrangement = next;
    grid.classList.toggle('flow-mode', next !== 'grid');
    grid.classList.toggle('flow-wall', next === 'wall');
    document.body.classList.toggle('wall-active', next === 'wall');
    work.classList.toggle('work--arranged', next !== 'grid');
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.arrangement === next)));
    if (next === 'grid') applyGridPhotoOrder();
    else {
      $$('.work-city-heading', grid).forEach(heading => heading.remove());
      getItems().forEach(item => item.style.removeProperty('order'));
    }
    panX = 0;
    panY = 0;
    if (next === 'wall') {
      layoutWall();
      wallPointer = null;
      if (!wallMotionFrame) wallMotionFrame = requestAnimationFrame(animateWallMotion);
    } else {
      cancelAnimationFrame(wallMotionFrame);
      wallMotionFrame = 0;
      wallPointer = null;
      wallMotionX = 0;
      wallMotionY = 0;
      grid.style.setProperty('--wall-motion-x', '0px');
      grid.style.setProperty('--wall-motion-y', '0px');
    }
    void grid.offsetWidth;
    const resetToken = ++layoutSwitchToken;
    requestAnimationFrame(() => {
      if (resetToken === layoutSwitchToken) grid.classList.remove('is-layout-reset');
    });
  }

  buttons.forEach(button => button.addEventListener('click', () => setArrangement(button.dataset.arrangement)));
  window.addEventListener('resize', () => {
    if (arrangement === 'wall') layoutWall();
  }, { passive: true });
  grid.addEventListener('pointerdown', event => {
    if (arrangement === 'grid' || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY };
    dragged = false;
    grid.classList.add('is-panning');
  });
  grid.addEventListener('pointermove', event => {
    if (arrangement === 'wall' && !drag) updateWallPointer(event);
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!dragged && Math.abs(event.clientX - drag.startX) + Math.abs(event.clientY - drag.startY) > 7) {
      dragged = true;
      grid.setPointerCapture(event.pointerId);
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (arrangement === 'wall') {
      panX = clampWallPan(panX + dx, 'x');
      panY = clampWallPan(panY + dy, 'y');
      grid.style.setProperty('--wall-pan-x', panX + 'px');
      grid.style.setProperty('--wall-pan-y', panY + 'px');
    }
    if (arrangement === 'wall') wallPointer = { x: event.clientX, y: event.clientY };
  });
  const endPan = event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (dragged) suppressClickUntil = Date.now() + 350;
    drag = null;
    grid.classList.remove('is-panning');
  };
  grid.addEventListener('pointerup', endPan);
  grid.addEventListener('pointercancel', endPan);
  grid.addEventListener('pointerleave', () => { wallPointer = null; });
  grid.addEventListener('click', event => {
    if (Date.now() < suppressClickUntil) { event.preventDefault(); event.stopPropagation(); }
  }, true);
  grid.addEventListener('wheel', event => {
    if (arrangement !== 'wall') return;
    event.preventDefault();
    if (arrangement === 'wall') {
      panX = clampWallPan(panX - event.deltaX, 'x');
      panY = clampWallPan(panY - event.deltaY, 'y');
      grid.style.setProperty('--wall-pan-x', panX + 'px');
      grid.style.setProperty('--wall-pan-y', panY + 'px');
    }
  }, { passive: false });
})();

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href') || a.dataset.destination;
    const target = href && href.length > 1 ? document.getElementById(href.slice(1)) : null;
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

(function initPhotoViewer() {
  const grid = $('#workGrid');
  if (!grid) return;

  const lightbox = document.createElement('dialog');
  lightbox.className = 'work-lightbox';
  lightbox.setAttribute('aria-label', 'Image preview');

  const lightboxStage = document.createElement('div');
  lightboxStage.className = 'work-lightbox__stage';

  const lightboxImage = document.createElement('img');
  lightboxImage.className = 'work-lightbox__image';

  const lightboxMeta = document.createElement('p');
  lightboxMeta.className = 'work__date-counter work-lightbox__meta';
  lightboxMeta.hidden = true;

  const lightboxCaption = document.createElement('p');
  lightboxCaption.className = 'work-lightbox__caption';

  const previousButton = document.createElement('button');
  previousButton.className = 'work-lightbox__nav work-lightbox__nav--previous';
  previousButton.type = 'button';
  previousButton.setAttribute('aria-label', 'Previous photo');
  previousButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';

  const nextButton = document.createElement('button');
  nextButton.className = 'work-lightbox__nav work-lightbox__nav--next';
  nextButton.type = 'button';
  nextButton.setAttribute('aria-label', 'Next photo');
  nextButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';

  const closeButton = document.createElement('button');
  closeButton.className = 'work-lightbox__close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close image');
  closeButton.textContent = '×';

  lightboxStage.appendChild(lightboxImage);
  lightboxStage.appendChild(lightboxMeta);
  lightboxStage.appendChild(lightboxCaption);
  lightbox.append(closeButton, previousButton, nextButton, lightboxStage);
  document.body.appendChild(lightbox);
  let currentImageIndex = 0;

  function orderedThumbnails() {
    return $$('.work__item-link img.work__item-img', grid)
      .map((image, index) => ({ image, order: Number(image.closest('.work__item').dataset.archiveOrder ?? index) }))
      .sort((a, b) => a.order - b.order)
      .map(entry => entry.image);
  }

  function showImage(index, originThumbnail = null) {
    const thumbnails = orderedThumbnails();
    if (!thumbnails.length || index < 0 || index >= thumbnails.length) return;

    lightboxImage.onload = null;
    currentImageIndex = index;
    const thumbnail = thumbnails[currentImageIndex];
    const isOpening = !lightbox.open;
    const article = thumbnail.closest('.work__item');
    const date = photoDate(article);
    const dateLabel = date
      ? new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(date).toUpperCase()
      : '';
    const title = article.dataset.city || '';

    lightboxImage.src = thumbnail.dataset.fullsrc || thumbnail.currentSrc || thumbnail.src;
    lightboxImage.alt = thumbnail.alt || '';
    lightboxMeta.textContent = [dateLabel, title].filter(Boolean).join(' - ');
    lightboxMeta.hidden = !lightboxMeta.textContent;
    lightboxCaption.textContent = article?.dataset.description || '';
    lightboxCaption.hidden = !lightboxCaption.textContent;
    previousButton.hidden = currentImageIndex === 0;
    nextButton.hidden = currentImageIndex === thumbnails.length - 1;
    previousButton.disabled = previousButton.hidden;
    nextButton.disabled = nextButton.hidden;

    if (isOpening) {
      lightbox.showModal();
      requestAnimationFrame(() => lightbox.classList.add('is-visible'));
    }

    const animateImage = () => {
      if (!lightbox.open) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      requestAnimationFrame(() => {
        if (isOpening && originThumbnail?.isConnected) {
          const from = originThumbnail.getBoundingClientRect();
          const to = lightboxImage.getBoundingClientRect();
          if (to.width && to.height) {
            lightboxImage.animate([
              {
                transformOrigin: 'top left',
                transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
              },
              { transformOrigin: 'top left', transform: 'translate(0, 0) scale(1, 1)' },
            ], { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
          }
        }
      });
    };

    if (lightboxImage.complete && lightboxImage.naturalWidth) animateImage();
    else lightboxImage.onload = animateImage;
  }

  grid.addEventListener('click', (event) => {
    const link = event.target.closest('.work__item-link');
    if (!link) return;

    const thumbnail = link.querySelector('img.work__item-img');
    if (!thumbnail) return;

    event.preventDefault();
    showImage(orderedThumbnails().indexOf(thumbnail), thumbnail);
  });

  previousButton.addEventListener('click', () => showImage(currentImageIndex - 1));
  nextButton.addEventListener('click', () => showImage(currentImageIndex + 1));
  document.addEventListener('keydown', (event) => {
    if (!lightbox.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showImage(currentImageIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(currentImageIndex + 1);
    }
  });

  closeButton.addEventListener('click', () => lightbox.close());
  lightboxStage.addEventListener('click', (event) => {
    if (event.target === lightboxStage) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    lightbox.classList.remove('is-visible');
    lightboxImage.getAnimations().forEach(animation => animation.cancel());
    lightboxImage.onload = null;
    lightboxImage.removeAttribute('src');
  });

  function photoDate(article) {
    const image = $('img.work__item-img', article);
    const filePath = image?.currentSrc || image?.src || '';
    const match = (article.dataset.date || '').match(/(\d{4})[-_]?([01]\d)(?:[-_]?([0-3]\d))?/) ||
      filePath.match(/(\d{4})[-_]?([01]\d)[-_]?([0-3]\d)/);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (month < 1 || month > 12) return null;
    return new Date(year, month - 1, Number(match[3]) || 1);
  }

  function initPhotoMetadata() {
    const items = $$('.work__item', grid);
    items.forEach((article, index) => {
      const image = $('img.work__item-img', article);
      if (image) {
        image.loading = index < 18 ? 'eager' : 'lazy';
        image.decoding = 'async';
        if (index < 5) image.fetchPriority = 'high';
        const revealImage = () => image.classList.add('is-loaded');
        if (image.complete && image.naturalWidth > 0) revealImage();
        else image.addEventListener('load', revealImage, { once: true });
      }
    });

  }

  initPhotoMetadata();
})();

(function initSlowerPageScroll() {
  const desktop = window.matchMedia('(hover: hover) and (pointer: fine)');
  window.addEventListener('wheel', event => {
    if (!desktop.matches || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY) return;
    if (document.body.classList.contains('wall-active') || document.querySelector('dialog[open], .mobile-menu.open')) return;
    const root = document.scrollingElement;
    if (!root || root.scrollHeight <= root.clientHeight) return;
    let node = event.target instanceof Element ? event.target : null;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight) return;
      node = node.parentElement;
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    event.preventDefault();
    window.scrollBy({ top: event.deltaY * unit * 0.65, behavior: 'instant' });
  }, { passive: false });
})();
