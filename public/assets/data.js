/* free-stack — 0원 풀스택 조합기 데이터
 * 모든 무료 티어 수치는 2026-12-21 기준 공식 문서/실측에서 확인한 값만 담았습니다.
 * 확인일이 다른 항목은 각 항목의 verified 필드에 따로 표시됩니다.
 */
window.FS_DATA = {
  verified: "2026-12-21",
  siteUrl: "https://yjun-free-stack.pages.dev/",
  freeAiUrl: "https://yjun-free-ai.pages.dev/",
  repoUrl: "https://github.com/buriburiyj/free-stack",

  categories: [
    { id: "hosting", labelKey: "catHosting" },
    { id: "backend", labelKey: "catBackend" },
    { id: "database", labelKey: "catDatabase" },
    { id: "auth-email", labelKey: "catAuthEmail" },
    { id: "ai", labelKey: "catAi" }
  ],

  ui: {
    ko: {
      brandSub: "0원 풀스택 조합기",
      navBuilder: "조합기",
      navCatalog: "카탈로그",
      navAlerts: "알림 구독",
      navExcluded: "제외 목록",
      langLabel: "언어",
      themeToDark: "다크",
      themeToLight: "라이트",
      kicker: "FREE TIER DIRECTORY · VERIFIED 2026-12-21",
      heroTitle1: "카드 없이 조립하는",
      heroTitle2: "0원 풀스택",
      heroLede: "호스팅·백엔드·DB·인증·메일·AI API를 카드 등록 없이 0원으로 조합합니다. 모든 한도는 공식 문서에서 직접 확인했고, 함정은 미리 적어 두었습니다.",
      statItems: "무료 티어",
      statCats: "카테고리",
      statPresets: "프리셋",
      statCost: "월 예상 비용",
      crossBadge: "자매 사이트",
      crossTitle: "free-ai — 무료 AI API 실시간 레이더",
      crossDesc: "카드 없이 쓰는 무료 AI 모델·제공사의 생존 상태를 6시간마다 실측합니다. 이 사이트 AI 카테고리와 같은 데이터를 씁니다.",
      crossCta: "free-ai 열기 ↗",
      builderTitle: "0원 풀스택 조합기",
      builderDesc: "만들고 싶은 서비스를 고르면 호스팅·백엔드·DB·인증·메일·AI API를 0원 조합으로 맞춰 줍니다. 스타터 설정은 클릭 한 번으로 복사됩니다.",
      presetAi: "AI 웹앱/챗봇",
      presetSaas: "풀스택 SaaS",
      presetBot: "상시 실행 봇",
      presetStatic: "정적 사이트/블로그",
      presetSumAi: "브라우저에서 바로 쓰는 AI 챗봇 — Cloudflare Pages + Workers + D1, Groq/Gemini 폴백 체인.",
      presetSumSaas: "로그인·구독이 있는 웹 서비스 — Pages + Workers + Postgres(Supabase) + Resend.",
      presetSumBot: "5분마다 도는 크론 봇 — Workers Cron + Upstash Redis 상태 저장 + Brevo 알림.",
      presetSumStatic: "문서·블로그·포트폴리오 — Cloudflare Pages 정적 호스팅 + 도메인 메일 라우팅.",
      optFreeOnly: "카드 등록 불필요만",
      optAlwaysOn: "24시간 무중단",
      optEasySignup: "이메일/GitHub만으로 시작",
      costLabel: "/ 월 예상 비용",
      costNote: "무료 한도 안에서 쓸 때 기준 · 카드 등록 0회",
      slotsTitle: "추천 스택",
      slotHosting: "호스팅",
      slotBackend: "백엔드",
      slotDatabase: "DB",
      slotAuth: "인증",
      slotEmail: "메일",
      slotAi: "AI API",
      emptyBackend: "정적 파일만 — 폼·API가 필요하면 Pages Functions 추가",
      emptyDb: "불필요 — 댓글·조회수 저장이 필요하면 D1/KV",
      emptyAuth: "불필요 — 공개 사이트",
      emptyAuthBot: "불필요 — 봇 토큰으로 동작",
      extrasTitle: "확장 후보 (선택)",
      extrasHint: "위 조합만으로 0원입니다. 더 필요하면 여기서 골라 붙이세요.",
      limitsTitle: "주의할 한계",
      noteAlwaysOn: "24시간 무중단: 1주 미사용 시 멈추는 Supabase 대신 D1 + Clerk 조합으로 바꿨습니다.",
      noteFreeOnly: "카드 불필요만: 결제수단이 필요한 확장 후보(Oracle Always Free·R2)를 뺐습니다.",
      noteEasySignup: "이메일/GitHub만: 휴대폰 OTP·Discord가 필요한 후보(NVIDIA NIM·Altare)는 뺐습니다.",
      starterTitle: "스타터 설정 — 클릭해서 복사",
      tabWrangler: "wrangler.toml",
      tabEnv: ".env.example",
      tabArch: "아키텍처 요약",
      copyFile: "이 파일 복사",
      copyAll: "전체 복사",
      copied: "복사됨 ✓",
      copyFail: "복사 실패 — 코드를 직접 선택해 주세요",
      gateLeft: "🎁 무료 체험 {n}회 남음 · 복사·다운로드",
      gateDone: "체험 종료 · 로그인하고 계속하기 →",
      gateLoginMsg: "1초 무료 가입으로 무제한 이용 & 내 기록 저장",
      vipChipTitle: "VIP 모드 · 광고·홍보 숨김 ({label})",
      vipNoticeInvalid: "VIP 링크를 찾을 수 없어요. 일반 모드로 계속 이용할 수 있어요.",
      vipNoticeUsed: "이 VIP 링크는 이미 다른 기기에서 사용됐어요. 일반 모드로 계속 이용할 수 있어요.",
      vipNoticeExpired: "VIP 링크가 만료됐어요. 일반 모드로 계속 이용할 수 있어요.",
      vipNoticeRevoked: "이 VIP 링크는 회수됐어요. 일반 모드로 계속 이용할 수 있어요.",
      savePreset: "💾 내 조합 저장",
      savePresetDone: "계정에 조합을 저장했어요",
      downloadFile: "이 파일 다운로드",
      downloaded: "다운로드했어요",
      catalogTitle: "무료 스택 카탈로그",
      catalogDesc: "카테고리·필터로 추려 보세요. 한도는 확인일 기준 공식 문서 숫자이고, 함정은 무료 티어에서 가장 많이 밟는 지점입니다.",
      catAll: "전체",
      catHosting: "Frontend/Hosting",
      catBackend: "Backend/Server",
      catDatabase: "Database",
      catAuthEmail: "Auth & Email",
      catAi: "AI API",
      filterCard: "카드 등록 불필요",
      filterAlwaysOn: "24시간 무중단",
      filterEasySignup: "이메일/GitHub만으로 시작",
      searchPlaceholder: "이름 · 한도 · 함정 검색",
      resultsCount: "{n} / {total}개",
      aiCrossTitle: "AI API는 free-ai에서 실시간 실측 중",
      aiCrossDesc: "무료 모델 111종·제공사 53곳의 상태를 6시간마다 확인합니다. 무료 모델은 자주 바뀌니 실제 호출 전에 free-ai에서 최신 목록을 확인하세요.",
      badgeCardNone: "카드 불필요",
      badgeCardOptional: "카드 선택",
      badgeCardRequired: "카드 필요",
      badgeSleepNone: "유휴 슬립 없음",
      badgeSleepScale0: "스케일-투-제로",
      badgeSleepIdle: "유휴 슬립",
      badgeSleepPause: "장기 미사용 정지",
      badgeSignupEmail: "이메일·GitHub 가입",
      badgeSignupPhone: "휴대폰 인증 필요",
      badgeSignupDiscord: "Discord 필수",
      badgeSignupNone: "가입 없음",
      verifiedLabel: "확인",
      sourceLink: "출처 ↗",
      trapLabel: "함정",
      emptyFilter: "조건에 맞는 항목이 없습니다. 필터를 하나 해제해 보세요.",
      alertsTitle: "매주 신규 0원 스택·한도 변경 알림",
      alertsDesc: "새로 추가한 0원 스택과 바뀐 무료 한도·종료 예정을 매주 한 통으로 정리해 보내요. 광고 없음 · 언제든 해지.",
      alertsEmail: "알림 받을 이메일",
      alertsPlaceholder: "you@example.com",
      alertsBtn: "구독",
      alertsWorking: "신청 중…",
      alertsOk: "구독 완료! 새 0원 스택·한도 변동이 정리되면 이 이메일로 보내 드릴게요.",
      alertsDup: "이미 구독 중인 이메일이에요. 새 소식이 생기면 보내 드릴게요.",
      alertsErrEmail: "이메일 주소를 확인해 주세요.",
      alertsErrNet: "지금은 구독 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.",
      alertsFine: "이메일은 구독 저장과 주간 알림 발송에만 쓰여요. 광고 없음 · 언제든 해지.",
      privacyLink: "개인정보",
      freeAiOpen: "free-ai 열기 ↗",
      sponsorAsk: "스폰서·광고 문의",
      sponsorTitle: "스폰서·광고 문의",
      sponsorSub: "free-stack의 스폰서 슬롯·제휴를 제안해 주세요.",
      sponsorClose: "닫기",
      sponsorCompany: "회사·서비스명",
      sponsorCompanyPh: "회사 또는 서비스 이름",
      sponsorEmail: "답장 받을 이메일",
      sponsorEmailPh: "you@example.com",
      sponsorArea: "희망 영역",
      sponsorAreaSlot: "스폰서 슬롯",
      sponsorAreaPlan: "제휴·협업",
      sponsorAreaOther: "기타",
      sponsorMessage: "메시지",
      sponsorMessagePh: "제안 내용을 간단히 적어 주세요.",
      sponsorSend: "문의 보내기",
      sponsorWorking: "보내는 중…",
      sponsorOk: "문의가 접수됐어요. 답장은 적어 주신 이메일로 드릴게요.",
      sponsorErrCompany: "회사·서비스명을 적어 주세요.",
      sponsorErrEmail: "이메일 형식을 확인해 주세요.",
      sponsorErrMessage: "메시지를 2자 이상 적어 주세요.",
      sponsorErrNet: "문의를 보내지 못했어요. 아래 이메일로 직접 보내 주세요.",
      sponsorMailto: "또는 직접 이메일:",
      sponsorBoxPill: "스폰서 · 제휴 1자리 모집 중",
      sponsorBoxTitle: "0원 스택을 찾는 개발자·학생에게 브랜드를 노출하세요",
      sponsorBoxPoint1: "무료 티어 38종을 공식 문서로 직접 확인해 정리 · 스택 조합기 · wrangler.toml/.env 자동 생성",
      sponsorBoxPoint2: "한국어·영어·일본어 3개 언어 · 매주 새 0원 스택 이메일 알림",
      sponsorBoxPoint3: "월간 방문·노출 지표와 스폰서 단가는 문의 시 안내드려요",
      sponsorBoxBtn: "스폰서 문의 1분 작성 →",
      excludedTitle: "확인 후 제외한 후보",
      excludedDesc: "무료로 보이지만 2026-12 기준 조건이 바뀌었거나 종료 예정인 곳입니다. 카탈로그에는 넣지 않았어요.",
      crossMore: "Yjun Lab의 다른 서비스",
      footerNote: "모든 한도는 2026-12-21 공식 문서·직접 호출 기준으로 확인했고 언제든 바뀔 수 있어요.",
      footerRepo: "GitHub 저장소",
      footerLab: "Yjun Lab",
      limWorkersCpu: "Cloudflare Workers 무료는 요청당 CPU 10 ms(128 MB). 초과하면 Error 1102 — 무거운 처리·긴 스트리밍 가공은 피하세요.",
      limWorkersQuota: "Workers 무료 한도는 계정 전체 하루 10만 요청(UTC 자정 리셋). Pages Functions도 같은 한도를 씁니다.",
      limCron: "무료 계정 Cron Trigger는 5개까지. 10 ms CPU를 넘는 크론 작업은 무료로 못 돌립니다.",
      limD1Write: "D1은 쓰기 10만 행/일·읽기 500만 행/일·저장 5 GB(DB당 500 MB). 일일 한도가 차면 쿼리가 막힙니다.",
      limGroq: "Groq 무료는 2026-12-14부터 모델당 분당 10회·하루 100회(20만 토큰/일). 초과 시 429.",
      limGemini: "Gemini API 무료는 모델별 하루 20회(최신)~500회(Flash-Lite)~14,400회(Gemma 4). 프로젝트 단위·태평양 자정 리셋.",
      limResend: "Resend 무료는 하루 100통·월 3,000통. 도메인 인증 전에는 계정 소유자 주소로만 발송됩니다.",
      limClerk: "Clerk Hobby는 앱당 MRU 50,000까지 무료. MFA·프로덕션 패스키는 유료 플랜입니다.",
      limSupabasePause: "Supabase 무료 프로젝트는 1주일 비활성 시 일시정지됩니다(데이터 보존). 자동 백업은 없습니다.",
      limSupabaseSize: "Supabase 무료는 DB 500 MB·송신 5 GB/월·파일 1 GB·프로젝트 2개입니다.",
      limBrevo: "Brevo 무료는 하루 300통·연락처 10만. 모든 메일에 'Sent with Brevo' 배지가 붙습니다.",
      limPollinations: "Pollinations는 가입·키 없이 쓰지만 IP당 45초에 1회·하루 100회, 프롬프트 16,000자·응답 1,500토큰 제한. 가동 보장은 없습니다.",
      limPagesBuild: "Cloudflare Pages 빌드는 월 500회·동시 1개·사이트당 파일 2만 개. 정적 자산 요청·대역폭은 무제한입니다.",
      limEmailRouting: "Cloudflare Email Routing 수신은 무료지만 도메인을 Cloudflare DNS로 관리해야 합니다. 임의 주소로의 발신은 무료 플랜에서 안 됩니다.",
      limLongBot: "장시간 연결(WebSocket·장기 프로세스)이 필요하면 Workers Cron 대신 무료 컨테이너가 필요해요 — InstaBox는 30분 유휴 정지, Altare는 유지보수 때 삭제될 수 있음(Discord 필수).",
      limOpenrouter: "OpenRouter :free는 분당 20회·하루 50회(누적 $10 충전 이력이 있으면 1,000회). 무료 모델 ID는 수시로 바뀝니다.",
      limAlwaysNote: "무료 한도는 어느 날 갑자기 줄어들 수 있어요. AI API는 free-ai에서 6시간마다 실측합니다.",
      archCost: "월 비용: ₩0 (무료 한도 내)",
      archVerified: "확인일: 2026-12-21",
      archFlowHead: "## 요청 흐름",
      archLimitsHead: "## 주의 한계",
      archTitle: "# 0원 풀스택 아키텍처 — {preset}",
      flowAi: "브라우저 → Cloudflare Pages 정적 → /api/chat (Workers) → Groq 1순위, 실패 시 Gemini 폴백 → D1에 대화 저장",
      flowSaas: "브라우저 → Cloudflare Pages → Workers API → DB(Supabase 또는 D1) → Clerk/Supabase Auth 세션 → Resend 메일",
      flowSaasOn: "브라우저 → Cloudflare Pages → Workers API → D1 → Clerk 세션 → Resend 메일",
      flowBot: "Cron Trigger(5분) → Worker가 AI 호출 → Upstash Redis에 상태 저장 → Brevo로 결과 알림",
      flowStatic: "브라우저 → Cloudflare Pages 정적 파일 → (도메인 메일은 Cloudflare Email Routing으로 Gmail 전달) → 선택: Pollinations 요약 위젯",
      tomlHeader: "# free-stack 스타터 — {preset} · 월 ₩0 · 확인일 2026-12-21",
      cmCloudflare: "# Cloudflare — `wrangler login`으로 배포 (API 토큰은 선택)",
      cmAiGroq: "# Groq 무료 API — https://console.groq.com/keys",
      cmAiGemini: "# Google AI Studio — https://aistudio.google.com/apikey",
      cmOpenrouter: "# OpenRouter — https://openrouter.ai/keys",
      cmResend: "# Resend 무료 — https://resend.com/api-keys",
      cmBrevo: "# Brevo 무료 — https://app.brevo.com/settings/keys/api",
      cmClerk: "# Clerk Hobby — https://dashboard.clerk.com",
      cmSupabase: "# Supabase Free — 프로젝트 설정 > API",
      cmUpstash: "# Upstash Redis Free — https://console.upstash.com",
      cmD1: "# D1 database_id는 `wrangler d1 create my-ai-app-db` 출력값",
      cmStatic: "# 정적 사이트는 환경변수가 필요 없습니다. (선택) AI 위젯용 키",
      cmPasswordless: "# 선택: 무료 플랜에서도 쓸 수 있는 Pollinations (키 없이 호출, 분당 1회·하루 100회)",
      "auth.login": "로그인",
      "auth.logout": "로그아웃",
      "auth.title": "free-stack 로그인",
      "auth.sub": "선택한 스택 조합과 언어·다크모드를 기기 간에 동기화해요.",
      "auth.close": "닫기",
      "auth.tab_login": "로그인",
      "auth.tab_signup": "회원가입",
      "auth.email": "이메일",
      "auth.email_ph": "you@example.com",
      "auth.password": "비밀번호",
      "auth.password_ph": "6자 이상",
      "auth.password2": "비밀번호 확인",
      "auth.password2_ph": "한 번 더 입력",
      "auth.or": "또는",
      "auth.google": "Google로 계속하기",
      "auth.note": "비밀번호는 PBKDF2-SHA256 해시로만 저장되고, 선택한 스택 조합(프리셋·옵션)과 언어·테마만 서버에 보관해요.",
      "auth.err_invalid_email": "이메일 형식을 확인해 주세요.",
      "auth.err_password_too_short": "비밀번호는 6자 이상이어야 해요.",
      "auth.err_password_mismatch": "비밀번호가 서로 달라요.",
      "auth.err_email_taken": "이미 가입된 이메일이에요. 로그인해 주세요.",
      "auth.err_use_google": "Google로 가입한 계정이에요. Google로 계속하기를 눌러 주세요.",
      "auth.err_invalid_credentials": "이메일 또는 비밀번호가 맞지 않아요.",
      "auth.err_rate_limited": "시도가 너무 많아요. 잠시 후 다시 시도해 주세요.",
      "auth.err_not_configured": "로그인 기능을 준비 중이에요. 잠시 후 다시 시도해 주세요.",
      "auth.err_generic": "로그인에 실패했어요. 잠시 후 다시 시도해 주세요.",
      "auth.err_google": "Google 로그인을 완료하지 못했어요. 다시 시도해 주세요.",
      "auth.working": "처리 중…",
      "auth.sync_ok": "☁️ 클라우드 동기화됨",
      "auth.sync_saving": "동기화 중…",
      "auth.sync_off": "기기에만 저장됨",
      "auth.provider_password": "이메일 로그인",
      "auth.provider_google": "Google 로그인",
      "auth.account_aria": "내 계정 열기",
      "auth.account_title": "내 계정",
      "auth.welcome": "가입 완료 — 클라우드 동기화를 켰어요",
      "auth.welcome_back": "로그인됐어요 — 설정을 불러왔어요",
      "auth.logged_out": "로그아웃했어요",
      "auth.sync_desc": "스택 조합(프리셋·옵션)·언어·다크모드를 기기 간에 동기화해요.",
      "pwa.title": "free-stack을 앱으로 설치",
      "pwa.desc": "홈 화면에서 한 번에 열고 오프라인에서도 써요.",
      "pwa.install": "앱으로 설치",
      "pwa.ios": "iPhone: 공유(↑) → 홈 화면에 추가",
      "pwa.close": "설치 안내 닫기",
      "pwa.aria": "앱 설치 안내"
    },

    en: {
      brandSub: "Zero-cost full-stack builder",
      navBuilder: "Builder",
      navCatalog: "Catalog",
      navAlerts: "Alerts",
      navExcluded: "Excluded",
      langLabel: "Language",
      themeToDark: "Dark",
      themeToLight: "Light",
      kicker: "FREE TIER DIRECTORY · VERIFIED 2026-12-21",
      heroTitle1: "Assemble a",
      heroTitle2: "zero-cost full stack",
      heroLede: "Combine hosting, backend, database, auth, email and AI APIs at ₩0 with no credit card. Every quota was checked against the official docs, and the traps are written down up front.",
      statItems: "free tiers",
      statCats: "categories",
      statPresets: "presets",
      statCost: "monthly cost",
      crossBadge: "Sister site",
      crossTitle: "free-ai — live free AI API radar",
      crossDesc: "Probes free AI models and providers every 6 hours. This site's AI category uses the same measurements.",
      crossCta: "Open free-ai ↗",
      builderTitle: "Zero-cost stack builder",
      builderDesc: "Pick what you want to build and it fits hosting, backend, DB, auth, email and AI API into a ₩0 stack. Starter files copy in one click.",
      presetAi: "AI web app / chatbot",
      presetSaas: "Full-stack SaaS",
      presetBot: "Always-on bot",
      presetStatic: "Static site / blog",
      presetSumAi: "An AI chatbot in the browser — Cloudflare Pages + Workers + D1, Groq with a Gemini fallback.",
      presetSumSaas: "A web service with login and accounts — Pages + Workers + Postgres (Supabase) + Resend.",
      presetSumBot: "A cron bot running every 5 minutes — Workers Cron + Upstash Redis state + Brevo alerts.",
      presetSumStatic: "Docs, blog or portfolio — Cloudflare Pages static hosting + domain mail routing.",
      optFreeOnly: "No card required only",
      optAlwaysOn: "24/7 always-on",
      optEasySignup: "Email/GitHub signup only",
      costLabel: "/ estimated monthly cost",
      costNote: "Within free quotas · 0 card registrations",
      slotsTitle: "Recommended stack",
      slotHosting: "Hosting",
      slotBackend: "Backend",
      slotDatabase: "Database",
      slotAuth: "Auth",
      slotEmail: "Email",
      slotAi: "AI API",
      emptyBackend: "Static files only — add Pages Functions when you need a form or API",
      emptyDb: "Not needed — add D1/KV for comments or view counts",
      emptyAuth: "Not needed — public site",
      emptyAuthBot: "Not needed — runs on a bot token",
      extrasTitle: "Optional extensions",
      extrasHint: "The stack above is already ₩0. Add these only if you need more.",
      limitsTitle: "Limits to watch",
      noteAlwaysOn: "24/7: swapped Supabase (pauses after a week idle) for D1 + Clerk.",
      noteFreeOnly: "No card: removed extensions that need a payment method (Oracle Always Free, R2).",
      noteEasySignup: "Email/GitHub only: removed candidates needing phone OTP or Discord (NVIDIA NIM, Altare).",
      starterTitle: "Starter files — click to copy",
      tabWrangler: "wrangler.toml",
      tabEnv: ".env.example",
      tabArch: "Architecture summary",
      copyFile: "Copy this file",
      copyAll: "Copy all",
      copied: "Copied ✓",
      copyFail: "Copy failed — select the code and copy manually",
      gateLeft: "🎁 Free trial: {n} left · copy/download",
      gateDone: "Trial ended · Log in to continue →",
      gateLoginMsg: "Free sign-up in 1 second — unlimited use & saved records",
      vipChipTitle: "VIP mode · ads & promos hidden ({label})",
      vipNoticeInvalid: "We couldn't find that VIP link. You can keep using the site in normal mode.",
      vipNoticeUsed: "This VIP link was already claimed on another device. You can keep using the site in normal mode.",
      vipNoticeExpired: "This VIP link has expired. You can keep using the site in normal mode.",
      vipNoticeRevoked: "This VIP link was revoked. You can keep using the site in normal mode.",
      savePreset: "💾 Save my stack",
      savePresetDone: "Saved your stack to your account",
      downloadFile: "Download this file",
      downloaded: "Downloaded",
      catalogTitle: "Free stack catalog",
      catalogDesc: "Narrow it down with categories and filters. Quotas are official-doc numbers as of the verified date; traps are what people hit most on free tiers.",
      catAll: "All",
      catHosting: "Frontend/Hosting",
      catBackend: "Backend/Server",
      catDatabase: "Database",
      catAuthEmail: "Auth & Email",
      catAi: "AI API",
      filterCard: "No card required",
      filterAlwaysOn: "24/7 always-on",
      filterEasySignup: "Email/GitHub signup only",
      searchPlaceholder: "Search name · quota · trap",
      resultsCount: "{n} / {total}",
      aiCrossTitle: "AI APIs are measured live on free-ai",
      aiCrossDesc: "111 free models across 53 providers are checked every 6 hours. Free models rotate — check the live list on free-ai before you call.",
      badgeCardNone: "No card",
      badgeCardOptional: "Card optional",
      badgeCardRequired: "Card required",
      badgeSleepNone: "Never sleeps",
      badgeSleepScale0: "Scale-to-zero",
      badgeSleepIdle: "Idle sleep",
      badgeSleepPause: "Pauses when unused",
      badgeSignupEmail: "Email/GitHub signup",
      badgeSignupPhone: "Phone verification",
      badgeSignupDiscord: "Discord required",
      badgeSignupNone: "No signup",
      verifiedLabel: "Verified",
      sourceLink: "Source ↗",
      trapLabel: "Trap",
      emptyFilter: "Nothing matches. Try turning one filter off.",
      alertsTitle: "Weekly new $0 stacks & quota change alerts",
      alertsDesc: "Get a short weekly email with new zero-cost stacks, changed free quotas and upcoming shutdowns. No ads · unsubscribe anytime.",
      alertsEmail: "Email for alerts",
      alertsPlaceholder: "you@example.com",
      alertsBtn: "Subscribe",
      alertsWorking: "Subscribing…",
      alertsOk: "Subscribed! We'll email this address when new $0 stacks or quota changes are summarized.",
      alertsDup: "You're already subscribed. We'll email you when there's news.",
      alertsErrEmail: "Please check the email address.",
      alertsErrNet: "Can't reach the subscription server right now. Try again in a moment.",
      alertsFine: "Your email is used only to store the subscription and send the weekly alert. No ads · unsubscribe anytime.",
      privacyLink: "Privacy",
      freeAiOpen: "Open free-ai ↗",
      sponsorAsk: "Sponsor / Advertise",
      sponsorTitle: "Sponsor & advertising inquiry",
      sponsorSub: "Propose a free-stack sponsor slot or partnership.",
      sponsorClose: "Close",
      sponsorCompany: "Company / service",
      sponsorCompanyPh: "Company or service name",
      sponsorEmail: "Reply email",
      sponsorEmailPh: "you@example.com",
      sponsorArea: "Preferred area",
      sponsorAreaSlot: "Sponsor slot",
      sponsorAreaPlan: "Partnership",
      sponsorAreaOther: "Other",
      sponsorMessage: "Message",
      sponsorMessagePh: "Briefly describe your proposal.",
      sponsorSend: "Send inquiry",
      sponsorWorking: "Sending…",
      sponsorOk: "Inquiry received. We'll reply to the email you provided.",
      sponsorErrCompany: "Enter your company or service name.",
      sponsorErrEmail: "Check the email format.",
      sponsorErrMessage: "Please write at least 2 characters.",
      sponsorErrNet: "Couldn't send. Please email us directly below.",
      sponsorMailto: "Or email directly:",
      sponsorBoxPill: "Sponsor / partnership — 1 slot open",
      sponsorBoxTitle: "Put your brand in front of developers and students hunting for a ₩0 stack",
      sponsorBoxPoint1: "38 free tiers verified against official docs · stack builder · wrangler.toml/.env generator",
      sponsorBoxPoint2: "Korean, English and Japanese · weekly new-free-tier email alerts",
      sponsorBoxPoint3: "Monthly visits, impressions and sponsor rates are shared on request",
      sponsorBoxBtn: "Write a sponsor inquiry (1 min) →",
      excludedTitle: "Checked and excluded",
      excludedDesc: "Looked free, but as of Dec 2026 the terms changed or the service is shutting down. Not in the catalog.",
      crossMore: "More from Yjun Lab",
      footerNote: "All quotas were verified on 2026-12-21 against official docs and direct calls, and can change at any time.",
      footerRepo: "GitHub repo",
      footerLab: "Yjun Lab",
      limWorkersCpu: "Cloudflare Workers free gives 10 ms CPU per request (128 MB). Past it you get Error 1102 — avoid heavy processing or long streaming transforms.",
      limWorkersQuota: "The Workers free quota is 100k requests/day across the whole account (resets 00:00 UTC). Pages Functions share it.",
      limCron: "Free accounts get 5 Cron Triggers. Cron jobs over 10 ms CPU can't run free.",
      limD1Write: "D1 allows 100k rows written/day, 5M rows read/day, 5 GB storage (500 MB per DB). Queries fail once a daily cap is hit.",
      limGroq: "Since 2026-12-14 Groq free is 10 req/min and 100 req/day per model (200k tokens/day). Over limit returns 429.",
      limGemini: "Gemini API free is per model: 20/day (newest) to 500/day (Flash-Lite) to 14,400/day (Gemma 4). Per project, resets midnight Pacific.",
      limResend: "Resend free is 100 emails/day and 3,000/month. Until a domain is verified it only sends to the account owner.",
      limClerk: "Clerk Hobby is free up to 50,000 MRU per app. MFA and production passkeys are paid plans.",
      limSupabasePause: "Supabase free projects pause after 1 week of inactivity (data kept). No automatic backups.",
      limSupabaseSize: "Supabase free is 500 MB database, 5 GB/mo egress, 1 GB files and 2 projects.",
      limBrevo: "Brevo free is 300 emails/day and 100k contacts. Every email carries a 'Sent with Brevo' badge.",
      limPollinations: "Pollinations needs no signup or key, but is limited to 1 request per 45 s per IP, 100/day, 16,000-char prompt and 1,500-token reply. No uptime guarantee.",
      limPagesBuild: "Cloudflare Pages allows 500 builds/mo, 1 at a time, 20,000 files per site. Static requests and bandwidth are unlimited.",
      limEmailRouting: "Cloudflare Email Routing inbound is free, but the domain must be on Cloudflare DNS. Outbound to arbitrary addresses isn't free.",
      limLongBot: "For long-lived connections (WebSockets, long processes) you need a free container instead of Workers Cron — InstaBox suspends after 30 min idle, Altare can be wiped during maintenance (Discord required).",
      limOpenrouter: "OpenRouter :free is 20 RPM and 50 req/day (1,000/day after $10 ever purchased). Free model IDs rotate.",
      limAlwaysNote: "Free quotas can shrink overnight. AI APIs are measured every 6 hours on free-ai.",
      archCost: "Monthly cost: ₩0 (within free quotas)",
      archVerified: "Verified: 2026-12-21",
      archFlowHead: "## Request flow",
      archLimitsHead: "## Limits to watch",
      archTitle: "# Zero-cost full-stack architecture — {preset}",
      flowAi: "Browser → Cloudflare Pages static → /api/chat (Workers) → Groq first, Gemini fallback → save chat in D1",
      flowSaas: "Browser → Cloudflare Pages → Workers API → DB (Supabase or D1) → Clerk/Supabase Auth session → Resend email",
      flowSaasOn: "Browser → Cloudflare Pages → Workers API → D1 → Clerk session → Resend email",
      flowBot: "Cron Trigger (5 min) → Worker calls AI → state in Upstash Redis → Brevo alert",
      flowStatic: "Browser → Cloudflare Pages static files → (domain mail via Cloudflare Email Routing to Gmail) → optional: Pollinations summary widget",
      tomlHeader: "# free-stack starter — {preset} · ₩0/month · verified 2026-12-21",
      cmCloudflare: "# Cloudflare — deploy with `wrangler login` (API token optional)",
      cmAiGroq: "# Groq free API — https://console.groq.com/keys",
      cmAiGemini: "# Google AI Studio — https://aistudio.google.com/apikey",
      cmOpenrouter: "# OpenRouter — https://openrouter.ai/keys",
      cmResend: "# Resend free — https://resend.com/api-keys",
      cmBrevo: "# Brevo free — https://app.brevo.com/settings/keys/api",
      cmClerk: "# Clerk Hobby — https://dashboard.clerk.com",
      cmSupabase: "# Supabase Free — Project settings > API",
      cmUpstash: "# Upstash Redis Free — https://console.upstash.com",
      cmD1: "# D1 database_id comes from `wrangler d1 create my-ai-app-db`",
      cmStatic: "# A static site needs no env vars. (Optional) key for an AI widget",
      cmPasswordless: "# Optional: Pollinations works with no key (1 req/45 s, 100/day)",
      "auth.login": "Log in",
      "auth.logout": "Log out",
      "auth.title": "Log in to free-stack",
      "auth.sub": "Sync your selected stack, language and dark mode across devices.",
      "auth.close": "Close",
      "auth.tab_login": "Log in",
      "auth.tab_signup": "Sign up",
      "auth.email": "Email",
      "auth.email_ph": "you@example.com",
      "auth.password": "Password",
      "auth.password_ph": "At least 6 characters",
      "auth.password2": "Confirm password",
      "auth.password2_ph": "Type it again",
      "auth.or": "or",
      "auth.google": "Continue with Google",
      "auth.note": "Passwords are stored only as a PBKDF2-SHA256 hash. Only your stack selection (preset & options), language and theme are kept on the server.",
      "auth.err_invalid_email": "Check the email format.",
      "auth.err_password_too_short": "Password must be at least 6 characters.",
      "auth.err_password_mismatch": "Passwords don't match.",
      "auth.err_email_taken": "This email is already registered. Please log in.",
      "auth.err_use_google": "This account was created with Google. Tap Continue with Google.",
      "auth.err_invalid_credentials": "Email or password is incorrect.",
      "auth.err_rate_limited": "Too many attempts. Please try again shortly.",
      "auth.err_not_configured": "Login isn't ready yet. Please try again shortly.",
      "auth.err_generic": "Login failed. Please try again shortly.",
      "auth.err_google": "Google login didn't finish. Please try again.",
      "auth.working": "Working…",
      "auth.sync_ok": "☁️ Synced to cloud",
      "auth.sync_saving": "Syncing…",
      "auth.sync_off": "Saved on this device only",
      "auth.provider_password": "Email login",
      "auth.provider_google": "Google login",
      "auth.account_aria": "Open my account",
      "auth.account_title": "My account",
      "auth.welcome": "Signed up — cloud sync is on",
      "auth.welcome_back": "Logged in — settings loaded",
      "auth.logged_out": "Logged out",
      "auth.sync_desc": "Syncs your stack (preset & options), language and dark mode across devices.",
      "pwa.title": "Install free-stack as an app",
      "pwa.desc": "Open it from your home screen and use it offline too.",
      "pwa.install": "Install app",
      "pwa.ios": "iPhone: Share (↑) → Add to Home Screen",
      "pwa.close": "Dismiss install banner",
      "pwa.aria": "App install banner"
    },

    ja: {
      brandSub: "0円フルスタック構成ビルダー",
      navBuilder: "ビルダー",
      navCatalog: "カタログ",
      navAlerts: "通知登録",
      navExcluded: "除外リスト",
      langLabel: "言語",
      themeToDark: "ダーク",
      themeToLight: "ライト",
      kicker: "FREE TIER DIRECTORY · VERIFIED 2026-12-21",
      heroTitle1: "カードなしで組む",
      heroTitle2: "0円フルスタック",
      heroLede: "ホスティング・バックエンド・DB・認証・メール・AI APIをカード登録なしで0円に組み合わせます。上限はすべて公式ドキュメントで確認し、罠も先に書いてあります。",
      statItems: "無料枠",
      statCats: "カテゴリ",
      statPresets: "プリセット",
      statCost: "月額コスト",
      crossBadge: "姉妹サイト",
      crossTitle: "free-ai — 無料AI API リアルタイムレーダー",
      crossDesc: "カードなしで使える無料AIモデル・プロバイダの生存状態を6時間ごとに実測します。このサイトのAIカテゴリと同じデータです。",
      crossCta: "free-ai を開く ↗",
      builderTitle: "0円フルスタック構成ビルダー",
      builderDesc: "作りたいサービスを選ぶと、ホスティング・バックエンド・DB・認証・メール・AI APIを0円構成に合わせます。スターター設定はワンクリックでコピー。",
      presetAi: "AIウェブアプリ/チャットボット",
      presetSaas: "フルスタック SaaS",
      presetBot: "常時稼働ボット",
      presetStatic: "静的サイト/ブログ",
      presetSumAi: "ブラウザで動くAIチャット — Cloudflare Pages + Workers + D1、GroqとGeminiのフォールバック。",
      presetSumSaas: "ログイン・課金のあるウェブサービス — Pages + Workers + Postgres(Supabase) + Resend。",
      presetSumBot: "5分ごとに動くCronボット — Workers Cron + Upstash Redis の状態保存 + Brevo通知。",
      presetSumStatic: "ドキュメント・ブログ・ポートフォリオ — Cloudflare Pages 静的ホスティング + ドメインメールルーティング。",
      optFreeOnly: "カード登録不要のみ",
      optAlwaysOn: "24時間無停止",
      optEasySignup: "メール/GitHubだけで開始",
      costLabel: "/ 月額予想コスト",
      costNote: "無料枠内で使う場合 · カード登録0回",
      slotsTitle: "おすすめ構成",
      slotHosting: "ホスティング",
      slotBackend: "バックエンド",
      slotDatabase: "DB",
      slotAuth: "認証",
      slotEmail: "メール",
      slotAi: "AI API",
      emptyBackend: "静的ファイルのみ — フォーム・APIが必要なら Pages Functions を追加",
      emptyDb: "不要 — コメント・閲覧数が必要なら D1/KV",
      emptyAuth: "不要 — 公開サイト",
      emptyAuthBot: "不要 — ボットトークンで動作",
      extrasTitle: "拡張候補（任意）",
      extrasHint: "上の構成だけで0円です。さらに必要ならここから追加。",
      limitsTitle: "注意すべき上限",
      noteAlwaysOn: "24時間無停止: 1週間未使用で止まる Supabase の代わりに D1 + Clerk へ変更しました。",
      noteFreeOnly: "カード不要のみ: 支払い方法が必要な拡張候補(Oracle Always Free・R2)を外しました。",
      noteEasySignup: "メール/GitHubのみ: 電話OTP・Discordが必要な候補(NVIDIA NIM・Altare)を外しました。",
      starterTitle: "スターター設定 — クリックでコピー",
      tabWrangler: "wrangler.toml",
      tabEnv: ".env.example",
      tabArch: "アーキテクチャ概要",
      copyFile: "このファイルをコピー",
      copyAll: "全部コピー",
      copied: "コピーしました ✓",
      copyFail: "コピー失敗 — コードを選択して手動でコピーしてください",
      gateLeft: "🎁 無料体験 残り{n}回 · コピー・ダウンロード",
      gateDone: "体験終了 · ログインして続ける →",
      gateLoginMsg: "1秒で無料登録 — 無制限利用＆記録保存",
      vipChipTitle: "VIPモード · 広告・宣伝非表示 ({label})",
      vipNoticeInvalid: "VIPリンクが見つかりません。通常モードでそのまま利用できます。",
      vipNoticeUsed: "このVIPリンクはすでに別の端末で使われています。通常モードでそのまま利用できます。",
      vipNoticeExpired: "VIPリンクの期限が切れています。通常モードでそのまま利用できます。",
      vipNoticeRevoked: "このVIPリンクは取り消されました。通常モードでそのまま利用できます。",
      savePreset: "💾 構成を保存",
      savePresetDone: "構成をアカウントに保存しました",
      downloadFile: "このファイルをダウンロード",
      downloaded: "ダウンロードしました",
      catalogTitle: "無料スタック カタログ",
      catalogDesc: "カテゴリとフィルタで絞り込めます。上限は確認日時点の公式ドキュメントの数字、罠は無料枠で最も踏みやすいポイントです。",
      catAll: "すべて",
      catHosting: "Frontend/Hosting",
      catBackend: "Backend/Server",
      catDatabase: "Database",
      catAuthEmail: "Auth & Email",
      catAi: "AI API",
      filterCard: "カード登録不要",
      filterAlwaysOn: "24時間無停止",
      filterEasySignup: "メール/GitHubだけで開始",
      searchPlaceholder: "名前・上限・罠を検索",
      resultsCount: "{n} / {total}件",
      aiCrossTitle: "AI APIは free-ai でリアルタイム実測中",
      aiCrossDesc: "無料モデル111種・プロバイダ53社の状態を6時間ごとに確認しています。無料モデルはよく変わるので、呼び出す前に free-ai で最新リストを確認してください。",
      badgeCardNone: "カード不要",
      badgeCardOptional: "カード任意",
      badgeCardRequired: "カード必要",
      badgeSleepNone: "スリープなし",
      badgeSleepScale0: "スケール・トゥ・ゼロ",
      badgeSleepIdle: "アイドル停止",
      badgeSleepPause: "未使用で一時停止",
      badgeSignupEmail: "メール・GitHub登録",
      badgeSignupPhone: "電話認証が必要",
      badgeSignupDiscord: "Discord必須",
      badgeSignupNone: "登録不要",
      verifiedLabel: "確認",
      sourceLink: "出典 ↗",
      trapLabel: "罠",
      emptyFilter: "条件に合う項目がありません。フィルタを1つ外してみてください。",
      alertsTitle: "毎週 新着0円スタック・無料枠の変更を通知",
      alertsDesc: "新しく追加した0円スタックや、変わった無料枠・終了予定を毎週1通にまとめてお届けします。広告なし・いつでも解除可能。",
      alertsEmail: "通知先メールアドレス",
      alertsPlaceholder: "you@example.com",
      alertsBtn: "購読する",
      alertsWorking: "登録中…",
      alertsOk: "購読完了！新着の0円スタックや上限変更がまとまり次第、このメール宛にお送りします。",
      alertsDup: "すでに購読中のメールアドレスです。新着があればお送りします。",
      alertsErrEmail: "メールアドレスをご確認ください。",
      alertsErrNet: "現在購読サーバーに接続できません。しばらくしてからもう一度お試しください。",
      alertsFine: "メールアドレスは購読の保存と週次の通知送信にのみ使用します。広告なし・いつでも解除可能です。",
      privacyLink: "プライバシー",
      freeAiOpen: "free-ai を開く ↗",
      sponsorAsk: "スポンサー・広告の相談",
      sponsorTitle: "スポンサー・広告のお問い合わせ",
      sponsorSub: "free-stack のスポンサー枠・提携をご提案ください。",
      sponsorClose: "閉じる",
      sponsorCompany: "会社・サービス名",
      sponsorCompanyPh: "会社またはサービスの名前",
      sponsorEmail: "返信先メールアドレス",
      sponsorEmailPh: "you@example.com",
      sponsorArea: "希望領域",
      sponsorAreaSlot: "スポンサー枠",
      sponsorAreaPlan: "提携・コラボ",
      sponsorAreaOther: "その他",
      sponsorMessage: "メッセージ",
      sponsorMessagePh: "ご提案内容を簡単にご記入ください。",
      sponsorSend: "送信する",
      sponsorWorking: "送信中…",
      sponsorOk: "お問い合わせを受け付けました。ご入力のメール宛に返信します。",
      sponsorErrCompany: "会社・サービス名を入力してください。",
      sponsorErrEmail: "メールアドレスの形式を確認してください。",
      sponsorErrMessage: "メッセージを2文字以上入力してください。",
      sponsorErrNet: "送信できませんでした。下のメールアドレスへ直接ご連絡ください。",
      sponsorMailto: "または直接メール：",
      sponsorBoxPill: "スポンサー・提携 1枠募集中",
      sponsorBoxTitle: "0円スタックを探す開発者・学生にブランドを届けましょう",
      sponsorBoxPoint1: "無料枠38種を公式ドキュメントで実測整理 · スタック構成ビルダー · wrangler.toml/.env 自動生成",
      sponsorBoxPoint2: "韓国語・英語・日本語の3言語 · 毎週の新0円スタックメール通知",
      sponsorBoxPoint3: "月間訪問・露出指標とスポンサー料金はお問い合わせ時にお伝えします",
      sponsorBoxBtn: "スポンサー問い合わせを書く（1分）→",
      excludedTitle: "確認して除外した候補",
      excludedDesc: "無料に見えましたが、2026年12月時点で条件が変わった・終了予定のものです。カタログには入れていません。",
      crossMore: "Yjun Lab の他のサービス",
      footerNote: "すべての上限は 2026-12-21 に公式ドキュメント・直接呼び出しで確認したもので、いつでも変わり得ます。",
      footerRepo: "GitHub リポジトリ",
      footerLab: "Yjun Lab",
      limWorkersCpu: "Cloudflare Workers 無料は1リクエストあたり CPU 10 ms(128 MB)。超えると Error 1102 — 重い処理・長いストリーミング加工は避けてください。",
      limWorkersQuota: "Workers 無料枠はアカウント全体で1日10万リクエスト(UTC 0時リセット)。Pages Functions も同じ枠を共有します。",
      limCron: "無料アカウントの Cron Trigger は5個まで。10 ms CPU を超える Cron は無料で動きません。",
      limD1Write: "D1 は書き込み1日10万行・読み取り500万行・保存5 GB(DB あたり500 MB)。日次上限に達するとクエリが止まります。",
      limGroq: "Groq 無料は 2026-12-14 以降、モデルごとに毎分10回・1日100回(1日20万トークン)。超過時は 429。",
      limGemini: "Gemini API 無料はモデル別に1日20回(最新)〜500回(Flash-Lite)〜14,400回(Gemma 4)。プロジェクト単位・太平洋時間0時リセット。",
      limResend: "Resend 無料は1日100通・月3,000通。ドメイン認証前はアカウント所有者のアドレスにしか送信されません。",
      limClerk: "Clerk Hobby は1アプリあたり MRU 50,000まで無料。MFA・本番パスキーは有料プランです。",
      limSupabasePause: "Supabase 無料プロジェクトは1週間非アクティブで一時停止します(データは保持)。自動バックアップはありません。",
      limSupabaseSize: "Supabase 無料は DB 500 MB・送信5 GB/月・ファイル1 GB・プロジェクト2個です。",
      limBrevo: "Brevo 無料は1日300通・連絡先10万。全メールに「Sent with Brevo」バッジが付きます。",
      limPollinations: "Pollinations は登録・キー不要ですが、IP あたり45秒に1回・1日100回、プロンプト16,000字・応答1,500トークンまで。稼働保証はありません。",
      limPagesBuild: "Cloudflare Pages のビルドは月500回・同時1件・1サイト2万ファイル。静的リクエストと帯域は無制限です。",
      limEmailRouting: "Cloudflare Email Routing の受信は無料ですが、ドメインを Cloudflare DNS で管理する必要があります。任意アドレスへの送信は無料枠では不可。",
      limLongBot: "長時間接続(WebSocket・長期プロセス)には Workers Cron ではなく無料コンテナが必要 — InstaBox は30分アイドルで停止、Altare はメンテで削除され得る(Discord 必須)。",
      limOpenrouter: "OpenRouter :free は毎分20回・1日50回(累計$10購入済みなら1,000回)。無料モデル ID は随時変わります。",
      limAlwaysNote: "無料枠はある日突然減ることがあります。AI API は free-ai で6時間ごとに実測中です。",
      archCost: "月額コスト: ₩0 (無料枠内)",
      archVerified: "確認日: 2026-12-21",
      archFlowHead: "## リクエストの流れ",
      archLimitsHead: "## 注意すべき上限",
      archTitle: "# 0円フルスタック構成 — {preset}",
      flowAi: "ブラウザ → Cloudflare Pages 静的 → /api/chat (Workers) → Groq 優先、失敗時 Gemini フォールバック → D1 に会話を保存",
      flowSaas: "ブラウザ → Cloudflare Pages → Workers API → DB(Supabase または D1) → Clerk/Supabase Auth セッション → Resend メール",
      flowSaasOn: "ブラウザ → Cloudflare Pages → Workers API → D1 → Clerk セッション → Resend メール",
      flowBot: "Cron Trigger(5分) → Worker が AI を呼び出し → Upstash Redis に状態保存 → Brevo で通知",
      flowStatic: "ブラウザ → Cloudflare Pages 静的ファイル → (ドメインメールは Cloudflare Email Routing で Gmail へ) → 任意: Pollinations 要約ウィジェット",
      tomlHeader: "# free-stack スターター — {preset} · 月額 ₩0 · 確認日 2026-12-21",
      cmCloudflare: "# Cloudflare — `wrangler login` でデプロイ（API トークンは任意）",
      cmAiGroq: "# Groq 無料 API — https://console.groq.com/keys",
      cmAiGemini: "# Google AI Studio — https://aistudio.google.com/apikey",
      cmOpenrouter: "# OpenRouter — https://openrouter.ai/keys",
      cmResend: "# Resend 無料 — https://resend.com/api-keys",
      cmBrevo: "# Brevo 無料 — https://app.brevo.com/settings/keys/api",
      cmClerk: "# Clerk Hobby — https://dashboard.clerk.com",
      cmSupabase: "# Supabase Free — プロジェクト設定 > API",
      cmUpstash: "# Upstash Redis Free — https://console.upstash.com",
      cmD1: "# D1 の database_id は `wrangler d1 create my-ai-app-db` の出力値",
      cmStatic: "# 静的サイトに環境変数は不要です。（任意）AI ウィジェット用キー",
      cmPasswordless: "# 任意: Pollinations はキーなしで利用可（45秒に1回・1日100回）",
      "auth.login": "ログイン",
      "auth.logout": "ログアウト",
      "auth.title": "free-stack ログイン",
      "auth.sub": "選択したスタック構成・言語・ダークモードを端末間で同期します。",
      "auth.close": "閉じる",
      "auth.tab_login": "ログイン",
      "auth.tab_signup": "新規登録",
      "auth.email": "メールアドレス",
      "auth.email_ph": "you@example.com",
      "auth.password": "パスワード",
      "auth.password_ph": "6文字以上",
      "auth.password2": "パスワード確認",
      "auth.password2_ph": "もう一度入力",
      "auth.or": "または",
      "auth.google": "Googleで続行",
      "auth.note": "パスワードはPBKDF2-SHA256ハッシュで保存されます。選択したスタック構成（プリセット・オプション）と言語・テーマのみサーバーに保存します。",
      "auth.err_invalid_email": "メールアドレスの形式を確認してください。",
      "auth.err_password_too_short": "パスワードは6文字以上にしてください。",
      "auth.err_password_mismatch": "パスワードが一致しません。",
      "auth.err_email_taken": "登録済みのメールアドレスです。ログインしてください。",
      "auth.err_use_google": "Googleで登録したアカウントです。「Googleで続行」を押してください。",
      "auth.err_invalid_credentials": "メールアドレスまたはパスワードが違います。",
      "auth.err_rate_limited": "試行回数が多すぎます。しばらくしてからお試しください。",
      "auth.err_not_configured": "ログイン機能を準備中です。しばらくしてからお試しください。",
      "auth.err_generic": "ログインに失敗しました。しばらくしてからお試しください。",
      "auth.err_google": "Googleログインを完了できませんでした。もう一度お試しください。",
      "auth.working": "処理中…",
      "auth.sync_ok": "☁️ クラウド同期済み",
      "auth.sync_saving": "同期中…",
      "auth.sync_off": "この端末のみ保存",
      "auth.provider_password": "メールログイン",
      "auth.provider_google": "Googleログイン",
      "auth.account_aria": "アカウントを開く",
      "auth.account_title": "マイアカウント",
      "auth.welcome": "登録完了 — クラウド同期をオンにしました",
      "auth.welcome_back": "ログインしました — 設定を読み込みました",
      "auth.logged_out": "ログアウトしました",
      "auth.sync_desc": "スタック構成（プリセット・オプション）・言語・ダークモードを端末間で同期します。",
      "pwa.title": "free-stackをアプリとしてインストール",
      "pwa.desc": "ホーム画面からすぐ開けて、オフラインでも使えます。",
      "pwa.install": "アプリをインストール",
      "pwa.ios": "iPhone: 共有(↑) → ホーム画面に追加",
      "pwa.close": "インストール案内を閉じる",
      "pwa.aria": "アプリのインストール案内"
    }
  },

  /* card: none | optional | required
   * sleep: none | scale0 | idle | pause
   * signup: email | phone | discord | none
   */
  items: [
    /* ---------------- Frontend / Hosting ---------------- */
    {
      id: "cf-pages", cat: "hosting", name: "Cloudflare Pages", vendor: "Cloudflare",
      url: "https://pages.cloudflare.com/", source: "https://developers.cloudflare.com/pages/platform/limits/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "정적 자산 요청·대역폭 무제한 · 빌드 500회/월 · 사이트당 파일 2만 개(개당 25 MiB) · 커스텀 도메인 100개",
        en: "Unlimited static requests & bandwidth · 500 builds/mo · 20,000 files per site (25 MiB each) · 100 custom domains",
        ja: "静的リクエスト・帯域は無制限 · ビルド月500回 · 1サイト2万ファイル(各25 MiB) · カスタムドメイン100件"
      },
      trap: {
        ko: "Pages Functions는 Workers 무료 한도(10만 요청/일·CPU 10 ms)를 공유 · 빌드 동시 1개",
        en: "Pages Functions share the Workers free quota (100k req/day, 10 ms CPU) · 1 concurrent build",
        ja: "Pages Functions は Workers 無料枠(1日10万リクエスト・CPU 10 ms)を共有 · 同時ビルド1件"
      }
    },
    {
      id: "gh-pages", cat: "hosting", name: "GitHub Pages", vendor: "GitHub",
      url: "https://pages.github.com/", source: "https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "1 GB 사이트 · 대역폭 100 GB/월(소프트) · 빌드 10회/시간(소프트) · 커스텀 Actions 워크플로 빌드는 시간 제한 없음",
        en: "1 GB site · 100 GB/mo bandwidth (soft) · 10 builds/hour (soft) · unlimited with a custom Actions workflow",
        ja: "1 GB サイト · 帯域100 GB/月(ソフト) · ビルド10回/時(ソフト) · 独自 Actions ワークフローなら制限なし"
      },
      trap: {
        ko: "GitHub Free는 public 저장소만 · 상업 거래·SaaS 용도 금지 · 비밀 정보 저장 금지",
        en: "Public repos only on GitHub Free · no commercial/SaaS use · never store secrets",
        ja: "GitHub Free は public リポジトリのみ · 商用・SaaS 利用不可 · 秘密情報を置かない"
      }
    },
    {
      id: "vercel-hobby", cat: "hosting", name: "Vercel Hobby", vendor: "Vercel",
      url: "https://vercel.com/", source: "https://vercel.com/docs/plans/hobby",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "Fast Data Transfer 100 GB/월 · 함수 호출 100만/월 · Active CPU 4시간 · 배포 100회/일 · 프로젝트 200개",
        en: "100 GB/mo Fast Data Transfer · 1M function invocations · 4 CPU-hours · 100 deploys/day · 200 projects",
        ja: "Fast Data Transfer 100 GB/月 · 関数呼び出し100万回 · Active CPU 4時間 · デプロイ100回/日 · 200プロジェクト"
      },
      trap: {
        ko: "약관상 개인·비상업용만(Hobby) · 한도 초과 시 기능 최대 30일 잠금 · Hobby 콘텐츠는 AI 학습에 쓰일 수 있음",
        en: "Personal, non-commercial use only (Hobby) · exceeding limits can lock features up to 30 days · Hobby content may be used for AI training",
        ja: "個人・非商用限定(Hobby) · 上限超過で最大30日ロック · Hobby のコンテンツは AI 学習に使われ得る"
      }
    },
    {
      id: "netlify-free", cat: "hosting", name: "Netlify Free", vendor: "Netlify",
      url: "https://www.netlify.com/", source: "https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "신규 계정(2025-09-04~) 300 크레딧/월 하드 캡 — 웹 요청 1만=2크레딧, 대역폭 1 GB=20크레딧 · 프로젝트 500개",
        en: "New accounts (since 2025-09-04): 300 credits/mo hard cap — 10k requests = 2, 1 GB bandwidth = 20 · 500 projects",
        ja: "新規アカウント(2025-09-04〜) 月300クレジット上限 — 1万リクエスト=2、帯域1 GB=20 · 500プロジェクト"
      },
      trap: {
        ko: "크레딧 소진 시 그달 사이트 중단(자동 충전 없음) · 2025-09-04 이전 구 계정만 100 GB/300분 요금제",
        en: "Site stops when credits run out (no auto-recharge) · legacy pre-2025-09-04 accounts only get the 100 GB/300 min plan",
        ja: "クレジット切れでその月は停止(自動チャージなし) · 2025-09-04 より前の旧アカウントのみ 100 GB/300分"
      }
    },
    {
      id: "aistudio-cloudrun", cat: "hosting", name: "Google AI Studio 무료 게시 (Cloud Run)", vendor: "Google",
      url: "https://aistudio.google.com/", source: "https://developers.googleblog.com/en/publish-more-apps-google-ai-studio/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-21",
      free: {
        ko: "AI Studio에서 만든 앱을 Cloud Run에 최대 10개 무료 배포 · 청구 계정 불필요 · Firestore 뷰어·앱 분석 제공 · 단일 리전 · 확인일 2026-12-21 (12-15 시작)",
        en: "Publish up to 10 apps built in AI Studio to Cloud Run for free · no billing account · Firestore viewer & app analytics included · single region · verified 2026-12-21 (launched 12-15)",
        ja: "AI Studio で作ったアプリを Cloud Run に最大10個まで無料デプロイ · 請求アカウント不要 · Firestore ビューア・アプリ分析つき · 単一リージョン · 2026-12-21 確認(12-15 開始)"
      },
      trap: {
        ko: "자격 있는 Google Cloud Starter Tier 개인 계정만(Workspace 계정·과거 유료 청구 이력 계정 제외) · 무료 한도 초과 시 과금 없이 정지",
        en: "Only eligible Google Cloud Starter Tier personal accounts (Workspace accounts and accounts with past paid billing are excluded) · over the free limit the app stops with no charge",
        ja: "対象は Google Cloud Starter Tier の個人アカウントのみ(Workspace アカウント・過去に有料請求履歴のあるアカウントは除外) · 無料枠を超えると課金なしで停止"
      }
    },

    /* ---------------- Backend / Server ---------------- */
    {
      id: "cf-workers", cat: "backend", name: "Cloudflare Workers", vendor: "Cloudflare",
      url: "https://workers.cloudflare.com/", source: "https://developers.cloudflare.com/workers/platform/pricing/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "요청 10만/일 · CPU 10 ms/요청 · 메모리 128 MB · Worker 100개 · Cron Trigger 5개/계정",
        en: "100k requests/day · 10 ms CPU/request · 128 MB memory · 100 Workers · 5 Cron Triggers/account",
        ja: "1日10万リクエスト · CPU 10 ms/回 · メモリ128 MB · Worker 100個 · Cron 5件/アカウント"
      },
      trap: {
        ko: "CPU 10 ms 초과 시 Error 1102 · 대기 시간(네트워크)은 CPU에 안 잡힘 · 일일 한도 초과 시 Error 1027",
        en: "Exceeding 10 ms CPU returns Error 1102 · network wait doesn't count as CPU · daily cap returns Error 1027",
        ja: "CPU 10 ms 超過で Error 1102 · ネットワーク待ちは CPU に不算 · 1日上限超過で Error 1027"
      }
    },
    {
      id: "render-free", cat: "backend", name: "Render Free Web Service", vendor: "Render",
      url: "https://render.com/", source: "https://render.com/docs/free",
      card: "none", sleep: "idle", signup: "email", verified: "2026-12-20",
      free: {
        ko: "750 인스턴스 시간/월 · 512 MB RAM · 0.1 CPU · 커스텀 도메인·TLS · 무료 Postgres 1 GB(생성 30일 후 만료)",
        en: "750 instance hours/mo · 512 MB RAM · 0.1 CPU · custom domains & TLS · free Postgres 1 GB (expires 30 days after creation)",
        ja: "月750インスタンス時間 · 512 MB RAM · 0.1 CPU · カスタムドメイン・TLS · 無料 Postgres 1 GB(作成30日で期限切れ)"
      },
      trap: {
        ko: "15분 무트래픽이면 슬립 → 다음 요청 시 약 1분 콜드스타트 · 로컬 파일시스템 변경분은 재시작 시 유실 · 프로덕션 용도 아님",
        en: "Sleeps after 15 min without traffic → ~1 min cold start · local filesystem changes are lost on restart · not for production",
        ja: "15分アクセスなしでスリープ → 次のリクエストで約1分のコールドスタート · ローカル変更は再起動で消失 · 本番用途不可"
      }
    },
    {
      id: "railway-free", cat: "backend", name: "Railway Free", vendor: "Railway",
      url: "https://railway.com/", source: "https://docs.railway.com/pricing/free-plan",
      card: "none", sleep: "idle", signup: "email", verified: "2026-12-20",
      free: {
        ko: "$5 사용 크레딧/월 · 프로젝트 1개·서비스 3개 · 서비스당 1 vCPU·0.5 GB RAM · 볼륨 0.5 GB · 카드 불필요",
        en: "$5 usage credit/mo · 1 project, 3 services · up to 1 vCPU / 0.5 GB RAM per service · 0.5 GB volume · no card",
        ja: "月$5利用クレジット · プロジェクト1・サービス3 · 各1 vCPU・0.5 GB RAM · ボリューム0.5 GB · カード不要"
      },
      trap: {
        ko: "5~10분 유휴 시 슬립(아웃바운드 트래픽 기준) · $5 소진 시 다음 달까지 정지 · 신규 계정은 30일 트라이얼 $5 별도 · Railway Websites(12-10)는 정적 사이트 CDN 무료",
        en: "Sleeps after 5–10 min without outbound traffic · services stop when the $5 is spent · new accounts get a separate 30-day trial credit · Railway Websites (12-10) serves static sites on a free CDN",
        ja: "送信トラフィックが5〜10分ないとスリープ · $5 使い切ると月末まで停止 · 新規は30日トライアル$5が別枠 · Railway Websites(12-10)は静的サイトを無料 CDN 配信"
      }
    },
    {
      id: "instabox", cat: "backend", name: "InstaBox", vendor: "InstaBox",
      url: "https://instabox.sh/", source: "https://instabox.sh/",
      card: "none", sleep: "idle", signup: "email", verified: "2026-12-17",
      free: {
        ko: "4 vCPU · 8 GiB RAM · 20 GiB 디스크 · systemd 리눅스 컨테이너 (2026-12-17 실측)",
        en: "4 vCPU · 8 GiB RAM · 20 GiB disk · systemd Linux container (verified 2026-12-17)",
        ja: "4 vCPU · 8 GiB RAM · 20 GiB ディスク · systemd 付き Linux コンテナ(2026-12-17 実測)"
      },
      trap: {
        ko: "30분 유휴 시 자동 정지 — 정지되면 실행 중 프로세스가 멈춤 · 상시 실행 보장 아님",
        en: "Auto-suspends after 30 min idle — running processes stop · no always-on guarantee",
        ja: "30分アイドルで自動停止 — 実行中プロセスも停止 · 常時稼働の保証なし"
      }
    },
    {
      id: "altare", cat: "backend", name: "Altare", vendor: "Altare",
      url: "https://altare.global/", source: "https://altare.global/",
      card: "none", sleep: "none", signup: "discord", verified: "2026-12-19",
      free: {
        ko: "4 GiB RAM · 125% CPU · 15 GiB 디스크 · 앱 1개(비특권 proot 컨테이너, systemd 없음) (2026-12-19 기준)",
        en: "4 GiB RAM · 125% CPU · 15 GiB disk · 1 app (unprivileged proot container, no systemd) (as of 2026-12-19)",
        ja: "4 GiB RAM · 125% CPU · 15 GiB ディスク · アプリ1個(非特権 proot、systemd なし)(2026-12-19 時点)"
      },
      trap: {
        ko: "Discord 계정 연동 필수·계정당 1앱 · '항상 켜짐'은 유료($7.99/월) · 유지보수 때 예고 없이 지워질 수 있고 스냅샷 없음 · 브라우저 패스키 인증",
        en: "Discord link required, one app per account · always-on is paid ($7.99/mo) · can be wiped during maintenance with no snapshot · browser passkey gate",
        ja: "Discord 連携必須・1アカウント1アプリ · 常時稼働は有料($7.99/月) · メンテで予告なく削除され得る(スナップショットなし) · パスキー認証"
      }
    },
    {
      id: "alwaysdata", cat: "backend", name: "Alwaysdata Free", vendor: "Alwaysdata",
      url: "https://www.alwaysdata.com/", source: "https://www.alwaysdata.com/en/offers/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "디스크 1 GB SSD · RAM 256 MB · CPU 1/4 · SSH·웹·DB·메일 · 3일 백업 · 기간 제한 없는 무료",
        en: "1 GB SSD · 256 MB RAM · 0.25 CPU · SSH, web, DB, mail · 3-day backups · free for life",
        ja: "1 GB SSD · 256 MB RAM · CPU 1/4 · SSH・Web・DB・メール · 3日バックアップ · 無期限無料"
      },
      trap: {
        ko: "무료 플랜은 alwaysdata.net 주소만(커스텀 도메인 불가) · 상주 서비스 실행 불가 · 수익 목적 사용 금지",
        en: "Free plan: alwaysdata.net addresses only (no custom domain) · no long-running services · no profit-making use",
        ja: "無料プランは alwaysdata.net のみ(カスタムドメイン不可) · 常駐サービス不可 · 収益目的の利用不可"
      }
    },
    {
      id: "oracle-af", cat: "backend", name: "Oracle Cloud Always Free", vendor: "Oracle",
      url: "https://www.oracle.com/cloud/free/", source: "https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm",
      card: "required", sleep: "none", signup: "phone", verified: "2026-12-20",
      free: {
        ko: "ARM Ampere A1 2 OCPU·12 GB RAM(월 1,500 OCPUh·9,000 GBh) · AMD Micro 2대 · 블록 스토리지 200 GB · 평생 무료",
        en: "ARM Ampere A1 2 OCPU · 12 GB RAM (1,500 OCPU-hr / 9,000 GB-hr per month) · 2 AMD Micro VMs · 200 GB block storage · always free",
        ja: "ARM Ampere A1 2 OCPU・12 GB RAM(月1,500 OCPUh・9,000 GBh) · AMD Micro 2台 · ブロックストレージ200 GB · ずっと無料"
      },
      trap: {
        ko: "신용·체크카드 + 휴대폰 인증 필요 · 7일간 CPU·네트워크·메모리 사용률이 모두 20% 미만이면 회수될 수 있음 · 홈 리전만",
        en: "Credit/debit card + phone verification required · idle for 7 days (CPU, network, memory each under 20%) can be reclaimed · home region only",
        ja: "クレジット/デビットカードと電話認証が必要 · 7日間 CPU・ネットワーク・メモリがすべて20%未満だと回収され得る · ホームリージョンのみ"
      }
    },
    {
      id: "fly-free", cat: "backend", name: "Fly.io Free", vendor: "Fly.io",
      url: "https://fly.io/", source: "https://docs.fly.io/about/free-plan",
      card: "required", sleep: "idle", signup: "email", verified: "2026-12-20",
      free: {
        ko: "카드 없이 $1 크레딧(7일 만료) · 카드 등록 시 $5 사용 크레딧/월 · Machines 3대 · 볼륨 5 GB · Managed Postgres 1개",
        en: "$1 credit without a card (expires in 7 days) · $5/mo usage credit with a card · 3 Machines · 5 GB volumes · 1 Managed Postgres",
        ja: "カードなしは$1クレジット(7日で失効) · カード登録で月$5利用クレジット · Machines 3台 · ボリューム5 GB · Managed Postgres 1"
      },
      trap: {
        ko: "카드 없으면 머신이 5분 연속 실행 후 강제 정지 · $5 소진 시 자동으로 Developer 과금 전환 · 카드 등록 사실상 필수",
        en: "Without a card every Machine is stopped after 5 min of runtime · using up $5 moves you to Developer billing automatically · a card is effectively required",
        ja: "カードなしでは5分連続実行で強制停止 · $5 使い切ると自動で Developer 課金へ · 実質カード必須"
      }
    },

    /* ---------------- Database ---------------- */
    {
      id: "d1", cat: "database", name: "Cloudflare D1", vendor: "Cloudflare",
      url: "https://developers.cloudflare.com/d1/", source: "https://developers.cloudflare.com/d1/platform/pricing/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "행 읽기 500만/일 · 행 쓰기 10만/일 · 저장 5 GB(DB당 500 MB) · DB 10개 · Time Travel 7일",
        en: "5M rows read/day · 100k rows written/day · 5 GB storage (500 MB per DB) · 10 databases · 7-day Time Travel",
        ja: "行読み取り500万/日 · 書き込み10万/日 · 保存5 GB(DB あたり500 MB) · DB 10個 · Time Travel 7日"
      },
      trap: {
        ko: "일일 쓰기 한도 초과 시 쿼리 불가 · Workers 호출당 쿼리 50개 · 행 크기와 무관하게 1행=1카운트",
        en: "Queries fail after the daily write cap · 50 queries per Worker invocation · row cost ignores size",
        ja: "1日の書き込み上限超過でクエリ不可 · Worker 呼び出しあたり50クエリ · 行サイズに関わらず1行=1カウント"
      }
    },
    {
      id: "kv", cat: "database", name: "Cloudflare Workers KV", vendor: "Cloudflare",
      url: "https://developers.cloudflare.com/kv/", source: "https://www.cloudflare.com/plans/developer-platform/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "읽기 10만/일 · 쓰기·삭제·목록 1,000/일 · 저장 1 GB",
        en: "100k reads/day · 1,000 writes, deletes & lists/day · 1 GB storage",
        ja: "読み取り10万/日 · 書き込み・削除・一覧1,000/日 · 保存1 GB"
      },
      trap: {
        ko: "최종 일관성(즉시 반영 보장 없음) · 쓰기 한도가 1,000/일로 매우 낮음 · 복잡한 쿼리 불가",
        en: "Eventually consistent (not guaranteed immediate) · only 1,000 writes/day · no complex queries",
        ja: "結果整合(即時反映は保証なし) · 書き込みは1日1,000と少ない · 複雑なクエリ不可"
      }
    },
    {
      id: "r2", cat: "database", name: "Cloudflare R2", vendor: "Cloudflare",
      url: "https://www.cloudflare.com/developer-platform/products/r2/", source: "https://developers.cloudflare.com/r2/pricing/",
      card: "required", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "저장 10 GB-월 · Class A 100만/월 · Class B 1,000만/월 · 송신(egress) 무료",
        en: "10 GB-month storage · 1M Class A ops/mo · 10M Class B ops/mo · free egress",
        ja: "保存10 GB-月 · Class A 100万/月 · Class B 1,000万/月 · 送信(egress)無料"
      },
      trap: {
        ko: "R2 구독 활성화에 결제수단 등록이 필요(문서상 추론, 2026-11-30) · 무료 등급은 Standard 저장만 · Infrequent Access는 무료 아님",
        en: "Activating R2 requires a payment method (inferred from billing docs, 2026-11-30) · free tier covers Standard storage only · Infrequent Access isn't free",
        ja: "R2 有効化には支払い方法の登録が必要(請求ドキュメントからの推論、2026-11-30) · 無料枠は Standard のみ · Infrequent Access は対象外"
      }
    },
    {
      id: "cf-artifacts", cat: "database", name: "Cloudflare Artifacts", vendor: "Cloudflare",
      url: "https://developers.cloudflare.com/artifacts/", source: "https://developers.cloudflare.com/artifacts/platform/pricing/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-21",
      free: {
        ko: "AI 에이전트용 Git 저장소 호스팅 · 1,000 operations/일 · 저장 100 MB(저장소당 32 MB) · 최대 1,000 저장소 · 기존 Workers Free에 포함 · 카드 불필요 (12-11 공식 문서)",
        en: "Git repository hosting for AI agents · 1,000 operations/day · 100 MB storage (32 MB per repo) · up to 1,000 repos · included in Workers Free · no card (official docs, 12-11)",
        ja: "AI エージェント向け Git リポジトリホスティング · 1日1,000オペレーション · 保存100 MB(リポジトリあたり32 MB) · 最大1,000リポジトリ · Workers Free に含む · カード不要(12-11 公式ドキュメント)"
      },
      trap: {
        ko: "리포지토리 과금은 'coming soon'으로 미시작 · 일반 앱용 Git 호스팅이 아니라 AI 에이전트용으로 설계된 서비스",
        en: "Repository billing is 'coming soon' and not yet active · designed for AI agents, not as general app Git hosting",
        ja: "リポジトリ課金は 'coming soon' で未開始 · 一般アプリ向けではなく AI エージェント向けに設計されたサービス"
      }
    },
    {
      id: "supabase", cat: "database", name: "Supabase Free", vendor: "Supabase",
      url: "https://supabase.com/", source: "https://supabase.com/pricing",
      card: "none", sleep: "pause", signup: "email", verified: "2026-12-20",
      free: {
        ko: "Postgres 500 MB/프로젝트 · 프로젝트 2개 · 인증 MAU 50,000 · 송신 5 GB/월 · 파일 스토리지 1 GB · API 요청 무제한",
        en: "500 MB Postgres/project · 2 projects · 50k MAU auth · 5 GB/mo egress · 1 GB file storage · unlimited API requests",
        ja: "Postgres 500 MB/プロジェクト · プロジェクト2個 · 認証 MAU 50,000 · 送信5 GB/月 · ファイル1 GB · API リクエスト無制限"
      },
      trap: {
        ko: "1주 비활성 시 프로젝트 일시정지(데이터·설정 보존) · 자동 백업·PITR 없음 · 프로젝트당 500 MB",
        en: "Pauses after 1 week of inactivity (data kept) · no automatic backups or PITR · 500 MB per project",
        ja: "1週間非アクティブで一時停止(データ保持) · 自動バックアップ・PITR なし · 1プロジェクト500 MB"
      }
    },
    {
      id: "neon", cat: "database", name: "Neon Free", vendor: "Neon",
      url: "https://neon.com/", source: "https://neon.com/faqs/free-plan-limits-and-quotas",
      card: "none", sleep: "scale0", signup: "email", verified: "2026-12-20",
      free: {
        ko: "프로젝트 100개 · 프로젝트당 저장 1 GB(계정 20 GB)·100 CU-시간/월·송신 5 GB/월 · 브랜치 10개 · 카드 불필요",
        en: "100 projects · 1 GB storage per project (20 GB total) · 100 CU-hours/mo · 5 GB/mo egress · 10 branches · no card",
        ja: "プロジェクト100個 · 保存1 GB/プロジェクト(計20 GB) · 月100 CU時間 · 送信5 GB/月 · ブランチ10 · カード不要"
      },
      trap: {
        ko: "5분 유휴 후 컴퓨트 스케일-투-제로(다음 쿼리 수백 ms 재개) · 100 CU-시간 초과 시 월말까지 중지 · 무활동 일시정지·삭제는 없음",
        en: "Compute scales to zero after 5 min idle (wakes in a few hundred ms) · suspends until next month if 100 CU-hours run out · no inactivity pause or data deletion",
        ja: "5分アイドルでコンピュートがゼロに(次のクエリで数百 ms で再開) · 100 CU時間超過で月末まで停止 · 無活動による一時停止・削除なし"
      }
    },
    {
      id: "turso", cat: "database", name: "Turso Free", vendor: "Turso",
      url: "https://turso.tech/", source: "https://turso.tech/pricing",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "DB 100개 · 저장 5 GB · 행 읽기 5억/월 · 행 쓰기 1,000만/월 · 동기화 3 GB/월 · PITR 1일 · 카드 불필요",
        en: "100 DBs · 5 GB storage · 500M rows read/mo · 10M rows written/mo · 3 GB sync/mo · 1-day PITR · no card",
        ja: "DB 100個 · 保存5 GB · 行読み取り5億/月 · 書き込み1,000万/月 · 同期3 GB/月 · PITR 1日 · カード不要"
      },
      trap: {
        ko: "월 한도 초과 시 BLOCKED 오류로 쿼리 거부 · 전체 스캔 쿼리가 행 읽기 한도를 빠르게 소모",
        en: "Exceeding monthly limits returns BLOCKED · full-table scans burn the read quota fast",
        ja: "月上限超過で BLOCKED エラー · 全表スキャンは読み取り枠をすぐ消費"
      }
    },
    {
      id: "upstash-redis", cat: "database", name: "Upstash Redis Free", vendor: "Upstash",
      url: "https://upstash.com/", source: "https://upstash.com/docs/redis/overall/billing",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "데이터 250 MB · 명령 50만/월 · 대역폭 10 GB/월 · DB 1개 · 초당 1만 명령 · 카드 불필요 (가입 없이 즉시 생성 API도 있음)",
        en: "250 MB data · 500k commands/mo · 10 GB/mo bandwidth · 1 DB · 10k commands/sec · no card (instant no-signup DB endpoint available)",
        ja: "データ250 MB · コマンド月50万 · 帯域月10 GB · DB 1個 · 毎秒1万コマンド · カード不要(登録不要の即時DB作成APIあり)"
      },
      trap: {
        ko: "결제수단을 한 번이라도 추가하면 무료 DB도 전부 유료 전환 · 무료 계정은 DB 1개",
        en: "Adding a payment method upgrades every free database to paid · 1 database on free",
        ja: "支払い方法を追加すると無料 DB もすべて有料化 · 無料は DB 1個"
      }
    },
    {
      id: "firestore", cat: "database", name: "Firebase Firestore (Spark)", vendor: "Google",
      url: "https://firebase.google.com/products/firestore", source: "https://firebase.google.com/docs/firestore/pricing",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "저장 1 GiB · 문서 읽기 5만/일 · 쓰기 2만/일 · 삭제 2만/일 · 송신 10 GiB/월 · 결제수단 불필요",
        en: "1 GiB stored · 50k document reads/day · 20k writes/day · 20k deletes/day · 10 GiB/mo egress · no payment method needed",
        ja: "保存1 GiB · ドキュメント読み取り5万/日 · 書き込み2万/日 · 削除2万/日 · 送信10 GiB/月 · 支払い方法不要"
      },
      trap: {
        ko: "프로젝트당 무료 DB 1개만 · 쿼리의 인덱스 읽기도 과금 집계 · TTL·백업·PITR은 Blaze 과금 필요",
        en: "One free DB per project · index entry reads also count · TTL deletes, backups and PITR need Blaze billing",
        ja: "無料 DB は1プロジェクト1個 · インデックス読み取りもカウント · TTL・バックアップ等は Blaze が必要"
      }
    },
    {
      id: "mongodb-atlas", cat: "database", name: "MongoDB Atlas Free", vendor: "MongoDB",
      url: "https://www.mongodb.com/atlas", source: "https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/",
      card: "none", sleep: "pause", signup: "email", verified: "2026-12-20",
      free: {
        ko: "저장 512 MB · 초당 100 ops · 연결 500개 · 7일 롤링 10 GB in/out · 3노드 복제 · 평생 무료",
        en: "512 MB storage · 100 ops/sec · 500 connections · 10 GB in/out per rolling 7 days · 3-node replica set · free forever",
        ja: "保存512 MB · 毎秒100 ops · 接続500 · 直近7日で10 GB 入出力 · 3ノードレプリカ · 永年無料"
      },
      trap: {
        ko: "30일간 연결 0이면 자동 일시정지 · 백업 무료 등급 없음 · 프로젝트당 무료 클러스터 1개",
        en: "Auto-pauses after 30 days with zero connections · no backups on free · one free cluster per project",
        ja: "30日間接続ゼロで自動一時停止 · 無料枠にバックアップなし · 1プロジェクト1クラスタ"
      }
    },

    /* ---------------- Auth & Email ---------------- */
    {
      id: "supabase-auth", cat: "auth-email", name: "Supabase Auth", vendor: "Supabase",
      url: "https://supabase.com/auth", source: "https://supabase.com/pricing",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "월간 활성 사용자 50,000 · 이메일·소셜 OAuth·매직링크 · Supabase 프로젝트에 포함",
        en: "50,000 monthly active users · email, social OAuth, magic links · bundled with Supabase projects",
        ja: "月間アクティブ50,000 · メール・ソーシャル OAuth・マジックリンク · Supabase プロジェクトに同梱"
      },
      trap: {
        ko: "내장 메일 발송은 한도가 낮아 프로덕션에선 커스텀 SMTP(Resend 등) 권장 · 프로젝트가 1주 비활성 정지되면 인증도 멈춤",
        en: "Built-in email sending is limited — connect custom SMTP (e.g. Resend) for production · auth stops if the project pauses after a week idle",
        ja: "内蔵メール送信は上限が低く本番はカスタム SMTP(Resend 等)推奨 · プロジェクトが1週間停止すると認証も停止"
      }
    },
    {
      id: "clerk", cat: "auth-email", name: "Clerk Hobby", vendor: "Clerk",
      url: "https://clerk.com/", source: "https://clerk.com/pricing",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "월간 유지 사용자(MRU) 50,000/앱 · 앱 무제한 · 소셜 로그인 3개 · 세션 7일 · prebuilt UI · 카드 불필요",
        en: "50,000 monthly retained users (MRU) per app · unlimited apps · 3 social connections · 7-day sessions · prebuilt UI · no card",
        ja: "月間リテインユーザー(MRU) 5万/アプリ · アプリ無制限 · ソーシャル3 · セッション7日 · prebuilt UI · カード不要"
      },
      trap: {
        ko: "Hobby는 MFA·프로덕션 패스키 없음·브랜딩 제거 불가 · 로그 보관 1일 · 소셜 연결 3개 제한",
        en: "Hobby has no MFA or production passkeys and can't remove branding · 1-day logs · max 3 social connections",
        ja: "Hobby は MFA・本番パスキーなし・ブランド表示消せない · ログ1日 · ソーシャル3まで"
      }
    },
    {
      id: "auth0", cat: "auth-email", name: "Auth0 Free", vendor: "Okta",
      url: "https://auth0.com/", source: "https://auth0.com/pricing",
      card: "optional", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "월간 활성 사용자 25,000 · 소셜 연결 무제한 · Organizations 5 · Passwordless(이메일 OTP·매직링크) · 카드 없이 가입",
        en: "25,000 monthly active users · unlimited social connections · 5 Organizations · passwordless (email OTP, magic links) · sign up without a card",
        ja: "月間アクティブ2.5万 · ソーシャル無制限 · Organizations 5 · パスワードレス(メール OTP・マジックリンク) · カードなしで登録可"
      },
      trap: {
        ko: "커스텀 도메인은 카드 검증 필요 · 테넌트 1개 · 22일 트라이얼 후 Free로 자동 전환",
        en: "Custom domain requires card verification · 1 tenant · auto-drops to Free after the 22-day trial",
        ja: "カスタムドメインはカード確認が必要 · テナント1 · 22日トライアル後 Free へ自動移行"
      }
    },
    {
      id: "firebase-auth", cat: "auth-email", name: "Firebase Auth (Spark)", vendor: "Google",
      url: "https://firebase.google.com/products/auth", source: "https://firebase.google.com/docs/auth/limits",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "Spark: Identity Platform 포함 월간 활성 50,000 · 이메일·비밀번호·소셜 로그인·익명 계정 · 결제수단 불필요",
        en: "Spark: 50,000 MAU including Identity Platform · email/password, social sign-in, anonymous accounts · no payment method",
        ja: "Spark: Identity Platform 込みで月間アクティブ5万 · メール・パスワード・ソーシャル・匿名アカウント · 支払い方法不要"
      },
      trap: {
        ko: "Spark는 비밀번호 재설정 메일 150통/일·이메일 링크 로그인 5통/일 · 전화 인증(SMS)은 Blaze만",
        en: "Spark caps password-reset emails at 150/day and email-link sign-ins at 5/day · phone SMS auth is Blaze-only",
        ja: "Spark はパスワードリセットメール1日150通・メールリンクログイン1日5通 · 電話 SMS 認証は Blaze のみ"
      }
    },
    {
      id: "resend", cat: "auth-email", name: "Resend Free", vendor: "Resend",
      url: "https://resend.com/", source: "https://resend.com/docs/knowledge-base/account-quotas-and-limits",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "트랜잭션 메일 100통/일·3,000통/월 · 도메인 3개 · 인박스 3개 · 마케팅 최대 1,000 연락처 · 카드 불필요",
        en: "Transactional email: 100/day, 3,000/mo · 3 domains · 3 inboxes · marketing up to 1,000 contacts · no card",
        ja: "トランザクションメール1日100通・月3,000通 · ドメイン3 · インボックス3 · マーケ最大1,000連絡先 · カード不要"
      },
      trap: {
        ko: "도메인 인증 전에는 계정 소유자 주소로만 발송 · 수신 메일도 할당량 차감 · 한도 초과 시 대기열 없이 429",
        en: "Until a domain is verified, mail only goes to the account owner · inbound counts toward quota · over-limit returns 429 with no queue",
        ja: "ドメイン認証前はオーナー宛てのみ送信可 · 受信メールも枠を消費 · 超過時はキューなしで 429"
      }
    },
    {
      id: "brevo", cat: "auth-email", name: "Brevo Free", vendor: "Brevo",
      url: "https://www.brevo.com/", source: "https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "메일 300통/일 · 연락처 10만 명 · 자동화 2,000 연락처 · 기간 제한 없는 무료 · 카드 불필요",
        en: "300 emails/day · 100,000 contacts · automations for 2,000 contacts · free forever · no card",
        ja: "メール1日300通 · 連絡先10万 · 自動化2,000連絡先 · 無期限無料 · カード不要"
      },
      trap: {
        ko: "모든 메일에 'Sent with Brevo' 배지 부착(유료만 제거) · 계정 소유자 1명만 · 일일 300통 초과분은 최대 1,000통 보관 후 미발송",
        en: "'Sent with Brevo' badge on every email (paid to remove) · one user only · beyond 300/day, up to 1,000 queue then drop",
        ja: "全メールに「Sent with Brevo」バッジ(有料で除去) · ユーザー1名のみ · 1日300通超は最大1,000件キュー後に破棄"
      }
    },
    {
      id: "cf-email-routing", cat: "auth-email", name: "Cloudflare Email Routing", vendor: "Cloudflare",
      url: "https://developers.cloudflare.com/email-routing/", source: "https://developers.cloudflare.com/email-routing/llms-full.txt",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "커스텀 도메인 수신 주소 무제한 라우팅 · 규칙·주소 각 200개 · Email Worker로 코드 처리 · Cloudflare DNS 사용 시 무료",
        en: "Unlimited routing for custom-domain addresses · 200 rules & addresses each · process mail with Email Workers · free with Cloudflare DNS",
        ja: "カスタムドメインの受信を無制限ルーティング · ルール・アドレス各200 · Email Worker で処理 · Cloudflare DNS なら無料"
      },
      trap: {
        ko: "수신 전용 — 발신(SMTP) 기능 없음 · 도메인을 Cloudflare DNS로 관리해야 함 · 규칙 1개당 목적지 1개",
        en: "Inbound only — no outbound SMTP · domain must use Cloudflare DNS · one destination per rule",
        ja: "受信専用 — 送信(SMTP)なし · ドメインは Cloudflare DNS 管理が必要 · 1ルール1宛先"
      }
    },
    {
      id: "cf-email-sending", cat: "auth-email", name: "Cloudflare Email Sending", vendor: "Cloudflare",
      url: "https://developers.cloudflare.com/email-service/", source: "https://developers.cloudflare.com/email-service/platform/pricing/",
      card: "optional", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "Workers Free: 인증된 목적지 주소로 무료 발송 · Workers Paid($5/월): 임의 주소로 월 3,000통 포함 후 $0.35/1,000통",
        en: "Workers Free: free sending to your verified destination addresses · Workers Paid ($5/mo): 3,000 emails/mo to any recipient, then $0.35/1,000",
        ja: "Workers Free: 認証済み宛先には無料送信 · Workers Paid($5/月): 任意宛先へ月3,000通込み、以降$0.35/1,000通"
      },
      trap: {
        ko: "무료 플랜에서는 임의 사용자에게 메일 발송 불가 · 사용자에게 메일 보내려면 Workers Paid($5/월) 필요",
        en: "Free plan can't email arbitrary recipients · sending to users needs Workers Paid ($5/mo)",
        ja: "無料プランでは任意の相手に送信不可 · ユーザー宛て送信には Workers Paid($5/月)が必要"
      }
    },

    /* ---------------- AI API ---------------- */
    {
      id: "groq", cat: "ai", name: "Groq", vendor: "Groq",
      url: "https://console.groq.com/", source: "https://console.groq.com/docs/rate-limits",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "2026-12-14부터 무료 모델당 분당 10회·하루 100회 · gpt-oss-120b·20b 8,000 토큰/분·20만 토큰/일 · 카드 불필요",
        en: "Since 2026-12-14: 10 req/min and 100 req/day per free model · gpt-oss-120b/20b 8k tokens/min, 200k/day · no card",
        ja: "2026-12-14以降、無料モデルごとに毎分10回・1日100回 · gpt-oss-120b/20b 毎分8,000・1日20万トークン · カード不要"
      },
      trap: {
        ko: "12-14에 일일 한도가 1,000→100회로 축소 · 한도는 조직(API 키 아님) 단위 · 초과 시 429 + Retry-After",
        en: "Daily cap was cut 1,000 → 100 on 12-14 · limits apply per organization, not per key · 429 with Retry-After",
        ja: "12-14に1日上限が1,000→100回へ減 · 上限は組織単位(キーではない) · 超過で 429 + Retry-After"
      }
    },
    {
      id: "gemini", cat: "ai", name: "Google AI Studio — Gemini API", vendor: "Google",
      url: "https://aistudio.google.com/", source: "https://aistudio.google.com/docs/rate-limits",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "모델별 상이(2026-12-19): 3.5/3.1 Flash-Lite 15 RPM·500회/일 · Gemma 4 30 RPM·14,400회/일 · 최신 모델 5 RPM·20회/일 · 카드 불필요",
        en: "Per model (2026-12-19): 3.5/3.1 Flash-Lite 15 RPM, 500/day · Gemma 4 30 RPM, 14,400/day · newest models 5 RPM, 20/day · no card",
        ja: "モデル別(2026-12-19): 3.5/3.1 Flash-Lite 毎分15・1日500回 · Gemma 4 毎分30・1日14,400回 · 最新モデル 毎分5・1日20回 · カード不要"
      },
      trap: {
        ko: "프로젝트 단위 한도(키 추가해도 늘지 않음) · Pro·이미지·영상 모델은 무료 0 · 태평양 자정(한국 17시) 리셋",
        en: "Per-project quota (extra keys don't help) · Pro, image and video models are 0 on free · resets midnight Pacific (17:00 KST)",
        ja: "プロジェクト単位(キーを増やしても不可) · Pro・画像・動画モデルは無料0 · 太平洋時間0時にリセット(日本18時)"
      }
    },
    {
      id: "cf-workers-ai", cat: "ai", name: "Cloudflare Workers AI", vendor: "Cloudflare",
      url: "https://developers.cloudflare.com/workers-ai/", source: "https://developers.cloudflare.com/workers-ai/platform/pricing/",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "10,000 Neurons/일 (모델별로 소모율이 다름) · UTC 자정 리셋 · 카드 불필요",
        en: "10,000 Neurons/day (each model consumes differently) · resets 00:00 UTC · no card",
        ja: "1日10,000 Neurons(モデルごとに消費率が違う) · UTC 0時リセット · カード不要"
      },
      trap: {
        ko: "Kimi·GLM·DeepSeek 등 일부 프런티어 모델은 결제수단(Workers Paid 또는 AI Gateway 크레딧) 필요 · 한도 초과 시 요청 실패",
        en: "Some frontier models (Kimi, GLM, DeepSeek…) need a paid method (Workers Paid or AI Gateway credits) · requests fail past the daily allowance",
        ja: "Kimi・GLM・DeepSeek など一部フロンティアモデルは支払い方法が必要 · 上限超過でリクエスト失敗"
      }
    },
    {
      id: "openrouter-free", cat: "ai", name: "OpenRouter :free", vendor: "OpenRouter",
      url: "https://openrouter.ai/", source: "https://openrouter.ai/models?max_price=0",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "무료 모델 13종(2026-12-10) · 분당 20회·하루 50회 ($10 이상 충전 이력 있으면 1,000회) · 카드 불필요",
        en: "13 free models (2026-12-10) · 20 RPM, 50 req/day (1,000/day after $10 ever purchased) · no card",
        ja: "無料モデル13種(2026-12-10) · 毎分20回・1日50回(累計$10購入済みなら1,000回) · カード不要"
      },
      trap: {
        ko: "무료 모델 ID는 수시로 교체됨 · 실패한 요청도 일일 한도를 먹을 수 있음 · 데이터 정책 설정에 따라 무료 모델이 숨겨짐",
        en: "Free model IDs rotate often · failed requests may still count · privacy settings can hide free endpoints",
        ja: "無料モデル ID は随時入れ替わる · 失敗リクエストも枠を消費し得る · データポリシー設定で無料枠が隠れる場合あり"
      }
    },
    {
      id: "nvidia-nim", cat: "ai", name: "NVIDIA NIM", vendor: "NVIDIA",
      url: "https://build.nvidia.com/", source: "https://build.nvidia.com/",
      card: "none", sleep: "none", signup: "phone", verified: "2026-12-20",
      free: {
        ko: "대부분 모델 분당 40회(40 RPM) · 토큰 과금 없음 · 일일 한도는 미공개 · 카드 없음(휴대폰 OTP만)",
        en: "Up to 40 req/min (40 RPM) on most models · no per-token billing · no published daily cap · no card (phone OTP only)",
        ja: "ほとんどのモデルで毎分40回(40 RPM) · トークン課金なし · 1日上限は非公開 · カードなし(電話 OTP のみ)"
      },
      trap: {
        ko: "프로토타입·연구·개발·테스트 용도만 · 휴대폰 OTP 인증 필수 · 혼잡 시 첫 응답이 5분 가까이 걸릴 수 있음",
        en: "Prototyping, research, dev and testing only · phone OTP required · under load the first reply can take ~5 minutes",
        ja: "プロトタイプ・研究・開発・テスト用途のみ · 電話 OTP 必須 · 混雑時は初回応答に約5分かかることがある"
      }
    },
    {
      id: "pollinations", cat: "ai", name: "Pollinations.AI", vendor: "Pollinations",
      url: "https://pollinations.ai/", source: "https://github.com/pollinations/pollinations/blob/master/APIDOCS.md",
      card: "none", sleep: "none", signup: "none", verified: "2026-12-20",
      free: {
        ko: "가입·키 없이 OpenAI 호환 호출 · 45초에 1회·하루 최대 100회 · 프롬프트 16,000자·응답 1,500 토큰",
        en: "OpenAI-compatible calls with no signup or key · 1 request per 45 s, up to 100/day · 16,000-char prompt, 1,500-token reply",
        ja: "登録・キー不要で OpenAI 互換 · 45秒に1回・1日最大100回 · プロンプト16,000字・応答1,500トークン"
      },
      trap: {
        ko: "베스트 에포트(가동 보장 없음) · 초과 시 402 + Retry-After · 같은 URL은 캐시된 같은 답 반환 · 16k 초과 프롬프트는 413",
        en: "Best effort, no uptime guarantee · over limit returns 402 + Retry-After · identical URLs return cached answers · >16k prompt gets 413",
        ja: "ベストエフォート(稼働保証なし) · 超過で 402 + Retry-After · 同じ URL はキャッシュ回答 · 16k 超プロンプトは 413"
      }
    },
    {
      id: "ovh-ai", cat: "ai", name: "OVHcloud AI Endpoints", vendor: "OVHcloud",
      url: "https://endpoints.ai.cloud.ovh.net/", source: "https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-capabilities.md",
      card: "none", sleep: "none", signup: "email", verified: "2026-12-20",
      free: {
        ko: "익명 2 RPM/IP/모델 · API 키 인증 시 400 RPM/프로젝트/모델 · 현재 사용량(토큰) 한도 없음",
        en: "Anonymous: 2 RPM per IP per model · with API key: 400 RPM per project per model · currently no usage (token) limit",
        ja: "匿名: 毎分2回/IP/モデル · API キー認証: 毎分400回/プロジェクト/モデル · 現在は利用量(トークン)上限なし"
      },
      trap: {
        ko: "2026-12-05 익명 엔드포인트 200 OK 실측 · 결제수단 없는 Discovery 프로젝트는 일부 'discovery' 라우팅 오류 · 향후 사용량 한도 도입 예고",
        en: "Anonymous endpoint returned 200 OK on 2026-12-05 · discovery-mode projects without payment can hit 'discovery' routing errors · usage limits may come later",
        ja: "2026-12-05 に匿名エンドポイント200 OK 実測 · 支払い方法なしの Discovery プロジェクトは一部ルーティングエラー · 将来利用上限の導入予定"
      }
    }
  ],

  excluded: [
    {
      name: "GitHub Models",
      reason: {
        ko: "2026-07-30부로 서비스 종료 (OpenAI 등 모델 무료 체험 경로 소멸)",
        en: "Shut down on 2026-07-30 (the free OpenAI/GitHub model trial path is gone)",
        ja: "2026-07-30 にサービス終了(無料モデル試用の経路が消失)"
      }
    },
    {
      name: "Mistral API",
      reason: {
        ko: "결제수단 미등록 시 HTTP 402 — 2026-12-16 재확인",
        en: "HTTP 402 without a payment method — rechecked 2026-12-16",
        ja: "支払い方法未登録で HTTP 402 — 2026-12-16 再確認"
      }
    },
    {
      name: "Cerebras",
      reason: {
        ko: "$5 체험 크레딧에 카드 등록 필수로 변경 — 2026-12-16 확인",
        en: "Now requires a card for the $5 trial credit — checked 2026-12-16",
        ja: "$5 トライアルクレジットにカード登録が必須に — 2026-12-16 確認"
      }
    },
    {
      name: "Hugging Face Spaces / Inference",
      reason: {
        ko: "2026-07 Gradio·Docker 연산 Space는 PRO 전용, 2026-10 Inference Providers 무료 월 크레딧 폐지",
        en: "Since 2026-07 Gradio/Docker compute Spaces are PRO-only; 2026-10 free monthly Inference Providers credits removed",
        ja: "2026-07 に Gradio・Docker の演算 Space は PRO 専用、2026-10 に Inference Providers の無料月次クレジット廃止"
      }
    },
    {
      name: "Deno Deploy",
      reason: {
        ko: "2027년 4월 서비스 종료 예고 (2026-10-09 Cloudflare 합류 발표)",
        en: "Service ending around April 2027 (Cloudflare joining announced 2026-10-09)",
        ja: "2027年4月にサービス終了予告(2026-10-09 Cloudflare 合流発表)"
      }
    },
    {
      name: "Val Town",
      reason: {
        ko: "신규 가입 중단(11-10), 2027-01-10 완전 종료",
        en: "New signups stopped (11-10); fully shutting down on 2027-01-10",
        ja: "新規登録停止(11-10)、2027-01-10 に完全終了"
      }
    },
    {
      name: "Northflank Sandbox",
      reason: {
        ko: "2026-12-15부터 유효한 결제수단 필수로 전환 (이전에는 무카드)",
        en: "Since 2026-12-15 a valid payment method is required (previously card-free)",
        ja: "2026-12-15 以降、有効な支払い方法が必須に(以前はカード不要)"
      }
    }
  ]
};
