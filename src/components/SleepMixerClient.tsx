"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Moon, Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from "lucide-react";
import {
  SLEEP_SOUND_CATEGORIES,
  SLEEP_SOUND_LIBRARY,
  SLEEP_SOUND_PRESETS,
  type SleepSoundCategoryId,
  type SleepSoundPreset,
} from "@/data/sleep-sounds";
import { assetPath } from "@/lib/asset-path";
import { triggerHaptic } from "@/lib/native-bridge";
import { NativeAdSlot } from "./NativeAdSlot";

const TIMER_OPTIONS = [0, 15, 30, 45, 60] as const;

export function SleepMixerClient() {
  const [category, setCategory] = useState<SleepSoundCategoryId>("all");
  const [volumes, setVolumes] = useState<Record<string, number>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewRemaining, setPreviewRemaining] = useState(0);
  const [timerMinutes, setTimerMinutes] = useState<number>(0);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(0);

  const audioMapRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previewTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeIds = useMemo(
    () => Object.entries(volumes).filter(([, v]) => v > 0.01).map(([id]) => id),
    [volumes]
  );

  const filteredTracks = useMemo(
    () =>
      category === "all"
        ? SLEEP_SOUND_LIBRARY
        : SLEEP_SOUND_LIBRARY.filter((t) => t.category === category),
    [category]
  );

  const stopPreview = useCallback(() => {
    if (previewTimeoutRef.current) {
      clearTimeout(previewTimeoutRef.current);
      previewTimeoutRef.current = null;
    }
    if (previewIntervalRef.current) {
      clearInterval(previewIntervalRef.current);
      previewIntervalRef.current = null;
    }
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
    }
    setPreviewId(null);
    setPreviewRemaining(0);
  }, []);

  // Sync active audio elements with volumes, pause state & preview ducking
  useEffect(() => {
    const map = audioMapRef.current;
    const duckFactor = previewId ? 0.22 : 1;

    for (const track of SLEEP_SOUND_LIBRARY) {
      const vol = volumes[track.id] || 0;
      let audio = map.get(track.id);

      if (vol > 0.01) {
        if (!audio) {
          audio = new Audio(assetPath(`/audio/sleep/${track.fileName}`));
          audio.loop = true;
          audio.preload = "auto";
          map.set(track.id, audio);
        }
        audio.volume = Math.min(1, Math.max(0, vol * duckFactor));
        if (isPaused) {
          audio.pause();
        } else {
          void audio.play().catch(() => {});
        }
      } else if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }
  }, [volumes, isPaused, previewId]);

  // Sleep timer countdown
  useEffect(() => {
    if (timerSecondsLeft <= 0 || isPaused || activeIds.length === 0) return;
    const id = setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsPaused(true);
          setTimerMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerSecondsLeft, isPaused, activeIds.length]);

  // Cleanup all audio on unmount
  useEffect(() => {
    const map = audioMapRef.current;
    return () => {
      stopPreview();
      map.forEach((a) => {
        a.pause();
        a.src = "";
      });
      map.clear();
    };
  }, [stopPreview]);

  const handleToggleTrack = (trackId: string) => {
    void triggerHaptic("light");
    stopPreview();
    setIsPaused(false);
    setVolumes((prev) => {
      const current = prev[trackId] || 0;
      return { ...prev, [trackId]: current > 0.01 ? 0 : 0.6 };
    });
  };

  const handleVolumeChange = (trackId: string, val: number) => {
    setIsPaused(false);
    setVolumes((prev) => ({ ...prev, [trackId]: val }));
  };

  const handlePreview5s = (trackId: string, fileName: string) => {
    void triggerHaptic("light");
    if (previewId === trackId) {
      stopPreview();
      return;
    }
    stopPreview();
    const audio = new Audio(assetPath(`/audio/sleep/${fileName}`));
    audio.volume = 0.85;
    audio.loop = false;
    previewAudioRef.current = audio;
    setPreviewId(trackId);
    setPreviewRemaining(5);
    void audio.play().catch(() => {});

    previewIntervalRef.current = setInterval(() => {
      setPreviewRemaining((s) => Math.max(0, s - 1));
    }, 1000);

    previewTimeoutRef.current = setTimeout(() => {
      stopPreview();
    }, 5000);
  };

  const handleApplyPreset = (preset: SleepSoundPreset) => {
    void triggerHaptic("medium");
    stopPreview();
    setIsPaused(false);
    setVolumes({ ...preset.volumes });
  };

  const handleClearAll = () => {
    void triggerHaptic("light");
    stopPreview();
    setVolumes({});
    setIsPaused(false);
    setTimerMinutes(0);
    setTimerSecondsLeft(0);
  };

  const handleSetTimer = (mins: number) => {
    void triggerHaptic("light");
    setTimerMinutes(mins);
    setTimerSecondsLeft(mins * 60);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="sleep-studio-wrap">
      {/* Active Mix Player Banner */}
      <div className="sleep-player-card">
        <div className="sleep-player-top">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <span className="ios-bento-icon-wrap is-moon" style={{ width: 44, height: 44 }}>
              <Moon size={20} />
            </span>
            <div>
              <strong style={{ display: "block", fontSize: "1.02rem", color: "var(--ink-primary)" }}>
                {activeIds.length > 0
                  ? `مزيج النوم النشط (${activeIds.length} ${activeIds.length === 1 ? "صوت" : "أصوات"})`
                  : "اختر صوتاً أو امزج عدة أصوات للنوم العميق"}
              </strong>
              <span style={{ fontSize: "0.8rem", color: "var(--ink-secondary)" }}>
                {timerSecondsLeft > 0
                  ? `مؤقت الإيقاف التلقائي: ${formatTimer(timerSecondsLeft)}`
                  : "20 صوتاً حقيقياً تعمل بدون إنترنت · معاينة 5 ثوانٍ لكل صوت"}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.45rem", alignItems: "center" }}>
            {activeIds.length > 0 && (
              <>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    void triggerHaptic("medium");
                    setIsPaused((v) => !v);
                  }}
                >
                  {isPaused ? <Play size={14} /> : <Pause size={14} />}
                  <span>{isPaused ? "تشغيل" : "إيقاف مؤقت"}</span>
                </button>
                <button
                  type="button"
                  className="ios-reader-icon-btn"
                  onClick={handleClearAll}
                  aria-label="إيقاف جميع الأصوات"
                  title="إيقاف الكل"
                >
                  <RotateCcw size={15} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Sleep Timer Pills */}
        <div className="sleep-timer-row">
          <span className="sleep-timer-label">
            <Timer size={14} /> مؤقت النوم:
          </span>
          <div className="sleep-timer-pills">
            {TIMER_OPTIONS.map((m) => (
              <button
                key={m}
                type="button"
                className={`sleep-mini-pill${timerMinutes === m ? " is-active" : ""}`}
                onClick={() => handleSetTimer(m)}
              >
                {m === 0 ? "مستمر" : `${m} د`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Curated 1-Tap Presets */}
      <section aria-label="خلطات نوم جاهزة">
        <div className="mapp-section-head">
          <h2 className="mapp-section-label">خلطات النوم الجاهزة (دمج تلقائي)</h2>
        </div>
        <div className="sleep-presets-rail">
          {SLEEP_SOUND_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="sleep-preset-chip"
              onClick={() => handleApplyPreset(preset)}
            >
              <Play size={12} fill="currentColor" />
              <span>{preset.nameAr}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Category Filter Pills */}
      <div className="ios-segmented-wrap" role="tablist" aria-label="تصنيفات أصوات النوم">
        <div className="ios-segmented-track">
          {SLEEP_SOUND_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={category === c.id}
              className={`ios-segmented-pill${category === c.id ? " is-active" : ""}`}
              onClick={() => {
                void triggerHaptic("light");
                setCategory(c.id);
              }}
            >
              {c.labelAr}
            </button>
          ))}
        </div>
      </div>

      {/* Native Ad #2 (Middle of Sleep Sounds Studio) */}
      <NativeAdSlot slotKey="page-mid" size="small" />

      {/* 20 Sleep Sound Cards Grid */}
      <div className="sleep-tracks-grid">
        {filteredTracks.map((track) => {
          const vol = volumes[track.id] || 0;
          const isOn = vol > 0.01 && !isPaused;
          const isPreviewing = previewId === track.id;

          return (
            <div key={track.id} className={`sleep-track-card${isOn ? " is-playing" : ""}`}>
              <div className="sleep-track-top">
                <button
                  type="button"
                  className="sleep-track-main-btn"
                  onClick={() => handleToggleTrack(track.id)}
                >
                  <span className="sleep-track-emoji" aria-hidden="true">
                    {track.emoji}
                  </span>
                  <div className="sleep-track-meta">
                    <strong className="sleep-track-title">{track.titleAr}</strong>
                    <span className="sleep-track-sub">{track.subtitleAr}</span>
                  </div>
                </button>

                <div className="sleep-track-controls">
                  <button
                    type="button"
                    className={`sleep-preview-btn${isPreviewing ? " is-active" : ""}`}
                    onClick={() => handlePreview5s(track.id, track.fileName)}
                    title="معاينة سريعة لمدة 5 ثوانٍ"
                  >
                    {isPreviewing ? `${previewRemaining}ث` : "معاينة 5ث"}
                  </button>

                  <button
                    type="button"
                    className={`ios-reader-icon-btn${vol > 0.01 ? " is-active" : ""}`}
                    onClick={() => handleToggleTrack(track.id)}
                    aria-label={vol > 0.01 ? `إيقاف ${track.titleAr}` : `تشغيل ${track.titleAr}`}
                  >
                    {vol > 0.01 ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </button>
                </div>
              </div>

              {vol > 0.01 && (
                <div className="sleep-slider-row">
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={vol}
                    aria-label={`مستوى صوت ${track.titleAr}`}
                    onChange={(e) => handleVolumeChange(track.id, Number(e.target.value))}
                    className="sleep-range"
                  />
                  <span className="sleep-vol-pct">{Math.round(vol * 100)}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
