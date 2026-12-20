# free-stack — 0원 풀스택 조합기

카드 등록 없이 0원으로 조립하는 풀스택 스택 빌더 겸 무료 티어 카탈로그.
[free-ai](https://yjun-free-ai.pages.dev/)의 자매 사이트로, 호스팅·백엔드·DB·인증·메일·AI API 36종의 무료 한도와 함정을 공식 문서로 확인해 정리했습니다.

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
4. **`free-ai` 자매 사이트 연결 + 이메일 변동 알림 구독**
   - `POST /api/subscribe` (Pages `_worker.js`)가 `free-ai-notify.buriburiyejun.workers.dev/subscribe`로 서버 측 프록시 (기존 알림 목록·CORS 변경 없음)
5. **SEO 기본기** — title·description·canonical·OG·Twitter Card·JSON-LD·`robots.txt`·`sitemap.xml`·`og-image.png`

## 구조

```
work/free-stack/
├─ public/
│  ├─ index.html          # 마크업 (초기 텍스트는 한국어, JS가 다국어 적용)
│  ├─ assets/styles.css   # free-ai 패밀리 디자인 토큰
│  ├─ assets/data.js      # 무료 티어 36종 데이터 + UI 번역(KO/EN/JA)
│  ├─ assets/app.js       # 조합기·카탈로그·복사·구독·테마·언어 로직
│  ├─ _worker.js          # /api/subscribe 프록시 (Pages advanced mode)
│  ├─ _routes.json        # /api/* 만 Worker로 라우팅
│  ├─ _headers, robots.txt, sitemap.xml
│  ├─ og-image.png, icons/icon.svg
├─ scripts/
│  ├─ make_og.py          # OG 이미지 생성 (PIL)
│  └─ verify.py           # Playwright 검증 (로컬/라이브)
└─ shots/                 # 라이브 검증 스크린샷
```

## 배포

```bash
export PATH=/workspace/.node/node-v22.23.5-linux-x64/bin:$PATH
export CLOUDFLARE_ACCOUNT_ID=0fec19519f94f0ce7252c655bc80a3dc
WR=/workspace/.wrangler-tools/node_modules/.bin/wrangler

# 프로젝트 최초 생성 (이미 있으면 생략)
$WR pages project create yjun-free-stack --production-branch=main

# 배포
$WR pages deploy public --project-name yjun-free-stack --branch=main --commit-dirty=true
```

## 검증

```bash
export LD_LIBRARY_PATH=/workspace/.libs/pw/usr/lib/x86_64-linux-gnu:/workspace/.libs/nspr/usr/lib/x86_64-linux-gnu
python3 scripts/verify.py --serve public --shots shots_local              # 로컬
python3 scripts/verify.py --base https://yjun-free-stack.pages.dev/ --shots shots --live-api   # 라이브
```

## 데이터 원칙

- 모든 무료 한도는 2026-12-20 공식 문서/직접 호출로 확인했습니다. 항목별 `verified`·`source` 필드에 확인일과 출처가 있습니다.
- 2026-12 기준 조건이 바뀌었거나 종료 예정인 후보(GitHub Models, Mistral API, Cerebras, Hugging Face, Deno Deploy, Val Town)는 카탈로그에서 빼고 "확인 후 제외한 후보"에 이유와 함께 적었습니다.
- 숫자는 언제든 바뀔 수 있습니다. 특히 AI API는 [free-ai](https://yjun-free-ai.pages.dev/)에서 6시간마다 실측합니다.
