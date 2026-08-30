import { useEffect, useRef, useState } from 'react';

const FADE_OUT_LEAD_S = 1.6; // start fading the title this many seconds before the video ends

export default function Intro({ onDone, muted }) {
  const videoRef = useRef(null);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function handleTimeUpdate() {
      if (video.duration && video.currentTime >= video.duration - FADE_OUT_LEAD_S) {
        setFading(true);
      }
    }

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', onDone);
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', onDone);
    };
  }, [onDone]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;

    function tryPlay() {
      video.muted = muted;
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }

    tryPlay();
    // Browsers block autoplay with sound on a cold page load, so the first
    // attempt above commonly falls back to muted. Rather than staying
    // silent for the rest of the intro, retry unmuted as soon as the user
    // interacts with the page at all (clicking "skip", pressing a key,
    // anything) - by then a real gesture exists and the browser allows it.
    window.addEventListener('pointerdown', tryPlay);
    window.addEventListener('keydown', tryPlay);
    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
  }, [muted]);

  return (
    <div className="intro">
      <video
        ref={videoRef}
        className="intro-video"
        src={`${import.meta.env.BASE_URL}intro.mp4`}
        autoPlay
        playsInline
      />
      <h1 className={`intro-title${fading ? ' fade-out' : ''}`}>
        pantry<span>chase</span>
      </h1>
      <button type="button" className="pill intro-skip" onClick={onDone}>
        skip
      </button>
    </div>
  );
}
