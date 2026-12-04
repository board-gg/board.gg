"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** 라우트 변경마다 page-exit 해제 + page-enter 애니메이션 재트리거 */
export default function PageTransition() {
  const pathname = usePathname();

  useEffect(() => {
    const shell = document.querySelector(".app-shell");
    if (!(shell instanceof HTMLElement)) return;

    shell.classList.remove("page-exit");
    shell.classList.remove("page-enter");
    // 강제 리플로우로 애니메이션 재시작
    void shell.offsetWidth;
    shell.classList.add("page-enter");

    const timer = window.setTimeout(() => shell.classList.remove("page-enter"), 320);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
