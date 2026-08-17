import { SPEED_MIN, SPEED_MAX, SPEED_STEP } from '../game/constants';

export default function SpeedSlider({ speed, onChange }) {
  return (
    <div className="speed">
      <label htmlFor="speed-slider">speed</label>
      <input
        id="speed-slider"
        type="range"
        min={SPEED_MIN}
        max={SPEED_MAX}
        step={SPEED_STEP}
        value={speed}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="val">{speed.toFixed(1)}x</span>
    </div>
  );
}
