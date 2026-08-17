const COPY = {
  idle: {
    title: 'the pantry awaits',
    sub: 'grab every crumb before the cat catches you.',
    btn: 'start',
  },
  won: {
    title: 'pantry cleared!',
    btn: 'play again',
  },
  lost: {
    title: 'caught!',
    btn: 'try again',
  },
};

export default function Overlay({ phase, score, total, onStart }) {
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
      <button className="btn" onClick={onStart}>
        {copy.btn}
      </button>
    </div>
  );
}
