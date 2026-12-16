/* 수학 탐정단 — 탐정 컨셉 화면 연출
   - 메뉴: 오른쪽 그림 속 등불·달·별이 빛나고, 돋보기에 반사광, 지도 위 길 표시, 사슬 둘레 궤도 빛
   - 난이도 선택: 누른 카드에 위 조명 + 금색 테두리 빛 + 반짝임, 나머지는 어둡게
   - 표지: 어둠 속 손전등이 로고·시작 버튼을 비추며 불이 켜짐, 로고 렌즈 반짝임, 시작 버튼 빛·고리,
           가만히 있으면 유령 돋보기가 숨은 단서 자리를 훑으며 반짝임
   기존 KioskApp(window.kioskApp)의 페이지 이동에 덧붙어 동작하며, 기존 코드는 바꾸지 않습니다.
   - 화면 전환: 누른 자리에서 손전등 빛이 번지며 새 화면이 드러남 / 풀이 화면은 사건 메모가 펼쳐짐
   - 사건·단서 고르기: 스포트라이트가 카드를 하나씩 수색, '조사 완료' 배지는 도장처럼 쾅
   - 문제 화면: 한동안 손대지 않으면 힌트 버튼 둘레에 빛 고리가 퍼짐
   - 정답: SOLVED 도장 / 오답: 붉은 경고등 + 문제 영역 흔들림
   - 사건 해결 팝업: 화면이 쾅 하고 들어오고 CASE CLOSED 도장 + 종이 조각
   - 터치: 돋보기 링, 배경: 손전등 불빛 속 먼지 */
