"use client";

import { useEffect, useState } from "react";
import { loadFeed, type Skill } from "@/lib/skills";
import BottomNav from "@/components/BottomNav";
import FeedItem from "./FeedItem";
import styles from "./home.module.css";

/** 홈 — 틱톡처럼 스크롤하는 트릭 영상 피드 */
export default function HomePage() {
  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    // 랜딩에서 미리 불러온 캐시를 재사용 — 즉시 렌더링
    loadFeed().then(setSkills);
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.feed}>
        {skills.map((skill) => (
          <FeedItem key={skill.id} skill={skill} />
        ))}
        {skills.length === 0 && <div className={styles.empty} />}
      </div>
      <BottomNav active="home" />
    </main>
  );
}
