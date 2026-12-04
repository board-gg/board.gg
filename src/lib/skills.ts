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
import { db } from "./firebase";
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
/* 세션 내 로컬 캐시 — 오프라인 상태에서도 추가한 스킬이 보임           */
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

/* ------------------------------------------------------------------ */
/* 전체 스킬 캐시 — 랜딩에서 미리 불러 홈/사전이 즉시 렌더링되도록      */
/* ------------------------------------------------------------------ */

let allCache: Skill[] | null = null;
let inflight: Promise<Skill[]> | null = null;

async function fetchAll(): Promise<Skill[]> {
  let remote: Skill[] = [];
  try {
    const snap = await getDocs(query(collection(db, "skills"), orderBy("createdAt", "desc")));
    remote = snap.docs.map(snapshotToSkill);
  } catch {
    remote = []; // 오프라인/규칙 미설정 → 빈 피드
  }
  // 아직 저장되지 않은 로컬 추가분을 앞에 붙임 (중복 방지)
  const remoteIds = new Set(remote.map((s) => s.id));
  return [...localSkills.filter((s) => !remoteIds.has(s.id)), ...remote];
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
    // 찾기 실패 → null
  }
  return null;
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
