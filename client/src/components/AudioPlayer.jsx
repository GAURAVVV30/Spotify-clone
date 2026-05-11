import { useEffect, useRef, useState } from "react";

export default function AudioPlayer({ src, shouldPlay = false, label }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Stop playback when the src changes.
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  }, [src]);

  useEffect(() => {
    if (!shouldPlay || !audioRef.current || !src) return;
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        // Autoplay can fail if the browser blocks it; user can still press Play.
        setIsPlaying(false);
      });
  }, [shouldPlay, src]);

  function toggle() {
    if (!audioRef.current) return;
    if (!isPlaying) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }

  if (!src) return <p>No track selected.</p>;

  return (
    <div className="playerCard">
      <button
        type="button"
        className={`playButton ${isPlaying ? "playButtonActive" : ""}`}
        onClick={toggle}
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
      <div className="playerMeta">
        <div className="playerLabel">{label || "Track"}</div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        style={{ display: "none" }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}
