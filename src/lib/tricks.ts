import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import type { DocumentData, DocumentSnapshot } from "firebase/firestore";
import { db } from "./firebase";
import type { Category } from "./categories";

/**
 * 데이터 모델
 * - skills  : 트릭 메타 (설명·팁 = 최초 기여자 1인)
 * - videos  : 기여 영상 (여러 명 가능, 트릭 정보 비정규화)
 */

export type Trick = {
  id: string;
  categoryId: string;
  titleKr: string;
  titleEn: string;
  /** 설명을 최초로 기여한 사람 */
  provider: string;
  description: string;
  tip: string;
};

export type Video = {
  id: string;
  trickId: string;
  categoryId: string;
  titleKr: string;
  titleEn: string;
  /** 이 영상을 기여한 사람 */
  provider: string;
  videoUrl: string | null;
  /** 정렬용 (ms) */
  createdAt: number;
};

export type TrickInput = {
  categoryId: string;
  titleKr: string;
  titleEn: string;
  provider: string;
  description: string;
  tip: string;
  videoUrl: string | null;
};

export type ContributionInput = {
  trickId: string;
  categoryId: string;
  titleKr: string;
  titleEn: string;
  provider: string;
  videoUrl: string | null;
};

/* ------------------------------------------------------------------ */
/* 세션 내 로컬 캐시 — 오프라인 상태에서도 기여한 영상이 보임           */
/* ------------------------------------------------------------------ */

const localVideos: Video[] = [];
const localTricks: Trick[] = [];

function snapToTrick(snap: DocumentSnapshot<DocumentData>): Trick {
  const d = snap.data() ?? {};
  return {
    id: snap.id,
    categoryId: String(d.category ?? ""),
    titleKr: String(d.titleKr ?? ""),
    titleEn: String(d.titleEn ?? ""),
    provider: String(d.provider ?? ""),
    description: String(d.description ?? ""),
    tip: String(d.tip ?? ""),
  };
}

function snapToVideo(snap: DocumentSnapshot<DocumentData>): Video {
  const d = snap.data() ?? {};
  const ts = d.createdAt as { toDate?: () => Date } | undefined;
  return {
    id: snap.id,
    trickId: String(d.trickId ?? ""),
    categoryId: String(d.category ?? ""),
    titleKr: String(d.titleKr ?? ""),
    titleEn: String(d.titleEn ?? ""),
    provider: String(d.provider ?? ""),
    videoUrl: d.videoUrl ? String(d.videoUrl) : null,
    createdAt: ts?.toDate ? ts.toDate().getTime() : 0,
  };
}

function videoRow(video: Omit<Video, "id" | "createdAt">) {
  return {
    trickId: video.trickId,
    category: video.categoryId,
    titleKr: video.titleKr,
    titleEn: video.titleEn,
    provider: video.provider,
    videoUrl: video.videoUrl ?? null,
  };
}

/** 기여 영상 1개 추가 — 항상 로컬 캐시에 먼저 반영, Firestore 저장은 별도 시도 */
async function addVideoDoc(input: ContributionInput): Promise<Video> {
  const temp: Video = {
    id: `local-${Date.now()}`,
    ...input,
    videoUrl: input.videoUrl ?? null,
    createdAt: Date.now(),
  };
  localVideos.unshift(temp);

  let final = temp;
  try {
    const created = await addDoc(collection(db, "videos"), {
      ...videoRow(temp),
      createdAt: serverTimestamp(),
    });
    final = { ...temp, id: created.id };
    const idx = localVideos.findIndex((v) => v.id === temp.id);
    if (idx >= 0) localVideos[idx] = final;
  } catch {
    // 오프라인/규칙 미설정 → 로컬 캐시로만 유지
  }

  if (inflight) await inflight.catch(() => {});
  if (allCache) allCache = [final, ...allCache.filter((v) => v.id !== temp.id)];

  return final;
}

/* ------------------------------------------------------------------ */
/* 전체 영상 캐시 — 랜딩에서 미리 불러 홈이 즉시 렌더링되도록           */
/* ------------------------------------------------------------------ */

let allCache: Video[] | null = null;
let inflight: Promise<Video[]> | null = null;

async function fetchAll(): Promise<Video[]> {
  let remote: Video[] = [];
  try {
    const snap = await getDocs(query(collection(db, "videos"), orderBy("createdAt", "desc")));
    remote = snap.docs.map(snapToVideo);
  } catch {
    remote = []; // 오프라인/규칙 미설정 → 빈 피드
  }
  const remoteIds = new Set(remote.map((v) => v.id));
  return [...localVideos.filter((v) => !remoteIds.has(v.id)), ...remote];
}

/** 홈 피드 영상 목록 (호출 간 캐시/중복 요청 공유) */
export function loadFeed(): Promise<Video[]> {
  if (!inflight) {
    inflight = fetchAll().then((all) => {
      allCache = all;
      return all;
    });
  }
  return inflight;
}

export async function listVideos(): Promise<Video[]> {
  return allCache ?? (await loadFeed());
}

