# 둘이 한판

https://dydgus4263-prog.github.io/duo/

둘이 노는 커플 게임 모음. 한 기기에서 같이 하거나, 링크를 보내 멀리 있는 사람과 로그인 없이 같이 한다. 빌드 과정 없이 GitHub Pages에 그대로 올린다.

- `index.html`: 첫 화면(오늘의 세 판, 소원함, 온라인 방 만들기). `app.js`, `app.css`: 첫 화면과 게임이 함께 쓰는 것.
- `g/*.html`: 게임. 한 기기용 코드 그대로이고, 온라인에서 필요한 곳만 `NET.on`으로 나뉜다.
- `kit.js`, `kit.css`: 버튼이나 판으로 하는 새 게임(텔레파시, 그림 맞히기, 포켓볼 등)이 쓰는 틀. 누른 것은 `KIT.act(이름, 값)`으로 보내고, 두 화면이 같은 순간에 `KIT.acts[이름]`을 실행한다. 상태를 바꾸거나 난수를 쓰는 일은 그 안이나 타이머 안에서만 한다.
- `sound.js`: 모든 게임의 배경 음악과 효과음. 게임에서는 `SND.fx(이름)`, 긴박할 때 `SND.tense(0~1)`를 부른다. `net.js`보다 먼저 불러온다. 게임별 곡은 `OF`, 새 효과음은 `FX`에 넣는다.
- `online.js`: 방, 두 사람 잇기(WebRTC, 안 되면 Firebase Realtime Database로 중계), 방의 기록 맞추기.
- `net.js`: 게임 안에서 시계, 난수, 입력을 바꿔 끼워 두 화면을 1/60초 칸마다 똑같이 진행시킨다(락스텝). 어긋나면 다시 맞춘다.
- `config.js`: 데이터베이스 주소. 비우면 온라인 단추가 숨는다.
- `database.rules.json`: 알까기 사이트(`alkkagi`)와 함께 쓰는 데이터베이스의 규칙 사본. 이 사이트 때문에 바꾼 것은 없다.

새 게임을 넣을 때: `g/<id>.html`, `img/<id>.jpg`, `index.html`의 `G`. 스틱과 단추를 쓰는 게임은 `app.js`의 `PAD`, `HOW`, `own`과 `net.js`의 `PADGAME`, `how`에도 넣는다.

파일을 바꾸면 `?v=` 숫자(index.html의 `V`와 g/*.html 포함)를 모두 올린다: `sed -i "s/?v=1/?v=2/g; s/const V='1'/const V='2'/" index.html g/*.html`. 주고받는 방식이 바뀌면 `online.js`의 `V`도 올린다.

게임에서 난수는 `Math.random`, 시간은 `performance.now`/`requestAnimationFrame`/`setTimeout`만 쓴다. 기기마다 다른 값(화면 크기, 소리 설정 등)으로 게임 진행이나 난수 호출 횟수가 달라지면 두 화면이 어긋난다.

시험: 데이터베이스 에뮬레이터(9000번 포트)와 `node test/srv.js`를 켜고 `node test/e2e.js`.
글꼴 Jua의 사용 조건은 `jua-license.txt`.
