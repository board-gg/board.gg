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
- Firebase — Firestore(스킬 데이터), Storage(튜토리얼 영상), Analytics

## 데이터

- Firestore 컬렉션: `skills` (문서 필드: `category`, `titleKr`, `titleEn`, `provider`, `description`, `tip`, `videoUrl`, `createdAt`)
- 데모용 보안 규칙: [`firestore.rules`](./firestore.rules), [`storage.rules`](./storage.rules) — Firebase Console에 붙여넣어 배포하세요.
- 초기화 설정은 `.env`의 `NEXT_PUBLIC_FIREBASE_*` 값을 사용합니다.
- Firestore가 비어 있거나 접근 불가하면 시드 데이터(피봇, 에어로그랩, 고스트라이더, 바디베리얼)로 폴백되어 항상 데모가 동작합니다.
- 폼에서 추가한 스킬은 세션 캐시에 즉시 반영되고, Storage 업로드 실패 시에도 로컬 미리보기 URL로 동작합니다.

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