export async function getTrick(id: string): Promise<Trick | null> {
  const local = localTricks.find((t) => t.id === id);
  if (local) return local;

  try {
    const snap = await getDoc(doc(db, "skills", id));
    if (snap.exists()) return snapToTrick(snap);
  } catch {
    // 찾기 실패 → null
  }
  return null;
}

/** 카테고리의 트릭 목록 — 가나다순 */
export async function listTricksByCategory(categoryId: string): Promise<Trick[]> {
  let remote: Trick[] = [];
  try {
    const snap = await getDocs(
      query(collection(db, "skills"), where("category", "==", categoryId))
    );
    remote = snap.docs.map(snapToTrick);
  } catch {
    remote = [];
  }
  const remoteIds = new Set(remote.map((t) => t.id));
  const merged = [
    ...remote,
    ...localTricks.filter((t) => t.categoryId === categoryId && !remoteIds.has(t.id)),
  ];
  return merged.sort((a, b) => a.titleKr.localeCompare(b.titleKr, "ko"));
}

/** 전체 트릭 목록 — 카테고리별 개수 집계 등에 사용 */
export async function listTricks(): Promise<Trick[]> {
  let remote: Trick[] = [];
  try {
    const snap = await getDocs(collection(db, "skills"));
    remote = snap.docs.map(snapToTrick);
  } catch {
    remote = [];
  }
  const remoteIds = new Set(remote.map((t) => t.id));
  return [...localTricks.filter((t) => !remoteIds.has(t.id)), ...remote];
}

/** 트릭의 기여 영상 목록 — 최초(가장 오래된) 영상이 앞에 온다 */
export async function listVideosByTrick(trickId: string): Promise<Video[]> {
  let remote: Video[] = [];
  try {
    const snap = await getDocs(
      query(collection(db, "videos"), where("trickId", "==", trickId))
    );
    remote = snap.docs.map(snapToVideo);
  } catch {
    remote = [];
  }
  const remoteIds = new Set(remote.map((v) => v.id));
  const merged = [...remote, ...localVideos.filter((v) => v.trickId === trickId && !remoteIds.has(v.id))];
  return merged.sort((a, b) => a.createdAt - b.createdAt);
}

/** 기존 트릭에 영상만 기여 */
export async function addVideoContribution(input: ContributionInput): Promise<Video> {
  return addVideoDoc(input);
}

/** 트릭 이름 중복 비교용 정규화 — 모든 공백 제거 + 소문자 통일 */
export function normalizeTrickTitle(title: string): string {
  return title.replace(/\s+/g, "").toLowerCase();
}

/**
 * 스킬 추가 — 같은 카테고리에 같은 이름의 트릭이 이미 있으면 영상만 기여하고,
 * 없으면 트릭(설명=최초 기여자)과 첫 영상을 함께 만든다.
 * 이름 비교는 공백을 전부 제거한 정규화 값으로 한다 ("피 봇" = "피봇").
 */
export async function createTrickContribution(
  input: TrickInput
): Promise<{ trickId: string; contributed: boolean }> {
  const normalized = normalizeTrickTitle(input.titleKr);
  const isDup = (t: Trick) =>
    t.categoryId === input.categoryId && normalizeTrickTitle(t.titleKr) === normalized;

  let existing: Trick | null = null;
  try {
    const snap = await getDocs(
      query(collection(db, "skills"), where("category", "==", input.categoryId))
    );
    existing =
      [...snap.docs.map(snapToTrick), ...localTricks].find(isDup) ?? null;
  } catch {
    existing = localTricks.find(isDup) ?? null;
  }

  if (existing) {
    await addVideoDoc({
      trickId: existing.id,
      categoryId: existing.categoryId,
      titleKr: existing.titleKr,
      titleEn: existing.titleEn,
      provider: input.provider,
      videoUrl: input.videoUrl,
    });
    return { trickId: existing.id, contributed: true };
  }

  // 새 트릭 생성 (설명·팁 = 최초 기여자)
  let trickId = `local-${Date.now()}`;
  const tempTrick: Trick = {
    id: trickId,
    categoryId: input.categoryId,
    titleKr: input.titleKr,
    titleEn: input.titleEn,
    provider: input.provider,
    description: input.description,
    tip: input.tip,
  };
  localTricks.unshift(tempTrick);
  try {
    const created = await addDoc(collection(db, "skills"), {
      category: input.categoryId,
      titleKr: input.titleKr,
      titleEn: input.titleEn,
      provider: input.provider,
      description: input.description,
      tip: input.tip,
      createdAt: serverTimestamp(),
    });
    trickId = created.id;
    const idx = localTricks.findIndex((t) => t.id === tempTrick.id);
    if (idx >= 0) localTricks[idx] = { ...tempTrick, id: trickId };
  } catch {
    // 오프라인 → 로컬 id로 유지
  }

  await addVideoDoc({
    trickId,
    categoryId: input.categoryId,
    titleKr: input.titleKr,
    titleEn: input.titleEn,
    provider: input.provider,
    videoUrl: input.videoUrl,
  });

  return { trickId, contributed: false };
}

export type { Category };
