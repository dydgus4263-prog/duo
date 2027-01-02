# 둘이 한판

https://dydgus4263-prog.github.io/duo/

둘이 노는 커플 게임 모음. 한 기기에서 같이 하거나, 링크를 보내 멀리 있는 사람과 로그인 없이 같이 한다. 빌드 과정 없이 GitHub Pages에 그대로 올린다.

- 주소를 열면 우리 집(`home.html`)이 먼저 열리고, 게임은 집 안의 '게임'에서 고른다. 게임 고르는 화면은 `index.html?play`(방은 `&r=`, 상대가 모이면 바로 열 게임은 `?play=<id>`).
- `games.js`: 게임 목록 `GAMES`와 새 게임 표시 `GAMES_NEW`. `index.html`과 `home.html`이 함께 쓴다. 바꾸면 두 파일의 `games.js?v=`를 올린다.
- `index.html`: 게임 고르는 화면(오늘의 세 판, 소원함, 온라인 방 만들기). `app.js`, `app.css`: 첫 화면과 게임이 함께 쓰는 것.
- `g/*.html`: 게임. 한 기기용 코드 그대로이고, 온라인에서 필요한 곳만 `NET.on`으로 나뉜다.
- `kit.js`, `kit.css`: 버튼이나 판으로 하는 새 게임(텔레파시, 그림 맞히기, 포켓볼 등)이 쓰는 틀. 누른 것은 `KIT.act(이름, 값)`으로 보내고, 두 화면이 같은 순간에 `KIT.acts[이름]`을 실행한다. 상태를 바꾸거나 난수를 쓰는 일은 그 안이나 타이머 안에서만 한다.
- `sound.js`: 모든 게임의 배경 음악과 효과음. 게임에서는 `SND.fx(이름)`, 긴박할 때 `SND.tense(0~1)`를 부른다. `net.js`보다 먼저 불러온다. 게임별 곡은 `OF`, 새 효과음은 `FX`에 넣는다.
- `online.js`: 방, 두 사람 잇기(WebRTC, 안 되면 Firebase Realtime Database로 중계), 방의 기록 맞추기.
- `net.js`: 게임 안에서 시계, 난수, 입력을 바꿔 끼워 두 화면을 1/60초 칸마다 똑같이 진행시킨다(락스텝). 어긋나면 다시 맞춘다.
- `config.js`: 데이터베이스 주소. 비우면 온라인 단추가 숨는다.
- `database.rules.json`: 알까기 사이트(`alkkagi`)와 함께 쓰는 데이터베이스의 규칙 사본. 이 사이트 때문에 바꾼 것은 없다.

새 게임을 넣을 때: `g/<id>.html`, `img/<id>.jpg`, `games.js`. 스틱과 단추를 쓰는 게임은 `app.js`의 `PAD`, `HOW`, `own`과 `net.js`의 `PADGAME`, `how`에도 넣는다.

