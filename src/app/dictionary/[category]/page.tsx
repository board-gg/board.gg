"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getCategory } from "@/lib/categories";
import { listTricksByCategory, type Trick } from "@/lib/tricks";
import PillButton from "@/components/PillButton";
import ScreenHeader from "@/components/ScreenHeader";
import SkillCard from "@/components/SkillCard";
import styles from "./list.module.css";

/** 사전 카테고리 상세 — 트릭 목록 */
export default function TrickListPage() {
  const params = useParams<{ category: string }>();
  const category = getCategory(params?.category);
  const [tricks, setTricks] = useState<Trick[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!category) return;
    listTricksByCategory(category.id).then((rows) => {
      setTricks(rows);
      setLoaded(true);
    });
  }, [category]);

  if (!category) {
    return (
      <div className={styles.page}>
        <ScreenHeader>존재하지 않는 카테고리입니다</ScreenHeader>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <ScreenHeader>
        <span className={styles.title}>{category.kr}</span>
      </ScreenHeader>

      <div className={styles.list}>
        {tricks.map((trick) => (
          <SkillCard key={trick.id} trick={trick} level={category.level} />
        ))}
        {loaded && tricks.length === 0 && (
          <p className={styles.empty}>아직 등록된 스킬이 없어요</p>
        )}
      </div>

      <PillButton
        href={`/dictionary/${category.id}/new`}
        className={styles.addButton}
      >
        추가하기
      </PillButton>
    </div>
  );
}
