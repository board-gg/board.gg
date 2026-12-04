"use client";

import TransitionLink from "./TransitionLink";
import styles from "./BottomNav.module.css";

export type BottomNavActive = "dictionary" | "home";

export default function BottomNav({ active }: { active: BottomNavActive }) {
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
