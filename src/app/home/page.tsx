"use client";

import { useEffect, useState } from "react";
import { listSkills, type Skill } from "@/lib/skills";
import BottomNav from "@/components/BottomNav";
import FeedItem from "./FeedItem";
import styles from "./home.module.css";

/** 홈 — 틱톡처럼 스크롤하는 트릭 영상 피드 */
export default function HomePage() {
  const [skills, setSkills] = useState<Skill[]>([]);

  useEffect(() => {
    listSkills().then(setSkills);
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
