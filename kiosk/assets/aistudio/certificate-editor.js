window.installCertificateEditor = function installCertificateEditor(app, canIssue) {
  const page = app.pages[81];
  const layers = [
    ['border', 117.5, 94.5, 989, 513],
    ['paper', 142.5, 115.5, 938, 471],
    ['stitch', 164.5, 133.5, 895, 435],
    ['title', 316, 24, 582, 194.447],
    ['seal', 854, 438, 210, 201]
  ];
  const statement = [
    '위 학생은 수학 탐정단의 문제를 해결하여',
    '탐정 수료 과정을 성공적으로 마쳤음을 인증합니다.'
  ];
  const date = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' }).format(new Date());
  const panel = document.createElement('div');
  panel.className = 'certificate-editor';
  const logo = new Image();
  logo.src = 'exhibits/f1ceb840af3a7f7b.png';
  logo.alt = '';
  logo.className = 'certificate-museum-logo';
  panel.append(logo);
  const art = layers.map(([key, x, y, width, height]) => {
    const img = new Image();
    img.alt = key === 'title' ? '탐정단 수료증' : '';
    img.src = 'certificate-art/' + key + '.svg';
    Object.assign(img.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px' });
    panel.append(img);
    return img;
  });
  panel.insertAdjacentHTML('beforeend', `
    <div class="certificate-photo">
      <canvas width="764" height="876" hidden></canvas>
      <button type="button" data-certificate-camera>사진 찍기</button>
    </div>
    <label class="certificate-name">탐정 <input required maxlength="24" autocomplete="off" placeholder="이름 입력" aria-label="탐정 이름"></label>
    <p class="certificate-statement"></p>
    <p class="certificate-date"></p>
    <div class="certificate-actions">
      <button type="button" data-certificate-save>이미지 저장</button>
      <button type="button" data-certificate-print>인쇄하기</button>
    </div>
    <p class="certificate-status" role="status">사진은 이 기기에서만 사용돼요.</p>
    <div class="certificate-shoot" hidden>
      <div class="certificate-shoot-frame">
        <video playsinline muted></video>
        <canvas width="764" height="876" hidden></canvas>
        <div class="certificate-face-guide"></div>
        <img class="certificate-outfit" src="certificate-art/detective-outfit.svg" alt="">
        <div class="certificate-count" aria-live="assertive"></div>
        <div class="certificate-flash"></div>
      </div>
      <p class="certificate-shoot-msg"></p>
      <div class="certificate-shoot-actions">
        <button type="button" data-shoot-retake hidden>다시 찍기</button>
        <button type="button" data-shoot-done hidden>완료하기</button>
      </div>
      <button type="button" class="certificate-shoot-close" data-shoot-close aria-label="닫기">✕</button>
    </div>
  `);
  page.append(panel);
  const photo = panel.querySelector('.certificate-photo canvas');
  const name = panel.querySelector('input');
  const cameraButton = panel.querySelector('[data-certificate-camera]');
  const status = panel.querySelector('.certificate-status');
  // 크게 찍는 화면
  const shoot = panel.querySelector('.certificate-shoot');
  const frame = shoot.querySelector('.certificate-shoot-frame');
  const video = shoot.querySelector('video');
  const shot = shoot.querySelector('canvas');
  const outfit = shoot.querySelector('.certificate-outfit');
  const count = shoot.querySelector('.certificate-count');
  const flash = shoot.querySelector('.certificate-flash');
  const shootMsg = shoot.querySelector('.certificate-shoot-msg');
  const retakeBtn = shoot.querySelector('[data-shoot-retake]');
  const doneBtn = shoot.querySelector('[data-shoot-done]');
  panel.querySelector('.certificate-statement').textContent = statement.join('\n');
  panel.querySelector('.certificate-date').textContent = date;
  let stream = null;
  let cameraRequest = 0;
  let countToken = 0;
  let hasPhoto = false;

  // 카운트다운 '삑'과 셔터 '찰칵' (키오스크 소리 설정을 따름)
  function sound(kind) {
    const fx = app.soundFx;
    try {
      const ctx = fx?.ensureContext?.();
      if (!ctx || fx.isMuted || !fx.masterGain) return;
      const t = ctx.currentTime + .01;
      if (kind === 'tick') {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = 880;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .18);
        o.connect(g); g.connect(fx.masterGain); o.start(t); o.stop(t + .2);
        return;
      }
      const len = Math.floor(ctx.sampleRate * .03);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      [0, .07].forEach((dt, k) => {
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = k ? 2600 : 3800; f.Q.value = .9; g.gain.value = k ? .22 : .3;
        src.connect(f); f.connect(g); g.connect(fx.masterGain); src.start(t + dt);
      });
    } catch {}
  }

  function stopCamera() {
    cameraRequest++;
    countToken++;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
  }

  function closeShoot() {
    stopCamera();
    shoot.hidden = true;
    count.textContent = '';
    photo.hidden = !hasPhoto;
    cameraButton.disabled = false;
    cameraButton.textContent = hasPhoto ? '다시 찍기' : '사진 찍기';
  }

  // 찍는 중(카메라) / 찍은 뒤(사진 확인) 화면 바꾸기
  function setMode(mode) {
    frame.dataset.mode = mode;
    const live = mode === 'live';
    video.hidden = !live;
    outfit.hidden = !live;
    shot.hidden = live;
    retakeBtn.hidden = doneBtn.hidden = mode !== 'review';
  }

  async function countdown() {
    const token = ++countToken;
    setMode('live');
    shootMsg.textContent = '점선에 얼굴을 맞추세요. 곧 찍어요!';
    for (const n of [3, 2, 1]) {
      if (token !== countToken) return;
      count.textContent = n;
      count.classList.remove('is-pop'); void count.offsetWidth; count.classList.add('is-pop');
      sound('tick');
      await new Promise(r => setTimeout(r, 1000));
    }
    if (token !== countToken) return;
    count.textContent = '';
    capture();
  }

  function capture() {
    const { videoWidth, videoHeight } = video;
    if (!videoWidth) { shootMsg.textContent = '카메라가 준비되지 않았어요. 다시 찍기를 눌러 주세요.'; setMode('review'); doneBtn.hidden = true; return; }
    const aspect = shot.width / shot.height;
    const width = Math.min(videoWidth, videoHeight * aspect);
    const height = width / aspect;
    const ctx = shot.getContext('2d');
    ctx.save();
    // 화면에서 본 그대로(거울처럼) 찍힘
    ctx.translate(shot.width, 0); ctx.scale(-1, 1);
    ctx.drawImage(video, (videoWidth - width) / 2, (videoHeight - height) / 2, width, height, 0, 0, shot.width, shot.height);
    ctx.restore();
    if (outfit.complete && outfit.naturalWidth) ctx.drawImage(outfit, 0, 0, shot.width, shot.height);
    sound('shutter');
    flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on');
    setMode('review');
    shootMsg.textContent = '멋진 탐정 사진이에요! 마음에 들면 완료하기를 눌러 주세요.';
  }

  async function openShoot() {
    const request = ++cameraRequest;
    shoot.hidden = false;
    count.textContent = '';
    setMode('live');
    retakeBtn.hidden = doneBtn.hidden = true;
    shootMsg.textContent = '카메라 사용을 허용해 주세요.';
    cameraButton.disabled = true;
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }
      });
      if (request !== cameraRequest) { nextStream.getTracks().forEach(track => track.stop()); return; }
      stream = nextStream;
      video.srcObject = stream;
      await video.play();
      if (request !== cameraRequest) return;
      countdown();
    } catch {
      if (request !== cameraRequest) return;
      stopCamera();
      shootMsg.textContent = '카메라를 열 수 없어요. 브라우저의 카메라 권한이나 연결 상태를 확인해 주세요.';
    }
  }

  cameraButton.addEventListener('click', openShoot);
  retakeBtn.addEventListener('click', () => {
    if (stream) countdown();
    else openShoot();
  });
  doneBtn.addEventListener('click', () => {
    const ctx = photo.getContext('2d');
    ctx.clearRect(0, 0, photo.width, photo.height);
    ctx.drawImage(shot, 0, 0);
    hasPhoto = true;
    closeShoot();
    status.textContent = '사진을 넣었어요. 이름을 확인한 뒤 저장하거나 인쇄하세요.';
  });
  shoot.querySelector('[data-shoot-close]').addEventListener('click', closeShoot);

  function certificateImage(person) {
    const canvas = document.createElement('canvas');
    canvas.width = 2485;
    canvas.height = 1550;
    const ctx = canvas.getContext('2d');
    ctx.scale(2.5, 2.5);
    ctx.translate(-115, -19);
    ctx.fillStyle = '#fff';
    ctx.fillRect(115, 19, 994, 620);
    layers.forEach(([, x, y, width, height], index) => ctx.drawImage(art[index], x, y, width, height));
    ctx.beginPath();
    ctx.roundRect(211, 224, 221, 253, 13);
    ctx.fillStyle = '#fde1a2';
    ctx.fill();
    ctx.strokeStyle = '#271b1a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#271b1a';
    ctx.fillRect(226, 239, 191, 219);
    if (hasPhoto) ctx.drawImage(photo, 226, 239, 191, 219);
    ctx.fillStyle = '#241911';
    ctx.font = '700 24px Pretendard, "Malgun Gothic", sans-serif';
    ctx.fillText('탐정  ' + person, 471, 281, 390);
    ctx.font = '600 20px Pretendard, "Malgun Gothic", sans-serif';
    statement.forEach((line, index) => ctx.fillText(line, 471, 335 + index * 40));
    ctx.textAlign = 'center';
    ctx.font = '600 17px Pretendard, "Malgun Gothic", sans-serif';
    ctx.fillText(date, 612, 460);
    return canvas.toDataURL('image/png');
  }

  async function output(print) {
    const person = name.value.trim();
    if (!canIssue()) {
      status.textContent = '사건을 하나 이상 해결하면 수료증을 발급할 수 있어요.';
      return;
    }
    if (!person) {
      status.textContent = '탐정 이름을 입력해 주세요.';
      name.focus();
      return;
    }
    if (!hasPhoto) {
      status.textContent = '수료증에 넣을 사진을 먼저 찍어 주세요.';
      cameraButton.focus();
      return;
    }
    try {
      await Promise.all([...art.map(img => img.decode()), document.fonts.ready]);
      if (!page.classList.contains('is-active')) return;
      const url = certificateImage(person);
      if (print) {
        const frame = document.createElement('iframe');
        frame.title = '탐정단 수료증 인쇄';
        frame.className = 'certificate-print-frame';
        frame.srcdoc = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>탐정단 수료증</title><style>@page{size:A4 landscape;margin:10mm}body{margin:0;text-align:center}img{display:block;width:100%;height:auto}</style></head><body><img alt="탐정단 수료증" src="' + url + '"></body></html>';
        frame.addEventListener('load', () => {
          frame.contentWindow.addEventListener('afterprint', () => frame.remove(), { once: true });
          frame.contentWindow.focus();
          frame.contentWindow.print();
        }, { once: true });
        document.body.append(frame);
      } else {
        const download = document.createElement('a');
        download.href = url;
        download.download = '수학탐정단-' + person.replace(/[\\/:*?"<>|]/g, '-') + '-수료증.png';
        download.click();
      }
    } catch {
      status.textContent = '수료증을 준비하지 못했어요. 잠시 뒤 다시 시도해 주세요.';
    }
  }
  panel.querySelector('[data-certificate-save]').addEventListener('click', () => output(false));
  panel.querySelector('[data-certificate-print]').addEventListener('click', () => output(true));
  window.addEventListener('pagehide', stopCamera);
  return {
    leave: closeShoot,
    reset() {
      hasPhoto = false;
      closeShoot();
      photo.getContext('2d').clearRect(0, 0, photo.width, photo.height);
      name.value = '';
      status.textContent = '사진은 이 기기에서만 사용돼요.';
    }
  };
};
