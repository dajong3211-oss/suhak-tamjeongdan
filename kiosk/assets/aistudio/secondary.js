window.installSecondaryScreens = function installSecondaryScreens(app) {
  const openMap = [70, 939, 579, 243, 53, '다른 층 살펴보기'];
  const mainMenu = [0, 942, 572, 242, 61, '메인으로'];
  const detailMenu = [0, 836, 500, 190, 50, '메인으로'];
  const detail = (to, i, label) => [to, [408, 652, 900][i], 465, 204, 43, label];
  const tabs = (items) => items.map(([to, label], index) => [to, 64, 147 + index * 87, 256, 70, label]);
  const careerTracks = [
    ['수학과 진로·산업', [73, 88]],
    ['데이터·정보·암호', [285, 286]],
    ['인공지능·미래기술', [287, 288]],
    ['공간·도시·구조', [289, 290]],
    ['수학 탐구·문화', [291]]
  ];
  const mathTracks = [
    ['변화와 함수', [74, 89, 90]],
    ['도형과 공간', [310, 311, 312, 313, 314, 315]],
    ['수와 연산', [316, 317, 318, 319, 320]],
    ['확률과 전략', [321, 322, 323]],
    ['수학의 역사와 예술', [324, 325, 326, 327, 328]]
  ];
  const firstPageTabs = tracks => tabs(tracks.map(([label, pages]) => [pages[0], label]));
  const careerTabs = firstPageTabs(careerTracks);
  const mathTabs = firstPageTabs(mathTracks);
  const normalizeExhibit = label => label.replace(/\s*자세히 보기$/, '').replace(/[^\p{L}\p{N}]/gu, '');
  const details = Object.entries(window.kioskExhibitDetails);
  const detailsByName = new Map(details.map(([id, item]) => [normalizeExhibit(item.title[0]), Number(id)]));
  detailsByName.set(normalizeExhibit('원 위의 점'), 1557);
  const related = (id) => [[id,990,580,190,53,'관련 전시 보기']];
  const exhibitionActions = [[-1, 762, 579, 193, 53, '처음으로'], [80, 987, 579, 193, 53, '탐정 기록실']];
  const screens = [
    [70, 'map', '수학의 비밀지도', []],
    [73, 'floor3', '3층 진로탐색관', [...careerTabs,detail(91,0,'수학으로 여는 미래직업 자세히 보기'),detail(92,1,'수학의 힘으로 세상을 보다 자세히 보기'),detail(93,2,'세상을 움직이는 수학의 힘 자세히 보기'),openMap]],
    [74, 'floor4', '4층 교과체험관', [...mathTabs,detail(94,0,'원에서 영원히 변하지 않는 것은? 자세히 보기'),detail(95,1,'원 위의 점 자세히 보기'),detail(96,2,'그래프의 기울기 자세히 보기'),openMap]],
    [76, 'links', '수학 속 숨은 연결고리', [[77, 100, 140, 312, 450, '도형과 공간'], [78, 460, 140, 312, 450, '변화와 함수'], [79, 817, 140, 312, 450, '예술 속 수학']]],
    [77, 'geometry', '도형과 공간', []],
    [78, 'functions', '변화와 함수', []],
    [79, 'art', '예술 속 수학', []],
    [80, 'record', '탐정 기록실', []],
    [81, 'certificate', '탐정단 수료증', []],
    [82, 'activity', '탐정 활동 기록', []],
    [83, 'qr', '수료증 저장 안내', [[0,822,485,190,50,'메인으로']]],
    [84, 'thiefEx', '괴도의 추천 전시', exhibitionActions],
    [85, 'banditEx', '도적의 추천 전시', exhibitionActions],
    [86, 'thiefSave', '탐정 기록 저장', []],
    [87, 'retry', '단서 획득 실패', []],
    [88, 'frame-564-989', '3층 전시 둘러보기', [...careerTabs,detail(97,0,'부산관광 프로그램 개발 자세히 보기'),detail(98,1,'어획량 최적화 자세히 보기'),openMap]],
    [89, 'frame-564-1052', '4층 전시 둘러보기', [...mathTabs,detail(96,0,'변화를 알아내는 수학의 시작 자세히 보기'),detail(95,1,'원을 한 바퀴 굴리면 얼마나 이동할까? 자세히 보기'),detail(94,2,'비행경로가 직선이 아닌 이유는? 자세히 보기'),openMap]],
    [90, 'frame-564-1087', '4층 전시 더 보기', [...mathTabs,detail(94,0,'삼각함수 자세히 보기'),detail(95,1,'가장 빠른 선 자세히 보기'),openMap]],
    [91, 'frame-584-610', '수학으로 여는 미래직업', [detailMenu]],
    [92, 'frame-564-1159', '수학의 힘으로 세상을 보다', [detailMenu]],
    [93, 'frame-564-885', '세상을 움직이는 수학의 힘', [detailMenu]],
    [94, 'frame-594-1619', '관련 전시 안내 · 원과 도형', [mainMenu]],
    [95, 'frame-595-1669', '관련 전시 안내 · 움직임과 함수', [mainMenu]],
    [96, 'frame-595-1650', '관련 전시 안내 · 도형과 공간', [mainMenu]],
    [97, 'frame-584-569', '부산관광 프로그램 개발', [detailMenu]],
    [98, 'frame-584-599', '어획량 최적화', [detailMenu]],
    [99, 'related-geometry', '도형 LAB 관련 전시', [[0,835,528,190,50,'메인으로']]],
    [106, 'related-functions', '함수 LAB 관련 전시', [[0,835,528,190,50,'메인으로']]],
    [107, 'related-art', '예술 속 수학 관련 전시', [[0,835,528,190,50,'메인으로']]],
    [100, 'frame-576-1280', '공통 원리를 연결하라', []],
    [101, 'frame-581-2813', '연결 성공', [[99,359,518,237,60,'관련 전시']]],
    [102, 'frame-581-2778', '연결 실패', [[99,359,518,237,60,'관련 전시']]],
    [103, 'frame-588-1420', '평면과 입체의 연결', related(99)],
    [104, 'frame-588-1327', '움직임과 변화의 관계', related(106)],
    [105, 'frame-588-1448', '변화의 규칙과 시각적 표현', related(107)],
  ];
  const exhibitDescriptions = {
  "수학의 힘으로 세상을 보다 자세히 보기": "나만의 시선으로 수학의 의미와 가치를 생각해 보세요.",
  "세상을 움직이는 수학의 힘 자세히 보기": "미래의 직업 속에서 수학이 어떻게 활용되는지 알아보세요.",
  "원에서 영원히 변하지 않는 것은? 자세히 보기": "원이 가진 다양한 성질 중 변하지 않는 특징을 찾아보세요.",
  "원 위의 점 자세히 보기": "원이 굴러갈 때 점이 그리는 움직임과 곡선을 관찰해 보세요.",
  "그래프의 기울기 자세히 보기": "그래프의 기울기를 비교하며 변화의 정도를 알아보세요.",
  "부산관광 프로그램 개발 자세히 보기": "우리 주변의 다양한 현상에 숨어 있는 수학을 발견해 보세요.",
  "어획량 최적화 자세히 보기": "산업과 일상 속에서 세상을 움직이는 수학의 역할을 살펴보세요.",
  "변화를 알아내는 수학의 시작 자세히 보기": "주변에서 일어나는 변화와 그 관계를 수학으로 표현해 보세요.",
  "원을 한 바퀴 굴리면 얼마나 이동할까? 자세히 보기": "원의 둘레를 이용해 굴러간 거리와 이동의 관계를 알아보세요.",
  "비행경로가 직선이 아닌 이유는? 자세히 보기": "비행경로에 숨어 있는 곡선과 수학적 관계를 살펴보세요.",
  "삼각함수 자세히 보기": "원 위의 위치를 이용해 삼각함수의 원리를 이해해 보세요.",
  "가장 빠른 선 자세히 보기": "서로 다른 경로를 따라 움직이는 물체의 시간과 속도를 비교해 보세요."
};
  const history = [];
  const missionNames = { hunter: '헌터', thief: '괴도', bandit: '도적' };
  const recordKey = 'math-detective-completed-v1';
  let completed;
  try {
    const saved = JSON.parse(localStorage.getItem(recordKey) || '[]');
    completed = new Set(Array.isArray(saved) ? saved.filter(id => Object.hasOwn(missionNames, id)) : []);
  } catch {
    completed = new Set();
  }

  function addControl(section, x, y, w, h, label, action, visible = false) {
    const button = document.createElement('button');
    button.type = 'button';
    const isExhibition = ['secondary-thiefEx', 'secondary-banditEx'].includes(section.id);
    const isAction = visible || (!isExhibition && ['다음으로', '문제 풀이', '다시 풀어보기', '처음으로', '탐정기록실'].includes(label));
    button.className = isAction ? 'secondary-action case-command' : 'secondary-hotspot';
    button.textContent = label;
    button.setAttribute('aria-label', label);
    Object.assign(button.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
    button.addEventListener('click', action);
    section.append(button);
    return button;
  }

  for (const [id, asset, title, controls] of screens) {
    const section = document.createElement('section');
    section.className = 'kiosk-page secondary-page';
    section.id = 'secondary-' + asset + (id === 99 ? '-related' : '');
    section.setAttribute('aria-label', title);
    if (asset.startsWith('related-')) section.dataset.printedNavigation = 'true';
    const image = document.createElement('img');
    image.className = 'fullpage-photo-bg';
    image.src = 'current/' + (id === 80 ? 'record-clean' : asset) + '.png';
    if (id === 80) section.dataset.printedNavigation = 'true';
    image.alt = title;
    if (id !== 81 && id !== 86) section.append(image);
    app.stageEl.append(section);
    app.pages[id] = section;
    for (const [to, x, y, w, h, label] of controls) {
      addControl(section, x / 12.23, y / 6.88, w / 12.23, h / 6.88, label, () => {
        const detailPage = label.endsWith('자세히 보기') ? detailsByName.get(normalizeExhibit(label)) : undefined;
        if (detailPage) app.openSecondary(detailPage);
        else if (exhibitDescriptions[label] && ![73,88].includes(id)) app.openModal(label.replace(' 자세히 보기', ''), exhibitDescriptions[label]);
        else if (to < 0) app.goHome();
        else if (to === 0) app.goToPage(0);
        else app.openSecondary(to);
      });
    }
  }

  function catalogPlace(element, x, y, w, h) {
    Object.assign(element.style, {
      left: x / 12.23 + '%', top: y / 6.88 + '%',
      width: w / 12.23 + '%', height: h / 6.88 + '%'
    });
  }

  function catalogElement(parent, tag, className, value) {
    const element = document.createElement(tag);
    element.className = className;
    if (value) element.textContent = value;
    parent.append(element);
    return element;
  }

  function catalogImage(parent, file, x, y, w, h) {
    const image = catalogElement(parent, 'img', 'exhibit-image');
    image.src = 'exhibits/' + file;
    image.alt = '';
    catalogPlace(image, x, y, w, h);
    return image;
  }

  function catalogButton(parent, label, x, y, w, h, action, className = '') {
    const button = catalogElement(parent, 'button', 'exhibit-button ' + className, label);
    button.type = 'button';
    catalogPlace(button, x, y, w, h);
    button.addEventListener('click', action);
    return button;
  }

  function addCatalogPager(section, id, pages) {
    if (pages.length < 2) return;
    const index = pages.indexOf(id);
    const pager = catalogElement(section, 'nav', 'exhibit-pager');
    pager.setAttribute('aria-label', '전시 목록 페이지');
    for (const [step, label] of [[-1, '이전'], [1, '다음']]) {
      const button = catalogElement(pager, 'button', '', label);
      button.type = 'button';
      button.disabled = pages[index + step] === undefined;
      button.addEventListener('click', () => app.goToPage(pages[index + step]));
      if (step < 0) catalogElement(pager, 'span', '', (index + 1) + ' / ' + pages.length);
    }
  }

  function installCatalog(title, tracks) {
    for (const [category, pages] of tracks) {
      for (const id of pages) {
        if (app.pages[id]) {
          addCatalogPager(app.pages[id], id, pages);
          continue;
        }
        const [, cards] = window.kioskExhibitCatalog[id];
        const section = document.createElement('section');
        section.className = 'kiosk-page secondary-page exhibit-catalog';
        section.id = 'secondary-exhibits-' + id;
        section.setAttribute('aria-label', title + ' · ' + category);
        catalogImage(section, 'b50cade339ffdca0.svg', 99, 325, 1318, 440).classList.add('exhibit-stripe');
        catalogImage(section, 'f1ceb840af3a7f7b.png', 40, 625, 62.929, 24);
        catalogImage(section, '9a4cc1d508f8407a.svg', 360, 173, 804, 405);
        catalogImage(section, '21addf10dd0b11d5.svg', 343, 149, 394.5, 52);
        catalogPlace(catalogElement(section, 'h1', 'exhibit-floor-heading', title), 180, 45, 863, 55);
        catalogPlace(catalogElement(section, 'h2', 'exhibit-category-heading', category), 343, 149, 394.5, 52);

        tracks.forEach(([label, trackPages], index) => {
          const button = catalogButton(section, label, 64, 147 + index * 87, 256, 71,
            () => { if (label !== category) app.goToPage(trackPages[0]); }, 'exhibit-tab');
          button.setAttribute('aria-pressed', String(label === category));
        });
        cards.forEach(([name, description, art], index) => {
          const column = [408, 652, 900][index];
          const [x, y, w, h, artX, artY, artWidth, artHeight, file] = art;
          const crop = catalogElement(section, 'div', 'exhibit-crop');
          catalogPlace(crop, x, y, w, h);
          const image = catalogElement(crop, 'img', '');
          image.src = 'exhibits/' + file;
          image.alt = '';
          Object.assign(image.style, { left: artX + '%', top: artY + '%', width: artWidth + '%', height: artHeight + '%' });
          catalogPlace(catalogElement(section, 'h3', 'exhibit-card-name', name), column - 8, 340, 220, 45);
          if (description) catalogPlace(catalogElement(section, 'p', 'exhibit-card-summary', description), column - 3, 390, 210, 62);
          const button = catalogButton(section, '자세히 보기', column, 465, 204, 43, () => {
            const detailPage = detailsByName.get(normalizeExhibit(name));
            if (detailPage) app.openSecondary(detailPage);
            else app.openModal(name, description || category);
          }, 'exhibit-detail-button');
          button.setAttribute('aria-label', name + ' 자세히 보기');
        });
        catalogButton(section, '다른 층 살펴보기', 939, 579, 243, 53, () => app.openSecondary(70));
        addCatalogPager(section, id, pages);
        app.stageEl.append(section);
        app.pages[id] = section;
      }
    }
  }

  installCatalog('3F 진로탐색관', careerTracks);
  installCatalog('4F 교과체험관', mathTracks);

  for (const [id, item] of details) {
    const section = document.createElement('section');
    section.className = 'kiosk-page secondary-page exhibit-catalog exhibit-profile';
    section.id = 'secondary-exhibit-detail-' + id;
    section.setAttribute('aria-label', item.title[0]);
    catalogImage(section, 'b50cade339ffdca0.svg', 99, 325, 1318, 440).classList.add('exhibit-stripe');
    catalogImage(section, 'f1ceb840af3a7f7b.png', 40, 625, 62.929, 24);
    catalogPlace(catalogElement(section, 'h1', 'exhibit-floor-heading', item.category), 180, 45, 863, 55);
    catalogPlace(catalogElement(section, 'div', 'exhibit-profile-paper'), 716, 141, 444, 479);
    const photo = catalogImage(section, item.photo, 98, 188, 562, 385);
    photo.classList.add('exhibit-profile-photo');
    photo.alt = item.title[0] + ' 전시';
    catalogImage(section, '254e987c56e3b192.svg', 84, 172, 244, 51);
    catalogPlace(catalogElement(section, 'p', 'exhibit-profile-floor', item.floor), 86, 172, 225, 51);
    const [file, x, y, w, h, artX, artY, artWidth, artHeight] = item.icon;
    const crop = catalogElement(section, 'div', 'exhibit-crop');
    catalogPlace(crop, x, y, w, h);
    const illustration = catalogElement(crop, 'img', '');
    illustration.src = 'exhibits/' + file;
    illustration.alt = '';
    Object.assign(illustration.style, { left: artX + '%', top: artY + '%', width: artWidth + '%', height: artHeight + '%' });
    const copy = catalogElement(section, 'div', 'exhibit-profile-copy');
    catalogPlace(copy, 744, 339, 388, 183);
    catalogElement(copy, 'h2', 'exhibit-profile-title', item.title[0]);
    catalogElement(copy, 'p', 'exhibit-profile-description', item.desc[0].replace(/\s+/g, ' '));
    catalogButton(section, '메인으로', 823, 542, 230, 54, () => app.goToPage(0), 'exhibit-profile-main');
    app.stageEl.append(section);
    app.pages[Number(id)] = section;
  }

  function area(id, x,y,w,h,label,action) {
    return addControl(app.pages[id], x / 12.23, y / 6.88, w / 12.23, h / 6.88, label, action);
  }

  for (const [id, x, label] of [[73,265,'3층 진로탐색관'],[74,644,'4층 교과체험관']]) {
    area(70, x, 166, 315, 403, label, () => app.openSecondary(id));
  }

  for (const [asset, label] of [['title.svg','탐정 기록실'],['lantern.png','']]) {
    const graphic = document.createElement('img');
    graphic.className = asset.startsWith('title') ? 'record-title-art' : 'record-lantern-art';
    graphic.src = 'current/record-' + asset;
    graphic.alt = label;
    app.pages[80].append(graphic);
  }
  const recordCards = document.createElement('div');
  recordCards.className = 'record-card-list';
  for (const [id,icon,label] of [[81,'certificate','수료증 받기'],[82,'activity','활동 기록'],[83,'qr','QR 저장']]) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'record-card';
    const graphic = document.createElement('img');
    graphic.src = 'current/record-icon-' + icon + '.png';
    graphic.alt = '';
    card.append(graphic, label);
    card.addEventListener('click', () => {
      if (app.isNavigating) return;
      app.triggerSelectPop(card, () => app.openSecondary(id), 300);
    });
    recordCards.append(card);
  }
  app.pages[80].append(recordCards);

  const pairs = [
    { key:104, side:'left', x:169,y:105,label:'그래프의 기울기는 어떻게 변할까?' },
    { key:105, side:'left', x:169,y:272,label:'원을 따라 규칙 있는 그림' },
    { key:103, side:'left', x:169,y:439,label:'평면도형으로 입체도형 만들기' },
    { key:105, side:'right',x:875,y:105,label:'진동이 그리는 그림' },
    { key:103, side:'right',x:875,y:272,label:'입체도형 속 평면도형 찾기' },
    { key:104, side:'right',x:875,y:439,label:'원이 직선 위를 굴러갈 때 원 위의 점은 어떻게 움직일까?' },
  ];
  const solvedPairs = new Set();
  const pairCount = pairs.length / 2;
  let selectedItem = null;
  let completionTimer;
  const visitedPrinciples = new Set();
  const svgNs = 'http://www.w3.org/2000/svg';
  const pairPage = app.pages[100];
  const wires = document.createElementNS(svgNs,'svg');
  wires.setAttribute('viewBox','0 0 1223 688');
  wires.setAttribute('aria-hidden','true');
  wires.classList.add('connection-wire');
  const confirmedWires = document.createElementNS(svgNs,'g');
  const previewWire = document.createElementNS(svgNs,'path');
  previewWire.classList.add('connection-preview');
  wires.append(confirmedWires, previewWire);
  pairPage.append(wires);

  const choices = new Map();
  let drag = null;

  function port(item) {
    return { x: item.side === 'left' ? 338 : 886, y: item.y + 96 };
  }

  function drawWire(path, start, end) {
    if (!start || !end) {
      path.removeAttribute('d');
      return;
    }
    const curve = (end.x - start.x) * 0.35;
    path.setAttribute('d',
      `M ${start.x} ${start.y} C ${start.x + curve} ${start.y}, ${end.x - curve} ${end.y}, ${end.x} ${end.y}`);
  }

  function updateChoices() {
    for (const [item, button] of choices) {
      const solved = solvedPairs.has(item.key);
      button.disabled = solved;
      button.setAttribute('aria-pressed', String(solved || selectedItem === item));
    }
  }

  /* 연결 피드백: 맞으면 어떤 공통점인지, 틀리면 각각 어떤 원리인지 알려 줌 */
  const PRINCIPLE = {
    103: { name: '평면과 입체의 연결', desc: '평면도형과 입체도형은 펼치고 접으며 서로 이어져 있어요.' },
    104: { name: '움직임과 변화의 관계', desc: '움직이는 것이 어떻게 변하는지 규칙으로 살펴봐요.' },
    105: { name: '변화의 규칙과 시각적 표현', desc: '규칙적인 변화가 아름다운 그림을 만들어요.' },
  };
  const SHORT = {
    '그래프의 기울기는 어떻게 변할까?': '그래프의 기울기',
    '원이 직선 위를 굴러갈 때 원 위의 점은 어떻게 움직일까?': '굴러가는 원 위의 점',
  };
  const shortName = item => SHORT[item.label] || item.label;
  const hasFinal = word => { const c = word.trim().slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
  const topic = w => `‘${w}’${hasFinal(w) ? '은' : '는'}`;
  const andWord = w => `‘${w}’${hasFinal(w) ? '과' : '와'}`;
  const feedback = document.createElement('div');
  feedback.className = 'pair-feedback';
  feedback.setAttribute('role', 'status');
  feedback.hidden = true;
  pairPage.append(feedback);
  let feedbackTimer;
  function showFeedback(ok, title, body) {
    window.clearTimeout(feedbackTimer);
    feedback.className = 'pair-feedback ' + (ok ? 'is-ok' : 'is-wrong');
    feedback.innerHTML = '';
    const h = document.createElement('strong'); h.textContent = title;
    const p = document.createElement('p'); p.textContent = body;
    feedback.append(h, p);
    feedback.hidden = false;
    feedback.classList.remove('is-pop'); void feedback.offsetWidth; feedback.classList.add('is-pop');
    feedbackTimer = window.setTimeout(() => { feedback.hidden = true; }, ok ? 3200 : 5200);
  }
  function hideFeedback() { window.clearTimeout(feedbackTimer); feedback.hidden = true; }
  function wrongWire(a, b) {
    const [left, right] = a.side === 'left' ? [a, b] : [b, a];
    const wire = document.createElementNS(svgNs, 'path');
    wire.classList.add('connection-wrong');
    drawWire(wire, port(left), port(right));
    wires.append(wire);
    window.setTimeout(() => wire.remove(), 900);
    for (const it of [a, b]) {
      const btn = choices.get(it);
      btn?.classList.remove('is-wrong'); void btn?.offsetWidth; btn?.classList.add('is-wrong');
    }
  }

  function connect(first, second) {
    selectedItem = null;
    if (first.key === second.key) {
      const pr = PRINCIPLE[first.key];
      const [l, r] = first.side === 'left' ? [first, second] : [second, first];
      showFeedback(true, '공통점 발견!', `${andWord(shortName(l))} ${topic(shortName(r))} 모두 〈${pr.name}〉 원리예요. ${pr.desc}`);
      const [left, right] = first.side === 'left' ? [first, second] : [second, first];
      const wire = document.createElementNS(svgNs, 'path');
      drawWire(wire, port(left), port(right));
      confirmedWires.append(wire);
      solvedPairs.add(first.key);
      app.soundFx.playSuccess();
      if (solvedPairs.size === pairCount) {
        completionTimer = window.setTimeout(() => {
          if (app.currentPage === 100 && solvedPairs.size === pairCount) app.openSecondary(101);
        }, 2600); // 마지막 공통점 설명을 읽을 시간
      }
    } else {
      app.soundFx.playWrong();
      const a = PRINCIPLE[first.key], b = PRINCIPLE[second.key];
      showFeedback(false, '앗, 공통점이 달라요!',
        `${topic(shortName(first))} 〈${a.name}〉, ${topic(shortName(second))} 〈${b.name}〉 원리예요. 같은 원리를 가진 짝을 다시 찾아 보세요.`);
      wrongWire(first, second);
    }
    updateChoices();
  }

  function select(item) {
    if (selectedItem && selectedItem.side !== item.side) {
      connect(selectedItem, item);
      return;
    }
    selectedItem = selectedItem === item ? null : item;
    updateChoices();
    app.soundFx.playSelectPop();
  }

  function resetPairs() {
    window.clearTimeout(completionTimer);
    hideFeedback();
    clearDrag();
    selectedItem = null;
    solvedPairs.clear();
    confirmedWires.replaceChildren();
    updateChoices();
  }

  function toArtPoint(event) {
    const rect = pairPage.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1223, (event.clientX - rect.left) * 1223 / rect.width)),
      y: Math.max(0, Math.min(688, (event.clientY - rect.top) * 688 / rect.height)),
    };
  }

  function clearDrag() {
    if (!drag) return;
    const {button, id} = drag;
    drag = null;
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    previewWire.removeAttribute('d');
    pairPage.classList.remove('is-connecting');
  }

  function findDrop(source, event) {
    for (const [item, button] of choices) {
      if (item.side === source.side || solvedPairs.has(item.key)) continue;
      const r = button.getBoundingClientRect();
      if (event.clientX >= r.left && event.clientX <= r.right &&
          event.clientY >= r.top && event.clientY <= r.bottom) return item;
    }
    return null;
  }

  for (const item of pairs) {
    let skipPointerClick = false;
    const button = area(100,item.x,item.y+20,180,149,item.label,event => {
      if (skipPointerClick && event.detail > 0) return;
      select(item);
    });
    choices.set(item,button);
    button.dataset.pairSide = item.side;
    button.setAttribute('aria-pressed','false');

    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      skipPointerClick = false;
      drag = { id:event.pointerId, button, item, x:event.clientX, y:event.clientY, moved:false };
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId || drag.button !== button) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      drag.moved = true;
      pairPage.classList.add('is-connecting');
      drawWire(previewWire, port(item), toArtPoint(event));
    });
    button.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId || drag.button !== button) return;
      const target = drag.moved ? findDrop(item, event) : null;
      skipPointerClick = drag.moved;
      clearDrag();
      if (target) connect(item, target);
    });
    for (const eventName of ['pointercancel','lostpointercapture']) {
      button.addEventListener(eventName, event => {
        if (drag?.id === event.pointerId && drag.button === button) clearDrag();
      });
    }
  }
  area(101,631,519,234,58,'결과 해석',() => app.openSecondary(103));
  const recordCount = document.createElement('span');
  recordCount.className = 'live-record-count';
  recordCount.setAttribute('role','status');
  app.pages[82].append(recordCount);
  for (const list of [[73,88],[74,89,90]]) {
    list.forEach((id,index) => {
      for (const step of [-1,1]) {
        if (!list[index+step]) continue;
        addControl(app.pages[id], step < 0 ? 30 : 89.4, 50, 2.8, 4.9,
          step < 0 ? '이전 전시 목록' : '다음 전시 목록',
          () => app.goToPage(list[index+step]), true).textContent = step < 0 ? '‹' : '›';
      }
    });
  }
  const principles = [77,78,79];
  for (const id of principles) {
    area(id,990,580,190,53,'다른 원리 보기',() => {
      if (visitedPrinciples.size === principles.length) app.openSecondary(100);
      else app.backFromSecondary();
    });
  }
  const connectEntry = addControl(app.pages[76], 76.8, 87, 19.5, 6.2, '공통 원리 연결하기', () => app.openSecondary(100), true);
  const principleStatus = document.createElement('span');
  principleStatus.className = 'principle-read-status';
  principleStatus.setAttribute('role', 'status');
  principleStatus.textContent = '세 가지 원리 확인 완료';
  app.pages[76].append(principleStatus);
  /* 원리를 확인하면 연결고리 카드 위에 '확인 완료' 도장이 쾅 찍힘 */
  const cardBoxes = { 77: [100, 140, 312, 450], 78: [460, 140, 312, 450], 79: [817, 140, 312, 450] };
  const checkStamps = new Map();
  const stamped = new Set();
  for (const id of principles) {
    const [x, y, w, h] = cardBoxes[id];
    const st = document.createElement('span');
    st.className = 'principle-check-stamp';
    st.setAttribute('aria-hidden', 'true');
    st.textContent = '확인 완료';
    st.style.left = ((x + w / 2) / 1223 * 100) + '%';
    st.style.top = ((y + h * .34) / 688 * 100) + '%';
    app.pages[76].append(st);
    checkStamps.set(id, st);
  }
  function stampNewChecks() {
    let n = 0;
    for (const id of principles) {
      const st = checkStamps.get(id);
      const on = visitedPrinciples.has(id);
      st.classList.toggle('is-checked', on);
      if (!on) { stamped.delete(id); st.classList.remove('is-stamping'); continue; }
      if (stamped.has(id)) continue;
      stamped.add(id);
      const delay = 380 + n * 260;
      n++;
      st.style.animationDelay = delay + 'ms';
      st.classList.remove('is-stamping'); void st.offsetWidth; st.classList.add('is-stamping');
      window.detectiveFx?.thud?.((delay + 120) / 1000, .8);
    }
  }
  new MutationObserver(() => {
    if (app.pages[76].classList.contains('is-active')) stampNewChecks();
  }).observe(app.pages[76], { attributes: true, attributeFilter: ['class'] });
  function updatePrincipleStatus() {
    const allRead = visitedPrinciples.size === principles.length;
    for (const id of principles) checkStamps.get(id)?.classList.toggle('is-checked', visitedPrinciples.has(id) && stamped.has(id));
    if (!visitedPrinciples.size) stamped.clear();
    connectEntry.hidden = !allRead;
    principleStatus.hidden = !allRead;
  }
  updatePrincipleStatus();
  const exhibits = [99,106,107];
  for (const [index,id] of exhibits.entries()) {
    const page = app.pages[id];
    const pager = document.createElement('div');
    pager.className = 'related-exhibit-pager';
    pager.setAttribute('role', 'group');
    pager.setAttribute('aria-label', '관련 전시 페이지');
    const counter = document.createElement('span');
    counter.textContent = (index + 1) + ' / ' + exhibits.length;
    counter.setAttribute('aria-live', 'polite');
    for (const step of [-1, 1]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = step < 0 ? '‹' : '›';
      button.setAttribute('aria-label', step < 0 ? '이전 전시' : '다음 전시');
      button.addEventListener('click', () => {
        const destination = (index + step + exhibits.length) % exhibits.length;
        app.goToPage(exhibits[destination]);
        app.pages[exhibits[destination]].querySelector(step < 0 ? '.related-exhibit-pager button:first-child' : '.related-exhibit-pager button:last-child')?.focus();
      });
      pager.append(button);
      if (step < 0) pager.append(counter);
    }
    page.append(pager);
  }
  area(82,990,580,190,51,'수료증으로 이동',() => app.openSecondary(81));
  app.certificateEditor = window.installCertificateEditor(app, () => completed.size > 0);
  const topics = [103,104,105];
  for (const id of topics) {
    const index = topics.indexOf(id);
    if (index > 0) area(id,60,302,83,83,'이전 해석 보기',() => app.goToPage(topics[index-1]));
    if (index < topics.length-1) area(id,1079,302,83,83,'다음 해석 보기',() => app.goToPage(topics[index+1]));
  }

  const solutions = { 5: 7, 11: 12, 21: 22, 33: 34, 36: 37, 39: 40, 55: 56, 57: 58, 59: 60 };
  let wrongQuiz = null;
  app.resetSecondaryProgress = () => {
    history.length = 0;
    wrongQuiz = null;
    visitedPrinciples.clear();
    updatePrincipleStatus();
    resetPairs();
  };
  app.openFailedClue = () => {
    wrongQuiz = app.currentPage;
    app.openSecondary(87);
  };
  app.returnFromFailedSolution = () => {
    if (solutions[wrongQuiz] !== app.currentPage) return false;
    app.goToPage(87);
    return true;
  };
  area(87, 359, 518, 237, 60, '문제 풀이', () => {
    if (solutions[wrongQuiz] !== undefined) app.goToPage(solutions[wrongQuiz]);
  });
  area(87, 631, 518, 236, 60, '다음 단서 조사', () => {
    const board = [55,57,59].includes(wrongQuiz) ? 51 : [33,36,39].includes(wrongQuiz) ? 31 : 3;
    wrongQuiz = null;
    app.goToPage(board);
  });

  function openCertificate() {
    if (!completed.size) {
      app.showToast('사건을 해결하면 수료증을 저장할 수 있어요.');
      return;
    }
    app.openSecondary(81);
  }
  const saveTemplate = document.getElementById('record-save-template');
  for (const id of [42, 86]) {
    const screen = app.pages[id];
    screen.classList.add('record-save-page');
    const content = saveTemplate.content.cloneNode(true);
    content.querySelector('[data-save-certificate]').addEventListener('click', () => {
      openCertificate();
    });
    content.querySelector('[data-open-records]').addEventListener('click', () => {
      if (id === 42 && typeof window.onKioskSaveRecord === 'function') {
        app.soundFx.playSelectPop();
        window.onKioskSaveRecord();
        return;
      }
      app.openSecondary(80);
    });
    screen.append(content);
  }
  const qrPanel = document.createElement('div');
  qrPanel.className = 'qr-live';
  const qrImage = document.createElement('img');
  qrImage.src = 'current/certificate-qr.png';
  qrImage.alt = '휴대폰 카메라로 스캔하는 수료증 저장 QR 코드';
  const qrLocked = document.createElement('span');
  qrLocked.textContent = '사건을 해결하면 수료증을 저장할 수 있어요';
  qrPanel.append(qrImage, qrLocked);
  app.pages[83].append(qrPanel);
  area(83,214,272,268,264,'수료증 만들기',openCertificate);
  const recordArt = {
    hunter: ['image_9c5d4842.png','activity.png'],
    thief: ['image_5529f79d.png','image_dfd23d80.png'],
    bandit: ['image_06bef0fa.png','image_479a1a9d.png']
  };
  function showRecord(mission) {
    app.pages[82].querySelector('img').src = 'current/' + recordArt[mission][Number(completed.has(mission))];
    recordCount.textContent = completed.size + ' / 3';
  }
  Object.keys(missionNames).forEach((mission,index) => {
    area(82,[418,651,885][index],239,206,113,missionNames[mission]+' 사건파일',() => showRecord(mission));
  });

  app.saveCompletedMission = () => {
    completed.add(app.activeMission);
    try { localStorage.setItem(recordKey, JSON.stringify([...completed])); } catch { /* 기록은 현재 세션에서 유지됩니다. */ }
  };

  app.openSecondary = (id) => {
    if (app.currentPage === id) return;
    if (app.currentPage < 70) history.length = 0;
    if (principles.includes(id)) {
      visitedPrinciples.add(id);
      updatePrincipleStatus();
    }
    if (id === 100) resetPairs();
    if (id === 83) {
      qrImage.hidden = !completed.size;
      qrLocked.hidden = Boolean(completed.size);
    }
    if (id === 82) {
      showRecord([...completed][0] ?? 'hunter');
    }
    history.push(app.currentPage);
    app.goToPage(id);
  };

  app.backFromSecondary = () => {
    if (app.currentPage < 70) return false;
    const targetPage = history.pop() ?? 0;
    if (targetPage === 100 || app.currentPage === 100) resetPairs();
    app.goToPage(targetPage);
    return true;
  };
};
