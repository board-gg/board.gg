import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import type { DocumentData, DocumentSnapshot } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "./firebase";
import type { Category } from "./categories";

export type Skill = {
  id: string;
  categoryId: string;
  titleKr: string;
  titleEn: string;
  provider: string;
  description: string;
  tip: string;
  videoUrl: string | null;
};

export type SkillInput = Omit<Skill, "id" | "videoUrl"> & { videoUrl?: string | null };

/* ------------------------------------------------------------------ */
/* 시드 데이터 (디자인 시안 기준) — Firestore 실패/미설정 시 폴백       */
/* ------------------------------------------------------------------ */

const SEED: Skill[] = [
  {
    id: "seed-pivot",
    categoryId: "beginner-trick",
    titleKr: "피봇",
    titleEn: "PIVOT",
    provider: "김태현",
    description:
      "피봇은 몸이 180도 보드도 180도가 도는 트릭이며 가장 기본이 되는 트릭입니다.\n축이되는 앞발을 기준으로 회전하며 빠르게 익힐수있습니다.",
    tip: "피봇은 익숙해지면 매우 간단한 트릭이지만 첫 연습만큼 힘들기에 과정이 중요합니다.\n앞발에 힘을주어 뒷바퀴가 뜨는 연습을 진행하고 익숙해지면 몸을 돌리는 연습으로 처음부터 180도가 아닌 5번,4번,3번에 나누는 식으로 점진적으로 연습하시면 됩니다.",
    videoUrl: null,
  },
  {
    id: "seed-airo-grab",
    categoryId: "beginner-trick",
    titleKr: "에어로그랩",
    titleEn: "AIRO GRAB",
    provider: "김태현",
    description:
      "에어로그랩은 가장 기본적인 그랩 트릭입니다.\n뒷발 쪽 보드를 손으로 잡고 공중에서 균형을 잡는 것이 핵심입니다.",
    tip: "처음에는 정지 상태에서 보드를 잡는 동작만 연습하고, 익숙해지면 작은 모금절차 없이 살짝 뛰면서 잡아보세요.\n무리하게 높이 뛰기보다 잡는 동작을 먼저 안정화하는 것이 중요합니다.",
    videoUrl: null,
  },
  {
    id: "seed-ghost-rider",
    categoryId: "beginner-trick",
    titleKr: "고스트라이더",
    titleEn: "GHOST RIDER",
    provider: "김태현",
    description:
      "고스트라이더는 타는 사람 없이 보드만 미끄러지듯 나아가는 트릭입니다.\n보드에 옅은 힘을 주어 일정한 방향으로 밀어주는 감각이 필요합니다.",
    tip: "보드가 흐트러지지 않게 평평한 바닥에서 연습하세요.\n처음엔 짧은 거리부터 시작해 점점 거리를 늘려가면 빠르게 익힐 수 있습니다.",
    videoUrl: null,
  },
  {
    id: "seed-body-varial",
    categoryId: "beginner-trick",
    titleKr: "바디베리얼",
    titleEn: "BODY VARIAL",
    provider: "김태현",
    description:
      "바디베리얼은 보드는 제자리에 두고 몸만 180도 돌아 서는 트릭입니다.\n상하체의 회전 균형을 익히기 좋은 기본기입니다.",
    tip: "시선을 회전 방향으로 먼저 돌리면 몸이 자연스럽게 따라옵니다.\n천천히 90도씩 나눠서 돌고, 익숙해지면 한 번에 180도로 연결해 보세요.",
    videoUrl: null,
  },
];

/* ------------------------------------------------------------------ */
/* 세션 내 로컬 캐시 — Firestore 미연결 상태에서도 추가한 스킬이 보임   */
/* ------------------------------------------------------------------ */

const localSkills: Skill[] = [];

function snapshotToSkill(snap: DocumentSnapshot<DocumentData>): Skill {
  const d = snap.data() ?? {};
  return {
    id: snap.id,
    categoryId: String(d.category ?? ""),
    titleKr: String(d.titleKr ?? ""),
    titleEn: String(d.titleEn ?? ""),
    provider: String(d.provider ?? ""),
    description: String(d.description ?? ""),
    tip: String(d.tip ?? ""),
    videoUrl: d.videoUrl ? String(d.videoUrl) : null,
  };
}

