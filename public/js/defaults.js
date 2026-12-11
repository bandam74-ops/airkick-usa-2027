/* 기본 콘텐츠 — 관리자 페이지에서 수정한 내용이 저장되면 그 내용이 우선합니다.
   확인되지 않은 경력·수상 실적은 넣지 않습니다. */
window.AK_DEFAULTS = {
  settings: {
    departureAt: "2027-02-03T00:00:00+09:00",
    returnAt: "2027-02-09T23:59:00+09:00",
    logoUrl: "",
    heroImage: "assets/photos/hero-starfield.jpg",
    heroImageMobile: "assets/photos/hero-starfield-m.jpg",
    projectImage: "",
    endingImage: "assets/photos/sunset-lineup.jpg"
  },

  leader: {
    name: "박동영",
    nameEn: "",
    role: "GENERAL DIRECTOR",
    photo: "assets/legends/leader.jpg",
    details: [
      "백석대학교 태권도전공 교수",
      "국가대표 태권도시범공연단 부감독",
      "대한태권도협회 격파상임심판 부위원장",
      "에어킥 총괄단장",
      "미국 글로벌 프로젝트 총괄"
    ],
    bio: ""
  },

  legends: [
    { name: "이찬민", nameEn: "", tagline: "젊은 태권도 세대가 주목하는 태권도 스타", details: [
        "2026 세계태권도연맹시범단 코치",
        "2026 백석대학교 자유품새단 특임코치",
        "2026 국기원 세계태권도한마당 홍보대사",
        "2026 US오픈 남자 17세 이상 자유품새 개인전 2위",
        "2021 아메리카 갓 텔런트 골든부저"
      ], bio: "", photo: "assets/legends/legend-1.jpg" },
    { name: "이석", nameEn: "", tagline: "에어킥 자유품새선수단 감독", details: [
        "에어킥태권도 총감독",
        "대한태권도협회 최연소 강사",
        "국기원대표시범단",
        "한국청소년위원회 태권도 세계화 표창"
      ], bio: "", photo: "assets/legends/legend-2.jpg" },
    { name: "허찬회", nameEn: "", tagline: "에어킥 태권도시범단 감독", details: [
        "에어킥 태권도 시범단 감독",
        "대한태권도협회 국가대표 시범단 단원",
        "MSc. The University of Edinburgh",
        "백석대학교 태권도 시범단 훈련부장",
        "UAE 군사훈련협력단 해외 파병",
        "MBN ‘위대한 쇼 태권’ 출연"
      ], bio: "", photo: "assets/legends/legend-3.jpg" },
    { name: "김준우", nameEn: "", tagline: "아이돌 출신의 특별한 퍼포먼스 멤버", details: [
        "2023 세계태권도연맹시범단 단원",
        "2026 백석대학교 자유품새단 초대 훈련부장",
        "2026 한국대학태권도연맹 회장기 자유품새 1위",
        "JTBC 아이돌 서바이벌 ‘PROJECT 7’ 출연",
        "활동명 DOHA 음반 활동"
      ], bio: "", photo: "assets/legends/legend-4.jpg" },
    { name: "정수진", nameEn: "", tagline: "전 자유품새 국가대표\n현 한국체육대학교 시범단", details: [
        "2022 고양시 세계선수권대회 자유품새 단체전 1위",
        "2024 충청남도 대표선발전 1위",
        "2024 제105회 전국체전 자유품새 개인전 3위",
        "2024 여성가족부 장관기 자유품새 대학일반부 1위",
        "2024 한국체육대학교 가온품새단 및 시범단 단원"
      ], bio: "", photo: "assets/legends/legend-5.jpg" },
    { name: "박경민", nameEn: "", tagline: "백석대학교 자유품새선수단 주장", details: [
        "2025~2026 KTA 국가대표 시범단",
        "2026 대학태권도연맹 회장기 자유품새 단체전 1위",
        "2024 웰빙 태권체조 1위",
        "2023~2024 충청남도 대표 시범단",
        "2022 경희대학교 총장기 자유품새 2위"
      ], bio: "", photo: "assets/legends/legend-6.jpg" },
    { name: "박선민", nameEn: "", tagline: "에어킥 마스코트", details: [
        "MLB 이벤트 광고 모델",
        "2025~2026 충청남도 대표 시범단",
        "국가대표 선발전 최연소 3회 연속 출전",
        "세계 태권도 한마당 태권체조 2위",
        "백석대학교 총장기 자유품새 개인전 1위"
      ], bio: "", photo: "assets/legends/legend-7.jpg" }
  ],

  schedule: [
    { date: "02.03", day: "WED", tag: "DEPARTURE & ARRIVAL", title: "대한민국 출국 · 미국 피닉스 도착", desc: "", highlight: false, image: "" },
    { date: "02.04", day: "THU", tag: "SIGHTSEEING & CONDITIONING", title: "현지 관광 및 컨디셔닝", desc: "", highlight: false, image: "" },
    { date: "02.05", day: "FRI", tag: "THE GRAND PERFORMANCE", title: "훈련 및 대형 무대 시범공연", desc: "대한민국 태권도의 주요 지도자 및 선수들이 함께하는 대형 무대 태권도 공연.\n태권도의 기술과 예술, 역동적인 퍼포먼스를 통해 미국 관객들에게 대한민국 태권도의 매력을 전달합니다.", highlight: true, image: "assets/venues/theater-stage.jpg", place: "700석 규모 공연장 · Gilbert, AZ" },
    { date: "02.06", day: "SAT", tag: "AIRKICK TRAINING SHOW", title: "에어킥 트레이닝 쇼", desc: "미국 태권도 지도자와 수련생들에게 에어킥만의 트레이닝 프로그램을 선보이고 함께 체험하는 트레이닝 쇼.", highlight: true, image: "assets/venues/arena-main.jpg", place: "2,000명 수용 체육관 · Chandler, AZ" },
    { date: "02.07", day: "SUN", tag: "AIRKICK SUMMIT", title: "에어킥 서밋", desc: "에어킥 교육 프로그램을 중심으로 미국 태권도 지도자들과 함께하는 글로벌 교육 교류의 장.", highlight: true, image: "assets/venues/arena-court.jpg", place: "2,000명 수용 체육관 · Chandler, AZ" },
    { date: "02.08", day: "MON", tag: "PHOENIX TOUR & DEPARTURE", title: "피닉스 지역 방문 및 출국", desc: "", highlight: false, image: "" },
    { date: "02.09", day: "TUE", tag: "ARRIVAL IN KOREA", title: "대한민국 도착", desc: "", highlight: false, image: "" }
  ],

  scholarship: {
    status: "선발 계획 단계",
    notices: [
      { label: "선발 방법", value: "1년간의 활동 · 지도진 추천 · 인터뷰" },
      { label: "선발 기준", value: "추후 공개 예정" },
      { label: "선발 일정", value: "추후 공개 예정" }
    ],
    announcement: "",
    stepsTitle: "1년의 노력으로 증명하는 세 개의 자리",
    stepsNote: "우수선수 3명은 1년 동안의 활동, 지도진 추천, 인터뷰를 거쳐 선발될 예정입니다.",
    steps: [
      { title: "1년간의 활동", en: "ONE YEAR JOURNEY", desc: "1년 동안의 수련과 활동 과정에서 보여 준 성실함과 꾸준함" },
      { title: "지도진 추천", en: "COACHES' RECOMMENDATION", desc: "곁에서 함께해 온 에어킥 지도진의 추천" },
      { title: "인터뷰", en: "INTERVIEW", desc: "태도와 배려, 도전정신을 확인하는 인터뷰" }
    ]
  },

  /* 공개 여부(revealed)와 보호자 동의(consent)가 모두 체크된 경우에만 홈페이지에 노출됩니다. */
  stars: [
    { revealed: false, consent: false, name: "", intro: "", photo: "" },
    { revealed: false, consent: false, name: "", intro: "", photo: "" },
    { revealed: false, consent: false, name: "", intro: "", photo: "" }
  ],

  /* 공연장 · 교육장 (시설 정보는 각 시설의 Facilitron 공개 안내 기준) */
  venues: [
    {
      tag: "THE PERFORMANCE STAGE", title: "PERFORMANCE THEATER", nameKo: "시범 · 공연장", city: "GILBERT, ARIZONA",
      capacity: "700", unit: "SEATS", capacityKo: "700석 규모 공연장",
      dates: "02.05 FRI · THE GRAND PERFORMANCE",
      desc: "전용 무대와 공연 조명·음향 설비를 갖춘 700석 규모의 공연장에서 대한민국 태권도의 기술과 예술, 역동적인 퍼포먼스를 선보입니다.",
      features: ["상설 공연 무대 (약 13m × 6.4m)", "공연 조명 콘솔 · 무대 조명", "무선 마이크 · 메인 PA 음향", "프로젝터 · 스크린", "냉난방 · 장애인 접근 가능"],
      image: "assets/venues/theater-stage.jpg", credit: "Photo · Facilitron", link: "https://facilities.facilitron.com/5e66b3f99809ae007976687b"
    },
    {
      tag: "TRAINING SHOW & SUMMIT", title: "SUMMIT ARENA", nameKo: "교육장 · 체육관", city: "CHANDLER, ARIZONA",
      capacity: "2,000", unit: "CAPACITY", capacityKo: "2,000명 수용 체육관",
      dates: "02.06 SAT TRAINING SHOW — 02.07 SUN SUMMIT",
      desc: "농구 풀코트 3면 규모의 대형 체육관에서 미국 태권도 지도자와 수련생이 함께하는 에어킥 트레이닝 쇼와 에어킥 서밋이 진행됩니다.",
      features: ["풀코트 3면 규모 메인 체육관", "무대 · 포디움", "음향 시스템 · 마이크", "프로젝터 · 스크린", "냉난방 · 주차 공간"],
      image: "assets/venues/arena-main.jpg", credit: "Photo · Facilitron", link: "https://facilities.facilitron.com/5add3d9a53d2100033d3e862"
    }
  ],

  /* 에어킥의 발자취 (PROJECT 섹션 아래 사진 섹션) */
  moments: [
    { src: "assets/photos/hanmadang-2026.jpg", caption: "2026 세계태권도한마당", date: "" },
    { src: "assets/photos/baekseok-cup-2026.jpg", caption: "2026 백석대학교총장배 전국태권도대회", date: "" },
    { src: "assets/photos/sunset-training.jpg", caption: "노을 아래 에어킥 합동 수련", date: "" },
    { src: "assets/photos/sunset-lineup.jpg", caption: "하나의 팀, 하나의 꿈", date: "" }
  ],

  gallery: []
};
