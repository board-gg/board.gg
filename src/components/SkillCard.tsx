import type { Skill } from "@/lib/skills";
import TransitionLink from "./TransitionLink";
import StarRating from "./StarRating";
import styles from "./SkillCard.module.css";

/** 트릭 목록 행 — 한글명 + 영문명 + 난이도 별 */
export default function SkillCard({
  skill,
  level,
}: {
  skill: Skill;
  /** 카테고리 난이도 (별 개수) */
  level: number;
}) {
  return (
    <TransitionLink href={`/skill/${skill.id}`} className={styles.card}>
      <span className={styles.names}>
        <span className={styles.kr}>{skill.titleKr}</span>
        {skill.titleEn ? <span className={styles.en}>{skill.titleEn}</span> : null}
      </span>
      <StarRating level={level} />
    </TransitionLink>
  );
}
