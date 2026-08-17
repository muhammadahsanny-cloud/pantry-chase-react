import { useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import Hud from './components/Hud';
import Overlay from './components/Overlay';
import { usePantryChase } from './hooks/usePantryChase';
import './App.css';

export default function App() {
  const canvasRef = useRef(null);
  const { phase, score, total, best, start } = usePantryChase(canvasRef);

  return (
    <div className="wrap">
      <h1>
        pantry<span>chase</span>
      </h1>
      <Hud score={score} total={total} best={best} />
      <div className="frame">
        <GameCanvas canvasRef={canvasRef} />
        <Overlay phase={phase} score={score} total={total} onStart={start} />
      </div>
      <div className="hint">
        move with <kbd>&uarr;</kbd>
        <kbd>&darr;</kbd>
        <kbd>&larr;</kbd>
        <kbd>&rarr;</kbd> or <kbd>WASD</kbd>
      </div>
    </div>
  );
}
