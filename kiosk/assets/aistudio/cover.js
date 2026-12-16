window.installCoverExplorer = function installCoverExplorer(page, sound) {

  const search = page.querySelector('.cover-search');
  const lens = page.querySelector('.cover-magnifier');
  const clues = [...lens.querySelectorAll('.cover-hidden-clue')].map(el => ({
    el, x: Number(el.dataset.x), y: Number(el.dataset.y), name: el.dataset.name
  }));
  const result = page.querySelector('.cover-result');
  const width = 1920;
  const height = 1080;
  const lensRadius = 185;
  const zoom = 2;
  let x = width / 2;
  let y = height / 2;
  const found = new Set();
  let activePointer = null;

  function moveLens(nextX, nextY) {
    x = Math.max(0, Math.min(width, nextX));
    y = Math.max(0, Math.min(height, nextY));
    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;
    lens.style.backgroundPosition = `${lensRadius - x * zoom}px ${lensRadius - y * zoom}px`;
    for (const clue of clues) {
      const dx = clue.x - x;
      const dy = clue.y - y;
      clue.el.style.left = `${lensRadius + dx * zoom}px`;
      clue.el.style.top = `${lensRadius + dy * zoom}px`;
      if (!found.has(clue) && Math.hypot(dx, dy) <= 68) {
        found.add(clue);
        result.textContent = found.size === clues.length
          ? `숨은 단서를 모두 찾았어요! ${found.size}/${clues.length}`
          : `${clue.name} 단서 발견! ${found.size}/${clues.length}`;
        sound.playHintClue();
      }
    }
  }

  function setOpen(open) {
    if (!open) {
      const captured = activePointer;
      activePointer = null;
      if (captured !== null && search.hasPointerCapture(captured)) search.releasePointerCapture(captured);
    }
    lens.hidden = !open;
    search.setAttribute('aria-pressed', String(open));
    search.setAttribute('aria-label', open ? '표지 돋보기 탐색 중' : '표지 돋보기 열기');
  }

  function pointAt(event) {
    const bounds = page.getBoundingClientRect();
    moveLens((event.clientX - bounds.left) * width / bounds.width,
      (event.clientY - bounds.top) * height / bounds.height);
  }

  search.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    activePointer = event.pointerId;
    setOpen(true);
    search.setPointerCapture(activePointer);
    pointAt(event);
  });
  search.addEventListener('pointermove', event => {
    if (event.pointerId === activePointer) pointAt(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    search.addEventListener(type, event => {
      if (event.pointerId === activePointer) setOpen(false);
    });
  }
  search.addEventListener('blur', () => {
    if (activePointer === null && !lens.hidden) setOpen(false);
  });
  search.addEventListener('click', event => {
    if (event.detail !== 0) return;
    if (!lens.hidden) {
      setOpen(false);
      return;
    }
    setOpen(true);
    moveLens(width / 2, height / 2);
  });
  search.addEventListener('keydown', event => {
    if (lens.hidden) return;
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    const steps = { ArrowLeft: [-48, 0], ArrowRight: [48, 0], ArrowUp: [0, -48], ArrowDown: [0, 48] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    moveLens(x + step[0], y + step[1]);
  });

  return {
    reset() {
      found.clear();
      result.textContent = '';
      setOpen(false);
    }
  };
};
