import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, AlertCircle } from 'lucide-react';

interface VoiceMessagePlayerProps {
  audioData?: string;
  duration?: number;
  isVisitor: boolean;
}

export const VoiceMessagePlayer: React.FC<VoiceMessagePlayerProps> = ({
  audioData,
  duration = 0,
  isVisitor
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration || 0);
  const [error, setError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (duration > 0 && !totalDuration) {
      setTotalDuration(duration);
    }
  }, [duration, totalDuration]);

  const togglePlay = () => {
    if (!audioRef.current || !audioData) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setError(true));
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    if (audioRef.current.duration && !isNaN(audioRef.current.duration) && isFinite(audioRef.current.duration)) {
      setTotalDuration(Math.round(audioRef.current.duration));
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const formatTime = (secs: number) => {
    const s = Math.max(0, Math.floor(secs));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const progressPercent = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  if (error || !audioData) {
    return (
      <div className="flex items-center gap-2 text-xs py-1 text-slate-500">
        <AlertCircle className="w-4 h-4 text-amber-500" />
        <span>Voice note unavailable</span>
      </div>
    );
  }

  // Simulated pseudo-random bars for visual waveform representation
  const bars = [40, 70, 30, 90, 60, 45, 80, 55, 95, 65, 35, 85, 50, 75, 40, 60];

  return (
    <div className="flex flex-col gap-1.5 py-1 min-w-[200px] sm:min-w-[230px]">
      <audio
        ref={audioRef}
        src={audioData}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onError={() => setError(true)}
        preload="metadata"
      />

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={togglePlay}
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs transition-transform active:scale-95 ${
            isVisitor
              ? 'bg-white text-[#A9212A] hover:bg-slate-100'
              : 'bg-[#A9212A] text-white hover:bg-[#8E1B22]'
          }`}
          aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ms-0.5" />}
        </button>

        {/* Waveform Visualization Bars */}
        <div className="flex-1 flex items-center gap-0.5 h-6">
          {bars.map((height, i) => {
            const barProgress = (i / bars.length) * 100;
            const isFilled = progressPercent >= barProgress;
            return (
              <span
                key={i}
                style={{ height: `${height}%` }}
                className={`flex-1 rounded-full transition-all duration-150 ${
                  isVisitor
                    ? isFilled
                      ? 'bg-amber-200'
                      : 'bg-white/40'
                    : isFilled
                    ? 'bg-[#A9212A]'
                    : 'bg-slate-300'
                } ${isPlaying && isFilled ? 'scale-y-110' : ''}`}
              />
            );
          })}
        </div>

        <Volume2 className={`w-3.5 h-3.5 shrink-0 ${isVisitor ? 'text-white/80' : 'text-slate-400'}`} />
      </div>

      {/* Progress & Duration Details */}
      <div className="flex items-center justify-between text-[10px] px-1 font-mono">
        <span className={isVisitor ? 'text-white/90' : 'text-slate-600'}>
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={totalDuration || 1}
          value={currentTime}
          onChange={handleSeek}
          className="opacity-0 w-0 h-0 pointer-events-none"
        />
        <span className={isVisitor ? 'text-white/75' : 'text-slate-500'}>
          {formatTime(totalDuration)}
        </span>
      </div>
    </div>
  );
};