/** 튜토리얼 영상을 Firebase Storage에 업로드하고 다운로드 URL을 반환. 실패 시 null */
export async function uploadVideo(file: File): Promise<string | null> {
  try {
    const safeName = file.name.replace(/[^\w.-]/g, "_");
    const path = `skill-videos/${Date.now()}-${safeName}`;
    const objectRef = ref(storage, path);
    await uploadBytes(objectRef, file, { contentType: file.type || "video/mp4" });
    return await getDownloadURL(objectRef);
  } catch {
    return null; // 규칙/버킷 미설정 → 호출부가 로컬 미리보기 URL로 폴백
  }
}

/* ------------------------------------------------------------------ */
/* 전체 스킬 캐시 — 랜딩에서 미리 불러 홈/사전이 즉시 렌더링되도록      */
/* ------------------------------------------------------------------ */

let allCache: Skill[] | null = null;
let inflight: Promise<Skill[]> | null = null;

async function fetchAll(): Promise<Skill[]> {
  let base: Skill[];
  try {
    const snap = await getDocs(query(collection(db, "skills"), orderBy("createdAt", "desc")));
    const remote = snap.docs.map(snapshotToSkill);
    // 컬렉션이 비어 있으면 시드로 대체 — MVP 데모가 항상 동작하도록
    base = remote.length > 0 ? remote : SEED;
  } catch {
    base = SEED;
  }
  // 아직 저장되지 않은 로컬 추가분을 앞에 붙임 (중복 방지)
  const baseIds = new Set(base.map((s) => s.id));
  return [...localSkills.filter((s) => !baseIds.has(s.id)), ...base];
}

/** 홈 피드 데이터를 불러온다 (호출 간 캐시/중복 요청 공유) */
export function loadFeed(): Promise<Skill[]> {
  if (!inflight) {
    inflight = fetchAll().then((all) => {
      allCache = all;
      return all;
    });
  }
  return inflight;
}

/** 카테고리별 스킬 목록 (categoryId 생략 시 전체) */
export async function listSkills(categoryId?: string): Promise<Skill[]> {
  const all = allCache ?? (await loadFeed());
  return all.filter((s) => !categoryId || s.categoryId === categoryId);
}

export async function getSkill(id: string): Promise<Skill | null> {
  if (allCache) {
    return allCache.find((s) => s.id === id) ?? null;
  }

  const local = localSkills.find((s) => s.id === id);
  if (local) return local;

  try {
    const snap = await getDoc(doc(db, "skills", id));
    if (snap.exists()) return snapshotToSkill(snap);
  } catch {
    // 폴백으로 진행
  }
  return SEED.find((s) => s.id === id) ?? null;
}

/** 스킬 추가 — 항상 로컬 캐시에 먼저 반영, Firestore 저장은 별도 시도 */
export async function createSkill(input: SkillInput): Promise<Skill> {
  const temp: Skill = { ...input, id: `local-${Date.now()}`, videoUrl: input.videoUrl ?? null };
  localSkills.unshift(temp);

  let final = temp;
  try {
    const created = await addDoc(collection(db, "skills"), {
      category: input.categoryId,
      titleKr: input.titleKr,
      titleEn: input.titleEn,
      provider: input.provider,
      description: input.description,
      tip: input.tip,
      videoUrl: input.videoUrl ?? null,
      createdAt: serverTimestamp(),
    });
    final = { ...temp, id: created.id };
    const idx = localSkills.findIndex((s) => s.id === temp.id);
    if (idx >= 0) localSkills[idx] = final;
  } catch {
    // 오프라인/규칙 미설정 → 로컬 캐시로만 유지
  }

  // 초기 로드가 진행 중이면 완료를 기다린 뒤 캐시에 반영
  if (inflight) await inflight.catch(() => {});
  if (allCache) allCache = [final, ...allCache.filter((s) => s.id !== temp.id)];

  return final;
}

export type { Category };
