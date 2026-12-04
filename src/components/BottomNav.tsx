"use client";

import { usePathname } from "next/navigation";
import TransitionLink from "./TransitionLink";
import styles from "./BottomNav.module.css";

/** 하단 고정 네비 (사전/홈) — 레이아웃에 상주하며 페이지 이동에 재렌더링되지 않는다.
 *  라우트로 활성 탭과 표시 여부(랜딩 숨김)를 스스로 결정한다. */
export default function BottomNav() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const active: "dictionary" | "home" = pathname.startsWith("/home") ? "home" : "dictionary";

  return (
    <nav className={styles.nav}>
      <TransitionLink
        href="/dictionary"
        className={`${styles.item} ${active === "dictionary" ? styles.active : styles.inactive}`}
      >
        사전
      </TransitionLink>
      <TransitionLink
        href="/home"
        className={`${styles.item} ${active === "home" ? styles.active : styles.inactive}`}
      >
        홈
      </TransitionLink>
    </nav>
  );
}
