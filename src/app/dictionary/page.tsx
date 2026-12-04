"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { listTricks } from "@/lib/tricks";
import CategoryCard from "@/components/CategoryCard";
import styles from "./dictionary.module.css";

/** 사전 첫 화면 — 트릭/댄싱 난이도 카테고리 목록 + 카테고리별 보유 트릭 수 */
export default function DictionaryPage() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    listTricks().then((tricks) => {
      const map: Record<string, number> = {};
      for (const trick of tricks) {
        map[trick.categoryId] = (map[trick.categoryId] ?? 0) + 1;
      }
      setCounts(map);
    });
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.list}>
        {CATEGORIES.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            count={counts?.[category.id]}
          />
        ))}
      </div>
    </div>
  );
}
