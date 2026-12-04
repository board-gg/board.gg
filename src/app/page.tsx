"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./landing.module.css";

/** 랜딩 — 로고 노출 후 홈으로 자동 이동 */
export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.replace("/home"), 1600);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className={styles.page} onClick={() => router.replace("/home")}>
      <div className={styles.logo}>
        <img src="/svg/board-word.svg" alt="BOARD" className={styles.board} />
        <img src="/svg/gg-word.svg" alt="GG" className={styles.gg} />
      </div>
    </main>
  );
}
