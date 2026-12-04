import { CATEGORIES } from "@/lib/categories";
import BottomNav from "@/components/BottomNav";
import CategoryCard from "@/components/CategoryCard";
import styles from "./dictionary.module.css";

/** 사전 첫 화면 — 트릭/댄싱 난이도 카테고리 목록 */
export default function DictionaryPage() {
  return (
    <main className={styles.page}>
      <div className={styles.list}>
        {CATEGORIES.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
      <BottomNav active="dictionary" />
    </main>
  );
}
