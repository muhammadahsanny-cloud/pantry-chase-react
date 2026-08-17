import { useRef, useState } from 'react';
import GameCanvas from './components/GameCanvas';
import Hud from './components/Hud';
import Overlay from './components/Overlay';
import SpeedSlider from './components/SpeedSlider';
import Leaderboard from './components/Leaderboard';
import { usePantryChase } from './hooks/usePantryChase';
import './App.css';

export default function App() {
  const canvasRef = useRef(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const {
    phase,
    score,
    total,
    best,
    start,
    difficulty,
    changeDifficulty,
    speed,
    changeSpeed,
    username,
    changeUsername,
    leaderboard,
  } = usePantryChase(canvasRef);

  return (
    <div className="wrap">
      <h1>
        pantry<span>chase</span>
      </h1>
      <Hud score={score} total={total} best={best} />

      <div className="controls-row">
        <SpeedSlider speed={speed} onChange={changeSpeed} />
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
          difficulty={difficulty}
          onChangeDifficulty={changeDifficulty}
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
