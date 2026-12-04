"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, getCategory } from "@/lib/categories";
import {
  addVideoContribution,
  createTrickContribution,
  getTrick,
  type Trick,
} from "@/lib/tricks";
import { isVideoTooLarge, uploadVideo } from "@/lib/cloudinary";
import { COMPRESS_THRESHOLD, compressVideoIfNeeded } from "@/lib/compress";
import { navigateWithFade } from "@/lib/transition";
import ScreenHeader from "@/components/ScreenHeader";
import StarRating from "@/components/StarRating";
import styles from "./new.module.css";

const MAX_TEXT = 500;

/** 스킬 추가 / 영상 기여
 *  - 일반 모드: 트릭 신규 등록 (설명·팁 = 최초 기여자)
 *  - 기여 모드(?trick=): 기존 트릭에 내 영상만 추가 */
export default function NewSkillPage() {
  const router = useRouter();
  const params = useParams<{ category: string }>();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const trickParam = searchParams.get("trick");
  const [contributeTrick, setContributeTrick] = useState<Trick | null>(null);

  const [categoryId, setCategoryId] = useState(
    getCategory(params?.category)?.id ?? CATEGORIES[0].id
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [titleKr, setTitleKr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [provider, setProvider] = useState("");
  const [description, setDescription] = useState("");
  const [tip, setTip] = useState("");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [phase, setPhase] = useState<"idle" | "compress" | "upload">("idle");
  const [submitting, setSubmitting] = useState(false);

  // 기여 모드 — 트릭 정보를 불러와 필드 고정
  useEffect(() => {
    if (!trickParam) return;
    getTrick(trickParam).then((t) => {
      if (!t) return;
      setContributeTrick(t);
      setCategoryId(t.categoryId);
      setTitleKr(t.titleKr);
      setTitleEn(t.titleEn);
    });
  }, [trickParam]);

  const onPickVideo = (file: File | undefined) => {
    if (!file) return;
    if (isVideoTooLarge(file)) {
      alert("영상은 100MB 이하만 업로드할 수 있어요.");
      return;
    }
    // 즉시 미리보기용 로컬 URL. 실제 업로드는 완료하기 시점에 진행
    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
  };

  const onSubmit = async () => {
    if (contributeTrick) {
      if (!provider.trim()) {
        alert("제공자명을 입력해주세요.");
        return;
      }
      setSubmitting(true);
      try {
        const file = await prepareVideoFile();
        const uploaded = file ? await uploadVideo(file, setUploadPct) : null;
        await addVideoContribution({
          trickId: contributeTrick.id,
          categoryId: contributeTrick.categoryId,
          titleKr: contributeTrick.titleKr,
          titleEn: contributeTrick.titleEn,
          provider: provider.trim(),
          videoUrl: uploaded ?? videoUrl,
        });
        navigateWithFade(() => router.push(`/skill/${contributeTrick.id}`), 200);
      } finally {
        setSubmitting(false);
        setPhase("idle");
      }
      return;
    }

    if (!titleKr.trim() || !provider.trim()) {
      alert("제목과 제공자명을 입력해주세요.");
      return;
    }
    setSubmitting(true);
    try {
      const file = await prepareVideoFile();
      // Cloudinary 업로드 시도 — 실패 시 로컬 미리보기 URL로 폴백
      const uploaded = file ? await uploadVideo(file, setUploadPct) : null;
      const result = await createTrickContribution({
        categoryId,
        titleKr: titleKr.trim(),
        titleEn: titleEn.trim(),
        provider: provider.trim(),
        description: description.trim(),
        tip: tip.trim(),
        videoUrl: uploaded ?? videoUrl,
      });
      navigateWithFade(() => router.push(`/skill/${result.trickId}`), 200);
    } finally {
      setSubmitting(false);
      setPhase("idle");
    }
  };

  /** 15MB 초과 시 브라우저에서 압축 후 업로드할 파일을 준비한다 */
  const prepareVideoFile = async (): Promise<File | null> => {
    if (!videoFile) return null;
    if (videoFile.size > COMPRESS_THRESHOLD) {
      setPhase("compress");
      const compressed = await compressVideoIfNeeded(videoFile, setUploadPct);
      if (compressed) return compressed; // 실패 시 원본 그대로
    }
    return videoFile;
  };

  return (
    <div className={styles.page}>
      <ScreenHeader>
        <span className={styles.title}>
          {contributeTrick ? "영상 기여하기" : "스킬 추가하기"}
        </span>
      </ScreenHeader>

      <div className={styles.form}>
        {/* 카테고리 선택 — 탭하면 바텀시트 피커 (기여 모드에선 고정) */}
        <button
          type="button"
          className={styles.field}
          disabled={!!contributeTrick}
          onClick={() => setPickerOpen(true)}
          aria-label="카테고리 선택"
        >
          {getCategory(categoryId)?.kr ?? "종류를 선택해주세요"}
        </button>

        <input
          className={styles.field}
          placeholder="제목을 입력해주세요"
          value={titleKr}
          disabled={!!contributeTrick}
          onChange={(e) => setTitleKr(e.target.value)}
        />
        <input
          className={styles.field}
          placeholder="영문제목을 입력해주세요"
          value={titleEn}
          disabled={!!contributeTrick}
          onChange={(e) => setTitleEn(e.target.value)}
        />
        <input
          className={styles.field}
          placeholder="제공자명을 입력해주세요"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        />
        {contributeTrick && (
          <p className={styles.contribHint}>
            이미 등록된 트릭이에요 — 내 영상만 추가됩니다
          </p>
        )}

        {/* 튜토리얼 영상 업로드 */}
        <div className={styles.upload} onClick={() => fileInputRef.current?.click()}>
          {videoUrl ? (
            <video className={styles.preview} src={videoUrl} muted playsInline controls />
          ) : (
            <>
              <img src="/svg/icon-plus.svg" alt="" width={25} height={25} />
              <p className={styles.uploadHint}>
                30초 이내의 튜토리얼 영상을 업로드해주세요! (15MB 초과 시 자동 압축)
              </p>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            hidden
            onChange={(e) => onPickVideo(e.target.files?.[0])}
          />
        </div>

        {/* 스킬 설명 — 최초 등록자만 작성 */}
        {!contributeTrick && (
          <div className={styles.textareaWrap}>
            <textarea
              className={`${styles.textarea} ${styles.description}`}
              placeholder="스킬 설명을 입력해주세요"
              maxLength={MAX_TEXT}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <span className={styles.counter}>
              {description.length}/{MAX_TEXT}
            </span>
          </div>
        )}

        {/* 스킬 팁 — 최초 등록자만 작성 */}
        {!contributeTrick && (
          <div className={styles.textareaWrap}>
            <textarea
              className={`${styles.textarea} ${styles.tip}`}
              placeholder="스킬 팁을 전수해주세요"
              maxLength={MAX_TEXT}
              value={tip}
              onChange={(e) => setTip(e.target.value)}
            />
            <span className={styles.counter}>
              {tip.length}/{MAX_TEXT}
            </span>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigateWithFade(() => router.back(), 200)}
        >
          돌아가기
        </button>
        <button
          type="button"
          className={styles.submitButton}
          onClick={onSubmit}
          disabled={submitting}
        >
          {submitting
            ? videoFile
              ? phase === "compress"
                ? `압축 중 ${uploadPct}%`
                : `업로드 중 ${uploadPct}%`
              : "저장 중…"
            : "완료하기"}
        </button>
      </div>

      {/* 종류 선택 바텀시트 */}
      {pickerOpen && (
        <div className={styles.sheetBackdrop} onClick={() => setPickerOpen(false)}>
          <div
            className={styles.sheet}
            role="dialog"
            aria-label="종류 선택"
            onClick={(e) => e.stopPropagation()}
          >
            <p className={styles.sheetTitle}>종류 선택</p>
            <div className={styles.sheetList}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`${styles.sheetItem} ${c.id === categoryId ? styles.sheetItemActive : ""}`}
                  onClick={() => {
                    setCategoryId(c.id);
                    setPickerOpen(false);
                  }}
                >
                  <span className={styles.sheetItemName}>{c.kr}</span>
                  <StarRating level={c.level} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
