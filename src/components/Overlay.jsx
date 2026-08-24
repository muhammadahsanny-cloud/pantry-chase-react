import DifficultySelect from './DifficultySelect';
import MapSelect from './MapSelect';
import SpeedSlider from './SpeedSlider';

const COPY = {
  idle: {
    title: 'the pantry awaits',
    sub: 'grab every crumb before the cat catches you.',
    btn: 'start',
  },
  won: {
    title: 'cleared!',
    btn: 'play again',
  },
  lost: {
    title: 'caught!',
    btn: 'try again',
  },
};

export default function Overlay({
  phase,
  score,
  total,
  onStart,
  step,
  onNextStep,
  onPrevStep,
  map,
  onChangeMap,
  difficulty,
  onChangeDifficulty,
  speed,
  onChangeSpeed,
  username,
  onChangeUsername,
}) {
  if (phase === 'playing') return null;

  const copy = COPY[phase] ?? COPY.idle;
  const sub =
    phase === 'won'
      ? `you grabbed all ${total} crumbs and stayed uneaten. play again?`
      : phase === 'lost'
        ? `you grabbed ${score} of ${total} crumbs before the cat got you.`
        : copy.sub;

  return (
    <div className="overlay show">
      <h2>{copy.title}</h2>
      <p>{sub}</p>

      {step === 'map' && (
        <>
          <MapSelect map={map} onChange={onChangeMap} />
          <button className="btn" onClick={onNextStep}>
            next
          </button>
        </>
      )}

      {step === 'name' && (
        <>
          <input
            className="name-input"
            type="text"
            maxLength={16}
            placeholder="your name"
            value={username}
            onChange={(e) => onChangeUsername(e.target.value)}
            autoFocus
          />
          <div className="wizard-nav">
            <button type="button" className="pill" onClick={onPrevStep}>
              back
            </button>
            <button className="btn" onClick={onNextStep}>
              next
            </button>
          </div>
        </>
      )}

      {step === 'settings' && (
        <>
          <DifficultySelect difficulty={difficulty} onChange={onChangeDifficulty} />
          <SpeedSlider speed={speed} onChange={onChangeSpeed} />
          <div className="wizard-nav">
            <button type="button" className="pill" onClick={onPrevStep}>
              back
            </button>
            <button className="btn" onClick={onStart}>
              {copy.btn}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
