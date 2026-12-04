"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { navigateWithFade } from "@/lib/transition";

type Props = {
  href: string;
  replace?: boolean;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
};

/** 클릭 시 페이드아웃 → 이동하는 내부 링크 (Next 프리페치 유지) */
export default function TransitionLink({ href, replace, className, children, ariaLabel }: Props) {
  const router = useRouter();

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateWithFade(() => (replace ? router.replace(href) : router.push(href)));
  };

  return (
    <Link href={href} className={className} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
