"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { loadFeed } from "@/lib/skills";
import { navigateWithFade } from "@/lib/transition";
import styles from "./landing.module.css";

const MIN_SPINNER_MS = 700; // 스피너 최소 노출 시간
const SAFETY_TIMEOUT_MS = 8000; // 네트워크 정체 시 최대 대기

/** 랜딩 — 로고 + 로딩 스피너. 피드 데이터를 모두 불러오면 홈으로 이동 */
export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const doneRef = useRef(false);

  const go = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setLoading(false);
    navigateWithFade(() => router.replace("/home"), 200);
  }, [router]);

  useEffect(() => {
    const startedAt = Date.now();
    const safety = window.setTimeout(go, SAFETY_TIMEOUT_MS);

    loadFeed().finally(() => {
      if (doneRef.current) return;
      const wait = Math.max(0, MIN_SPINNER_MS - (Date.now() - startedAt));
      window.setTimeout(go, wait);
    });

    return () => window.clearTimeout(safety);
  }, [go]);

  return (
    <main className={styles.page} onClick={go}>
      <div className={styles.logo}>
        <img src="/svg/board-word.svg" alt="BOARD" className={styles.board} />
        <img src="/svg/gg-word.svg" alt="GG" className={styles.gg} />
      </div>
      {loading && (
        <div className={styles.spinnerWrap} role="status" aria-label="로딩 중">
          <span className={styles.spinner} />
        </div>
      )}
    </main>
  );
}
