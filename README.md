# 2027 AIRKICK USA T.K.D DEMO SUMMIT — 홈페이지

에어킥 수련생·학부모 대상 미국 피닉스 글로벌 프로젝트 이벤트 홈페이지입니다.
빌드 과정이 없는 정적 사이트(HTML/CSS/JS)이며, 관리자 로그인·콘텐츠 저장은 **Firebase**(Authentication · Firestore · Storage)를 사용합니다.

```
public/
  index.html        공개 홈페이지
  admin.html        관리자 콘솔 (로그인 후 콘텐츠 수정)
  css/style.css     홈페이지 디자인
  css/admin.css     관리자 디자인
  js/config.js      ★ Firebase · 카카오 키 설정 파일
  js/defaults.js    기본 문구 (멤버·일정·공지 초기값)
  js/store.js       데이터 저장/인증/업로드
  js/site.js        홈페이지 동작 (렌더링·카운트다운·공유·팝업)
  js/admin.js       관리자 콘솔 동작
  assets/og-image.jpg  카카오톡 링크 미리보기 이미지 (1200×630, 시범단 엠블럼 포함)
  assets/logo-airkick-white.png / -gold.png   메인 로고 (어두운 배경용 흰색·골드 변환본)
  assets/logo-mark-white.png / -gold.png      메인 로고의 독수리 심볼만 분리한 버전
  assets/emblem-demo-team.png                 태권도 시범단 엠블럼 (파비콘 겸용)
firestore.rules     데이터베이스 보안 규칙
storage.rules       파일 저장소 보안 규칙
firebase.json       Firebase Hosting 배포 설정
```

---

## 1. 바로 미리보기 (데모 모드)

`public/index.html` 을 더블클릭해 브라우저로 열면 됩니다.
`js/config.js` 의 Firebase 값이 비어 있으면 **데모 모드**로 동작합니다.

- `admin.html` 에서 로그인 없이 편집해 볼 수 있습니다.
- 저장한 내용은 **그 브라우저에만** 남고 다른 사람에게는 보이지 않습니다. (화면 하단에 노란 안내 띠 표시)
- 실제 운영 전에는 반드시 아래 2~4단계를 진행하세요.

---

## 2. Firebase 연결 (실제 관리자 로그인 · 저장)

1. <https://console.firebase.google.com> → **프로젝트 추가** (예: `airkick-usa`)
2. **빌드 > Authentication** → 시작하기 → 로그인 방법에서 **이메일/비밀번호** 사용 설정
3. **Authentication > 사용자** → **사용자 추가** 로 관리자 이메일·비밀번호 생성
   → 생성된 사용자의 **사용자 UID** 를 복사해 둡니다.
4. **빌드 > Firestore Database** → 데이터베이스 만들기 (위치: `asia-northeast3 (서울)` 권장, 프로덕션 모드)
5. Firestore **데이터** 탭에서
   - 컬렉션 ID `admins` 생성 → 문서 ID에 **3번에서 복사한 UID** 입력 → 필드는 아무거나 (예: `name` = `관리자`)
   - 관리자를 더 추가하려면 같은 방법으로 `admins` 에 UID 문서를 추가합니다.
   - (UID를 모르면: 관리자 페이지에서 로그인하면 "관리자로 등록되어 있지 않습니다" 화면에 UID가 표시됩니다.)
6. Firestore **규칙** 탭 → 이 저장소의 `firestore.rules` 내용을 붙여넣고 **게시**
7. **빌드 > Storage** → 시작하기 → **규칙** 탭에 `storage.rules` 내용을 붙여넣고 **게시**
   - ⚠️ 2024년 10월 이후 새로 만든 Firebase 프로젝트는 Storage 사용 시 **Blaze(종량제) 요금제** 전환이 필요합니다.
     무료 사용량(저장 5GB, 다운로드 일 1GB 수준) 안에서는 비용이 거의 발생하지 않지만, Google Cloud 예산 알림을 꼭 설정해 두세요.
   - 긴 영상은 Storage 대신 유튜브(일부공개)에 올리고 관리자 페이지에서 **유튜브 링크 추가**를 쓰면 비용·속도 면에서 유리합니다.
8. **프로젝트 설정(톱니바퀴) > 일반 > 내 앱 > 웹 앱 추가(</>)** → 표시되는 `firebaseConfig` 값을
   `public/js/config.js` 의 `firebase: { ... }` 에 그대로 붙여넣습니다.

이제 `admin.html` 에 접속하면 로그인 화면이 나오고, 저장한 내용은 모든 방문자에게 즉시 반영됩니다.

### 보안 구조
| 데이터 | 위치 | 읽기 | 쓰기 |
|---|---|---|---|
| 홈페이지 콘텐츠 | Firestore `site/content` | 누구나 | 관리자만 |
| 미공개 장학생 정보 | Firestore `private/stars` | 관리자만 | 관리자만 |
| 관리자 명단 | Firestore `admins/{uid}` | 본인만 | 콘솔에서만 |
| 공개 사진·영상 | Storage `uploads/` | 누구나 | 관리자만 (이미지·영상, 300MB 이하) |
| 장학생 사진 | Storage `private/stars/` | 관리자만 | 관리자만 |

- 장학생 정보는 **‘보호자 동의 확인’ + ‘홈페이지 공개’ 가 모두 체크된 경우에만** 공개 문서에 복사됩니다.
  그 전까지 입력한 이름·사진은 관리자 전용 문서에만 저장되어, 홈페이지 소스나 데이터베이스를 직접 조회해도 보이지 않습니다.
