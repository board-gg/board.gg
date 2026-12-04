/**
 * Cloudinary — 영상 업로드/전송 전용 (스킬 데이터는 Firestore)
 *
 * 브라우저에서 바로 업로드하는 unsigned upload를 사용한다 (API 시크릿 불필요).
 * 사전 준비: Cloudinary Console > Settings > Upload > Upload presets에서
 * `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`과 같은 이름의 **Unsigned** 프리셋 생성.
 * (권장: unique filename true — 동일 파일명 충돌 방지)
 */

const CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "rml8quwj";
const UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "boardgg_videos";

/** Cloudinary 단건 업로드 한도 */
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export function isVideoTooLarge(file: File): boolean {
  return file.size > MAX_VIDEO_BYTES;
}

/** Cloudinary 영상 URL에서 첫 프레임 포스터 URL을 만든다 (비 Cloudinary URL은 undefined) */
export function posterUrlFromVideo(url: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url, "https://res.cloudinary.com");
    if (!parsed.hostname.endsWith("cloudinary.com")) return undefined;
    const suffix = parsed.pathname.split("/upload/")[1];
    if (!suffix) return undefined;
    const framePath = suffix.replace(/\.[^.]+$/, ".jpg");
    // 캐시버스터 쿼리는 포스터에 불필요 — pathname만 사용
    return `${parsed.origin}/video/upload/so_0/${framePath}`;
  } catch {
    return undefined;
  }
}

/** 영상을 Cloudinary에 업로드하고 secure_url을 반환한다. 실패 시 null */
export function uploadVideo(
  file: File,
  onProgress?: (pct: number) => void
): Promise<string | null> {
  return new Promise((resolve) => {
    const form = new FormData();
    form.append("file", file);
    // 저장 폴더(boardgg_videos) 등 파라미터는 업로드 프리셋이 결정한다
    form.append("upload_preset", UPLOAD_PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`
    );

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100)));
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText) as { secure_url?: string };
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          onProgress?.(100);
          resolve(res.secure_url);
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    xhr.onerror = () => resolve(null);
    xhr.send(form);
  });
}
