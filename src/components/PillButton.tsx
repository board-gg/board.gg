import type { MouseEventHandler, ReactNode } from "react";
import TransitionLink from "./TransitionLink";
import styles from "./PillButton.module.css";

type Props = {
  href?: string;
  onClick?: MouseEventHandler;
  children: ReactNode;
  className?: string;
};

/** 하단 오버레이의 반투명 필 버튼 (더 알아보기 / 추가하기 / 완료하기 / 돌아가기) */
export default function PillButton({ href, onClick, children, className }: Props) {
  const cls = className ? `${styles.pill} ${className}` : styles.pill;
  if (href) {
    return (
      <TransitionLink href={href} className={cls}>
        {children}
      </TransitionLink>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
