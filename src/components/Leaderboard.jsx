import { topScores, topTimes, formatTime } from '../game/leaderboard';

export default function Leaderboard({ leaderboard, onClose }) {
  const scores = topScores(leaderboard, 5);
  const times = topTimes(leaderboard, 5);

  return (
    <div className="leaderboard-backdrop" onClick={onClose}>
      <div className="leaderboard" onClick={(e) => e.stopPropagation()}>
        <div className="leaderboard-head">
          <h2>leaderboard</h2>
          <button type="button" className="close" onClick={onClose} aria-label="Close leaderboard">
            &times;
          </button>
        </div>

        <div className="leaderboard-cols">
          <div>
            <h3>top scores</h3>
            {scores.length === 0 ? (
              <p className="empty">no games played yet</p>
            ) : (
              <ol>
                {scores.map((e, i) => (
                  <li key={i}>
                    <span className="name">{e.name}</span>
                    <span className="meta">
                      {e.score}/{e.total} · {e.difficulty} · {e.map ?? 'pantry'}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div>
            <h3>fastest clears</h3>
            {times.length === 0 ? (
              <p className="empty">no cleared runs yet</p>
            ) : (
              <ol>
                {times.map((e, i) => (
                  <li key={i}>
                    <span className="name">{e.name}</span>
                    <span className="meta">
                      {formatTime(e.timeMs)} · {e.difficulty} · {e.map ?? 'pantry'}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
