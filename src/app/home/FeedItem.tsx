"use client";

import { useEffect, useRef } from "react";
import type { Video } from "@/lib/tricks";
import { getCategory } from "@/lib/categories";
import { posterUrlFromVideo } from "@/lib/cloudinary";
import PillButton from "@/components/PillButton";
import styles from "./home.module.css";

function SoundOnIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
    </svg>
  );
}

function SoundOffIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
    </svg>
  );
}

type Props = {
  video: Video;
  soundOn: boolean;
  onToggleSound: () => void;
  onAutoplayFallback: () => void;
};

/** 틱톡 스타일 풀스크린 피드 아이템 — 개인의 기여 영상 + 기여자 표시 + 소리 토글 */
export default function FeedItem({
  video,
  soundOn,
  onToggleSound,
  onAutoplayFallback,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const category = getCategory(video.categoryId);
  // 스와이프 직후에도 재생 전 블록이 검게 보이지 않도록 첫 프레임 포스터 사용
  const poster = posterUrlFromVideo(video.videoUrl);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          el.play().catch(() => {
            // 소리 포함 자동재생이 막히면 음소거로라도 재생
            el.muted = true;
            el.play().catch(() => {});
            onAutoplayFallback();
          });
        } else {
          el.pause();
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          poster={poster}
          muted={!soundOn}
          loop
          playsInline
          preload="metadata"
          onClick={togglePlay}
        />
      ) : (
        <div className={styles.placeholder} />
      )}

      {/* 소리 토글 */}
      <button
        type="button"
        className={styles.soundBtn}
        onClick={onToggleSound}
        aria-label={soundOn ? "소리 끄기" : "소리 켜기"}
      >
        {soundOn ? <SoundOnIcon /> : <SoundOffIcon />}
      </button>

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
