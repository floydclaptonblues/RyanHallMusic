(() => {
  // The interactive feature above the grid replaces the separate legacy video listing.
  const catalog = window.RYAN_CATALOG.videos.filter((item) => item.slug !== 'the-deep-end-of-time');
  const grid = document.getElementById('video-grid');
  const dialog = document.getElementById('video-dialog');
  const video = document.getElementById('dialog-video');
  const dialogTitle = document.getElementById('dialog-title');
  const close = document.getElementById('dialog-close');
  const warning = document.getElementById('video-flash-warning');
  const confirmPlay = document.getElementById('video-confirm-play');
  let pendingItem = null;

  const posterMarkup = (item) => item.poster
    ? `<img src="${item.poster}" alt="" loading="lazy">`
    : `<video class="video-thumb" src="${item.file}#t=1" muted playsinline preload="metadata" aria-hidden="true"></video>`;

  const detailsMarkup = (item) => {
    const lines = [item.personnel, item.production, item.thanks].filter(Boolean);
    if (!lines.length) return '';
    return `<div class="video-details">${lines.map((line) => `<p>${line}</p>`).join('')}</div>`;
  };

  grid.innerHTML = catalog.map((item, index) => `
    <article class="video-card glass-panel${item.featured ? ' video-card--wide' : ''}">
      <button type="button" data-video="${index}" aria-label="${item.flashWarning ? 'Flash warning — view playback warning for' : 'Play'} ${item.title}">
        <div class="video-poster">${posterMarkup(item)}</div>
        <div class="video-copy">
          <h2>${item.title}</h2>
          <p class="subtitle">${item.subtitle || '&nbsp;'}</p>
          <p class="meta">${item.duration}</p>
          ${item.flashWarning ? '<p class="flash-warning-label">FLASH WARNING: Contains flashing lights and rapid imagery. Review warning before playback.</p>' : ''}
          ${detailsMarkup(item)}
        </div>
      </button>
    </article>`).join('');

  function shut() {
    pendingItem = null;
    video.pause();
    video.removeAttribute('src');
    video.load();
    dialog.close();
  }

  function playItem(item) {
    video.hidden = false;
    video.src = item.file;
    video.play().catch(() => {});
  }

  confirmPlay.addEventListener('click', () => {
    if (!pendingItem) return;
    playItem(pendingItem);
    pendingItem = null;
    confirmPlay.hidden = true;
    video.focus();
  });

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('[data-video]');
    if (!button) return;
    const item = catalog[Number(button.dataset.video)];
    dialogTitle.textContent = item.title;
    warning.hidden = !item.flashWarning;
    confirmPlay.hidden = !item.flashWarning;
    video.hidden = Boolean(item.flashWarning);
    pendingItem = item.flashWarning ? item : null;
    dialog.showModal();
    if (item.flashWarning) close.focus();
    else playItem(item);
  });

  close.addEventListener('click', shut);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) shut(); });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); shut(); });
})();
