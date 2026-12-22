import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

type AudioPlayerProps = {
  src: string;
  /** Durasi dalam detik, tampil sebelum filenya dimuat. */
  duration?: number;
};

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Pemutar pesan suara. */
export const AudioPlayer = ({ src, duration: initialDuration = 0 }: AudioPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration);
  const [hasError, setHasError] = useState(false);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      return;
    }
    setHasError(false);
    audio.play().catch((error: unknown) => {
      // Dijeda sebelum sempat mulai bukan kegagalan
      if (!(error instanceof DOMException && error.name === "AbortError")) setHasError(true);
    });
  };

  return (
    <div className="px-4 py-3">
      <div className="flex w-60 max-w-full items-center gap-3">
        <button
          type="button"
          aria-label={isPlaying ? "Jeda pesan suara" : "Putar pesan suara"}
          onClick={toggle}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-current"
        >
          {/* Warnanya kebalikan dari teks gelembung */}
          <span className="text-white group-data-[direction=outgoing]/bubble:text-digital-blue-600 dark:text-gray-900">
            {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          </span>
        </button>
        <input
          type="range"
          aria-label="Posisi pesan suara"
          aria-valuetext={`${formatTime(currentTime)} dari ${formatTime(duration)}`}
          min={0}
          max={duration || 1}
          step={0.1}
          value={currentTime}
          onChange={(event) => {
            const time = Number(event.target.value);
            setCurrentTime(time);
            if (audioRef.current) audioRef.current.currentTime = time;
          }}
          className="h-1 min-w-0 flex-1 cursor-pointer accent-current"
        />
        <span className="w-8 shrink-0 text-right text-xs tabular-nums">
          {formatTime(isPlaying || currentTime > 0 ? currentTime : duration)}
        </span>
      </div>
      {hasError && (
        <p role="alert" className="mt-2 text-xs">
          Pesan suara tidak bisa diputar.
        </p>
      )}
      {/* Pesan suara tidak punya teks terjemahan */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setCurrentTime(0)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          if (Number.isFinite(event.currentTarget.duration)) setDuration(event.currentTarget.duration);
        }}
      />
    </div>
  );
};
