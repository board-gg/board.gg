"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** 라우트 변경마다 콘텐츠 영역의 page-exit 해제 + page-enter 재트리거 */
export default function PageTransition() {
  const pathname = usePathname();

  useEffect(() => {
    const area = document.querySelector(".page-area");
    if (!(area instanceof HTMLElement)) return;

    area.classList.remove("page-exit");
    area.classList.remove("page-enter");
    // 강제 리플로우로 애니메이션 재시작
    void area.offsetWidth;
    area.classList.add("page-enter");

    const timer = window.setTimeout(() => area.classList.remove("page-enter"), 320);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
