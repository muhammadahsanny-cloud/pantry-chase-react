import { useEffect, useRef, useState } from 'react';

const FADE_OUT_LEAD_S = 1.6; // start fading the title this many seconds before the video ends

export default function Intro({ onDone }) {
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

  return (
    <div className="intro">
      <video
        ref={videoRef}
        className="intro-video"
        src={`${import.meta.env.BASE_URL}intro.mp4`}
        autoPlay
        muted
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
