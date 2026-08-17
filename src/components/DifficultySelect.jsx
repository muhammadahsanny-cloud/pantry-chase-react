import { DIFFICULTIES } from '../game/constants';

export default function DifficultySelect({ difficulty, onChange, disabled }) {
  return (
    <div className="difficulty">
      {Object.values(DIFFICULTIES).map((d) => (
        <button
          key={d.key}
          type="button"
          className={`pill${difficulty === d.key ? ' active' : ''}`}
          disabled={disabled}
          onClick={() => onChange(d.key)}
        >
          {d.label}
        </button>
      ))}
    </div>
  );
}
