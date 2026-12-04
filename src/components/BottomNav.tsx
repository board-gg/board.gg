"use client";

import Link from "next/link";
import styles from "./BottomNav.module.css";

export type BottomNavActive = "dictionary" | "home";

export default function BottomNav({ active }: { active: BottomNavActive }) {
  return (
    <nav className={styles.nav}>
      <Link
        href="/dictionary"
        className={`${styles.item} ${active === "dictionary" ? styles.active : styles.inactive}`}
      >
        사전
      </Link>
      <Link
        href="/home"
        className={`${styles.item} ${active === "home" ? styles.active : styles.inactive}`}
      >
        홈
      </Link>
    </nav>
  );
}
