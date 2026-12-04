import type { Category } from "@/lib/categories";
import TransitionLink from "./TransitionLink";
import StarRating from "./StarRating";
import styles from "./CategoryCard.module.css";

/** 사전 첫 화면의 카테고리 행 — 이름 · 보유 트릭 수 · 난이도 별 */
export default function CategoryCard({
  category,
  count,
}: {
  category: Category;
  /** 해당 카테고리의 트릭 수 (로딩 중엔 undefined) */
  count?: number;
}) {
  return (
    <TransitionLink href={`/dictionary/${category.id}`} className={styles.card}>
      <span className={styles.nameWrap}>
        <span className={styles.name}>{category.kr}</span>
        {count !== undefined && <span className={styles.count}>{count}개</span>}
      </span>
      <StarRating level={category.level} />
    </TransitionLink>
  );
}
