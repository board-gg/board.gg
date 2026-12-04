"use client";

import { useEffect, useRef } from "react";
import type { Video } from "@/lib/tricks";
import { getCategory } from "@/lib/categories";
import PillButton from "@/components/PillButton";
import styles from "./home.module.css";

/** 틱톡 스타일 풀스크린 피드 아이템 — 개인의 기여 영상 + 그 기여자 표시 */
export default function FeedItem({ video }: { video: Video }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const category = getCategory(video.categoryId);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <section className={styles.item}>
      {video.videoUrl ? (
        <video
          ref={videoRef}
          className={styles.video}
          src={video.videoUrl}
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
            <p className={styles.name}>{video.titleKr}</p>
            <p className={styles.provider}>제공자 : {video.provider}</p>
          </div>
          <PillButton href={`/skill/${video.trickId}`} className={styles.more}>
            더 알아보기 →
          </PillButton>
        </div>
      </div>
    </section>
  );
}
