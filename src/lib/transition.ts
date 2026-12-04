"use client";

/** 라우트 이동 전 앱 셸에 페이드아웃을 걸고 이동. 새 페이지는 page-enter로 페이드인. */
let transitioning = false;

export function navigateWithFade(navigate: () => void, delay = 170) {
  if (typeof window === "undefined") {
    navigate();
    return;
  }
  if (transitioning) return;
  transitioning = true;

  const shell = document.querySelector(".app-shell");
  shell?.classList.add("page-exit");

  window.setTimeout(() => {
    transitioning = false;
    navigate();
  }, delay);
}
