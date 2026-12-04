import type { ReactNode } from "react";
import styles from "./ScreenHeader.module.css";

/** 사전 화면 상단 헤더 — 작은 타이틀 + 헤어라인 */
export default function ScreenHeader({
  children,
  tight = false,
}: {
  children: ReactNode;
  /** 상세 화면처럼 상단 여백이 좁은 변형 */
  tight?: boolean;
}) {
  return (
    <header className={`${styles.header} ${tight ? styles.tight : ""}`}>{children}</header>
  );
}
