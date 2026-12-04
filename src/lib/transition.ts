"use client";

/** 라우트 이동 전 콘텐츠 영역(.page-area)에만 페이드아웃을 걸고 이동.
 *  앱 셸·고정 네비는 그대로 유지되어 검은 화면 플래시가 없다. */
let transitioning = false;

export function navigateWithFade(navigate: () => void, delay = 170) {
  if (typeof window === "undefined") {
    navigate();
    return;
  }
  if (transitioning) return;
  transitioning = true;

  const area = document.querySelector(".page-area");
  area?.classList.add("page-exit");

  window.setTimeout(() => {
    transitioning = false;
    navigate();
  }, delay);
}
