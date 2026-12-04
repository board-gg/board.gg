export type Category = {
  /** url slug */
  id: string;
  /** 한글 표기 (사전 목록) */
  kr: string;
  /** 홈 피드 오버레이 표기 (공백 없음) */
  feedKr: string;
  /** 트릭 / 댄싱 */
  type: "trick" | "dancing";
  /** 난이도 (별 개수) 1~5 */
  level: 1 | 2 | 3 | 4 | 5;
};

export const CATEGORIES: Category[] = [
  { id: "beginner-trick", kr: "비기너 트릭", feedKr: "비기너트릭", type: "trick", level: 1 },
  { id: "novice-trick", kr: "노비스 트릭", feedKr: "노비스트릭", type: "trick", level: 2 },
  { id: "advance-trick", kr: "어드밴스 트릭", feedKr: "어드밴스트릭", type: "trick", level: 3 },
  { id: "ace-trick", kr: "에이스 트릭", feedKr: "에이스트릭", type: "trick", level: 4 },
  { id: "master-trick", kr: "마스터 트릭", feedKr: "마스터트릭", type: "trick", level: 5 },
  { id: "beginner-dancing", kr: "비기너 댄싱", feedKr: "비기너댄싱", type: "dancing", level: 1 },
  { id: "novice-dancing", kr: "노비스 댄싱", feedKr: "노비스댄싱", type: "dancing", level: 2 },
  { id: "advance-dancing", kr: "어드밴스 댄싱", feedKr: "어드밴스댄싱", type: "dancing", level: 3 },
  { id: "ace-dancing", kr: "에이스 댄싱", feedKr: "에이스댄싱", type: "dancing", level: 4 },
  { id: "master-dancing", kr: "마스터 댄싱", feedKr: "마스터댄싱", type: "dancing", level: 5 },
];

export function getCategory(id: string | undefined | null): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
