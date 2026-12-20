# free-stack — 0원 풀스택 조합기

카드 등록 없이 0원으로 조립하는 풀스택 스택 빌더 겸 무료 티어 카탈로그.
[free-ai](https://yjun-free-ai.pages.dev/)의 자매 사이트로, 호스팅·백엔드·DB·인증·메일·AI API 38종의 무료 한도와 함정을 공식 문서로 확인해 정리했습니다.

- 라이브: https://yjun-free-stack.pages.dev/
- 자매 사이트: https://yjun-free-ai.pages.dev/
- 마지막 확인일: 2026-12-20

## 기능

1. **0원 풀스택 조합기** — 프리셋 4종(`AI 웹앱/챗봇`, `풀스택 SaaS`, `상시 실행 봇`, `정적 사이트/블로그`) + 옵션 3종(`카드 등록 불필요만`, `24시간 무중단`, `이메일/GitHub만으로 시작`)
   - 추천 스택 6슬롯(호스팅·백엔드·DB·인증·메일·AI API), 월 예상 비용 `₩0`, 주의 한계, 확장 후보
   - 스타터 설정 `wrangler.toml` / `.env.example` / `ARCHITECTURE.md` 생성 + 원클릭 복사(전체 복사 포함)
2. **무료 스택 카탈로그** — 카테고리 5개(`Frontend/Hosting`, `Backend/Server`, `Database`, `Auth & Email`, `AI API`) · 필터 3개(카드 불필요 / 24시간 무중단 / 이메일·GitHub만) · 검색
   - 각 항목: 무료 한도, 함정, 배지(카드·유휴 슬립·가입 난이도), 확인일, 출처 링크
3. **다국어 KO / EN / JA + 다크·라이트 테마 + 모바일(390×844)·데스크톱(1280×900) 반응형**
4. **PWA 설치 유도** — `manifest.webmanifest`, `sw.js`(오프라인 앱 셸, `/api/*` 미캐시), 192/512/maskable 아이콘, iOS Safari 메타태그
   - Chromium/Android `beforeinstallprompt` → 하단 `📲 앱으로 설치` 배너 원클릭 프롬프트
   - iOS Safari → `iPhone: 공유(↑) → 홈 화면에 추가` 1줄 배너
   - `localStorage freestack_pwa_dismissed` 닫기 기억, standalone 실행 시 숨김, KO/EN/JA
5. **이메일 + Google 로그인 & 클라우드 동기화** (`_worker.js`, KV `FREESTACK_KV`)
   - 이메일+비밀번호: PBKDF2-SHA256(10만 회·16B 랜덤 솔트) + HMAC-SHA256 세션 토큰(30일, `AUTH_SECRET`). `POST /api/auth/signup|login|logout`, `GET /api/auth/me`
   - Google OAuth: `GET /api/auth/google/start|callback` (state KV 10분 TTL, tokeninfo `aud`·`email_verified` 검증, `#auth=<토큰>` 복귀). `yjunclaude@gmail.com` 프로젝트 `orbital-ego-517909-f6`의 `free-ai auth` 웹 클라이언트에 리디렉션 URI `https://yjun-free-stack.pages.dev/api/auth/google/callback`·JS 원본 `https://yjun-free-stack.pages.dev` 승인됨
   - 로그인 시 **선택한 스택 조합(프리셋·옵션)·언어·다크모드**를 `POST /api/user/sync`로 동기화(화이트리스트만 저장, 650ms 디바운스). 새로고침·재로그인 시 클라우드 설정 복원
   - 헤더 우측 `로그인` → 로그인 후 아바타(Google 사진 포함)+이메일+로그아웃, 계정 모달에 동기화 상태 표시
6. **이메일 구독 — `매주 신규 0원 스택·한도 변경 알림`** (`_worker.js`, KV `FREESTACK_KV`)
   - 하단 1줄 구독 박스(`#alerts`) → `POST /api/subscribe`: 이메일 검증, `sub:<email>` 중복 방지 저장(언어가 바뀌면 갱신), `total_subscribers` 반환
7. **스폰서·광고 문의 (`Advertise / Sponsor`)**
   - 푸터 `스폰서·광고 문의` 버튼 → 모달(회사명·이메일·희망 영역·메시지) → `POST /api/sponsor-inquiry` (`sponsor:<id>` 저장) + `yjunclaude@gmail.com` mailto 폴백. 허위 스폰서·제휴 링크 없음
8. **free-ai 자매 사이트 연결 + SEO 기본기** — title·description·canonical·OG·Twitter Card·JSON-LD·`robots.txt`·`sitemap.xml`·`og-image.png`

## 구조

```
work/free-stack/
├─ wrangler.toml          # Pages 설정: FREESTACK_KV 바인딩 + GOOGLE_CLIENT_ID [vars]
├─ public/
│  ├─ index.html          # 마크업 (초기 텍스트는 한국어, JS가 다국어 적용) + 인증 모달·PWA 배너
│  ├─ assets/styles.css   # free-ai 패밀리 디자인 토큰 + auth/PWA/toast 스타일
│  ├─ assets/data.js      # 무료 티어 38종 데이터 + UI 번역(KO/EN/JA, auth·pwa 키 포함)
│  ├─ assets/app.js       # 조합기·카탈로그·복사·구독·테마·언어·인증·동기화·PWA·스폰서 문의 로직
│  ├─ _worker.js          # /api/subscribe·/api/sponsor-inquiry·/api/auth/*·/api/user/sync·/api/health (KV FREESTACK_KV)
│  ├─ _routes.json        # /api/* 만 Worker로 라우팅
│  ├─ manifest.webmanifest, sw.js
│  ├─ _headers, robots.txt, sitemap.xml
│  ├─ og-image.png, icons/icon.svg, icons/icon-192.png, icon-512.png, icon-maskable-512.png
├─ scripts/
│  ├─ make_og.py          # OG 이미지 생성 (PIL)
│  ├─ make_pwa_icons.py   # PWA 아이콘 3종 생성 (PIL)
│  └─ verify.py           # Playwright 검증 (로컬/라이브, 174항목)
└─ shots/                 # 라이브 검증 스크린샷
```

## 배포

```bash
export PATH=/workspace/.node/node-v22.23.5-linux-x64/bin:$PATH
export CLOUDFLARE_ACCOUNT_ID=0fec19519f94f0ce7252c655bc80a3dc
WR=/workspace/.wrangler-tools/node_modules/.bin/wrangler

# 프로젝트 최초 생성 (이미 있으면 생략)
$WR pages project create yjun-free-stack --production-branch=main

# KV 바인딩은 wrangler.toml 에 선언되어 있음 (FREESTACK_KV, id be413282c9084c53bca10c29d38f86ee)
# Pages 시크릿 (최초 1회): AUTH_SECRET(랜덤 32바이트 hex), GOOGLE_CLIENT_SECRET(vault 값)
python3 -c "import secrets; print(secrets.token_hex(32))" | $WR pages secret put AUTH_SECRET --project-name yjun-free-stack
printf '%s' "$GOOGLE_CLIENT_SECRET" | $WR pages secret put GOOGLE_CLIENT_SECRET --project-name yjun-free-stack

# 배포
$WR pages deploy public --project-name yjun-free-stack --branch=main --commit-dirty=true
```

## 검증

```bash
export LD_LIBRARY_PATH=/workspace/.libs/pw/usr/lib/x86_64-linux-gnu:/workspace/.libs/nspr/usr/lib/x86_64-linux-gnu
python3 scripts/verify.py --serve public --shots shots_local              # 로컬 (112항목, 인증 제외)
python3 scripts/verify.py --base https://yjun-free-stack.pages.dev/ --shots shots --live-api   # 라이브 (174항목)
```

라이브 검증은 임시 계정(`authtest-<ts>@example.com`)을 만들어 테스트하고 `shots/test_account.json`에 적어 둡니다. 구독(`sub:<email>`)·스폰서 문의(`sponsor:<id>`) 테스트 데이터도 함께 정리합니다:

```bash
NS=be413282c9084c53bca10c29d38f86ee
$WR kv key list --namespace-id $NS --remote
$WR kv key delete "user:authtest-...@example.com" --namespace-id $NS --remote
```

## 데이터 원칙

- 모든 무료 한도는 2026-12-20 공식 문서/직접 호출로 확인했습니다. 항목별 `verified`·`source` 필드에 확인일과 출처가 있습니다.
- 2026-12 기준 조건이 바뀌었거나 종료 예정인 후보(GitHub Models, Mistral API, Cerebras, Hugging Face, Deno Deploy, Val Town)는 카탈로그에서 빼고 "확인 후 제외한 후보"에 이유와 함께 적었습니다.
- 숫자는 언제든 바뀔 수 있습니다. 특히 AI API는 [free-ai](https://yjun-free-ai.pages.dev/)에서 6시간마다 실측합니다.
