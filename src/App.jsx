import { useEffect, useRef, useState } from 'react';
import GameCanvas from './components/GameCanvas';
import Hud from './components/Hud';
import Overlay from './components/Overlay';
import Leaderboard from './components/Leaderboard';
import Intro from './components/Intro';
import MuteToggle from './components/MuteToggle';
import { usePantryChase } from './hooks/usePantryChase';
import { isSoundMuted, toggleSoundMuted } from './game/sound';
import './App.css';

const STEPS = ['map', 'name', 'settings'];

export default function App() {
  const canvasRef = useRef(null);
  const [showIntro, setShowIntro] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [step, setStep] = useState('map');
  const [muted, setMuted] = useState(() => isSoundMuted());
  const handleToggleMute = () => setMuted(toggleSoundMuted());
  const {
    phase,
    score,
    total,
    best,
    start,
    map,
    changeMap,
    difficulty,
    changeDifficulty,
    speed,
    changeSpeed,
    username,
    changeUsername,
    leaderboard,
  } = usePantryChase(canvasRef);

  useEffect(() => {
    if (phase !== 'playing') setStep('map');
  }, [phase]);

  const goNext = () => setStep((s) => STEPS[Math.min(STEPS.indexOf(s) + 1, STEPS.length - 1)]);
  const goPrev = () => setStep((s) => STEPS[Math.max(STEPS.indexOf(s) - 1, 0)]);

  if (showIntro) {
    return (
      <>
        <MuteToggle muted={muted} onToggle={handleToggleMute} />
        <Intro onDone={() => setShowIntro(false)} muted={muted} />
      </>
    );
  }

  return (
    <div className="wrap">
      <MuteToggle muted={muted} onToggle={handleToggleMute} />
      <h1>
        pantry<span>chase</span>
      </h1>
      <Hud score={score} total={total} best={best} />

      <div className="controls-row">
        <button type="button" className="pill" onClick={() => setShowLeaderboard(true)}>
          leaderboard
        </button>
      </div>

      <div className="frame">
        <GameCanvas canvasRef={canvasRef} />
        <Overlay
          phase={phase}
          score={score}
          total={total}
          onStart={start}
          step={step}
          onNextStep={goNext}
          onPrevStep={goPrev}
          map={map}
          onChangeMap={changeMap}
          difficulty={difficulty}
          onChangeDifficulty={changeDifficulty}
          speed={speed}
          onChangeSpeed={changeSpeed}
          username={username}
          onChangeUsername={changeUsername}
        />
      </div>

      <div className="hint">
        move with <kbd>&uarr;</kbd>
        <kbd>&darr;</kbd>
        <kbd>&larr;</kbd>
        <kbd>&rarr;</kbd> or <kbd>WASD</kbd>
      </div>

      {showLeaderboard && (
        <Leaderboard leaderboard={leaderboard} onClose={() => setShowLeaderboard(false)} />
      )}
    </div>
  );
}