- `firebaseConfig` 의 apiKey 는 공개되어도 되는 식별자입니다. 보안은 위 규칙으로 보장됩니다.

---

## 3. 카카오톡 공유 설정 (선택)

키가 없어도 **링크 복사**와 휴대폰 기본 공유창(카카오톡 선택 가능)으로 동작합니다.
카카오톡 공유 카드(이미지+버튼)를 쓰려면:

1. <https://developers.kakao.com> → 내 애플리케이션 → 애플리케이션 추가
2. **앱 설정 > 플랫폼 > Web** 에 배포 주소(예: `https://airkick-usa.web.app`) 등록
3. **앱 키 > JavaScript 키** 를 `public/js/config.js` 의 `kakaoJsKey` 에 입력
4. `siteUrl` 에 배포 주소 입력

---

## 4. 배포 (인터넷에 공개)

### 방법 A — Netlify Drop (가장 쉬움, 설치 불필요)
1. <https://app.netlify.com/drop> 접속
2. `public` 폴더를 통째로 끌어다 놓기 → 주소 발급 (사이트 설정에서 이름 변경 가능)
3. 수정 후 다시 배포할 때는 Netlify 사이트의 **Deploys** 탭에 다시 끌어다 놓기

### 방법 B — Firebase Hosting (Node.js 필요)
```bash
npm install -g firebase-tools
firebase login
firebase use --add          # 2단계에서 만든 프로젝트 선택
firebase deploy             # hosting + firestore/storage 규칙 동시 배포
```
→ `https://<프로젝트ID>.web.app` 주소로 공개됩니다.

### 배포 후 꼭 할 일 — 카카오톡 미리보기
카카오톡은 링크 미리보기 이미지를 **절대 주소**로만 읽습니다. `public/index.html` 상단에서:
```html
<meta property="og:image" content="https://실제주소/assets/og-image.jpg">
<meta property="og:url" content="https://실제주소/">
```
로 바꾼 뒤 다시 배포하세요. 미리보기가 예전 것으로 보이면
<https://developers.kakao.com/tool/debugger/sharing> 에서 주소를 넣고 **캐시 초기화**를 누르면 됩니다.

---

## 5. 관리자 페이지에서 할 수 있는 것

| 탭 | 내용 |
|---|---|
| 기본 설정 · 이미지 | D-DAY 기준 출국·귀국 일시(KST), 메인/엔딩/PROJECT 배경 사진, 로고 |
| 총괄단장 | 박동영 총괄단장 사진·직함·이력·소개 |
| 7 레전드 | 멤버별 사진·이름·영문명·대표 문구·세부 이력(팝업)·소개, 순서 변경/추가/삭제 |
| 일정 | 날짜·요일·일정명·설명·사진·장소, ‘핵심 일정 강조’(사진과 함께 크게) |
| 에어킥 발자취 사진 | PROJECT 아래 ‘WE ARE AIRKICK’ 사진 모음 — 업로드·설명·순서 변경 (1번 크게, 4번 가로 전체) |
| 공연장 · 교육장 | 시설 사진·이름·도시·수용 숫자(크게 표시)·규모 배지·사용 일정·소개·특징, 시설 추가/삭제 |
| 장학생 · 공지 | 진행 상태 배지, 선발 방법/기준/일정/지원 범위 항목, 선발 과정 안내(1년간의 활동 → 지도진 추천 → 인터뷰) 단계 편집, 업데이트 공지, STAR 01~03 공개 |
| 현지 사진 · 영상 | 사진·영상 업로드, 유튜브 링크 추가 — 1개 이상 등록 시 홈페이지에 ‘ON THE STAGE’ 섹션 자동 표시 |

- 사진은 업로드 시 자동으로 적정 크기(최대 2000px)로 줄여 저장합니다.
- 모든 변경은 하단 **[저장하고 홈페이지에 반영]** 을 눌러야 공개됩니다.
- 카운트다운: 출국 전 `D-n` + 일/시/분/초 → 출국~귀국 사이 `DAY n · LIVE FROM PHOENIX` → 귀국 후 `MISSION COMPLETE`

## 6. 콘텐츠 원칙 (기획서 반영 사항)
- 멤버 사진은 임시 인물 이미지를 쓰지 않고 `PHOTO COMING SOON` 사진 영역으로 표시합니다.
- 확인되지 않은 경력·수상 실적은 넣지 않았습니다. 관리자 페이지에서 확인된 내용만 추가해 주세요.
- 장학생은 선발 미확정 상태이므로 신청·합격을 보장하는 문구 없이 ‘선발할 계획’, ‘추후 공개 예정’으로만 표기합니다.
- 미국 헤드쿼터는 ‘구축 추진 중’, ‘설립을 추진하고 있는 단계’로 명시합니다.
- 미성년 수련생의 사진·프로필은 보호자 동의 확인 후에만 공개됩니다.

## GitHub Pages 배포 (현재 사용 중)

- 저장소: https://github.com/bandam74-ops/airkick-usa-2027
- 주소: https://bandam74-ops.github.io/airkick-usa-2027/
- `main` 브랜치에 push 하면 `.github/workflows/pages.yml` 이 `public/` 폴더를 자동 배포합니다 (1~2분 소요).
- `public/assets/members/` (배치 전 수련생 사진)는 `.gitignore` 로 제외되어 있습니다. 보호자 동의 확인 후 관리자 화면에서 업로드하거나, 제외 설정을 해제하고 커밋하세요.
- Firebase 를 연결하기 전까지는 데모 모드입니다. 관리자 화면에서 수정한 내용은 **수정한 그 브라우저에만** 저장되며 방문자에게는 보이지 않습니다.
