(function () {
  const root = document.getElementById('ppt-root');
  const stage = document.getElementById('ppt-stage');
  if (!root || !stage) return;

  const canvasWidth = Number(root.dataset.width || '1280');
  const canvasHeight = Number(root.dataset.height || '720');
  const slides = Array.from(stage.querySelectorAll<HTMLElement>('.ppt-slide'));
  const total = slides.length;
  if (total === 0) return;

  const counterEl = document.getElementById('ppt-counter');
  const progressBar = document.getElementById('ppt-progress-bar');
  const prevBtn = document.getElementById('ppt-prev-btn');
  const nextBtn = document.getElementById('ppt-next-btn');
  const overviewBtn = document.getElementById('ppt-overview-btn');
  const notesBtn = document.getElementById('ppt-notes-btn');
  const fullscreenBtn = document.getElementById('ppt-fullscreen-btn');
  const notesDrawer = document.getElementById('ppt-notes-drawer');
  const notesContent = document.getElementById('ppt-notes-content');
  const notesClose = document.getElementById('ppt-notes-close');
  const overviewModal = document.getElementById('ppt-overview');
  const overviewGrid = document.getElementById('ppt-overview-grid');

  let currentIndex = 0;
  let overviewBuilt = false;

  function updateScale(): void {
    const scale = Math.min(
      window.innerWidth / canvasWidth,
      window.innerHeight / canvasHeight,
    );
    stage!.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  function parseHashIndex(): number {
    const raw = window.location.hash.replace(/^#/, '');
    const num = Number.parseInt(raw, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= total) {
      return num - 1;
    }
    return 0;
  }

  function updateNotes(): void {
    if (!notesContent) return;
    const active = slides[currentIndex];
    const noteText = active?.dataset.notes?.trim();
    notesContent.textContent = noteText || '（当前页暂无演讲者备注）';
  }

  function goTo(index: number, syncHash = true): void {
    const clamped = Math.max(0, Math.min(total - 1, index));
    currentIndex = clamped;

    slides.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === clamped);
      el.classList.toggle('is-prev', idx < clamped);
      el.classList.toggle('is-next', idx > clamped);
      el.setAttribute('aria-hidden', idx === clamped ? 'false' : 'true');
    });

    if (counterEl) {
      counterEl.textContent = `${clamped + 1} / ${total}`;
    }
    if (progressBar) {
      const pct = ((clamped + 1) / total) * 100;
      progressBar.style.width = `${pct}%`;
    }
    if (syncHash) {
      const targetHash = `#${clamped + 1}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }

    updateNotes();

    if (overviewGrid) {
      const thumbs = overviewGrid.querySelectorAll<HTMLElement>('.ppt-thumb-card');
      thumbs.forEach((card, idx) => {
        card.classList.toggle('is-current', idx === clamped);
      });
    }
  }

  function buildOverview(): void {
    if (!overviewGrid || overviewBuilt) return;
    overviewBuilt = true;
    const thumbScale = 240 / canvasWidth;

    slides.forEach((slide, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ppt-thumb-card';
      if (idx === currentIndex) card.classList.add('is-current');

      const preview = document.createElement('div');
      preview.className = 'ppt-thumb-preview';
      preview.style.height = `${Math.round(canvasHeight * thumbScale)}px`;

      const clone = slide.cloneNode(true) as HTMLElement;
      clone.classList.add('is-active');
      clone.style.width = `${canvasWidth}px`;
      clone.style.height = `${canvasHeight}px`;
      clone.style.transform = `scale(${thumbScale})`;
      clone.style.transformOrigin = 'top left';
      clone.style.position = 'absolute';
      clone.style.top = '0';
      clone.style.left = '0';
      clone.style.pointerEvents = 'none';
      clone.style.opacity = '1';

      preview.appendChild(clone);

      const meta = document.createElement('div');
      meta.className = 'ppt-thumb-meta';
      const title = slide.dataset.title || `第 ${idx + 1} 页`;
      meta.textContent = `${idx + 1}. ${title}`;

      card.appendChild(preview);
      card.appendChild(meta);
      card.addEventListener('click', () => {
        goTo(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(card);
    });
  }

  function toggleOverview(force?: boolean): void {
    if (!overviewModal) return;
    const shouldShow =
      typeof force === 'boolean' ? force : overviewModal.hasAttribute('hidden');
    if (shouldShow) {
      buildOverview();
      overviewModal.removeAttribute('hidden');
    } else {
      overviewModal.setAttribute('hidden', '');
    }
  }

  function toggleNotes(force?: boolean): void {
    if (!notesDrawer) return;
    const shouldShow =
      typeof force === 'boolean' ? force : notesDrawer.hasAttribute('hidden');
    if (shouldShow) {
      updateNotes();
      notesDrawer.removeAttribute('hidden');
    } else {
      notesDrawer.setAttribute('hidden', '');
    }
  }

  function toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  window.addEventListener('resize', updateScale);
  window.addEventListener('hashchange', () => goTo(parseHashIndex(), false));

  document.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      if (overviewModal && !overviewModal.hasAttribute('hidden')) {
        toggleOverview(false);
        return;
      }
      if (notesDrawer && !notesDrawer.hasAttribute('hidden')) {
        toggleNotes(false);
        return;
      }
    }

    if (e.key === 'g' || e.key === 'G') {
      e.preventDefault();
      toggleOverview();
      return;
    }
    if (e.key === 'n' || e.key === 'N') {
      e.preventDefault();
      toggleNotes();
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }

    if (
      e.key === 'ArrowRight' ||
      e.key === 'ArrowDown' ||
      e.key === 'PageDown' ||
      e.key === ' '
    ) {
      e.preventDefault();
      goTo(currentIndex + 1);
    } else if (
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowUp' ||
      e.key === 'PageUp'
    ) {
      e.preventDefault();
      goTo(currentIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    }
  });

  // Touch swipe navigation
  let touchStartX = 0;
  stage.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0]?.clientX ?? 0;
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX;
      if (Math.abs(dx) > 48) {
        goTo(dx < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    },
    { passive: true },
  );

  prevBtn?.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn?.addEventListener('click', () => goTo(currentIndex + 1));
  overviewBtn?.addEventListener('click', () => toggleOverview());
  notesBtn?.addEventListener('click', () => toggleNotes());
  notesClose?.addEventListener('click', () => toggleNotes(false));
  fullscreenBtn?.addEventListener('click', toggleFullscreen);
  overviewModal?.addEventListener('click', (e) => {
    if (e.target === overviewModal) toggleOverview(false);
  });

  updateScale();
  goTo(parseHashIndex(), true);
})();
