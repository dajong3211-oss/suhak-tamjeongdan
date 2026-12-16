window.installExactArt = function installExactArt(app) {
  const frames = new Map(window.FIGMA_KIOSK_FRAMES.map(frame => [frame.key, frame]));
  const keyFromImage = (image) => image?.getAttribute('src')?.match(/current\/(.+)\.png$/)?.[1];

  function position(button, box, frame) {
    Object.assign(button.style, {
      left: (box.x / frame.w * 100) + '%',
      top: (box.y / frame.h * 100) + '%',
      width: (box.w / frame.w * 100) + '%',
      height: (box.h / frame.h * 100) + '%',
      right: 'auto',
      bottom: 'auto',
    });
  }

  function paintTargets(page, frame) {
    if (!frame) return;
    const commands = page.querySelectorAll('.case-command, .secondary-hotspot');
    for (const command of commands) {
      if (command.closest('#angle-camera-stage')) continue;
      command.classList.add('reference-hit');
      const label = (command.getAttribute('aria-label') || command.textContent).trim();
      const painted = frame.buttons.find(box => box.label.trim() === label ||
        (label.endsWith(' 보기') && box.label.trim() === label.slice(0,-3))) ||
        (label === '힌트' ? frame.buttons.find(box => box.w <= 90 && box.y >= 100 && box.y <= 140) : null);
      if (painted && !command.classList.contains('kiosk-action') && command.offsetParent === page) position(command, painted, frame);
    }
  }

  for (const page of Object.values(app.pages)) {
    const art = page.querySelector('.fullpage-photo-bg, .menu-reference-art');
    paintTargets(page, frames.get(keyFromImage(art)));
  }

  const header = app.topBarEl;
  app.updateExactNavigation = (pageId) => {
    const page = app.pages[pageId];
    const art = page.querySelector('.fullpage-photo-bg, .menu-reference-art');
    const frame = frames.get(keyFromImage(art));
    const printed = page.dataset.printedNavigation === 'true';
    header.classList.toggle('reference-home', printed || Boolean(frame?.home));
    header.classList.toggle('reference-back', printed || Boolean(frame?.back));
  };

  // Paint the live rings directly above the ones printed in the source.
  const puzzles = {
    21: {
      asset: 'thiefLoc', state: 'selectedLocation', solved: 'isLocationSolved',
      feedback: app.locFeedbackEl, paper: '#d9d9d9', ink: '#352c24', hitWidth: 232,
      choices: { 'loc-opt-north': [549,380], 'loc-opt-south': [549,477], 'loc-opt-west': [838,477], 'loc-opt-east': [838,380] }
    },
    36: {
      state: 'selectedRoute', solved: 'isHunterRouteSolved', feedback: app.routeFeedbackEl,
      buttonIds: ['route-opt-1', 'route-opt-2', 'route-opt-3', 'route-opt-4'],
    },
    39: {
      asset: 'hunterCatch', state: 'selectedCatch', solved: 'isHunterCatchSolved',
      feedback: app.catchFeedbackEl, paper: '#41312c', hitWidth: 230,
      choices: { 'catch-opt-10': [100,379], 'catch-opt-15': [100,476], 'catch-opt-20': [389,379], 'catch-opt-30': [389,476] }
    },
    57: {
      asset: 'banditEscape', state: 'selectedBanditEscape', solved: 'isBanditEscapeSolved',
      feedback: app.banditEscapeFeedbackEl, paper: '#f5efdd', ink: '#352c24', hitWidth: 105,
      choices: { 'bandit-escape-opt-forest': [1020,255], 'bandit-escape-opt-river': [1020,360], 'bandit-escape-opt-stone': [1020,465] }
    },
    59: {
      asset: 'banditCatch', state: 'selectedBanditCatch', solved: 'isBanditCatchSolved',
      feedback: app.banditCatchFeedbackEl, paper: '#41312c', hitWidth: 213,
      choices: { 'bandit-catch-opt-10': [661,352], 'bandit-catch-opt-15': [661,449], 'bandit-catch-opt-20': [950,352], 'bandit-catch-opt-30': [950,449] }
    },
  };

  for (const puzzle of Object.values(puzzles)) {
    if (!puzzle.asset) continue;
    const frame = frames.get(puzzle.asset);
    Object.entries(puzzle.choices).forEach(([id, [x,y]]) => {
      const button = document.getElementById(id);
      position(button, { x: x - 8, y: y - 11, w: puzzle.hitWidth, h: 60 }, frame);
      button.classList.add('reference-choice');
      button.style.setProperty('--radio-paper', puzzle.paper);
      button.style.setProperty('--radio-ink', puzzle.ink || '#f4eee9');
      button.style.setProperty('--radio-x', (8 / frame.w * 1920) + 'px');
      button.style.setProperty('--radio-y', (11 / frame.h * 1080) + 'px');
      button.style.setProperty('--radio-size', (38 / frame.w * 1920) + 'px');
      const indicator = document.createElement('span');
      indicator.className = 'reference-choice-ring';
      indicator.setAttribute('aria-hidden', 'true');
      button.replaceChildren(indicator);
    });
  }
  const bandit = frames.get('banditRoute');
  for (const [dir,x,y] of [['left',766,460],['down',871,460],['up',871,364],['right',976,460]]) {
    position(document.getElementById('btn-bandit-arrow-' + dir), {x,y,w:82,h:82},bandit);
  }
  const angle = frames.get('thiefAngle');
  position(document.getElementById('angle-camera-stage'), {x:638,y:190,w:490,h:387}, angle);

  app.resetUnsolvedChoice = pageId => {
    const puzzle = puzzles[pageId];
    if (!puzzle || app[puzzle.solved]) return;
    app[puzzle.state] = null;
    for (const id of (puzzle.buttonIds ?? Object.keys(puzzle.choices))) document.getElementById(id).classList.remove('is-selected');
    puzzle.feedback.classList.remove('is-visible', 'is-correct', 'is-wrong');
    puzzle.feedback.textContent = '';
  };
};
