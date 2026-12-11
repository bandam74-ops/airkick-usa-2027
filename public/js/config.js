/*
 * AIRKICK USA 홈페이지 설정
 * ------------------------------------------------------------
 * 1) firebase: Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹) 의 firebaseConfig 값을 붙여넣으세요.
 *    비워두면 "데모 모드"로 동작합니다. (내용이 이 브라우저에만 저장되며 다른 사람에게 보이지 않음)
 * 2) kakaoJsKey: Kakao Developers > 내 애플리케이션 > 앱 키 > JavaScript 키
 *    비워두면 카카오톡 공유 버튼은 휴대폰 기본 공유창 / 링크 복사로 동작합니다.
 * 3) siteUrl: 실제 배포 주소 (예: https://airkick-usa.web.app) — 공유 링크에 사용됩니다.
 */
window.AIRKICK_CONFIG = {
  firebase: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },
  kakaoJsKey: "",
  siteUrl: "https://bandam74-ops.github.io/airkick-usa-2027/"
};
