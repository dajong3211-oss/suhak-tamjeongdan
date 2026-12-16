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
      <video playsinline muted hidden></video>
      <canvas width="764" height="876" hidden></canvas>
      <div class="certificate-face-guide" hidden></div>
      <img class="certificate-outfit" src="certificate-art/detective-outfit.svg" alt="" hidden>
      <button type="button" data-certificate-camera>카메라 켜기</button>
    </div>
    <label class="certificate-name">탐정 <input required maxlength="24" autocomplete="off" placeholder="이름 입력" aria-label="탐정 이름"></label>
    <p class="certificate-statement"></p>
    <p class="certificate-date"></p>
    <div class="certificate-actions">
      <button type="button" data-certificate-save>이미지 저장</button>
      <button type="button" data-certificate-print>인쇄하기</button>
    </div>
    <p class="certificate-status" role="status">사진은 이 기기에서만 사용돼요.</p>
  `);
  page.append(panel);
  const video = panel.querySelector('video');
  const photo = panel.querySelector('canvas');
  const name = panel.querySelector('input');
  const cameraButton = panel.querySelector('[data-certificate-camera]');
  const status = panel.querySelector('.certificate-status');
  // 사진에 씌우는 탐정 모자·코트 그림과, 카메라를 켜는 동안만 보이는 얼굴 위치 안내
  const outfit = panel.querySelector('.certificate-outfit');
  const faceGuide = panel.querySelector('.certificate-face-guide');
  panel.querySelector('.certificate-statement').textContent = statement.join('\n');
  panel.querySelector('.certificate-date').textContent = date;
  let stream = null;
  let cameraRequest = 0;
  let hasPhoto = false;

  function stopCamera() {
    cameraRequest++;
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    video.srcObject = null;
    video.hidden = true;
    outfit.hidden = true;
    faceGuide.hidden = true;
    photo.hidden = !hasPhoto;
    cameraButton.disabled = false;
    cameraButton.textContent = hasPhoto ? '다시 찍기' : '카메라 켜기';
  }

  function takePhoto() {
    const { videoWidth, videoHeight } = video;
    const aspect = photo.width / photo.height;
    const width = Math.min(videoWidth, videoHeight * aspect);
    const height = width / aspect;
    photo.getContext('2d').drawImage(video, (videoWidth - width) / 2, (videoHeight - height) / 2,
      width, height, 0, 0, photo.width, photo.height);
    if (outfit.complete && outfit.naturalWidth) photo.getContext('2d').drawImage(outfit, 0, 0, photo.width, photo.height);
    hasPhoto = true;
    stopCamera();
    status.textContent = '사진을 찍었어요. 이름을 확인한 뒤 저장하거나 인쇄하세요.';
  }

  cameraButton.addEventListener('click', async () => {
    if (stream) {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth) takePhoto();
      else status.textContent = '카메라가 준비되면 다시 눌러 주세요.';
      return;
    }
    const request = ++cameraRequest;
    cameraButton.disabled = true;
    status.textContent = '카메라 사용을 허용해 주세요.';
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }
      });
      if (request !== cameraRequest) {
        nextStream.getTracks().forEach(track => track.stop());
        return;
      }
      stream = nextStream;
      video.srcObject = stream;
      video.hidden = false;
      outfit.hidden = false;
      faceGuide.hidden = false;
      photo.hidden = true;
      await video.play();
      if (request !== cameraRequest) return;
      cameraButton.textContent = '사진 찍기';
      cameraButton.disabled = false;
      status.textContent = '탐정 모자 아래 점선에 얼굴을 맞추고 사진 찍기를 눌러 주세요.';
    } catch {
      if (request !== cameraRequest) return;
      stopCamera();
      status.textContent = '카메라를 열 수 없어요. 브라우저의 카메라 권한이나 연결 상태를 확인해 주세요.';
    }
  });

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
    leave: stopCamera,
    reset() {
      hasPhoto = false;
      stopCamera();
      photo.getContext('2d').clearRect(0, 0, photo.width, photo.height);
      name.value = '';
      status.textContent = '사진은 이 기기에서만 사용돼요.';
    }
  };
};
