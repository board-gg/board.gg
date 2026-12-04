"use client";

import { useEffect, useRef } from "react";
import type { Skill } from "@/lib/skills";
import { getCategory } from "@/lib/categories";
import PillButton from "@/components/PillButton";
import styles from "./home.module.css";

/** 틱톡 스타일 풀스크린 피드 아이템 — 영상 자동재생 + 트릭 정보 오버레이 */
export default function FeedItem({ skill }: { skill: Skill }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const category = getCategory(skill.categoryId);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <section className={styles.item}>
      {skill.videoUrl ? (
        <video
          ref={videoRef}
          className={styles.video}
          src={skill.videoUrl}
          muted
          loop
          playsInline
          preload="metadata"
          onClick={togglePlay}
        />
      ) : (
        <div className={styles.placeholder} />
      )}

      <div className={styles.info}>
        <p className={styles.category}>{category?.feedKr ?? ""}</p>
        <div className={styles.metaRow}>
          <div className={styles.titleRow}>
            <p className={styles.name}>{skill.titleKr}</p>
            <p className={styles.provider}>제공자 : {skill.provider}</p>
          </div>
          <PillButton href={`/skill/${skill.id}`} className={styles.more}>
            더 알아보기 →
          </PillButton>
        </div>
      </div>
    </section>
  );
}
