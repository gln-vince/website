'use strict';
(() => {
  const frames = [...document.querySelectorAll('.home-photo')];
  const selection = document.getElementById('home-selection');
  if (frames.length !== 3 || !selection) return;

  const photos = [...new Map([...selection.content.querySelectorAll('img')]
    .map(image => [image.getAttribute('src'), { src: image.getAttribute('src'), alt: image.alt }])).values()];
  if (photos.length < 3) return;

  let cursor = 0;
  let prepared = null;
  let preparing = false;
  frames.forEach((frame, index) => {
    const image = frame.querySelector('img');
    image.src = photos[index].src;
    image.alt = photos[index].alt;
  });
  if (photos.length === 3) return;

  function load(photo) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.alt = photo.alt;
      image.onload = async () => {
        try { await image.decode(); } catch (_) {}
        resolve(image);
      };
      image.onerror = reject;
      image.src = photo.src;
    });
  }

  async function prepare() {
    preparing = true;
    cursor = (cursor + 3) % photos.length;
    const batch = frames.map((_, index) => photos[(cursor + index) % photos.length]);
    try {
      prepared = await Promise.all(batch.map(load));
    } catch (_) {
      prepared = null;
    } finally {
      preparing = false;
    }
  }

  prepare();
  window.setInterval(() => {
    if (document.hidden || !document.documentElement.classList.contains('site-ready')) return;
    if (prepared) {
      frames.forEach((frame, index) => frame.replaceChildren(prepared[index]));
      prepared = null;
      prepare();
    } else if (!preparing) {
      prepare();
    }
  }, 1200);
})();
