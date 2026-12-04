"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getCategory } from "@/lib/categories";
import { getSkill, type Skill } from "@/lib/skills";
import BottomNav from "@/components/BottomNav";
import ScreenHeader from "@/components/ScreenHeader";
import StarRating from "@/components/StarRating";
import VideoPlayer from "@/components/VideoPlayer";
import styles from "./detail.module.css";

/** 스킬 상세 — 튜토리얼 영상 + 스킬 설명 + 스킬 팁 */
export default function SkillDetailPage() {
  const params = useParams<{ id: string }>();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    getSkill(params.id).then((row) => {
      setSkill(row);
      setLoaded(true);
    });
  }, [params?.id]);

  if (!skill) {
    return (
      <main className={styles.page}>
        <ScreenHeader tight>
          <span className={styles.nameKr}>{loaded ? "스킬을 찾을 수 없어요" : "불러오는 중…"}</span>
        </ScreenHeader>
        <BottomNav active="dictionary" />
      </main>
    );
  }

  const category = getCategory(skill.categoryId);

  return (
    <main className={styles.page}>
      <ScreenHeader tight>
        <div className={styles.headerRow}>
          <span className={styles.nameKr}>{skill.titleKr}</span>
          {skill.titleEn ? <span className={styles.nameEn}>{skill.titleEn}</span> : null}
          <span className={styles.stars}>
            <StarRating level={category?.level ?? 1} />
          </span>
        </div>
      </ScreenHeader>

      <div className={styles.body}>
        <VideoPlayer src={skill.videoUrl} />

        <section className={styles.card}>
          <p className={styles.label}>스킬 설명</p>
          <p className={styles.text}>{skill.description}</p>
        </section>

        <section className={`${styles.card} ${styles.tipCard}`}>
          <p className={styles.label}>스킬 팁</p>
          <p className={styles.text}>{skill.tip}</p>
        </section>
      </div>

      <BottomNav active="dictionary" />
    </main>
  );
}
