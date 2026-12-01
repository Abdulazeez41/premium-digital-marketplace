"use client";

import React, { useState, useRef } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  RotateCw,
  ExternalLink,
  Film,
  Music,
  Tv,
} from "lucide-react";

interface UniversalMediaPlayerProps {
  mediaUrl?: string;
  title: string;
  posterUrl?: string;
  durationMinutes?: number;
  onEnded?: () => void;
  onProgress?: (seconds: number) => void;
}

function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|\?v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function getVimeoId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:vimeo)\.com\/(?:channels\/(?:\w+\/)?|groups\/[^/]*\/videos\/|album\/(?:\d+\/)?video\/|video\/|)(\d+)(?:$|\/|\?)/,
  );
  return match ? match[1] : null;
}

function isAudioUrl(url: string): boolean {
  if (!url) return false;
  return /\.(mp3|wav|ogg|m4a|aac)(\?.*)?$/i.test(url);
}

export function UniversalMediaPlayer({
  mediaUrl,
  title,
  posterUrl,
  durationMinutes,
  onEnded,
  onProgress,
}: UniversalMediaPlayerProps) {
  const effectiveUrl = mediaUrl?.trim() || "";
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(
    durationMinutes ? durationMinutes * 60 : 0,
  );
  const [volume, setVolume] = useState<number>(0.9);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const youtubeId = getYouTubeId(effectiveUrl);
  const vimeoId = getVimeoId(effectiveUrl);
  const isAudio = isAudioUrl(effectiveUrl);
  const isIframeEmbed = youtubeId !== null || vimeoId !== null;

  const formatTime = (timeInSec: number): string => {
    if (isNaN(timeInSec) || timeInSec < 0) return "00:00";
    const hours = Math.floor(timeInSec / 3600);
    const minutes = Math.floor((timeInSec % 3600) / 60);
    const seconds = Math.floor(timeInSec % 60);

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  const togglePlay = () => {
    if (isAudio) {
      if (!audioRef.current) return;
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => {});
      }
    } else {
      if (!videoRef.current) return;
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const handleTimeUpdate = () => {
    const media = isAudio ? audioRef.current : videoRef.current;
    if (media) {
      setCurrentTime(media.currentTime);
      onProgress?.(media.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    const media = isAudio ? audioRef.current : videoRef.current;
    if (
      media &&
      media.duration &&
      !isNaN(media.duration) &&
      media.duration !== Infinity
    ) {
      setDuration(media.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seekTime = parseFloat(e.target.value);
    setCurrentTime(seekTime);
    const media = isAudio ? audioRef.current : videoRef.current;
    if (media) {
      media.currentTime = seekTime;
    }
  };

  const skipSeconds = (seconds: number) => {
    const media = isAudio ? audioRef.current : videoRef.current;
    if (media) {
      const newTime = Math.min(
        Math.max(media.currentTime + seconds, 0),
        duration || 9999,
      );
      media.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    setIsMuted(newVol === 0);
    const media = isAudio ? audioRef.current : videoRef.current;
    if (media) {
      media.volume = newVol;
      media.muted = newVol === 0;
    }
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    const media = isAudio ? audioRef.current : videoRef.current;
    if (media) {
      media.muted = newMuted;
      if (!newMuted && volume === 0) {
        setVolume(0.5);
        media.volume = 0.5;
      }
    }
  };

  const handlePlaybackRateChange = (rate: number) => {
    setPlaybackRate(rate);
    setShowSpeedMenu(false);
    const media = isAudio ? audioRef.current : videoRef.current;
    if (media) {
      media.playbackRate = rate;
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(() => {});
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch(() => {});
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
        setShowSpeedMenu(false);
      }
    }, 2800);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative w-full rounded-2xl overflow-hidden bg-slate-950 text-white shadow-xl transition-all ${
        isFullscreen ? "h-screen rounded-none" : "aspect-video"
      } flex items-center justify-center group`}
    >
      {/* 1. YouTube Iframe Embed */}
      {youtubeId ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=0&rel=0&modestbranding=1&enablejsapi=1`}
          title={title}
          className="w-full h-full border-0 absolute inset-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : vimeoId ? (
        /* 2. Vimeo Iframe Embed */
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?title=0&byline=0&portrait=0`}
          title={title}
          className="w-full h-full border-0 absolute inset-0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : isAudio ? (
        /* 3. Audio Player Mode */
        <div className="flex flex-col items-center justify-center p-8 space-y-6 text-center w-full max-w-lg z-10">
          <audio
            ref={audioRef}
            src={effectiveUrl}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => {
              setIsPlaying(false);
              onEnded?.();
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#7A1F2B] to-[#9E2A3B] flex items-center justify-center shadow-lg shadow-rose-950/40 animate-pulse">
            <Music className="w-12 h-12 text-white" />
          </div>
          <div>
            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-semibold uppercase tracking-wider">
              Audio Lecture
            </span>
            <h4 className="text-xl font-bold mt-2 text-white line-clamp-1">
              {title}
            </h4>
          </div>
        </div>
      ) : effectiveUrl ? (
        /* 4. Native Video Player */
        <video
          ref={videoRef}
          src={effectiveUrl}
          poster={posterUrl}
          playsInline
          className="w-full h-full object-contain cursor-pointer"
          onClick={togglePlay}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => {
            setIsPlaying(false);
            onEnded?.();
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      ) : (
        /* Empty / Placeholder State */
        <div className="flex flex-col items-center justify-center text-center p-8 text-slate-400">
          <Film className="w-12 h-12 mb-3 text-slate-600" />
          <p className="text-sm font-medium">No video source attached to this lesson.</p>
        </div>
      )}

      {/* Overlay Custom Controls for Native Video / Audio */}
      {!isIframeEmbed && effectiveUrl && (
        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30 flex flex-col justify-between p-4 sm:p-6 transition-opacity duration-300 pointer-events-none ${
            showControls || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Top Bar with Title */}
          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center space-x-2">
              <span className="p-1 rounded-md bg-white/20 text-white backdrop-blur-sm">
                <Tv className="w-4 h-4" />
              </span>
              <h4 className="text-xs sm:text-sm font-semibold tracking-wide truncate max-w-sm sm:max-w-md drop-shadow">
                {title}
              </h4>
            </div>

            {effectiveUrl.startsWith("http") && (
              <a
                href={effectiveUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-lg bg-black/40 hover:bg-white/20 text-white/80 hover:text-white transition-all text-xs flex items-center space-x-1"
                title="Open stream in external player"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Center Large Play/Pause Button */}
          <div className="flex items-center justify-center pointer-events-auto">
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Play video"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#7A1F2B]/90 hover:bg-[#7A1F2B] text-white flex items-center justify-center shadow-2xl backdrop-blur-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-white" />
              </button>
            )}
          </div>

          {/* Bottom Bar: Timeline, Actions & Audio */}
          <div className="space-y-2 pointer-events-auto">
            {/* Scrubber Progress Bar */}
            <div className="flex items-center space-x-3 text-xs font-mono">
              <span className="text-slate-300 min-w-[44px]">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.5}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Seek video position"
                className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#7A1F2B] hover:h-2 transition-all"
              />
              <span className="text-slate-400 min-w-[44px]">
                {formatTime(duration)}
              </span>
            </div>

            {/* Bottom Controls Row */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-white" />
                  ) : (
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => skipSeconds(-10)}
                  aria-label="Rewind 10 seconds"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Rewind 10s"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => skipSeconds(10)}
                  aria-label="Forward 10 seconds"
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Forward 10s"
                >
                  <RotateCw className="w-4 h-4" />
                </button>

                {/* Volume Slider */}
                <div className="flex items-center space-x-1.5 pl-1">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    {isMuted || volume === 0 ? (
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
                    onChange={handleVolumeChange}
                    aria-label="Adjust volume"
                    className="w-16 sm:w-20 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#7A1F2B]"
                  />
                </div>
              </div>

              {/* Right Side Options: Speed & Fullscreen */}
              <div className="flex items-center space-x-2 relative">
                {/* Playback Speed Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    aria-label="Adjust playback speed"
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {playbackRate}x
                  </button>

                  {showSpeedMenu && (
                    <div className="absolute bottom-10 right-0 bg-slate-900 border border-white/20 rounded-xl shadow-2xl p-1.5 flex flex-col space-y-1 z-30 min-w-[70px]">
                      {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handlePlaybackRateChange(r)}
                          className={`px-3 py-1 text-xs rounded-lg text-left transition-colors cursor-pointer ${
                            playbackRate === r
                              ? "bg-[#7A1F2B] text-white font-bold"
                              : "text-slate-300 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {r}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Fullscreen Button */}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