파일을 바꾸면 `?v=` 숫자(index.html의 `V`와 g/*.html 포함)를 모두 올린다: `sed -i "s/?v=1/?v=2/g; s/const V='1'/const V='2'/" index.html g/*.html`. 주고받는 방식이 바뀌면 `online.js`의 `V`도 올린다.

게임에서 난수는 `Math.random`, 시간은 `performance.now`/`requestAnimationFrame`/`setTimeout`만 쓴다. 기기마다 다른 값(화면 크기, 소리 설정 등)으로 게임 진행이나 난수 호출 횟수가 달라지면 두 화면이 어긋난다.

시험: 데이터베이스 에뮬레이터(9000번 포트)와 `node test/srv.js`를 켜고 `node test/e2e.js`.
글꼴 Jua의 사용 조건은 `jua-license.txt`.

## 둘이 키우기 (`pet.html`, `pet/`)

두 사람이 각자 시간 날 때 들러 같이 키우는 육성 게임. 다른 게임과 달리 락스텝(`net.js`)을 쓰지 않고 따로 열리는 페이지다.

- `pet/core.js`: 규칙. 행동 하나가 op 하나이고 `apply(상태, op)`로만 바뀐다. 저장이 겹치면 최신 상태에 다시 적용한다.
- `pet/sync.js`: 저장. 둘이 한판 방 링크(`?r=`)를 같이 쓰고 `rooms/<방>2`에 상태, `<방>3`~`z`에 질문 일기장을 둔다. 데이터베이스 규칙은 그대로다.
- `pet/art.js` 그림, `pet/games.js` 미니게임, `pet/questions.js` 오늘의 질문(새 질문은 맨 뒤에만 붙인다), `pet/ui.js` 화면.
- 파일을 바꾸면 `pet.html`의 `?v=`(art.js는 `index.html`도)를 올린다. 저장된 상태의 모양을 바꾸면 `core.js`의 `clean`이 예전 상태도 받아들이게 한다.
- 시험: `node test/pet.js`.

## 우리 집 꾸미기 (`home.html`, `home/`)

부엌, 거실, 침실과 마당이 이어진 전원주택 한 채를 입체로 꾸미는 게임. 둘이 키우기처럼 락스텝을 쓰지 않고, 같이 있어도 따로 들러도 이어진다.

- `home/core.js`: 규칙과 가구 목록(`ITEMS`), 손님(`GUEST`), 둘의 순간(`MOM`). 행동 하나가 op 하나이고 `apply(상태, op)`로만 바뀐다.
- `home/models.js`: 가구와 토끼, 곰의 모양. 새 가구는 `core.js`의 `ITEMS`에 두 글자 이름으로 넣고 같은 이름의 모양을 `M`에 넣는다. 손님은 번호로 저장되므로 새 손님은 맨 뒤에만 붙인다.
- 땅은 가로 36칸, 세로 26칸이고 방마다 자리(`OFF`)와 크기(`SZ`)가 있다. 물건 좌표는 방 안에서 센다. 방 사이는 문(`DOORS`, `MAT`)으로만 지나간다.
- `home/house.js`: 벽, 문, 지붕 덮인 겉모습, 돌담, 뒷산, 계절마다 바뀌는 나무. 카메라 쪽 벽은 저절로 낮아진다.
- `home/sky.js`: 시간에 따른 빛, 비와 눈, 꽃잎과 낙엽. 게임 속 시간은 `CORE.world(상태, 지금)`이 정해 두 사람이 같은 것을 본다(진짜 1초가 1분, 한 계절은 사흘). 같이 누워 자면 `sk`(건너뛴 분)가 늘어 아침이 된다. 들르기 코인, 오늘의 가구, 손님은 진짜 날짜를 따른다.
- `home/trip.js`: 자동차와 근교 세 곳. 방 번호 4부터이고 걷는 칸과 앉는 곳은 `core.js`의 `PLACES`에 있다. 모양을 옮기면 `bl`(막힌 칸)과 `sp`(앉는 곳)도 같이 고친다.
- 캐릭터 겉모습은 `LOOK` 차례대로 한 글자씩 이은 문자열이다. 새 항목과 새 모양은 맨 뒤에만 붙인다.
- 시험할 때 `HOME.fix={h,sn,wx,sd}`를 넣으면 시각, 계절, 날씨가 고정된다.
- `home/road.js`: 차로 오가는 길(바닷길, 숲길, 들판길). `trip`을 누른 사람(`dv`)이 운전하고 차 위치는 `/a` 신호로 상대에게 보낸다. 시험에서 길을 건너뛰려면 `HOME.W.V.quick=true`.
- `home/view.js`: 카메라, 걷기, 누른 곳 찾기. `home/ui.js`: 화면과 조작.
- `home/sync.js`: 저장. 둘이 한판 방 링크(`?r=`)를 같이 쓰고, 방 번호를 SHA-256으로 바꾼 `rooms/<바꾼 번호>1`에 둔다. 0번에는 방을 하나씩 늘리던 첫 모양이 남아 있을 수 있고, 처음 열 때 `CORE.migrate`로 옮긴다. 데이터베이스 규칙은 그대로다. 저장 한 번은 6000자까지라 물건은 11글자로 줄인다(방마다 60개까지).
- `home/three.js`: three.js 0.188.0에서 쓰는 것만 esbuild로 묶은 파일(MIT, `home/three-license.txt`).
- 파일을 바꾸면 `home.html`과 `home/*.js`의 `?v=`를 모두 올린다: `sed -i "s/?v=7/?v=8/g" home.html home/*.js` (`pet/art.js`와 `config.js`의 번호는 둘이 키우기와 맞춘다).
- 시험: `test/home.js` 맨 위 설명.
