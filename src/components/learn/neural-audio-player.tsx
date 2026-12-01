"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Headphones,
  Sliders,
  X,
} from "lucide-react";

interface NeuralAudioPlayerProps {
  lessonTitle: string;
  courseTitle?: string;
  content: string;
}

export function NeuralAudioPlayer({
  lessonTitle,
  courseTitle,
  content,
}: NeuralAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [currentSentence, setCurrentSentence] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Clean Markdown & HTML formatting characters for speech synthesis
  const cleanContent = content
    .replace(/[#*`_~>[\]()\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      Promise.resolve().then(() => setIsSupported(false));
      return;
    }

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        const naturalVoice = availableVoices.find(
          (v) =>
            (v.name.includes("Natural") ||
              v.name.includes("Neural") ||
              v.name.includes("Google") ||
              v.name.includes("Premium") ||
              v.name.includes("Samantha")) &&
            v.lang.startsWith("en"),
        );
        const fallbackVoice = availableVoices.find((v) =>
          v.lang.startsWith("en"),
        );
        const chosen = naturalVoice || fallbackVoice || availableVoices[0];
        if (chosen) {
          setSelectedVoice(chosen.name);
        }
      }
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedVoice]);

  const handleStart = () => {
    if (!isSupported || !cleanContent) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(cleanContent);
    utterance.rate = rate;
    utterance.pitch = pitch;

    if (selectedVoice) {
      const voiceObj = voices.find((v) => v.name === selectedVoice);
      if (voiceObj) utterance.voice = voiceObj;
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onpause = () => {
      setIsPaused(true);
      setIsPlaying(false);
    };

    utterance.onresume = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentence("");
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onboundary = (e) => {
      if (e.name === "sentence" || e.name === "word") {
        const charIdx = e.charIndex;
        const snippet = cleanContent.slice(charIdx, charIdx + 80);
        setCurrentSentence(snippet.split(/[.?!]/)[0] || snippet);
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleStop = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentSentence("");
  };

  if (!isSupported || !cleanContent) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7A1F2B] to-[#9E2A3B] flex items-center justify-center text-white shadow-xs">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-[#7A1F2B] uppercase tracking-wider">
                Audio Reader
              </span>
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-medium">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Text-to-Speech</span>
              </span>
            </div>
            <h4 className="text-sm font-semibold text-slate-900 mt-0.5">
              Listen to lesson lecture notes
            </h4>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          {isPlaying ? (
            <button
              type="button"
              onClick={handlePause}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#7A1F2B] hover:bg-[#621822] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{isPaused ? "Resume" : "Play Speech"}</span>
            </button>
          )}

          {(isPlaying || isPaused) && (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Reset speech"
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              title="Reset speech"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label="Toggle speech settings"
            className="p-1.5 text-slate-500 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            title="Speech Settings"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Sentence Subtitle Preview */}
      {currentSentence && isPlaying && (
        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 italic">
          &ldquo;{currentSentence}...&rdquo;
        </div>
      )}

      {/* Expanded Voice Controls */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-medium text-slate-600 mb-1">
              Playback Speed: {rate}x
            </label>
            <input
              type="range"
              min={0.75}
              max={1.75}
              step={0.25}
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              aria-label="Speech playback speed"
              className="w-full accent-[#7A1F2B]"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">
              Voice Tone Pitch: {pitch}
            </label>
            <input
              type="range"
              min={0.8}
              max={1.3}
              step={0.1}
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              aria-label="Voice tone pitch"
              className="w-full accent-[#7A1F2B]"
            />
          </div>

          {voices.length > 0 && (
            <div>
              <label className="block font-medium text-slate-600 mb-1">
                Synthesizer Voice
              </label>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-xs"
              >
                {voices
                  .filter((v) => v.lang.startsWith("en"))
                  .slice(0, 10)
                  .map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name.slice(0, 24)}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
