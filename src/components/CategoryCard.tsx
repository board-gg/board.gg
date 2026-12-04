import Link from "next/link";
import type { Category } from "@/lib/categories";
import StarRating from "./StarRating";
import styles from "./CategoryCard.module.css";

/** 사전 첫 화면의 카테고리 행 (예: 비기너 트릭 ★☆☆☆☆) */
export default function CategoryCard({ category }: { category: Category }) {
  return (
    <Link href={`/dictionary/${category.id}`} className={styles.card}>
      <span className={styles.name}>{category.kr}</span>
      <StarRating level={category.level} />
    </Link>
  );
}
