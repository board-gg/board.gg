/**
 * 브라우저 네이티브 영상 압축 — MediaRecorder + Canvas 재인코딩
 * 15MB 초과 영상을 업로드 전에 720p·저비트레이트(webm/mp4)로 줄인다.
 * 미지원 브라우저·실패 시 null 반환 → 호출부가 원본 파일로 폴백한다.
 */

/** 압축 트리거 임계값 */
export const COMPRESS_THRESHOLD = 15 * 1024 * 1024; // 15MB
/** 목표 결과 크기 (여유를 두고 14MB) */
const TARGET_BYTES = 14 * 1024 * 1024;
const AUDIO_BITRATE = 96_000;
/** 품질 하한 — 이것보다 낮아야 하는 영상은 그냥 하한으로 압축 */
const MIN_VIDEO_BITRATE = 900_000;
const MAX_VIDEO_BITRATE = 8_000_000;
/** 재인코딩 최대 변 길이 (720p급) */
const MAX_DIMENSION = 1280;

function pickMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? null;
}

/** 15MB 초과 시 압축된 File 반환, 아니면 null (원본 사용) */
export async function compressVideoIfNeeded(
  file: File,
  onProgress?: (pct: number) => void
): Promise<File | null> {
  if (file.size <= COMPRESS_THRESHOLD) return null;

  const mime = pickMime();
  if (!mime) return null;

  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.playsInline = true;
  video.preload = "auto";
  video.style.position = "fixed";
  video.style.left = "-9999px"; // 화면 밖 (오디오는 그래프로 라우팅되어 스피커 출력 없음)

  try {
    // 메타데이터 대기
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("metadata timeout")), 10_000);
      video.onloadedmetadata = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error("load error"));
      };
    });

    const duration =
      Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    if (!duration) return null;

    // 목표 비트레이트 = (목표 크기 − 오디오 추정치) ÷ 길이
    const audioBytes = (AUDIO_BITRATE / 8) * duration;
    const videoBitrate = Math.floor(
      Math.min(
        MAX_VIDEO_BITRATE,
        Math.max(MIN_VIDEO_BITRATE, ((TARGET_BYTES - audioBytes) * 8) / duration)
      )
    );

    // 해상도 축소 (최대 변 1280, 짝수 정렬)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(video.videoWidth, video.videoHeight));
    const w = Math.max(2, Math.floor((video.videoWidth * scale) / 2) * 2);
    const h = Math.max(2, Math.floor((video.videoHeight * scale) / 2) * 2);

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const stream = canvas.captureStream(30);

    // 오디오 그래프 — 요소 오디오를 캡처 스트림으로만 연결 (스피커 미출력)
    try {
      const audioCtx = new AudioContext();
      await audioCtx.resume().catch(() => {});
      const source = audioCtx.createMediaElementSource(video);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);
      dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
    } catch {
      // 오디오 라우팅 실패 시 무음으로 진행
    }

    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: videoBitrate,
      audioBitsPerSecond: AUDIO_BITRATE,
    });
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };

    const finished = new Promise<Blob>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("compress timeout")), (duration + 15) * 1000);
      recorder.onstop = () => {
        clearTimeout(timer);
        resolve(new Blob(chunks, { type: mime }));
      };
      recorder.onerror = () => {
        clearTimeout(timer);
        reject(new Error("recorder error"));
      };
      video.onended = () => {
        if (recorder.state !== "inactive") recorder.stop();
      };
    });

    video.currentTime = 0;
    await video.play();

    const draw = () => {
      if (video.ended || video.paused) return;
      ctx.drawImage(video, 0, 0, w, h);
      onProgress?.(Math.min(99, Math.round((video.currentTime / duration) * 100)));
      if ("requestVideoFrameCallback" in video) {
        (video as unknown as { requestVideoFrameCallback: (cb: () => void) => void })
          .requestVideoFrameCallback(() => draw());
      } else {
        requestAnimationFrame(draw);
      }
    };

    recorder.start(250);
    draw();

    const blob = await finished;
    URL.revokeObjectURL(url);
    video.pause();

    if (!blob.size || blob.size >= file.size) return null; // 압축 효과 없으면 원본 사용
    onProgress?.(100);

    const base = file.name.replace(/\.[^.]+$/, "");
    const ext = mime.includes("mp4") ? "mp4" : "webm";
    return new File([blob], `${base}-compressed.${ext}`, {
      type: mime.split(";")[0],
    });
  } catch {
    URL.revokeObjectURL(url);
    return null; // 실패 시 원본 업로드 폴백
  }
}
