# 수학 탐정단 키오스크 — 작업 소개 사이트

정적 웹사이트(HTML·CSS·JS)라서 빌드 없이 이 폴더를 그대로 아무 정적 호스팅(Netlify, Vercel, GitHub Pages, Cloudflare Pages 등)에 올리면 됩니다.

## 구조
- `index.html` — 작업 소개 페이지 (모션 영상 + 키오스크 체험 화면)
- `kiosk/index.html` — 키오스크 본체 (1920×1080 화면, 창 크기에 맞춰 축소)
- `kiosk/assets/aistudio/` — 화면 그림, 스크립트, 연출(detective-fx.js/css), 글꼴, 범인 대사 음성
- `kiosk/vendor/mediapipe/` — 각도 문제의 팔 동작 인식 모델 (MediaPipe Pose)
- `media/` — 소개 페이지의 모션 영상·사진

## 카메라 (괴도 사건 '예고장의 사라진 각도를 맞춰라')
- `https://` 주소(또는 localhost)에서만 카메라가 켜집니다. 첫 사용 때 브라우저의 카메라 허용을 눌러야 합니다.
- 소개 페이지의 체험 화면은 `<iframe ... allow="camera; fullscreen">`으로 카메라를 허용해 두었습니다.
- 다른 사이트 안에 iframe으로 넣을 때는 그 iframe에도 `allow="camera"`가 있어야 합니다. 없으면 '카메라 없이 풀기'로 안내합니다.
- 동작 인식 파일은 `kiosk/vendor/mediapipe/`에서 읽습니다. 이 폴더를 빼면 카메라가 켜졌다가 바로 꺼집니다.
- `.task` 파일을 내려주지 못하는 호스팅에서는 같은 내용의 `pose-model.js`를 대신 읽습니다.

## 확인 방법
로컬에서 `python3 -m http.server 8000` 실행 후 http://localhost:8000 을 열면 카메라까지 동작합니다.
