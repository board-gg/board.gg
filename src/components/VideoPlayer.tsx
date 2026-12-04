"use client";

import { useState } from "react";
import styles from "./VideoPlayer.module.css";

/** 스킬 상세의 튜토리얼 영상 플레이어 — 영상이 없으면 재생 아이콘 플레이스홀더 */
export default function VideoPlayer({ src }: { src: string | null }) {
  const [playing, setPlaying] = useState(false);

  if (src) {
    return (
      <div className={styles.frame}>
        <video
          className={styles.video}
          src={src}
          controls
          playsInline
          preload="metadata"
        />
      </div>
    );
  }

  return (
    <div className={styles.frame}>
      <img
        src="/svg/icon-play.svg"
        alt=""
        width={57}
        height={57}
        className={styles.playIcon}
        style={playing ? { opacity: 0 } : undefined}
      />
    </div>
  );
}