(() => {
  'use strict';

  const W = 1920;
  const H = 1080;
  const CLUE_BOARDS = {
    1: '#page-01 .p1-photo-card',
    3: '#page-03 .clue-card',
    31: '.hunter-clue-hotspot',
    51: '[id^="bandit-clue-card-"]'
  };
  const QUIZ_PAGES = [5, 11, 21, 33, 36, 39, 55, 57, 59];
  const SOLUTION_PAGES = [12, 22, 34, 37, 40, 56, 58, 60];
    const QUIZ_BODY = '.quiz-copy, #puzzle-arena, [class*="answer-box"], #bandit-grid-board, [class*="choice-list"], .reference-choice';
  const HINT_BTN = '#btn-hint, [id$="-hint"]';

  function boot(app) {
    const stage = app.stageEl;
    const reduce = app.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)');
    const still = () => reduce.matches;

    const layer = (cls, tag = 'div') => {
      const el = document.createElement(tag);
      el.className = 'dfx-layer ' + cls;
      el.setAttribute('aria-hidden', 'true');
      stage.append(el);
      return el;
    };

    /* ---------- 좌표: 화면 → 무대(1920×1080) ---------- */
    const box = () => stage.getBoundingClientRect();
    const toStage = (cx, cy) => {
      const b = box();
      return { x: (cx - b.left) * W / b.width, y: (cy - b.top) * H / b.height };
    };
    const rectOf = el => {
      const b = box();
      const r = el.getBoundingClientRect();
      const k = W / b.width;
      return { x: (r.left - b.left) * k, y: (r.top - b.top) * k, w: r.width * k, h: r.height * k };
    };
    // 페이지가 막 켜지는 순간엔 visibility 전환이 시작 전이라, 크기(레이아웃)로만 판단
    const visible = el => Boolean(el) && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none';
    const activePage = () => app.pages[app.currentPage];

    /* ---------- 마지막 터치 위치 / 활동 시각 ---------- */
    let lastTap = { x: W / 2, y: H / 2, t: 0 };
    let lastActivity = performance.now();

    /* ================= 손전등 불빛 속 먼지 ================= */
    const dust = layer('dfx-dust', 'canvas');
    dust.width = W;
    dust.height = H;
    const dctx = dust.getContext('2d');
    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.2 + Math.random() * 2.6,
      vx: (Math.random() - .5) * .18,
      vy: -.08 - Math.random() * .22,
      a: .12 + Math.random() * .28,
      p: Math.random() * Math.PI * 2
    }));
    function drawDust(t) {
      dctx.clearRect(0, 0, W, H);
      if (!still() && !document.hidden) {
        for (const m of motes) {
          m.x += m.vx + Math.sin(t / 2400 + m.p) * .12;
          m.y += m.vy;
          if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
          if (m.x < -10) m.x = W + 10;
          if (m.x > W + 10) m.x = -10;
          const tw = .6 + .4 * Math.sin(t / 900 + m.p * 3);
          dctx.fillStyle = `rgba(255, 228, 170, ${m.a * tw})`;
          dctx.beginPath();
          dctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          dctx.fill();
        }
      }
      requestAnimationFrame(drawDust);
    }
    requestAnimationFrame(drawDust);

    /* ================= 터치 돋보기 링 ================= */
    const scratchOpen = () => {
      const s = stage.querySelector('.scratch-layer');
      return s && !s.hidden;
    };
    stage.addEventListener('pointerdown', e => {
      const p = toStage(e.clientX, e.clientY);
      lastTap = { x: p.x, y: p.y, t: performance.now() };
      lastActivity = performance.now();
      // 난이도 카드를 누를 땐 그 카드 불빛이 이어지도록 끄지 않음
      if (!(e.target.closest && e.target.closest(CLUE_BOARDS[1]))) stopSpot(true);
      if (still() || app.currentPage === -1 || scratchOpen()) return;
      const lens = document.createElement('div');
      lens.className = 'dfx-lens';
      lens.style.left = p.x + 'px';
      lens.style.top = p.y + 'px';
      stage.append(lens);
      lens.animate([
        { transform: 'scale(.3) rotate(-30deg)', opacity: 0 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .35 },
        { transform: 'scale(1.3) rotate(10deg)', opacity: 0 }
      ], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => lens.remove();
    }, { capture: true, passive: true });
    addEventListener('keydown', () => { lastActivity = performance.now(); }, true);

    /* ================= 손전등 원형 전환 ================= */
    const iris = layer('dfx-iris');
    iris.hidden = true;
    let irisRun = 0;
    function irisOpen() {
      const recent = performance.now() - lastTap.t < 1500;
      const x = recent ? lastTap.x : W / 2;
      const y = recent ? lastTap.y : H / 2;
      const maxR = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 80;
      const run = ++irisRun;
      iris.style.setProperty('--dfx-x', x + 'px');
      iris.style.setProperty('--dfx-y', y + 'px');
      iris.style.setProperty('--dfx-r', '260px');
      iris.style.opacity = '1';
      iris.hidden = false;
      const t0 = performance.now();
      const dur = 460;
      const step = t => {
        if (run !== irisRun) return;
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        iris.style.setProperty('--dfx-r', (260 + e * (maxR - 260)) + 'px');
        iris.style.opacity = String(1 - e * .9);
        if (p < 1) requestAnimationFrame(step);
        else iris.hidden = true;
      };
      requestAnimationFrame(step);
    }

    /* ================= 단서 수색 스포트라이트 ================= */
    const spot = layer('dfx-spot is-off');
    let spotRun = 0;
    function stopSpot(fast) {
      spotRun++;
      spot.classList.add('is-off');
      spot.classList.remove('is-strong');
      if (typeof hideCardLight === 'function') hideCardLight(fast);
      if (fast) spot.style.transitionDuration = '.15s';
    }
    function runSpot(selector) {
      const targets = [...stage.querySelectorAll(selector)].filter(visible).map(rectOf)
        .sort((a, b) => a.x - b.x);
      if (!targets.length) return;
      const run = ++spotRun;
      spot.classList.remove('is-focus');
      spot.style.transitionDuration = '';
      const set = (x, y, rx, ry) => {
        spot.style.setProperty('--dfx-x', x + 'px');
        spot.style.setProperty('--dfx-y', y + 'px');
        spot.style.setProperty('--dfx-rx', rx + 'px');
        spot.style.setProperty('--dfx-ry', ry + 'px');
      };
      const stops = targets.map(r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, rx: r.w * .78, ry: r.h * .7 }));
      // 화면 왼쪽 밖에서 출발
      let from = { x: -260, y: stops[0].y + 60, rx: stops[0].rx * .8, ry: stops[0].ry * .8 };
      set(from.x, from.y, from.rx, from.ry);
      spot.classList.remove('is-off');
      const MOVE = 300;
      const DWELL = 220;
      const t0 = performance.now() + 380; // 손전등 전환이 끝나갈 무렵 시작
      const total = stops.length * (MOVE + DWELL);
      const tick = t => {
        if (run !== spotRun) return;
        const k = t - t0;
        if (k < 0) { requestAnimationFrame(tick); return; }
        if (k >= total) { stopSpot(false); return; }
        const i = Math.floor(k / (MOVE + DWELL));
        const local = k - i * (MOVE + DWELL);
        const a = i === 0 ? from : stops[i - 1];
        const b = stops[i];
        const p = Math.min(1, local / MOVE);
        const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        set(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, a.rx + (b.rx - a.rx) * e, a.ry + (b.ry - a.ry) * e);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      return { start: t0, each: MOVE + DWELL, move: MOVE };
    }

    /* 난이도(사건) 고르기: 카드를 누르는(마우스는 올리는) 순간 그 카드에 불빛 */
    let focusTimer = null;
    const STAR_SVG = '<svg viewBox="0 0 64 64"><path d="M32 3 39 25 61 32 39 39 32 61 25 39 3 32 25 25Z" fill="#ffe38a" stroke="#5a3519" stroke-width="4" stroke-linejoin="round"/></svg>';
    const cardLight = document.createElement('div');
    cardLight.className = 'dfx-card-light';
    cardLight.setAttribute('aria-hidden', 'true');
    cardLight.innerHTML = '<div class="beam"></div><div class="warm"></div><div class="frame"></div>'
      + [[-2, 6, 0], [102, 30, .35], [96, 96, .7], [2, 80, .5]]
        .map(([x, y, d]) => `<span class="spark" style="left:${x}%;top:${y}%;animation-delay:${d}s">${STAR_SVG}</span>`).join('');
    stage.append(cardLight);
    let cardLightAnim = null;
    function showCardLight(r) {
      // 카드 그림 영역(아래 여백 제외)에 맞춤
      Object.assign(cardLight.style, { left: r.x - 4 + 'px', top: r.y - 2 + 'px', width: r.w + 8 + 'px', height: r.h - 12 + 'px' });
      Object.assign(cardLight.querySelector('.beam').style, { top: -(r.y + 10) + 'px', height: r.y + 160 + 'px' });
      if (cardLightAnim) cardLightAnim.cancel();
      cardLight.style.opacity = '1';
      cardLightAnim = cardLight.animate([
        { opacity: 0, transform: 'scale(1.06)' },
        { opacity: 1, transform: 'scale(1)' }
      ], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
    function hideCardLight(fast) {
      if (cardLight.style.opacity !== '1') return;
      cardLight.style.opacity = '0';
      if (cardLightAnim) cardLightAnim.cancel();
      cardLightAnim = cardLight.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fast ? 150 : 300 });
    }
    function focusSpot(card) {
      const r = rectOf(card);
      const wasOff = spot.classList.contains('is-off');
      spotRun++;
      clearTimeout(focusTimer);
      spot.style.transitionDuration = '';
      if (wasOff) {
        // 꺼져 있었다면 카드 자리에서 조금 넓게 켜졌다가 좁혀짐
        spot.classList.remove('is-focus');
        spot.style.setProperty('--dfx-x', r.x + r.w / 2 + 'px');
        spot.style.setProperty('--dfx-y', r.y + r.h / 2 + 'px');
        spot.style.setProperty('--dfx-rx', r.w * 1.2 + 'px');
        spot.style.setProperty('--dfx-ry', r.h * 1.05 + 'px');
        void spot.offsetWidth;
      }
      spot.classList.add('is-focus', 'is-strong');
      spot.classList.remove('is-off');
      showCardLight(r);
      spot.style.setProperty('--dfx-x', r.x + r.w / 2 + 'px');
      spot.style.setProperty('--dfx-y', r.y + r.h / 2 + 'px');
      spot.style.setProperty('--dfx-rx', r.w * .82 + 'px');
      spot.style.setProperty('--dfx-ry', r.h * .74 + 'px');
    }
    function unfocusSpot(delay) {
      clearTimeout(focusTimer);
      focusTimer = setTimeout(() => {
        spot.classList.add('is-off');
        hideCardLight(false);
        setTimeout(() => { if (spot.classList.contains('is-off')) spot.classList.remove('is-focus'); }, 400);
      }, delay);
    }
    stage.querySelectorAll(CLUE_BOARDS[1]).forEach(card => {
      card.addEventListener('pointerdown', () => { if (!still()) focusSpot(card); });
      card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !still()) focusSpot(card); });
      card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') unfocusSpot(120); });
      card.addEventListener('focus', () => { if (!still() && card.matches(':focus-visible')) focusSpot(card); });
      card.addEventListener('blur', () => unfocusSpot(120));
      // 눌렀다가 다른 데서 손을 떼 이동하지 않으면 불빛을 끔
      card.addEventListener('pointercancel', () => unfocusSpot(200));
    });
    stage.addEventListener('pointerup', () => {
      if (app.currentPage === 1 && !app.isNavigating) unfocusSpot(700);
    });

    /* ================= 단서 카드 들어 올리기 =================
       단서 카드는 배경 그림에 그려져 있고 버튼은 투명해서, 버튼이 커져도 보이지 않았음.
       그림에서 카드(핀 포함) 모양대로 오려 낸 사본을 버튼 안에 넣어, 버튼의 확대를 그대로 따라가게 함.
       (사본은 버튼 회전을 되돌려 그림과 정확히 겹치고, '조사 완료' 배지는 그 위에 남음) */
    const CARD_SHAPES = {"3":[[[111,250],[104,257],[102,262],[102,330],[113,833],[116,840],[122,846],[133,850],[599,841],[619,840],[628,837],[634,831],[638,823],[628,286],[627,257],[623,246],[616,239],[610,237],[542,237],[386,241],[375,223],[360,204],[329,203],[313,205],[309,209],[291,243],[123,246]],[[1264,374],[1256,366],[1246,363],[1079,347],[1060,312],[1049,301],[1036,297],[1021,299],[1012,304],[984,338],[769,316],[751,316],[743,319],[736,326],[732,341],[680,872],[680,888],[682,893],[694,903],[712,906],[1181,952],[1195,952],[1205,948],[1213,937],[1267,394],[1267,381]],[[1775,266],[1766,263],[1592,273],[1574,246],[1568,240],[1556,235],[1544,235],[1532,240],[1498,279],[1307,290],[1297,294],[1290,301],[1288,305],[1288,334],[1320,871],[1322,889],[1331,901],[1339,904],[1366,904],[1785,879],[1806,876],[1815,869],[1819,861],[1819,836],[1785,279],[1782,273]]],"31":[[[111,250],[104,257],[102,262],[102,330],[113,833],[116,840],[122,846],[133,850],[599,841],[619,840],[628,837],[634,831],[638,823],[628,286],[627,257],[623,246],[616,239],[610,237],[383,241],[377,226],[363,206],[353,196],[342,192],[332,192],[321,196],[312,204],[286,243],[123,246]],[[1264,374],[1256,366],[1246,363],[1079,347],[1060,312],[1049,301],[1036,297],[1021,299],[1012,304],[984,338],[769,316],[751,316],[743,319],[736,326],[732,341],[680,872],[680,888],[682,893],[694,903],[712,906],[1181,952],[1195,952],[1205,948],[1213,937],[1267,394],[1267,381]],[[1775,266],[1766,263],[1592,273],[1574,246],[1568,240],[1556,235],[1544,235],[1532,240],[1498,279],[1307,290],[1297,294],[1290,301],[1288,305],[1288,334],[1320,871],[1322,889],[1331,901],[1339,904],[1366,904],[1785,879],[1806,876],[1815,869],[1819,861],[1819,836],[1785,279],[1782,273]]],"51":[[[111,250],[104,257],[102,262],[102,330],[113,833],[116,840],[122,846],[133,850],[599,841],[619,840],[628,837],[634,831],[638,823],[628,286],[627,257],[623,246],[616,239],[610,237],[383,241],[377,226],[363,206],[353,196],[342,192],[332,192],[321,196],[312,204],[286,243],[123,246]],[[1264,374],[1256,366],[1246,363],[1079,347],[1060,312],[1049,301],[1036,297],[1021,299],[1012,304],[984,338],[769,316],[751,316],[743,319],[736,326],[732,341],[680,872],[680,888],[682,893],[694,903],[712,906],[1181,952],[1195,952],[1205,948],[1213,937],[1267,394],[1267,381]],[[1775,266],[1766,263],[1592,273],[1574,246],[1568,240],[1556,235],[1544,235],[1532,240],[1498,279],[1307,290],[1297,294],[1290,301],[1288,305],[1288,334],[1320,871],[1322,889],[1331,901],[1339,904],[1366,904],[1785,879],[1806,876],[1815,869],[1819,861],[1819,836],[1785,279],[1782,273]]]};
    function buildCardLifts() {
      for (const [n, shapes] of Object.entries(CARD_SHAPES)) {
        const page = app.pages[n];
        const art = page?.querySelector('.fullpage-photo-bg');
        if (!page || !art) continue;
        const cards = [...page.querySelectorAll(CLUE_BOARDS[n])];
        cards.forEach((card, i) => {
          const shape = shapes[i];
          if (!shape || card.querySelector('.dfx-lift')) return;
          let x = 0, y = 0, e = card;
          while (e && e !== page) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
          const cs = getComputedStyle(card);
          const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
          const rot = cs.getPropertyValue('--base-rotate').trim() || '0deg';
          const lift = document.createElement('span');
          lift.className = 'dfx-lift';
          lift.setAttribute('aria-hidden', 'true');
          Object.assign(lift.style, {
            left: -x - card.clientLeft + 'px', top: -y - card.clientTop + 'px',
            transformOrigin: `${x + ox}px ${y + oy}px`, transform: `rotate(calc(-1 * ${rot}))`
          });
          const cut = document.createElement('span');
          cut.className = 'dfx-lift-art';
          cut.style.backgroundImage = `url("${art.currentSrc || art.src}")`;
          cut.style.clipPath = `polygon(${shape.map(([px, py]) => `${px}px ${py}px`).join(',')})`;
          lift.append(cut);
          card.prepend(lift);
        });
      }
    }
    buildCardLifts();
    // 조사를 마친 단서 카드: 흑백 + '조사 완료' 도장 (오른쪽 위 노란 표시 대신)
    stage.querySelectorAll([CLUE_BOARDS[3], CLUE_BOARDS[31], CLUE_BOARDS[51]].join(',')).forEach(card => {
      if (card.querySelector('.dfx-done-stamp')) return;
      const st = document.createElement('span');
      st.className = 'dfx-done-stamp';
      st.setAttribute('aria-hidden', 'true');
      st.textContent = '조사 완료';
      card.append(st);
    });

    /* 단서 카드를 고를 때(선택 확정) 효과음: 맑은 종소리 '뾰로롱' (단서 발견!)
       (사이트의 소리 장치를 써서 음소거를 그대로 따름) */
    const sfx = app.soundFx;
    function bell(ctx, t, freq, peak, len) {
      // 종소리: 기본음(사인) + 살짝 높은 배음(삼각파)
      for (const [mult, type, k] of [[1, 'sine', 1], [2.01, 'triangle', .28]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq * mult, t);
        g.gain.setValueAtTime(.0001, t);
        g.gain.linearRampToValueAtTime(peak * k, t + .006);
        g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(g); g.connect(sfx.masterGain);
        o.start(t); o.stop(t + len + .02);
      }
    }
    function playCardPick() {
      if (!sfx || sfx.isMuted) return;
      const ctx = sfx.ensureContext?.();
      if (!ctx || !sfx.masterGain) return;
      const t = ctx.currentTime + .01;
      // 도-미-솔-높은 도 (C6 E6 G6 C7)
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(ctx, t + i * .055, f, i === 3 ? .1 : .085, i === 3 ? .42 : .22));
    }
    /* 도장 '쾅': 낮게 울리는 둥 소리 + 나무 책상에 닿는 '탁' (잡음 없이 음으로만) */
    function playThud(after = 0, strong = 1) {
      if (!sfx || sfx.isMuted) return;
      const ctx = sfx.ensureContext?.();
      if (!ctx || !sfx.masterGain) return;
      const t = ctx.currentTime + after;
      const low = ctx.createOscillator(), lg = ctx.createGain();
      low.type = 'sine';
      low.frequency.setValueAtTime(160, t);
      low.frequency.exponentialRampToValueAtTime(52, t + .2);
      lg.gain.setValueAtTime(.0001, t);
      lg.gain.linearRampToValueAtTime(.26 * strong, t + .005);
      lg.gain.exponentialRampToValueAtTime(.0001, t + .26);
      low.connect(lg); lg.connect(sfx.masterGain);
      low.start(t); low.stop(t + .3);
      const knock = ctx.createOscillator(), kg = ctx.createGain();
      knock.type = 'triangle';
      knock.frequency.setValueAtTime(330, t);
      knock.frequency.exponentialRampToValueAtTime(140, t + .07);
      kg.gain.setValueAtTime(.0001, t);
      kg.gain.linearRampToValueAtTime(.13 * strong, t + .003);
      kg.gain.exponentialRampToValueAtTime(.0001, t + .09);
      knock.connect(kg); kg.connect(sfx.masterGain);
      knock.start(t); knock.stop(t + .1);
    }
    const CLUE_CARD_SEL = [CLUE_BOARDS[3], CLUE_BOARDS[31], CLUE_BOARDS[51]].join(',');

    /* 카드에 손가락이 닿는 순간의 조작음: 짧고 작은 '톡' (선택이 확정될 때의 효과음과 구분) */
    function playTouchTick() {
      if (!sfx || sfx.isMuted) return;
      const ctx = sfx.ensureContext?.();
      if (!ctx || !sfx.masterGain) return;
      const t = ctx.currentTime + .002;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1250, t);
      o.frequency.exponentialRampToValueAtTime(820, t + .03);
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(.09, t + .003);
      g.gain.exponentialRampToValueAtTime(.0001, t + .045);
      o.connect(g); g.connect(sfx.masterGain);
      o.start(t); o.stop(t + .05);
    }
    const TOUCH_CARD_SEL = CLUE_CARD_SEL + ',' + CLUE_BOARDS[1];
    stage.addEventListener('pointerdown', e => {
      const card = e.target.closest?.(TOUCH_CARD_SEL);
      if (!card || app.isNavigating) return;
      sfx?.unlock?.();
      playTouchTick();
    });
    const originalSelectPop = app.triggerSelectPop?.bind(app);
    if (originalSelectPop && sfx) {
      // 원래 소리를 이번 한 번만 건너뜀
      const muteOnce = (name, run) => {
        const plain = sfx[name];
        sfx[name] = () => {};
        try { return run(); } finally { sfx[name] = plain; }
      };
      app.triggerSelectPop = function (el, navigateFn, delay) {
        // 수학 탐정단 메뉴의 '사건 고르기'(다른 탭은 '열기') 버튼도 '뾰로롱'
        if (!app.isNavigating && (el?.matches?.(CLUE_CARD_SEL) || el?.id === 'btn-menu-featured')) {
          sfx.unlock?.();
          playCardPick();
          return muteOnce('playPageTransition', () => originalSelectPop(el, navigateFn, delay));
        }
        if (!app.isNavigating && el?.matches?.(CLUE_BOARDS[1]) && !still()) {
          // 사건 카드는 '수사 개시' 도장이 찍히는 '쾅'이 선택음 역할
          return muteOnce('playCaseSelect', () => originalSelectPop(el, navigateFn, delay));
        }
        return originalSelectPop(el, navigateFn, delay);
      };
    }

    /* '조사 완료' 배지: 스포트라이트가 지나갈 때 도장처럼 찍힘 */
    function stampBadges(page, timing) {
      const cards = [...page.querySelectorAll(CLUE_BOARDS[app.currentPage])].filter(visible)
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      cards.forEach((card, i) => {
        const badge = card.querySelector('.clue-done-badge');
        if (!badge || !card.classList.contains('is-completed')) return;
        const delay = timing ? timing.start - performance.now() + i * timing.each + timing.move : 200 + i * 160;
        badge.animate([
          { scale: '2.4', rotate: '-14deg', opacity: 0 },
          { scale: '.92', rotate: '0deg', opacity: 1, offset: .55 },
          { scale: '1', opacity: 1 }
        ], { duration: 380, delay: Math.max(0, delay), easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' });
      });
    }

    /* ================= 페이지 등장 ================= */
    // 그림 위에 실제 버튼·답지가 겹쳐 있으므로, 움직임은 언제나 화면(페이지) 전체에 줌
    function settleBackground(page) {
      page.animate([{ scale: '1.008', filter: 'brightness(.94)' }, { scale: '1', filter: 'brightness(1)' }],
        { duration: 500, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }

    function unfoldNote(page) {
      // 풀이 화면: 사건 메모가 위에서 아래로 펼쳐짐
      page.animate([
        { clipPath: 'inset(0 0 70% 0)', opacity: .4 },
        { clipPath: 'inset(0 0 0 0)', opacity: 1 }
      ], { duration: 420, easing: 'cubic-bezier(.4,0,.2,1)' });
    }

    function onEnter(page, prev) {
      if (still() || !page) return;
      const n = app.currentPage;
      if (n === 0) {
        const g = menuGroups[app.activeMenuFeature || menuPage.dataset.menuFeature || 'secret'];
        if (g) { g.classList.remove('is-on'); showMenuFx(app.activeMenuFeature || menuPage.dataset.menuFeature || 'secret'); }
      }
      if (n === -1) {
        // 긴 등장 연출은 처음 켤 때 한 번만
        if (!coverIntroPlayed) coverIntro();
        return;
      }
      // 화면 전환은 CSS의 부드러운 겹침 전환(교차 페이드) 하나만 씀 — 손전등 막·확대는 쓰지 않음
      if (SOLUTION_PAGES.includes(n)) return;
      if (BOARD_FLAGS[n]) updateProgress(n, true);
      // (단서판 배지는 이미 찍힌 채로 보여 줌 — 도장은 문제를 맞힌 순간 한 번만)
      // (문제 글 드러내기는 쓰지 않음: 그림에 이미 그려진 글 위에 숨겨 둔 글자가 잠깐 비쳐 겹쳐 보였음)
    }

    /* ================= 표지 ================= */
    const splash = app.pages[-1];
    const glint = document.createElement('span');
    glint.className = 'dfx-cover-glint';
    glint.setAttribute('aria-hidden', 'true');
    splash.append(glint);

    // 첫 등장: 어둑한 방에서 탐정의 돋보기에 불이 들어오고 → 제목 로고 → 시작 버튼을 비춘 뒤 방 전체가 밝아짐
    const coverDark = layer('dfx-cover-dark');
    coverDark.hidden = true;
    let coverRun = 0;
    let coverIntroPlayed = false;
    function stopCoverIntro() {
      if (coverDark.hidden) return;
      coverRun++;
      coverDark.animate([{ opacity: getComputedStyle(coverDark).opacity }, { opacity: 0 }], { duration: 240 })
        .onfinish = () => { coverDark.hidden = true; };
    }
    const ease = p => (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    function coverIntro() {
      if (still()) return;
      coverIntroPlayed = true;
      const run = ++coverRun;
      const stops = [
        { x: 300, y: 790, rx: 40, ry: 40, hold: 0 },          // 탐정 돋보기에서 불이 켜짐
        { x: 300, y: 790, rx: 260, ry: 260, hold: 180 },
        { x: 960, y: 440, rx: 700, ry: 330, hold: 560 },      // 제목 로고
        { x: 975, y: 872, rx: 520, ry: 200, hold: 360 },      // 시작하기
        { x: 960, y: 560, rx: 1700, ry: 1250, hold: 0 }       // 방 전체가 밝아짐
      ];
      const MOVE = [0, 260, 520, 460, 560];
      const set = s => {
        coverDark.style.setProperty('--dfx-x', s.x + 'px');
        coverDark.style.setProperty('--dfx-y', s.y + 'px');
        coverDark.style.setProperty('--dfx-rx', s.rx + 'px');
        coverDark.style.setProperty('--dfx-ry', s.ry + 'px');
      };
      set(stops[0]);
      coverDark.hidden = false;
      // 완전한 검은 화면 대신 어둑한 방에서 시작
      coverDark.style.opacity = '.9';
      const segs = [];
      let t = 120;
      for (let i = 1; i < stops.length; i++) {
        segs.push({ t0: t, d: MOVE[i], a: stops[i - 1], b: stops[i] });
        t += MOVE[i] + stops[i].hold;
      }
      const end = t;
      const lerp = (a, b, e) => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, rx: a.rx + (b.rx - a.rx) * e, ry: a.ry + (b.ry - a.ry) * e });
      const lastSeg = segs[segs.length - 1];
      const t0 = performance.now();
      const tick = now => {
        if (run !== coverRun) return;
        const k = now - t0;
        if (k >= end) { coverDark.hidden = true; return; }
        let seg = segs[0];
        for (const s of segs) if (k >= s.t0) seg = s;
        const p = Math.max(0, Math.min(1, (k - seg.t0) / seg.d));
        set(lerp(seg.a, seg.b, ease(p)));
        // 마지막 구간에선 빛이 넓어지며 어둠도 함께 걷힘
        if (seg === lastSeg) coverDark.style.opacity = String(.9 * (1 - ease(p)));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    // 돋보기 시범: 가만히 있으면 탐정의 돋보기가 나와 숨은 단서 자리를 실제로 확대해 보며 지나감
    const ghost = document.createElement('span');
    ghost.className = 'dfx-ghost-lens';
    ghost.setAttribute('aria-hidden', 'true');
    splash.append(ghost);
    const LENS_R = 90;   // 렌즈 반지름 (CSS 크기의 절반)
    const ZOOM = 2;
    const clueSpots = [...splash.querySelectorAll('.cover-hidden-clue')]
      .map(el => ({ x: Number(el.dataset.x), y: Number(el.dataset.y) }))
      .filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
    let ghostRun = 0;
    let ghostBusy = false;
    let lastGhost = -Infinity;
    const lensOpen = () => splash.querySelector('.cover-search')?.getAttribute('aria-pressed') === 'true';
    function stopGhost() {
      ghostRun++;
      ghostBusy = false;
      ghost.style.opacity = '0';
      splash.querySelectorAll('.dfx-twinkle').forEach(t => t.remove());
    }
    const STAR = '<svg viewBox="0 0 64 64"><path d="M32 3 39 25 61 32 39 39 32 61 25 39 3 32 25 25Z" fill="#ffcf3a" stroke="#5a3519" stroke-width="4" stroke-linejoin="round"/></svg>';
    function twinkle(x, y) {
      const s = document.createElement('span');
      s.className = 'dfx-twinkle';
      s.innerHTML = STAR;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      splash.append(s);
      s.animate([
        { transform: 'scale(0) rotate(-40deg)', opacity: 0 },
        { transform: 'scale(1.15) rotate(0deg)', opacity: 1, offset: .3 },
        { transform: 'scale(.95) rotate(15deg)', opacity: 1, offset: .7 },
        { transform: 'scale(0) rotate(45deg)', opacity: 0 }
      ], { duration: 1000, easing: 'ease-out' }).onfinish = () => s.remove();
    }
    function placeGhost(x, y, scale, opacity) {
      ghost.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      ghost.style.opacity = String(opacity);
      // 실제 표지 돋보기처럼 아래 그림을 2배로 확대해 보여 줌
      ghost.style.backgroundPosition = `${LENS_R - x * ZOOM}px ${LENS_R - y * ZOOM}px`;
    }
    function ghostTour() {
      if (!clueSpots.length) return;
      // 탐정 돋보기 → 가까운 순서로 단서 자리 → 다시 탐정 돋보기로
      const home = { x: 300, y: 790 };
      const left = clueSpots.slice();
      const route = [];
      let at = home;
      while (left.length) {
        left.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
        at = left.shift();
        route.push(at);
      }
      const pts = [home, ...route, home];
      const segs = [];
      let t = 0;
      for (let i = 1; i < pts.length; i++) {
        const dist = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        const d = Math.max(700, Math.min(1300, dist * .95));
        const hold = i < pts.length - 1 ? 650 : 0;
        segs.push({ t0: t, d, a: pts[i - 1], b: pts[i], hold });
        t += d + hold;
      }
      const end = t;
      const run = ++ghostRun;
      ghostBusy = true;
      const t0 = performance.now();
      const twinkled = new Set();
      const tick = now => {
        if (run !== ghostRun) return;
        const k = now - t0;
        if (k >= end) { stopGhost(); return; }
        let seg = segs[0];
        for (const s of segs) if (k >= s.t0) seg = s;
        const idx = segs.indexOf(seg);
        const p = Math.min(1, (k - seg.t0) / seg.d);
        const e = ease(p);
        // 이동 중엔 살짝 곡선으로 흔들리며 움직임
        const bob = Math.sin(p * Math.PI) * 26;
        const x = seg.a.x + (seg.b.x - seg.a.x) * e;
        const y = seg.a.y + (seg.b.y - seg.a.y) * e - bob;
        let scale = 1;
        let op = 1;
        if (idx === 0) { scale = .5 + .5 * e; op = Math.min(1, p * 2.5); }               // 탐정 돋보기에서 나옴
        if (idx === segs.length - 1) { scale = 1 - .5 * e; op = Math.max(0, 1 - Math.max(0, p - .6) * 2.5); } // 돌아가 사라짐
        if (p >= 1 && seg.hold) {
          const h = (k - seg.t0 - seg.d) / seg.hold;
          scale = 1 + Math.sin(Math.min(1, h) * Math.PI) * .1;   // 단서 자리에서 들여다보듯 살짝 커짐
          if (!twinkled.has(idx)) { twinkled.add(idx); twinkle(seg.b.x + 70, seg.b.y - 72); }
        }
        placeGhost(x, y, scale, op);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    setInterval(() => {
      if (still() || app.currentPage !== -1 || ghostBusy || lensOpen() || !coverDark.hidden) return;
      const now = performance.now();
      if (now - lastActivity < 7000 || now - lastGhost < 16000) return;
      lastGhost = now;
      ghostTour();
    }, 1000);
    splash.addEventListener('pointerdown', () => { stopGhost(); stopCoverIntro(); }, true);

    /* ================= 메뉴(수학 탐정단): 오른쪽 그림 속 오브제 ================= */
    // 그림에 그려진 물체를 옮기면 원본이 밑에 남아 겹쳐 보이므로,
    // 빛·반짝임·제자리 회전·길 따라 움직이는 표시·덮는 범위 안의 살짝 떠오름만 씀
    const menuPage = app.pages[0];
    const menuArt = document.getElementById('menu-preview-art');
    const MENU_FX = {
      secret: {
        img: 'current/menu.png',
        items: [
          { t: 'rays', x: 1287, y: 470, w: 420, h: 420, d: 40 },
          { t: 'glow', x: 1287, y: 478, w: 300, h: 220, a: .6, d: 2.6 },          // 유리 진열장의 빛나는 도형
          { t: 'glow', x: 1082, y: 336, w: 150, h: 150, a: .5, d: 4.2, delay: 1 }, // 달
          { t: 'star', x: 1190, y: 318, s: 26, d: 2.2 },
          { t: 'star', x: 1243, y: 352, s: 20, d: 2.8, delay: .9 },
          { t: 'star', x: 1150, y: 398, s: 22, d: 2.5, delay: 1.6 },
          { t: 'star', x: 1405, y: 345, s: 30, d: 2.4, delay: .4 },
          { t: 'shine', x: 1458, y: 628, r: 40, d: 4, delay: 1.2 },              // 바닥의 돋보기
          { t: 'spin', x: 1632, y: 494, r: 34, d: 7 }                            // 혼천의
        ]
      },
      map: {
        img: 'current/menuMap.png',
        items: [
          { t: 'walker', path: 'M905 462 C900 425 960 414 1015 416 S1125 468 1200 495 S1250 548 1278 547 S1385 518 1428 492', d: 6.5 },
          { t: 'ping', x: 1430, y: 490, d: 2, delay: 5.4 },
          { t: 'ping', x: 1433, y: 593, d: 2.4, delay: 1 },
          { t: 'glow', x: 1272, y: 412, w: 170, h: 150, a: .55, d: 3 },          // π 성문
          { t: 'shine', x: 1012, y: 530, r: 38, d: 4.4, delay: .6 },             // 책 위 돋보기
          { t: 'glow', x: 1550, y: 448, w: 120, h: 150, a: .45, d: 3.6, delay: 1.4 }, // 모래시계
          { t: 'star', x: 1575, y: 555, s: 30, d: 2.2 },                          // 수정
          { t: 'star', x: 1622, y: 590, s: 22, d: 2.6, delay: .8 },
          { t: 'star', x: 1548, y: 610, s: 18, d: 3, delay: 1.5 }
        ]
      },
      link: {
        img: 'current/menuLinks.png',
        items: [
          { t: 'rays', x: 1265, y: 505, w: 620, h: 620, d: 28 },
          { t: 'glow', x: 1265, y: 505, w: 520, h: 230, a: .5, d: 2.8 },         // 빛나는 사슬
          { t: 'orbit', path: 'M948 548 A318 62 -8 1 1 1584 503 A318 62 -8 1 1 948 548 Z', d: 6 },
          { t: 'orbit', path: 'M948 548 A318 62 -8 1 1 1584 503 A318 62 -8 1 1 948 548 Z', d: 6, delay: -3 },
          { t: 'star', x: 1385, y: 322, s: 34, d: 2.4 },
          { t: 'star', x: 1575, y: 378, s: 30, d: 2.8, delay: .7 },
          { t: 'star', x: 1072, y: 447, s: 26, d: 2.2, delay: 1.3 },
          { t: 'star', x: 1475, y: 556, s: 22, d: 2.6, delay: .3 },
          { t: 'float', x: 897, y: 397, w: 128, h: 72, d: 3.8 },                  // 피타고라스 종이
          { t: 'float', x: 1462, y: 535, w: 140, h: 96, d: 4.2, delay: -1.6 }     // 그래프 종이
        ]
      },
      record: {
        img: 'current/menuRecords.png',
        items: [
          { t: 'glow', x: 1050, y: 342, w: 170, h: 110, a: .6, d: 5, flicker: true },          // 천장 등
          { t: 'glow', x: 1460, y: 346, w: 170, h: 110, a: .6, d: 6.5, delay: 1.3, flicker: true },
          { t: 'glow', x: 1015, y: 522, w: 210, h: 120, a: .65, d: 4.6, delay: .5, flicker: true }, // 책상 스탠드
          { t: 'cone', x: 1015, y: 530, w: 240, h: 110, d: 4.6, delay: .5 },
          { t: 'glow', x: 1643, y: 344, w: 120, h: 120, a: .5, d: 4 },            // 창밖 달
          { t: 'shine', x: 1120, y: 612, r: 33, d: 4.2, delay: 1 },              // 책상 돋보기
          { t: 'star', x: 1115, y: 445, s: 20, d: 2.4 },                          // 사건 보드의 핀
          { t: 'star', x: 1258, y: 487, s: 22, d: 2.8, delay: .9 },
          { t: 'star', x: 1404, y: 396, s: 20, d: 2.6, delay: 1.6 },
          { t: 'glow', x: 1630, y: 600, w: 90, h: 120, a: .4, d: 3.4, delay: .8 }  // 모래시계
        ]
      }
    };
    const menuFx = document.createElement('div');
    menuFx.className = 'dfx-menu-fx';
    menuFx.setAttribute('aria-hidden', 'true');
    const px = n => n + 'px';
    const menuGroups = {};
    for (const [key, conf] of Object.entries(MENU_FX)) {
      const g = document.createElement('div');
      g.className = 'dfx-mfx-group';
      for (const it of conf.items) {
        const el = document.createElement('div');
        el.className = 'dfx-mfx ' + ({ spin: 'cut spin', float: 'cut float' }[it.t] || it.t) + (it.flicker ? ' flicker' : '');
        if (it.d) el.style.setProperty('--d', it.d + 's');
        // 켜자마자 보이도록 각 효과가 '보이는 순간'에서 출발 (지연은 그 뒤로 엇갈리게만)
        const lead = { star: .4, glow: .45, ping: 0, walker: .06, orbit: 0, shine: .55, cone: 0, rays: 0, spin: 0, float: 0 }[it.t] ?? 0;
        const delay = -(lead * (it.d || 3)) + Math.min(it.delay || 0, .8) * (it.t === 'ping' ? 1 : .5);
        el.style.setProperty('--delay', (it.delay && it.delay < 0 ? it.delay : delay) + 's');
        if (it.a) el.style.setProperty('--a', it.a);
        if (it.s) el.style.setProperty('--s', px(it.s));
        if (it.t === 'star') {
          Object.assign(el.style, { left: px(it.x), top: px(it.y) });
          el.innerHTML = STAR_SVG;
        } else if (it.t === 'ping') {
          Object.assign(el.style, { left: px(it.x), top: px(it.y) });
        } else if (it.t === 'walker' || it.t === 'orbit') {
          el.style.offsetPath = `path('${it.path}')`;
        } else if (it.t === 'shine' || it.t === 'spin') {
          Object.assign(el.style, { left: px(it.x - it.r), top: px(it.y - it.r), width: px(it.r * 2), height: px(it.r * 2) });
          if (it.t === 'spin') {
            el.style.backgroundImage = `url("${conf.img}")`;
            el.style.backgroundPosition = `${px(-(it.x - it.r))} ${px(-(it.y - it.r))}`;
          }
        } else if (it.t === 'float') {
          Object.assign(el.style, { left: px(it.x), top: px(it.y), width: px(it.w), height: px(it.h) });
          el.style.backgroundImage = `url("${conf.img}")`;
          el.style.backgroundPosition = `${px(-it.x)} ${px(-it.y)}`;
        } else {
          // glow / rays / cone: 가운데 기준
          Object.assign(el.style, { left: px(it.x - it.w / 2), top: px(it.t === 'cone' ? it.y : it.y - it.h / 2), width: px(it.w), height: px(it.h) });
        }
        g.append(el);
      }
      menuGroups[key] = g;
      menuFx.append(g);
    }
    // 탭 그림을 미리 모두 불러와 겹쳐 두고, 누르면 보이는 것만 바꿈
    // (src를 바꾸면 그때부터 받아 오고 해독하느라 한 박자 늦게 바뀜)
    const menuStack = {};
    for (const [key, state] of Object.entries(app.MENU_STATES || {})) {
      const img = document.createElement('img');
      img.className = menuArt.className + ' dfx-menu-stack';
      img.alt = '';
      img.decoding = 'sync';
      img.src = state.img;
      img.decode?.().catch(() => {});
      menuStack[key] = img;
      menuArt.before(img);
    }
    if (Object.keys(menuStack).length) menuArt.classList.add('dfx-menu-src-hidden');
    // 그림 위, 메뉴 버튼들보다 아래
    menuArt.after(menuFx);
    function showMenuFx(key) {
      for (const [k, img] of Object.entries(menuStack)) img.classList.toggle('is-on', k === key);
      for (const [k, g] of Object.entries(menuGroups)) {
        const on = k === key;
        if (on && !g.classList.contains('is-on')) {
          // 그 탭의 효과를 처음부터 다시 재생
          g.querySelectorAll('.dfx-mfx').forEach(el => { el.style.animation = 'none'; });
          void g.offsetWidth;
          g.querySelectorAll('.dfx-mfx').forEach(el => { el.style.animation = ''; });
        }
        g.classList.toggle('is-on', on);
      }
    }
    showMenuFx(menuPage.dataset.menuFeature || 'secret');
    const originalSetMenu = app.setMenuFeature.bind(app);
    app.setMenuFeature = function (key) {
      const result = originalSetMenu(key);
      showMenuFx(app.activeMenuFeature);
      return result;
    };

    const originalGoTo = app.goToPage.bind(app);
    /* ================= 수학의 비밀지도: 3층·4층 상자를 우표로 =================
       지도 위 다른 소품(구멍 뚫린 우표·밀랍 도장·클립)과 맞추어, 밋밋한 상자를 큰 우표처럼 꾸밈.
       가운데 층 그림은 원래 그림에서 그대로 보여 주고, 테두리·층 이름표만 새로 얹음. */
    const MAP_STAMPS = [
      { floor: '3층', sub: '진로탐색관', box: [451, 437, 914, 745], win: [477, 461, 888, 721], tab: [584, 413, 767, 481], label: '3층 진로탐색관' },
      { floor: '4층', sub: '교과체험관', box: [1005, 437, 1481, 746], win: [1031, 461, 1455, 722], tab: [1143, 413, 1331, 481], label: '4층 교과체험관' }
    ];
    function buildMapStamps() {
      const page = app.pages[70];
      const art = page?.querySelector('.fullpage-photo-bg');
      if (!page || !art || page.querySelector('.dfx-mapstamp')) return;
      const src = art.currentSrc || art.src;
      for (const m of MAP_STAMPS) {
        const [x1, y1, x2, y2] = m.box, [wx1, wy1, wx2, wy2] = m.win, [tx1, ty1, tx2, ty2] = m.tab;
        const pad = 12;
        const card = document.createElement('div');
        card.className = 'dfx-mapstamp';
        card.setAttribute('aria-hidden', 'true');
        const L = x1 - pad, T = y1 - pad, W = x2 - x1 + pad * 2, H = y2 - y1 + pad * 2;
        Object.assign(card.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px' });
        card.innerHTML = `<div class="body"><div class="paper"></div>
          <div class="win" style="left:${wx1 - L}px;top:${wy1 - T}px;width:${wx2 - wx1}px;height:${wy2 - wy1}px;background-image:url('${src}');background-position:${-wx1}px ${-wy1}px"></div></div>
          <div class="post"><span>BUSAN<br>${m.floor}</span></div>
          <div class="tag" style="left:${(tx1 + tx2) / 2 - L}px;top:${(ty1 + ty2) / 2 - T}px"><b>${m.floor}</b></div>`;
        page.append(card);
        const hit = [...page.querySelectorAll('.secondary-hotspot')].find(b => (b.getAttribute('aria-label') || b.textContent).includes(m.label));
        if (hit) {
          const on = () => card.classList.add('is-pressed');
          const off = () => card.classList.remove('is-pressed');
          hit.addEventListener('pointerdown', on);
          ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => hit.addEventListener(t, off));
          hit.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') card.classList.add('is-hover'); });
          hit.addEventListener('pointerleave', () => card.classList.remove('is-hover'));
        }
      }
    }
    buildMapStamps();
    setTimeout(buildMapStamps, 1500);

    /* ================= 층별 전시 목록: 카드 그림 크기·위치 맞추기 =================
       그림으로 된 첫 페이지는 카드 그림이 약 272×178 칸에 꽉 차게, 카드 가운데·높이 438 근처에 있음.
       나머지 페이지는 그림 파일의 빈 여백 때문에 작게 보였으므로, 그림의 실제 그려진 부분을 재서 같은 칸에 맞춤. */
    const ART_BOX_W = 272, ART_BOX_H = 178, ART_CY = 438;
    // 카드가 실제로 보여 주는 부분(크롭 창) 안에서 그림이 그려진 범위를 그림 파일 좌표로 잼
    function artBounds(img, crop) {
      const nw = img.naturalWidth, nh = img.naturalHeight;
      const sc = img.offsetWidth / nw;
      if (!nw || !nh || !sc) return null;
      const rx = Math.max(0, -img.offsetLeft / sc), ry = Math.max(0, -img.offsetTop / sc);
      const rw = Math.min(nw - rx, crop.offsetWidth / sc), rh = Math.min(nh - ry, crop.offsetHeight / sc);
      if (rw <= 0 || rh <= 0) return null;
      const k = Math.min(1, 360 / Math.max(rw, rh));
      const w = Math.max(1, Math.round(rw * k)), h = Math.max(1, Math.round(rh * k));
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, rx, ry, rw, rh, 0, 0, w, h);
      let d;
      try { d = g.getImageData(0, 0, w, h).data; } catch (e) { return null; }
      let hasAlpha = false;
      for (let i = 3; i < d.length; i += 16) if (d[i] < 250) { hasAlpha = true; break; }
      const c0 = [d[0], d[1], d[2]];
      const rowN = new Array(h).fill(0), colN = new Array(w).fill(0);
      let bgSum = [0, 0, 0], bgN = 0;
      let x1 = w, y1 = h, x2 = -1, y2 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        // 창 가장자리의 불투명한 밝은 색 = 그림 칸 바탕색
        if ((x < 3 || y < 3 || x >= w - 3 || y >= h - 3) && d[i + 3] > 200) { bgSum[0] += d[i]; bgSum[1] += d[i + 1]; bgSum[2] += d[i + 2]; bgN++; }
        // 그려진 선·색만 셈 (하얀색·크림색 바탕은 제외)
        const r = d[i], gg = d[i + 1], bb = d[i + 2];
        const mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb);
        const ink = (r * .3 + gg * .59 + bb * .11) < 228 || (mx - mn) > 48;
        const on = (hasAlpha ? d[i + 3] > 24 : Math.abs(r - c0[0]) + Math.abs(gg - c0[1]) + Math.abs(bb - c0[2]) > 40) && ink;
        if (on) { rowN[y]++; colN[x]++; }
      }
      // 가장 큰 덩어리만: 빈 줄이 6칸 넘게 이어지면 그 너머(옆 그림 조각)는 잘라 냄
      const block = (arr) => {
        let best = [0, -1], cur = null, gap = 0, mass = 0, bestMass = 0;
        for (let i = 0; i < arr.length; i++) {
          if (arr[i] > 0) { if (!cur) { cur = [i, i]; mass = 0; } cur[1] = i; mass += arr[i]; gap = 0; }
          else if (cur && ++gap > 6) { if (mass > bestMass) { best = cur; bestMass = mass; } cur = null; }
        }
        if (cur && mass > bestMass) best = cur;
        return best;
      };
      [y1, y2] = block(rowN); [x1, x2] = block(colN);
      if (x2 < 0 || y2 < 0) return null;
      const bg = bgN ? bgSum.map(v => v / bgN) : null;
      return { bg, rx, ry, rw, rh, x: rx + x1 / k, y: ry + y1 / k, w: (x2 - x1 + 1) / k, h: (y2 - y1 + 1) / k, nw, nh, opaque: !hasAlpha };
    }
    function fitCatalogArt(img) {
      if (img.dataset.dfxFit) return;
      const crop = img.parentElement;
      if (!crop) return;
      const b = artBounds(img, crop);
      if (!b) return;
      img.dataset.dfxFit = '1';
      // 그림 칸 바탕이 회백색이면 하얗게 밝혀서 판 색에 완전히 녹아들게
      if (b.bg && Math.min(...b.bg) > 200) img.style.filter = `brightness(${Math.min(1.12, 252 / Math.min(...b.bg)).toFixed(3)})`;
      const s2 = Math.min(ART_BOX_W / b.w, ART_BOX_H / b.h);
      const cx = crop.offsetLeft + crop.offsetWidth / 2;
      // 보이는 창은 그려진 부분 둘레로 딱 맞게(옆 그림 조각이 비치지 않게)
      const m = 8;
      const cw = b.w * s2 + m * 2, ch = b.h * s2 + m * 2;
      Object.assign(crop.style, { left: cx - cw / 2 + 'px', top: ART_CY - ch / 2 + 'px', width: cw + 'px', height: ch + 'px', overflow: 'hidden' });
      Object.assign(img.style, {
        width: b.nw * s2 + 'px', height: b.nh * s2 + 'px',
        left: m - b.x * s2 + 'px', top: m - b.y * s2 + 'px'
      });
    }
    function fitCatalogPage(page) {
      // 띠 제목은 디자인 그림처럼 가운뎃점 양옆을 살짝 띄움
      const hd = page && page.querySelector('.exhibit-category-heading');
      // 왼쪽 분류 버튼: 디자인 그림의 버튼(밝은 면 384×94)보다 가로 3px·세로 2px 컸던 것을 맞춤
      if (page && !page.dataset.dfxTabs) {
        const tabs = [...page.querySelectorAll('.exhibit-tab')];
        if (tabs.length && tabs[0].offsetWidth) {
          page.dataset.dfxTabs = '1';
          for (const t of tabs) {
            const l = t.offsetLeft, tp = t.offsetTop, w = t.offsetWidth, h = t.offsetHeight;
            Object.assign(t.style, { left: l + 1.5 + 'px', top: tp + 1 + 'px', width: w - 3 + 'px', height: h - 2 + 'px' });
          }
        }
      }
      if (hd && !hd.dataset.dfxDot) { hd.dataset.dfxDot = '1'; hd.textContent = hd.textContent.replace(/\s*·\s*/g, '\u2009·\u2009'); }
      if (!page?.classList?.contains('exhibit-catalog') || page.classList.contains('exhibit-profile')) return;
      page.querySelectorAll('.exhibit-crop img').forEach(img => {
        if (img.complete && img.naturalWidth) fitCatalogArt(img);
        else img.addEventListener('load', () => fitCatalogArt(img), { once: true });
      });
    }

    /* ================= 배경음악 처음부터 =================
       브라우저는 사람이 한 번 누르기 전에는 소리를 막는 경우가 많음.
       화면이 열리자마자 한 번 시도하고(키오스크 크롬에 자동 재생 허용 옵션이 있으면 바로 나옴),
       막히면 화면 어디든 처음 닿는 순간(손가락이 닿는 즉시) 시작. */
    function tryStartMusic() {
      if (!sfx || sfx.isMuted) return;
      try {
        const ctx = sfx.ensureContext?.();
        if (!ctx) return;
        const go = () => { if (ctx.state === 'running' && !sfx.bgmTimer && !sfx.isMuted) { sfx.startBgm(); app.updateSoundButtonUI?.(); } };
        if (ctx.state === 'running') go();
        else ctx.resume?.().then(go).catch(() => {});
        if (!ctx.__dfxWatch) { ctx.__dfxWatch = true; ctx.addEventListener?.('statechange', go); }
      } catch (e) {}
    }
    tryStartMusic();
    const firstTouch = () => {
      tryStartMusic();
      if (sfx?.ctx?.state === 'running') ['touchstart', 'touchend', 'mousedown', 'click'].forEach(t => window.removeEventListener(t, firstTouch, true));
    };
    ['touchstart', 'touchend', 'mousedown', 'click'].forEach(t => window.addEventListener(t, firstTouch, { capture: true, passive: true }));

    /* ================= 범인 대사 (사건 소개 화면) =================
       사건을 고르고 소개 화면이 열리면 말풍선과 함께 범인이 한마디.
       voice/<범인>.mp3 를 틀고, 파일을 못 쓰면 기기의 한국어 음성으로 대신 읽음. 음소거면 말풍선만. */
    const VILLAINS = {
      30: { key: 'hunter', stars: 3, name: '헌터', color: '#3c5ba6', text: '나를 찾겠다고? 한 번 해 보시던가.', say: '나를 찾겠다고? 한 번 해 보시던가.', pitch: .6, rate: 1.1 },
      2: { key: 'thief', stars: 2, name: '괴도', color: '#4b2a80', text: '흐흐~ 이 박물관은 이제 내 손 안에 있어!', say: '흐흐, 이 박물관은 이제 내 손 안에 있어!', pitch: 1.3, rate: 1.3 },
      50: { key: 'bandit', stars: 1, name: '도적', color: '#4d4a1e', text: '흔적 따위 남기지 않았지. 잡을 수 있으면 잡아 보라고.', say: '흔적 따위 남기지 않았지. 잡을 수 있으면 잡아 보라고.', pitch: .85, rate: 1.2 }
    };
    const voiceFiles = {};
    for (const v of Object.values(VILLAINS)) {
      const a = new Audio();
      a.preload = 'auto';
      a.dataset.state = 'loading';
      a.addEventListener('canplaythrough', () => { a.dataset.state = 'ready'; }, { once: true });
      a.addEventListener('error', () => { a.dataset.state = 'missing'; }, { once: true });
      a.src = `voice/${v.key}.mp3?v=2`;
      voiceFiles[v.key] = a;
    }
    function koreanVoice() {
      const list = (window.speechSynthesis?.getVoices() || []).filter(v => /^ko/i.test(v.lang));
      return list.find(v => /injoon|hyunsu|male|남성|man\b/i.test(v.name)) || list[0] || null;
    }
    window.speechSynthesis?.getVoices();
    let voiceTimer = null;
    function stopVoice() {
      clearTimeout(voiceTimer);
      Object.values(voiceFiles).forEach(a => { try { a.pause(); } catch (e) {} });
      try { window.speechSynthesis?.cancel(); } catch (e) {}
      stage.querySelectorAll('.dfx-bubble').forEach(b => b.remove());
      clearTimeout(starTimer);
      stage.querySelectorAll('.dfx-stars').forEach(b => b.remove());
    }
    /* 미션 난이도 별: 대사가 끝나면 하나씩 쾅쾅쾅 찍힘.
       그림에 인쇄된 별을 바탕색으로 덮어 두고, 같은 그림에서 오려 낸 별을 차례로 찍은 뒤 덮개를 치움 */
    const STAR_X = [1169, 1222, 1277], STAR_Y = 454, STAR_W = 40, STAR_H = 38, STAR_PAD = 5;
    let starTimer = null;
    function prepareStars(v, page) {
      const art = page.querySelector('.fullpage-photo-bg');
      if (!art || !v.stars) return null;
      const box = document.createElement('div');
      box.className = 'dfx-stars';
      const n = v.stars;
      const cover = document.createElement('span');
      cover.className = 'cover';
      // 덮개 색은 그림의 별 오른쪽 빈 곳에서 직접 읽음 (못 읽으면 기본 종이색)
      try {
        const cv = document.createElement('canvas'); cv.width = cv.height = 1;
        const g = cv.getContext('2d', { willReadFrequently: true });
        const sx = art.naturalWidth / 1920, sy = art.naturalHeight / 1080;
        g.drawImage(art, Math.round(1345 * sx), Math.round(472 * sy), 1, 1, 0, 0, 1, 1);
        const [r, gg, b] = g.getImageData(0, 0, 1, 1).data;
        cover.style.background = `rgb(${r}, ${gg}, ${b})`;
      } catch (e) {}
      Object.assign(cover.style, { left: STAR_X[0] - STAR_PAD + 'px', top: STAR_Y - STAR_PAD + 'px',
        width: STAR_X[n - 1] + STAR_W - STAR_X[0] + STAR_PAD * 2 + 'px', height: STAR_H + STAR_PAD * 2 + 'px' });
      box.append(cover);
      const stars = STAR_X.slice(0, n).map(x => {
        const st = document.createElement('span');
        st.className = 'star';
        Object.assign(st.style, { left: x - STAR_PAD + 'px', top: STAR_Y - STAR_PAD + 'px',
          width: STAR_W + STAR_PAD * 2 + 'px', height: STAR_H + STAR_PAD * 2 + 'px',
          backgroundImage: `url("${art.currentSrc || art.src}")`,
          backgroundPosition: `${-(x - STAR_PAD)}px ${-(STAR_Y - STAR_PAD)}px` });
        box.append(st);
        return st;
      });
      page.append(box);
      return { box, stars };
    }
    function stampStars(set) {
      if (!set) return;
      set.stars.forEach((st, i) => {
        st.animate([
          { opacity: 0, transform: 'scale(2.6) rotate(-30deg)' },
          { opacity: 1, transform: 'scale(.86) rotate(4deg)', offset: .62 },
          { opacity: 1, transform: 'scale(1.06)', offset: .82 },
          { opacity: 1, transform: 'none' }
        ], { duration: 300, delay: i * 340, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'both' });
        playThud(i * .34 + .19, .55);
      });
      // 다 찍히면 덮개와 오린 별을 치움(아래 인쇄된 별과 똑같음)
      starTimer = setTimeout(() => {
        set.box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => set.box.remove();
      }, (set.stars.length - 1) * 340 + 600);
    }
    function showBubble(v, page, ms) {
      const b = document.createElement('div');
      b.className = 'dfx-bubble';
      b.style.setProperty('--who', v.color);
      b.innerHTML = `<span class="who">${v.name}</span><span class="line">${v.text}</span>`;
      page.append(b);
      b.animate([
        { opacity: 0, transform: 'translateY(18px) scale(.6)' },
        { opacity: 1, transform: 'translateY(-4px) scale(1.04)', offset: .7 },
        { opacity: 1, transform: 'none' }
      ], { duration: 380, delay: 250, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' });
      setTimeout(() => {
        if (!b.isConnected) return;
        b.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 400, fill: 'forwards' }).onfinish = () => b.remove();
      }, ms);
    }
    function villainLine(n) {
      const v = VILLAINS[n];
      if (!v) return;
      stopVoice();
      const page = app.pages[n];
      // 말풍선은 목소리가 끝나고 1초 더 (파일 길이를 모르면 5.5초)
      const file0 = voiceFiles[v.key];
      const len = file0 && isFinite(file0.duration) && file0.duration > 0 ? file0.duration * 1000 / 1.06 : 4500;
      if (page) showBubble(v, page, len + 1300);
      const starSet = page && !still() ? prepareStars(v, page) : null;
      // 대사(약 0.3초 뒤 시작)가 끝나면 별을 찍음
      if (starSet) starTimer = setTimeout(() => stampStars(starSet), 300 + len + 250);
      if (!sfx || sfx.isMuted) return;
      voiceTimer = setTimeout(() => {
        if (app.currentPage !== Number(n) || sfx.isMuted) return;
        const file = voiceFiles[v.key];
        if (file && file.dataset.state !== 'missing') {
          file.currentTime = 0;
          file.volume = .6;              // 캐릭터 목소리는 배경음·효과음보다 살짝 작게
          file.preservesPitch = true;    // 빠르게 해도 목소리 높이는 그대로
          file.playbackRate = 1.06;      // 아주 조금 빠르게
          file.play().catch(() => speakLine(v));
        } else speakLine(v);
      }, 300);
    }
    function speakLine(v) {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      const u = new SpeechSynthesisUtterance(v.say);
      u.lang = 'ko-KR';
      const voice = koreanVoice();
      if (voice) u.voice = voice;
      u.pitch = v.pitch; u.rate = v.rate * 1.06; u.volume = .6;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    }

    let stampedPage = null; // SOLVED 도장을 이미 찍은 문제 화면
    // 3층·4층 전시 목록끼리(같은 층 분류 바꾸기)는 교차 페이드 없이 그 자리에서 바로 바뀜
    const isCatalog = n => n === 73 || n === 74 || !!app.pages[n]?.matches?.('.exhibit-catalog:not(.exhibit-profile)');
    let instantTimer = 0;
    app.goToPage = function (target) {
      const prev = app.currentPage;
      const instant = isCatalog(prev) && isCatalog(target) && prev !== target;
      if (instant) {
        clearTimeout(instantTimer);
        stage.classList.add('dfx-instant');
        fitCatalogPage(app.pages[target]); // 바뀌기 전에 미리 맞춰 둠
      }
      const result = originalGoTo(target);
      if (instant) instantTimer = setTimeout(() => stage.classList.remove('dfx-instant'), 80);
      if (app.currentPage !== prev) {
        stampedPage = null;
        if (VILLAINS[app.currentPage] && prev === 1) villainLine(app.currentPage);
        else stopVoice();
        fitCatalogPage(app.pages[app.currentPage]);
        stopSpot(true);
        stopGhost();
        if (app.currentPage !== -1) stopCoverIntro();
        lastActivity = performance.now();
        onEnter(activePage(), prev);
        extraEnter(app.currentPage, prev);
      }
      return result;
    };

    /* ================= 힌트 버튼 살짝 흔들기 ================= */
    let lastNudge = 0;
    setInterval(() => {
      if (still() || !QUIZ_PAGES.includes(app.currentPage)) return;
      const now = performance.now();
      if (now - lastActivity < 10000 || now - lastNudge < 10000) return;
      const page = activePage();
      if (!page || page.querySelector('.is-correct.is-visible, [id$="feedback"].is-correct')) return;
      const hint = [...page.querySelectorAll(HINT_BTN)].find(visible);
      if (!hint) return;
      lastNudge = now;
      // 힌트 버튼도 그림 위에 겹친 버튼이라 움직이지 않고 빛 고리만 두 번 퍼지게 함
      hint.animate([
        { outline: '5px solid rgba(255, 227, 120, .95)', outlineOffset: '2px' },
        { outline: '5px solid rgba(255, 227, 120, 0)', outlineOffset: '22px', offset: .5 },
        { outline: '5px solid rgba(255, 227, 120, .95)', outlineOffset: '2px', offset: .5001 },
        { outline: '5px solid rgba(255, 227, 120, 0)', outlineOffset: '22px' }
      ], { duration: 1400, easing: 'ease-out' });
    }, 1000);

    /* ================= 도장 · 경고등 · 종이 조각 ================= */
    function stamp(label, x, y, opts = {}) {
      const s = document.createElement('div');
      s.className = 'dfx-stamp' + (opts.small ? ' is-small' : '') + (opts.pink ? ' is-pink' : '') + (opts.ink ? ' is-ink' : '');
      s.textContent = label;
      (opts.parent || stage).append(s);
      const w = s.offsetWidth;
      const h = s.offsetHeight;
      s.style.left = Math.max(20, Math.min(W - w - 20, x - w / 2)) + 'px';
      s.style.top = Math.max(20, Math.min(H - h - 20, y - h / 2)) + 'px';
      const rot = (opts.rot ?? -10) + 'deg';
      const hold = opts.hold ?? 1300;
      const total = 260 + hold + 400;
      s.animate([
        { transform: `scale(2.6) rotate(${rot})`, opacity: 0 },
        { transform: `scale(.94) rotate(${rot})`, opacity: 1, offset: 220 / total },
        { transform: `scale(1) rotate(${rot})`, opacity: 1, offset: 260 / total },
        { transform: `scale(1) rotate(${rot})`, opacity: 1, offset: (260 + hold) / total },
        { transform: `scale(1.05) rotate(${rot})`, opacity: 0 }
      ], { duration: total, delay: opts.delay || 0, easing: 'cubic-bezier(.3,1.3,.4,1)', fill: 'backwards' })
        .onfinish = () => s.remove();
      // 쾅! 소리와 함께 무대가 살짝 울림
      playThud(((opts.delay || 0) + 220) / 1000, opts.small ? .75 : 1);
      setTimeout(() => {
        stage.animate([{ translate: '0 0' }, { translate: '4px -3px' }, { translate: '-3px 3px' }, { translate: '0 0' }],
          { duration: 170, composite: 'add' });
      }, (opts.delay || 0) + 220);
    }

    const alarm = layer('dfx-alarm');
    function wrongFx(page) {
      alarm.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' });
      if (!page) return;
      // 고른 답지 표시와 그림 속 원래 답지가 어긋나지 않도록 화면 전체를 한 덩어리로 흔듦
      page.animate([
        { translate: '0 0', scale: '1.012' }, { translate: '-12px 0', scale: '1.012' }, { translate: '10px 0', scale: '1.012' },
        { translate: '-6px 0', scale: '1.012' }, { translate: '3px 0', scale: '1.012' }, { translate: '0 0', scale: '1' }
      ], { duration: 440, easing: 'ease-in-out' });
    }

    // 한 문제 화면에서는 도장을 한 번만 (정답을 고를 때 찍히고, '다음으로'에서 정답을 다시 확인해도 또 찍지 않음)
    function correctFx() {
      if (stampedPage === app.currentPage) return;
      stampedPage = app.currentPage;
      // 문제·보기를 가리지 않도록 모든 문제 화면에서 비어 있는 제목 아래 가운데에 찍음
      stamp('SOLVED', 960, 200, { small: true, rot: -6, hold: 1100 });
    }

    function confetti() {
      const colors = ['#f9d931', '#fff3c4', '#e8b7f2', '#ff9ce3', '#f6b04a'];
      for (let i = 0; i < 70; i++) {
        const p = document.createElement('div');
        p.className = 'dfx-paper';
        const w = 14 + Math.random() * 22;
        p.style.width = w + 'px';
        p.style.height = w * (1.2 + Math.random() * .5) + 'px';
        p.style.left = Math.random() * W + 'px';
        p.style.background = colors[i % colors.length];
        stage.append(p);
        const dx = (Math.random() - .5) * 280;
        const spin = (Math.random() - .5) * 900;
        p.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          { transform: `translate(${dx}px, ${H + 120}px) rotate(${spin}deg)`, opacity: 1 }
        ], {
          duration: 2600 + Math.random() * 2000,
          delay: 500 + Math.random() * 700,
          easing: 'cubic-bezier(.25,.45,.45,1)',
          fill: 'backwards'
        }).onfinish = () => p.remove();
      }
    }

    /* ================= 사건 해결 팝업 =================
       그림 한 장(띠·조각·캐릭터·제목)을 띠 / 캐릭터 / 제목 세 장으로 나눠 둔 것(current/end-fx)을 겹쳐
       ① 노란 띠가 번개처럼 옆에서 꽂히고 ② 캐릭터가 떨어지고 ③ 제목이 쾅 ④ CASE CLOSED 도장.
       끝나면 나눈 그림을 치우고 원래 그림 한 장으로 되돌림(최종 화면은 원래와 같음). */
    const END = { band: { x: 0, y: 416, w: 1920, h: 342 }, char: { x: 651, y: 157, w: 620, h: 471 }, title: { x: 781, y: 608, w: 329, h: 105 } };
    const endBox = document.createElement('div');
    endBox.className = 'dfx-end';
    endBox.setAttribute('aria-hidden', 'true');
    const endImg = (cls, r) => {
      const im = document.createElement('img');
      im.className = cls; im.alt = ''; im.decoding = 'async';
      Object.assign(im.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      endBox.append(im); return im;
    };
    // 번개: 띠 가운데를 가로지르는 지그재그 선
    const endBand = endImg('dfx-end-band', END.band);
    const endChar = endImg('dfx-end-char', END.char);
    const endTitle = endImg('dfx-end-title', END.title);
    const endFlash = document.createElement('div');
    endFlash.className = 'dfx-end-flash';
    endBox.append(endFlash);
    const p8 = document.getElementById('page-08-overlay');
    const p8Art = document.getElementById('p8-overlay-bg');
    p8Art?.after(endBox);
    endBand.src = 'current/end-fx/band.png';
    // 미리 받아 두기
    ['thief', 'hunter', 'bandit'].forEach(m => { new Image().src = `current/end-fx/${m}-char.png`; new Image().src = `current/end-fx/${m}-title.png`; });
    let endTimer = null, endAnims = [];
    function endFinish() {
      clearTimeout(endTimer);
      endAnims.forEach(a => a.cancel()); endAnims = [];
      endBox.classList.remove('is-on');
      if (p8Art) p8Art.style.opacity = '';
    }
    function caseClosedFx() {
      const m = p8?.dataset.mission;
      if (!p8 || !p8Art || !['thief', 'hunter', 'bandit'].includes(m)) { stamp('CASE CLOSED', 1450, 300, { rot: -9, hold: 2600, delay: 520 }); confetti(); return; }
      endFinish();
      endChar.src = `current/end-fx/${m}-char.png`;
      endTitle.src = `current/end-fx/${m}-title.png`;
      p8Art.style.opacity = '0';
      endBox.classList.add('is-on');
      const run = (el, kf, o) => { const an = el.animate(kf, { fill: 'both', ...o }); endAnims.push(an); return an; };
      // ① 노란 띠가 번개처럼 옆에서 꽂힘
      run(endBand, [
        { clipPath: 'inset(0 100% 0 0)', transform: 'translateX(-70px) skewX(-10deg)' },
        { clipPath: 'inset(0 0% 0 0)', transform: 'translateX(10px) skewX(2deg)', offset: .75 },
        { clipPath: 'inset(0 0% 0 0)', transform: 'translateX(0) skewX(0deg)' }
      ], { duration: 300, delay: 70, easing: 'cubic-bezier(.2,.8,.3,1)' });
      // 꽂히는 순간 번쩍
      run(endFlash, [{ opacity: 0 }, { opacity: .5, offset: .15 }, { opacity: 0 }], { duration: 380, delay: 260, easing: 'ease-out' });
      run(endBand, [{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -3px' }, { translate: '0 0' }],
        { duration: 200, delay: 330, composite: 'add' });
      // ② 캐릭터가 위에서 툭 떨어져 앉음
      run(endChar, [
        { opacity: 0, transform: 'translateY(-90px) scale(.86)' },
        { opacity: 1, transform: 'translateY(8px) scale(1.03, .96)', offset: .6 },
        { opacity: 1, transform: 'translateY(-4px) scale(.99, 1.02)', offset: .8 },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ], { duration: 520, delay: 360, easing: 'cubic-bezier(.3,.6,.4,1)' });
      // ③ 제목이 쾅
      run(endTitle, [
        { opacity: 0, transform: 'scale(1.7) rotate(-4deg)' },
        { opacity: 1, transform: 'scale(.94) rotate(0deg)', offset: .6 },
        { opacity: 1, transform: 'scale(1)' }
      ], { duration: 360, delay: 620, easing: 'cubic-bezier(.3,1.2,.5,1)' });
      // 아래 버튼은 제목 다음에 살짝 올라오며 나타남
      p8.querySelectorAll('.result-action').forEach((btn, i) => run(btn,
        [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 320, delay: 820 + i * 90, easing: 'cubic-bezier(.2,.8,.3,1)' }));
      // ④ CASE CLOSED 도장 + 종이 조각
      stamp('CASE CLOSED', 1450, 300, { rot: -9, hold: 2600, delay: 980 });
      confetti();
      // 끝나면 원래 그림 한 장으로
      endTimer = setTimeout(endFinish, 1400);
    }

    /* 사건 카드를 고르는 순간: 카드 사진 위에 '수사 개시' 도장이 쾅 */
    const originalClueMark = app.showClueMark?.bind(app);
    if (originalClueMark) {
      app.showClueMark = function (target, event, variant) {
        if (variant === 'intro' && target?.matches?.(CLUE_BOARDS[1])) {
          if (!still()) {
            const r = rectOf(target);
            stamp('수사 개시', r.x + r.w / 2, r.y + r.h * .42,
              { ink: true, rot: -9, hold: 1600, parent: target.closest('.kiosk-page') });
          }
          return;
        }
        return originalClueMark(target, event, variant);
      };
    }

    // 사건을 막 해결해서 열 때만 연출 (다른 화면에 갔다가 되돌아와 다시 열 때는 그냥 보여 줌)
    let endFxNext = true;
    const originalOpenResolved = app.openResolvedPopup?.bind(app);
    if (originalOpenResolved) {
      app.openResolvedPopup = function (playSound = true) {
        endFxNext = playSound !== false;
        return originalOpenResolved(playSound);
      };
    }

    /* ================= 상태 변화 감시 ================= */
    const has = (cls, name) => (' ' + (cls || '') + ' ').includes(' ' + name + ' ');
    let lastWrong = 0;
    const mo = new MutationObserver(muts => {
      if (still()) return;
      for (const m of muts) {
        const el = m.target;
        if (el.id === 'page-08-overlay') {
          if (has(el.className, 'is-open') && !has(m.oldValue, 'is-open') && endFxNext) caseClosedFx();
          if (!has(el.className, 'is-open')) endFinish();
          continue;
        }
        if (!/feedback/.test(el.id)) continue;
        const page = el.closest('.kiosk-page');
        if (has(el.className, 'is-correct') && !has(m.oldValue, 'is-correct')) {
          correctFx(page, el);
        } else if (has(el.className, 'is-wrong') && !has(m.oldValue, 'is-wrong')) {
          const now = performance.now();
          if (now - lastWrong > 400) { lastWrong = now; wrongFx(page); }
        }
      }
    });
    mo.observe(stage, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

    // 처음 켤 때 표지 등장 연출
    // (글꼴이 다 준비돼 화면이 나타나는 순간에 맞춰 시작)
    if (app.currentPage === -1) (window.__dfxFontsReady || Promise.resolve()).then(() => {
      if (app.currentPage === -1 && !coverIntroPlayed) coverIntro();
    });

    /* ================= 괴도·도적 망토 ================= */
    // 단색 도형을 덧그리는 대신, 그 자리의 실제 그림을 물결 필터로 살랑이게 함 (겹침 없음)
    const CAPES = [
      { page: 2, x: 690, y: 548, w: 190, h: 150, id: 'dfx-cape-wave-a', dur: 4.6 },   // 괴도
      { page: 50, x: 696, y: 580, w: 172, h: 150, id: 'dfx-cape-wave-b', dur: 4.2 }   // 도적
    ];
    const svgNS = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(svgNS, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('width', '0');
    defs.setAttribute('height', '0');
    defs.style.position = 'absolute';
    defs.innerHTML = CAPES.map((c, i) => `
      <filter id="${c.id}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0055 0.012" numOctaves="1" seed="${4 + i * 7}" result="n"/>
        <feOffset in="n" dx="0" dy="0" result="m">
          <animate attributeName="dx" values="-40;40;-40" dur="${c.dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>
          <animate attributeName="dy" values="8;-8;8" dur="${c.dur * .8}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>
        </feOffset>
        <feDisplacementMap in="SourceGraphic" in2="m" scale="16" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`).join('');
    document.body.append(defs);
    for (const c of CAPES) {
      const page = app.pages[c.page];
      const bg = page && page.querySelector(':scope > .fullpage-photo-bg');
      if (!bg) continue;
      const wave = document.createElement('div');
      wave.className = 'dfx-cape';
      wave.setAttribute('aria-hidden', 'true');
      Object.assign(wave.style, {
        left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px',
        backgroundImage: `url("${bg.currentSrc || bg.src}")`,
        backgroundPosition: `${-c.x}px ${-c.y}px`,
        filter: `url(#${c.id})`
      });
      bg.after(wave);
    }

    /* ================= 단서 진행 표시: 모은 단서 n/3 ================= */
    const BOARD_FLAGS = {
      3: ['isLocationSolved', 'isAngleSolved', 'isSolved'],
      31: ['isHunterRouteSolved', 'isHunterPathSolved', 'isHunterCatchSolved'],
      51: ['isBanditRouteSolved', 'isBanditEscapeSolved', 'isBanditCatchSolved']
    };
    const LENS_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="13" r="8.5" fill="#fff8e0" stroke="#2a140a" stroke-width="3.2"/><path d="m19.5 19.5 7 7" stroke="#2a140a" stroke-width="4" stroke-linecap="round"/></svg>';
    const progressEls = {};
    const lastCount = {};
    for (const n of Object.keys(BOARD_FLAGS)) {
      const page = app.pages[n];
      if (!page) continue;
      const el = document.createElement('div');
      el.className = 'dfx-progress';
      el.setAttribute('role', 'status');
      page.append(el);
      progressEls[n] = el;
    }
    function updateProgress(n, animate) {
      const el = progressEls[n];
      if (!el) return;
      const done = BOARD_FLAGS[n].map(f => Boolean(app[f]));
      const count = done.filter(Boolean).length;
      el.innerHTML = LENS_ICON + `<span>모은 단서 ${count} / 3</span><span class="dots">${done.map(d => `<i class="${d ? 'on' : ''}"></i>`).join('')}</span>`;
      if (animate && !still() && lastCount[n] !== undefined && count > lastCount[n]) {
        el.animate([{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 420, delay: 500, easing: 'cubic-bezier(.3,1.5,.5,1)' });
        const dot = el.querySelectorAll('.dots i')[done.lastIndexOf(true)];
        dot && dot.animate([{ scale: '0' }, { scale: '1.5' }, { scale: '1' }], { duration: 420, delay: 560, easing: 'ease-out', fill: 'backwards' });
      }
      lastCount[n] = count;
    }

    /* ================= 단서 획득 성공 화면: 캐릭터 뒤로 도는 빛 + 반짝임 ================= */
    const successPage = app.pages[6];
    if (successPage) {
      const fx = document.createElement('div');
      fx.className = 'dfx-success-fx';
      fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<div class="rays"></div>' + [[780, 250, 0], [1150, 220, .6], [1190, 470, 1.2], [735, 470, 1.7]]
        .map(([x, y, d]) => `<span class="star" style="left:${x}px;top:${y}px;animation-delay:${d}s">${STAR_SVG}</span>`).join('');
      const bg = successPage.querySelector(':scope > .fullpage-photo-bg');
      bg ? bg.after(fx) : successPage.prepend(fx);
    }

    /* ================= 자동 처음으로: 오래 아무도 안 만지면 다음 관람객을 위해 표지로 ================= */
    const IDLE_MS = 120000;
    const WARN_S = 10;
    const NO_IDLE_PAGES = [-1, 11, 81];   // 표지, 카메라 각도 문제, 수료증 사진
    const warn = document.createElement('div');
    warn.className = 'dfx-idle-warn';
    warn.hidden = true;
    warn.innerHTML = '<div class="box" role="alertdialog" aria-live="assertive"><strong>아직 탐정 활동 중인가요?</strong><span class="count"></span><button type="button">계속하기</button></div>';
    stage.append(warn);
    const countEl = warn.querySelector('.count');
    let idleTimer = null;
    let warnTimer = null;
    function cancelWarn() {
      clearInterval(warnTimer);
      warn.hidden = true;
    }
    function armIdle() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(startWarn, IDLE_MS);
    }
    function startWarn() {
      if (NO_IDLE_PAGES.includes(app.currentPage)) { armIdle(); return; }
      let left = WARN_S;
      countEl.textContent = `${left}초 뒤 처음 화면으로 돌아가요`;
      warn.hidden = false;
      clearInterval(warnTimer);
      warnTimer = setInterval(() => {
        left -= 1;
        if (left > 0) { countEl.textContent = `${left}초 뒤 처음 화면으로 돌아가요`; return; }
        cancelWarn();
        app.goHome();
        armIdle();
      }, 1000);
    }
    const onActivity = () => {
      if (!warn.hidden) cancelWarn();
      armIdle();
    };
    ['pointerdown', 'keydown', 'wheel'].forEach(t => addEventListener(t, onActivity, { capture: true, passive: true }));
    armIdle();

    /* ================= 3층·4층 전시 목록: 맨 위 띠를 디자인 그림과 똑같이 ================= */
    // 첫 분류 화면은 디자인 그림(floor3/floor4.png), 나머지 분류는 코드로 그린 화면이라
    // 분류를 바꿀 때 제목 글꼴·위치와 뒤로/소리/홈 버튼 모양이 바뀌어 보였음.
    // 코드로 그린 화면에도 같은 층 디자인 그림의 맨 위 띠를 깔고, 상단 버튼은 그림 위 투명 버튼으로 동작하게 함.
    const FLOOR_ART = { '3F': 'current/floor3.png', '4F': 'current/floor4.png' };
    for (const page of Object.values(app.pages)) {
      if (!page || !page.classList.contains('exhibit-catalog') || page.classList.contains('exhibit-profile')) continue;
      const heading = page.querySelector('.exhibit-floor-heading');
      const art = heading && FLOOR_ART[(heading.textContent || '').trim().slice(0, 2)];
      if (!art) continue;
      const strip = document.createElement('div');
      strip.className = 'dfx-floor-strip';
      strip.setAttribute('aria-hidden', 'true');
      strip.style.backgroundImage = `url("${art}")`;
      page.append(strip);
      heading.classList.add('dfx-printed-heading');
      page.dataset.printedNavigation = 'true';
    }

    /* ================= 기록 저장 완료 안내 ================= */
    function recordSaved() {
      const dim = document.createElement('div');
      dim.className = 'dfx-saved-dim';
      const box = document.createElement('div');
      box.className = 'dfx-saved';
      box.setAttribute('role', 'status');
      box.innerHTML = '<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M10 28V20a6 6 0 0 1 6-6h20l8 8h36a6 6 0 0 1 6 6v6" fill="#e0a83c" stroke="#2a140a" stroke-width="5" stroke-linejoin="round"/><path d="M8 34h80l-7 46H15z" fill="#f9d931" stroke="#2a140a" stroke-width="5" stroke-linejoin="round"/><path d="m33 56 10 10 20-20" fill="none" stroke="#2a140a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        + '<strong>기록 저장 완료!</strong><span>사건 기록이 탐정 기록실에 저장되었어요</span>';
      stage.append(dim, box);
      const calm = still();
      dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 200, fill: 'forwards' });
      box.animate(calm ? [{ opacity: 1 }, { opacity: 1 }] : [
        { transform: 'translate(-50%, -50%) scale(1.6) rotate(-6deg)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(.96) rotate(1deg)', opacity: 1, offset: .6 },
        { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 }
      ], { duration: 360, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' });
      setTimeout(() => {
        dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
        box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).onfinish = () => { dim.remove(); box.remove(); };
      }, 1750);
      return true;
    }

    /* ================= 추가 연출: 지도 나침반·돋보기 / 전시 자세히 보기 '증거 사진' / 버튼 눌림 ================= */
    const sfxCtx = () => (sfx && !sfx.isMuted && sfx.masterGain) ? sfx.ensureContext?.() : null;
    // 찰칵 — 짧은 잡음 두 번(셔터 열림·닫힘)
    function playShutter() {
      const ctx = sfxCtx();
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * .03);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      [0, .07].forEach((dt, k) => {
        const t = ctx.currentTime + .005 + dt;
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = k ? 2600 : 3800; f.Q.value = .9;
        g.gain.value = k ? .22 : .3;
        src.connect(f); f.connect(g); g.connect(sfx.masterGain);
        src.start(t);
      });
    }
    // 지도: 그림 속 한 부분을 둥글게 오려 낸 복사본(움직일 수 있는 조각)
    function mapPiece(page, cx, cy, r, cls) {
      const art = page.querySelector('.fullpage-photo-bg');
      if (!art) return null;
      const el = document.createElement('div');
      el.className = 'dfx-mappiece ' + cls;
      el.setAttribute('aria-hidden', 'true');
      Object.assign(el.style, {
        left: cx - r + 'px', top: cy - r + 'px', width: r * 2 + 'px', height: r * 2 + 'px',
        backgroundImage: `url('${art.currentSrc || art.src}')`, backgroundPosition: `${r - cx}px ${r - cy}px`
      });
      page.append(el);
      return el;
    }
    let mapGlintTimer = 0;
    function mapEnter(page) {
      if (!page) return;
      let compass = page.querySelector('.dfx-compass');
      if (!compass) compass = mapPiece(page, 440, 370, 47, 'dfx-compass');
      let lens = page.querySelector('.dfx-maplens');
      if (!lens) {
        lens = document.createElement('div');
        lens.className = 'dfx-maplens';
        lens.setAttribute('aria-hidden', 'true');
        lens.innerHTML = '<i></i>';
        page.append(lens);
      }
      // 나침반 바늘이 방향을 찾듯 흔들리다 북쪽에 멈춤
      compass?.animate([
        { rotate: '0deg' }, { rotate: '-38deg', offset: .18 }, { rotate: '26deg', offset: .4 },
        { rotate: '-14deg', offset: .6 }, { rotate: '6deg', offset: .78 }, { rotate: '0deg' }
      ], { duration: 1500, delay: 350, easing: 'ease-in-out' });
      const glint = () => lens.firstChild.animate([{ translate: '-150px 0' }, { translate: '150px 0' }], { duration: 900, easing: 'ease-in-out' });
      clearInterval(mapGlintTimer);
      setTimeout(glint, 700);
      mapGlintTimer = setInterval(() => { if (app.currentPage === 70 && !document.hidden) glint(); }, 4800);
    }
    // 전시 자세히 보기: 사진을 '찰칵' 찍어 증거 파일에 붙이는 느낌
    const profileNo = new Map();
    Object.entries(app.pages).filter(([, p]) => p?.classList?.contains('exhibit-profile'))
      .forEach(([, p], i) => profileNo.set(p, i + 1));
    function profileEnter(page) {
      const photo = page.querySelector('.exhibit-profile-photo');
      if (!photo) return;
      let flash = page.querySelector('.dfx-flash'), tag = page.querySelector('.dfx-evidence');
      const r = { x: photo.offsetLeft, y: photo.offsetTop, w: photo.offsetWidth, h: photo.offsetHeight };
      if (!flash) {
        flash = document.createElement('div');
        flash.className = 'dfx-flash';
        flash.setAttribute('aria-hidden', 'true');
        page.append(flash);
        tag = document.createElement('div');
        tag.className = 'dfx-evidence';
        tag.setAttribute('aria-hidden', 'true');
        tag.innerHTML = `<small>EVIDENCE</small><b>No. ${String(profileNo.get(page) || 1).padStart(2, '0')}</b>`;
        page.append(tag);
      }
      Object.assign(flash.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      Object.assign(tag.style, { left: r.x + r.w - 250 + 'px', top: r.y + r.h - 78 + 'px' });
      setTimeout(() => {
        if (activePage() !== page) return;
        playShutter();
        flash.animate([{ opacity: 0 }, { opacity: .9, offset: .12 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
        photo.animate([{ filter: 'brightness(1.5) saturate(.6)' }, { filter: 'brightness(1) saturate(1)' }], { duration: 600, delay: 40, easing: 'ease-out' });
        tag.animate([
          { opacity: 0, transform: 'translateY(-46px) rotate(-14deg)' },
          { opacity: 1, transform: 'translateY(4px) rotate(3deg)', offset: .7 },
          { opacity: 1, transform: 'translateY(0) rotate(-4deg)' }
        ], { duration: 460, delay: 380, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' });
      }, 560);
    }
    function extraEnter(n, prev) {
      if (still()) return;
      const page = app.pages[n];
      if (n === 70) mapEnter(page);
      else if (page?.classList?.contains('exhibit-profile')) profileEnter(page);
    }
    // 버튼을 누르면 살짝 눌렸다 튀어 오름 (전시 목록의 자세히 보기·분류·다른 층 살펴보기·메인으로)
    stage.addEventListener('pointerdown', e => {
      const b = e.target.closest?.('.exhibit-button');
      if (!b || still()) return;
      b.animate([{ scale: '1' }, { scale: '.93', offset: .35 }, { scale: '1.03', offset: .7 }, { scale: '1' }], { duration: 300, easing: 'ease-out' });
    });

    /* ================= 각도 문제: 카메라 우선 =================
       카메라 오류가 나도 '카메라 없이 풀기'를 저절로 열지 않고 카메라를 먼저 쓰게 함.
       다른 화면 안에 들어가 있어서(공유 링크 등) 브라우저가 카메라를 막으면 '새 창에서 카메라 켜기'를 보여 줌. */
    (function cameraFirst() {
      const cam = app.angleCamera;
      if (!cam) return;
      const baseShow = Object.getPrototypeOf(cam).showStatus;
      const embedded = (() => { try { return window.top !== window; } catch { return true; } })();
      const policyBlocks = () => {
        try { return document.featurePolicy ? !document.featurePolicy.allowsFeature('camera') : false; } catch { return false; }
      };
      // Claude 공유 링크 화면은 카메라도 새 창도 막혀 있어서(뷰어 설정), 그때는 이유를 알려 주고 '카메라 없이 풀기'를 가리킴
      cam.showStatus = (message, showRetry = false) => {
        const blocked = embedded && showRetry && (policyBlocks() || /권한/.test(message));
        const msg = blocked
          ? '이 공유 화면에서는 브라우저가 카메라를 막고 있어요. 키오스크나 웹사이트 주소로 열면 카메라로 풀 수 있어요. 지금은 아래 \'카메라 없이 풀기\'를 눌러 주세요.'
          : message;
        baseShow.call(cam, msg, showRetry && !blocked);
        document.getElementById('btn-angle-touch')?.classList.toggle('dfx-nudge', blocked);
      };
      // ===== 음성 안내: '양팔을 벌려 주세요' =====
      const synth = window.speechSynthesis;
      let koVoice = null;
      const pickVoice = () => {
        const list = synth?.getVoices?.() || [];
        const ko = list.filter(v => /^ko/i.test(v.lang));
        koVoice = ko.find(v => /google|yuna|heami|sunhi|injoon|natural/i.test(v.name)) || ko[0] || null;
      };
      pickVoice();
      synth?.addEventListener?.('voiceschanged', pickVoice);
      const say = (text) => {
        if (!synth || app.soundFx?.isMuted) return;
        try {
          synth.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'ko-KR';
          if (koVoice) u.voice = koVoice;
          u.rate = 1.02; u.pitch = 1.08; u.volume = .9;
          synth.speak(u);
        } catch {}
      };
      const camPage = cam.stageEl?.closest('.kiosk-page');
      let guide = { active: false, last: 0, count: 0, inRangeSaid: 0, wasIn: false };
      setInterval(() => {
        const onPage = camPage?.classList.contains('is-active');
        const live = onPage && cam.stageEl.classList.contains('has-stream') && !cam.isSolved;
        if (!live) {
          if (guide.active) { guide = { active: false, last: 0, count: 0, inRangeSaid: 0, wasIn: false }; try { synth?.cancel(); } catch {} }
          return;
        }
        const now = performance.now();
        if (!guide.active) {
          guide.active = true;
          guide.last = now;
          setTimeout(() => { if (camPage.classList.contains('is-active') && !cam.isSolved) say('양팔을 벌려 주세요!'); }, 700);
          guide.count = 1;
          return;
        }
        const inRange = cam.stageEl.classList.contains('is-in-range');
        if (inRange) {
          if (!guide.wasIn && now - guide.inRangeSaid > 4000) { say('좋아요! 그대로 멈춰요!'); guide.inRangeSaid = now; guide.last = now; }
          guide.wasIn = true;
          return;
        }
        guide.wasIn = false;
        if (now - guide.last < 6500 || guide.count >= 6) return;
        const deg = parseInt(cam.readoutValueEl?.textContent, 10);
        let line = '양팔을 벌려 주세요!';
        if (cam.lastMissReason === 'arms') line = '한 걸음 뒤로 가서 양손이 보이게 해 주세요';
        else if (cam.lastMissReason === 'shoulders') line = '화면 가운데에 서 주세요';
        else if (Number.isFinite(deg)) line = deg > cam.TARGET_ANGLE ? '팔을 조금만 오므려 주세요' : '팔을 조금 더 벌려 주세요';
        say(line);
        guide.last = now;
        guide.count++;
      }, 400);

      // ?go=angle 로 열리면 괴도 사건의 각도 문제로 바로 이동
      if (new URLSearchParams(location.search).get('go') === 'angle') {
        setTimeout(() => {
          try { app.activeMission = 'thief'; app.goToPage(11); } catch {}
        }, 600);
      }
    })();

    // 다른 스크립트에서 직접 부를 수 있게 공개
    window.detectiveFx = { stamp, thud: playThud, confetti, irisOpen, caseClosedFx, wrongFx, coverIntro, ghostTour, recordSaved };
  }

  // KioskApp이 만들어진 뒤 연결
  (function wait() {
    if (window.kioskApp && window.kioskApp.stageEl && window.kioskApp.pages) boot(window.kioskApp);
    else requestAnimationFrame(wait);
  })();
})();
