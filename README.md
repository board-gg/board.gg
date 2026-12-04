# board.gg front

보드 스포츠 트릭 사전 MVP — 틱톡처럼 트릭 영상을 스크롤해서 보고, 사전에서 트릭을 검색·추가하세요. Firebase(Firestore/Storage) 기반.

> Figma 시안(`board.gg`, fileKey `D6CKPP6cofghhrsWJZr63B`)을 기준으로 전면 리작성된 MVP입니다.

## 화면 구성

| 라우트 | 화면 | 내용 |
| --- | --- | --- |
| `/` | 랜딩 | BOARD GG 로고 노출 후 홈으로 자동 이동 |
| `/home` | 홈 피드 | 틱톡 스타일 수직 스냅 영상 피드 — 난이도, 트릭명, 제공자, "더 알아보기" |
| `/dictionary` | 사전 | 트릭/댄싱 × 5단계 난이도 카테고리 목록 |
| `/dictionary/[category]` | 트릭 목록 | 카테고리별 스킬 리스트 + "추가하기" |
| `/dictionary/[category]/new` | 스킬 추가 | 카테고리·제목·영문제목·제공자명·30초 영상·설명·팁(500자) |
| `/skill/[id]` | 스킬 상세 | 튜토리얼 영상 + 스킬 설명 + 스킬 팁 |

## 기술 스택

- Next.js 14 (App Router) + React 18 + TypeScript
- CSS Modules + 디자인 토큰(`src/app/globals.css`)
- Pretendard / Inter (CDN)
- **Firebase** — Firestore(스킬 데이터), Analytics
- **Cloudinary** — 튜토리얼 영상 업로드/전송 전용

## 데이터

- Firestore 컬렉션 2개:
  - **`skills`** — 트릭 메타 (`category`, `titleKr`, `titleEn`, `provider`=최초 기여자, `description`, `tip`, `createdAt`)
  - **`videos`** — 트릭에 기여된 영상 (`trickId`, `category`, `titleKr`, `titleEn`, `provider`=영상 기여자, `videoUrl`, `createdAt`)
- 한 트릭에 여러 명이 영상을 기여할 수 있고, 설명·팁은 최초 기여자의 것이 유지됩니다.
- 같은 카테고리에 같은 이름으로 추가하면 자동으로 기여 영상으로 등록됩니다.
- 데모용 보안 규칙: [`firestore.rules`](./firestore.rules) — Firebase Console에 붙여넣어 배포하세요 (skills + videos 모두 포함).
- 초기화 설정은 `.env`의 `NEXT_PUBLIC_FIREBASE_*` 값을 사용합니다.
- Firestore가 비어 있으면 홈/사전에 빈 상태가 표시됩니다 (실데이터 전용, 목업 없음).
- 폼에서 추가한 스킬/기여는 세션 캐시에 즉시 반영됩니다.

## 영상 업로드 (Cloudinary)

영상은 브라우저에서 Cloudinary로 **unsigned 업로드**됩니다 (API 시크릿 불필요). 준비 순서:

1. Cloudinary Console → **Settings → Upload → Upload presets**
2. **Add upload preset** → Signing Mode를 **Unsigned**로 선택
3. Preset 이름을 `.env`의 `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` 값(`boardgg_videos`)과 일치시키고 저장
   - (권장) **Unique filename: true** — 다른 사용자가 같은 파일명을 올리면 기존 에셋이 반환되는 충돌을 방지
   - (권장) 프리셋의 Allowed formats에 `mp4, mov, webm` 지정
4. `.env`의 `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`(`rml8quwj`) 확인

업로드된 영상은 프리셋의 Asset folder(`boardgg_videos`)에 저장되고, `secure_url`이 Firestore 문서의 `videoUrl`로 저장됩니다. 업로드 중에는 완료하기 버튼에 진행률(%)이 표시되고, 업로드 실패 시 세션용 로컬 URL로 폴백됩니다.

## PWA

- `public/manifest.json` — 홈 화면 설치 지원 (standalone, 세로 고정, 테마 #0055ff)
- `public/sw.js` — 앱 셸 캐싱 (정적 에셋 캐시 우선, 페이지 네트워크 우선 + 오프라인 폴백)
- 아이콘: Figma 랜딩 로고에서 추출한 `public/icons/` (192/512/maskable/apple-touch)
- 배포 시 `NEXT_PUBLIC_SITE_URL` 환경변수로 OG/metadataBase 도메인을 지정하세요.

> ✅ 실측 검증 완료 — `boardgg_videos` 프리셋으로 unsigned 업로드 → `res.cloudinary.com` CDN 재생(200) 확인.

## 개발

```bash
npm install
npm run dev    # http://localhost:3000
```

빌드/배포:

```bash
npm run build
npm run start
```
