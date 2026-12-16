window.installScratchpad = function installScratchpad(app) {
  const stage = app.stageEl;
  const tool = document.createElement('button');
  tool.type = 'button';
  tool.className = 'scratch-toggle';
  tool.innerHTML = '<span class="scratch-toggle-icon" aria-hidden="true">✎</span><strong>풀이 메모</strong>';
  tool.setAttribute('aria-expanded', 'false');
  tool.hidden = true;

  const layer = document.createElement('div');
  layer.className = 'scratch-layer';
  layer.id = 'scratch-notes';
  tool.setAttribute('aria-controls', layer.id);
  layer.hidden = true;
  layer.innerHTML = `
    <canvas width="1920" height="1080" aria-label="손가락이나 마우스로 풀이를 쓰는 영역"></canvas>
    <div class="scratch-toolbar" role="group" aria-label="풀이 메모 도구">
      <span>빈 곳에 풀이를 쓰고, 답은 바로 눌러 보세요</span>
      <button type="button" data-action="undo">되돌리기</button>
      <button type="button" data-action="clear">모두 지우기</button>
      <button type="button" data-action="close">메모 닫기</button>
    </div>`;
  stage.append(tool, layer);
  const canvas = layer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const close = layer.querySelector('[data-action="close"]');
  const puzzlePages = [5, 11, 21, 33, 36, 39, 55, 57, 59];
  const notes = new Map();
  let page;
  let pointer = null;

  const strokes = () => notes.get(page) ?? [];
  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokes()) {
      ctx.beginPath();
      ctx.moveTo(...stroke[0]);
      if (stroke.length === 1) ctx.lineTo(stroke[0][0] + 0.1, stroke[0][1]);
      else for (const point of stroke.slice(1)) ctx.lineTo(...point);
      ctx.strokeStyle = '#fff8e9';
      ctx.lineWidth = 11;
      ctx.stroke();
      ctx.strokeStyle = '#3b2457';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
  }

  function setOpen(open) {
    if (pointer !== null && stage.hasPointerCapture(pointer)) stage.releasePointerCapture(pointer);
    pointer = null;
    layer.hidden = !open;
    stage.classList.toggle('scratch-open', open);
    tool.setAttribute('aria-expanded', String(open));
    if (open) render();
  }

  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return [
      (event.clientX - bounds.left) * canvas.width / bounds.width,
      (event.clientY - bounds.top) * canvas.height / bounds.height
    ];
  }

  tool.addEventListener('click', () => {
    setOpen(true);
    close.focus();
  });
  close.addEventListener('click', () => { setOpen(false); tool.focus(); });
  layer.querySelector('[data-action="undo"]').addEventListener('click', () => { strokes().pop(); render(); });
  layer.querySelector('[data-action="clear"]').addEventListener('click', () => { notes.delete(page); render(); });
  layer.addEventListener('keydown', event => {
    if (event.key === 'Escape') close.click();
  });
  stage.addEventListener('pointerdown', event => {
    if (layer.hidden || pointer !== null || event.button !== 0 || event.defaultPrevented) return;
    if (event.target.closest('button, input, label, select, textarea, a, [role="button"], [role="dialog"], [contenteditable]')) return;
    pointer = event.pointerId;
    stage.setPointerCapture(pointer);
    if (!notes.has(page)) notes.set(page, []);
    strokes().push([point(event)]);
    render();
  });
  stage.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const points = event.getCoalescedEvents?.();
    const stroke = strokes().at(-1);
    if (!stroke) return;
    for (const sample of points?.length ? points : [event]) stroke.push(point(sample));
    render();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stage.addEventListener(type, event => {
      if (event.pointerId === pointer) pointer = null;
    });
  }

  return {
    enter(nextPage) {
      if (page !== nextPage) setOpen(false);
      page = nextPage;
      tool.hidden = !puzzlePages.includes(page);
    },
    clear() {
      setOpen(false);
      notes.clear();
      render();
    }
  };
};
