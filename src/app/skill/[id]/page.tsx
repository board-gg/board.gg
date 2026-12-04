"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getCategory } from "@/lib/categories";
import { getTrick, listVideosByTrick, type Trick, type Video } from "@/lib/tricks";
import PillButton from "@/components/PillButton";
import ScreenHeader from "@/components/ScreenHeader";
import StarRating from "@/components/StarRating";
import VideoPlayer from "@/components/VideoPlayer";
import styles from "./detail.module.css";

/** 스킬 상세 — 기여 영상 전체 + 스킬 설명(최초 기여자) + 스킬 팁 */
export default function SkillDetailPage() {
  const params = useParams<{ id: string }>();
  const [trick, setTrick] = useState<Trick | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    getTrick(params.id).then((t) => {
      setTrick(t);
      setLoaded(true);
    });
    listVideosByTrick(params.id).then(setVideos);
  }, [params?.id]);

  if (!trick) {
    return (
      <div className={styles.page}>
        <ScreenHeader tight>
          <span className={styles.nameKr}>{loaded ? "스킬을 찾을 수 없어요" : "불러오는 중…"}</span>
        </ScreenHeader>
      </div>
    );
  }

  const category = getCategory(trick.categoryId);

  return (
    <div className={styles.page}>
      <ScreenHeader tight>
        <div className={styles.headerRow}>
          <span className={styles.nameKr}>{trick.titleKr}</span>
          {trick.titleEn ? <span className={styles.nameEn}>{trick.titleEn}</span> : null}
          <span className={styles.stars}>
            <StarRating level={category?.level ?? 1} />
          </span>
        </div>
      </ScreenHeader>

      <div className={styles.body}>
        {/* 기여된 영상들 — 최초 영상이 맨 위, 각 영상 위에 기여자 표시 */}
        {videos.map((video) => (
          <div key={video.id} className={styles.videoBlock}>
            <p className={styles.videoProvider}>제공자 : {video.provider}</p>
            <VideoPlayer src={video.videoUrl} />
          </div>
        ))}
        {videos.length === 0 && <VideoPlayer src={null} />}

        <section className={styles.card}>
          <p className={styles.label}>스킬 설명</p>
          <span className={styles.firstContributor}>최초 기여 : {trick.provider}</span>
          <p className={styles.text}>{trick.description}</p>
        </section>

        <section className={`${styles.card} ${styles.tipCard}`}>
          <p className={styles.label}>스킬 팁</p>
          <p className={styles.text}>{trick.tip}</p>
        </section>
      </div>

      <PillButton
        href={`/dictionary/${trick.categoryId}/new?trick=${trick.id}`}
        className={styles.contributeButton}
      >
        영상 기여하기
      </PillButton>
    </div>
  );
}
