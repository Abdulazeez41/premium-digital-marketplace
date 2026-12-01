"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Headphones,
  Flame,
  Clock,
  Waves,
  CloudRain,
  Radio,
  CheckCircle2,
} from "lucide-react";
import { focusAudio } from "./focus-audio";

type FocusModePreset = "pomodoro" | "deepwork" | "sprint";
type SoundPreset = "binaural" | "rain" | "drone" | "silent";

interface AmbientFocusModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseTitle?: string;
}

export function AmbientFocusModal({
  isOpen,
  onClose,
  courseTitle,
}: AmbientFocusModalProps) {
  const [mode, setMode] = useState<FocusModePreset>("pomodoro");
  const [soundPreset, setSoundPreset] = useState<SoundPreset>("binaural");
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const durationMap: Record<
    FocusModePreset,
    { focus: number; break: number; label: string }
  > = {
    pomodoro: { focus: 25 * 60, break: 5 * 60, label: "Pomodoro (25m / 5m)" },
    deepwork: { focus: 50 * 60, break: 10 * 60, label: "Deep Work (50m / 10m)" },
    sprint: { focus: 15 * 60, break: 3 * 60, label: "Sprint (15m / 3m)" },
  };

  const [isBreak, setIsBreak] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(durationMap[mode].focus);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleModeChange = (newMode: FocusModePreset) => {
    setMode(newMode);
    setIsBreak(false);
    setTimeLeft(durationMap[newMode].focus);
    setIsRunning(false);
    focusAudio.stop();
  };

  const handleSoundChange = (preset: SoundPreset) => {
    setSoundPreset(preset);
    if (!isRunning) return;

    if (preset === "binaural") focusAudio.playBinauralAlpha();
    else if (preset === "rain") focusAudio.playPinkRain();
    else if (preset === "drone") focusAudio.playWarmDrone();
    else focusAudio.stop();
  };

  const toggleTimer = () => {
    if (isRunning) {
      setIsRunning(false);
      focusAudio.stop();
    } else {
      setIsRunning(true);
      if (soundPreset === "binaural") focusAudio.playBinauralAlpha();
      else if (soundPreset === "rain") focusAudio.playPinkRain();
      else if (soundPreset === "drone") focusAudio.playWarmDrone();
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    focusAudio.stop();
    setTimeLeft(isBreak ? durationMap[mode].break : durationMap[mode].focus);
  };

  // Timer Tick Interval
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer Finished
            focusAudio.stop();
            const nextBreak = !isBreak;
            setIsBreak(nextBreak);
            setIsRunning(false);
            return nextBreak
              ? durationMap[mode].break
              : durationMap[mode].focus;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, isBreak, mode]);

  useEffect(() => {
    if (!isOpen) {
      focusAudio.stop();
    }
  }, [isOpen]);

  const formatMinutes = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-lg w-full text-white shadow-2xl p-6 sm:p-8 flex flex-col relative">
        <button
          type="button"
          onClick={() => {
            setIsRunning(false);
            focusAudio.stop();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 text-xs font-bold text-rose-400 uppercase tracking-widest mb-1">
          <Sparkles className="w-4 h-4" />
          <span>Ambient Focus Studio</span>
        </div>
        <h3 className="text-xl font-bold tracking-tight">
          {courseTitle ? `Focus on ${courseTitle}` : "Distraction-Free Deep Study"}
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Synthesized Alpha binaural waves and Pomodoro timing to boost lesson retention.
        </p>

        {/* Mode Selector */}
        <div className="grid grid-cols-3 gap-2 mt-6 p-1.5 bg-slate-800/80 rounded-2xl border border-white/5">
          {(["pomodoro", "deepwork", "sprint"] as FocusModePreset[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleModeChange(m)}
              className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === m
                  ? "bg-[#7A1F2B] text-white shadow-md shadow-rose-950/50"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {m === "pomodoro" ? "Pomodoro" : m === "deepwork" ? "Deep Work" : "Sprint"}
            </button>
          ))}
        </div>

        {/* Central Timer Display */}
        <div className="my-8 flex flex-col items-center justify-center">
          <div className="relative w-48 h-48 rounded-full border-4 border-white/10 flex flex-col items-center justify-center bg-slate-950/50 shadow-inner">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              {isBreak ? "Break Time" : "Focus Sprint"}
            </span>
            <span className="text-5xl font-mono font-extrabold tracking-tight text-white">
              {formatMinutes(timeLeft)}
            </span>
            {isRunning && (
              <span className="inline-flex items-center space-x-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Active</span>
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4 mt-6">
            <button
              type="button"
              onClick={toggleTimer}
              className={`inline-flex items-center space-x-2 px-6 py-3 rounded-2xl text-sm font-bold shadow-lg transition-all cursor-pointer ${
                isRunning
                  ? "bg-amber-500 hover:bg-amber-600 text-white"
                  : "bg-[#7A1F2B] hover:bg-[#621822] text-white hover:scale-105 active:scale-95"
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  <span>Pause Timer</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                  <span>Start Session</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetTimer}
              aria-label="Reset timer"
              className="p-3 text-slate-400 hover:text-white rounded-2xl hover:bg-white/10 transition-colors cursor-pointer"
              title="Reset timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sound Preset Controls */}
        <div className="border-t border-white/10 pt-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 mb-3">
            <span>Procedural Soundscape</span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => {
                  const newMuted = !isMuted;
                  setIsMuted(newMuted);
                  focusAudio.setVolume(newMuted ? 0 : volume);
                }}
                className="text-slate-400 hover:text-white"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-rose-400" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  setIsMuted(false);
                  focusAudio.setVolume(val);
                }}
                aria-label="Soundscape volume"
                className="w-20 accent-[#7A1F2B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { id: "binaural", label: "Alpha Waves", icon: Waves },
              { id: "rain", label: "Pink Rain", icon: CloudRain },
              { id: "drone", label: "Lo-Fi Drone", icon: Radio },
              { id: "silent", label: "Silent", icon: VolumeX },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSoundChange(p.id as SoundPreset)}
                  className={`p-2.5 rounded-xl border flex flex-col items-center text-center transition-all cursor-pointer ${
                    soundPreset === p.id
                      ? "bg-white/10 border-rose-500/80 text-white font-semibold"
                      : "bg-white/5 border-transparent text-slate-400 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span className="text-[11px] truncate w-full">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
