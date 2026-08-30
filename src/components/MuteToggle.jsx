export default function MuteToggle({ muted, onToggle }) {
  return (
    <button
      type="button"
      className="mute-toggle"
      onClick={onToggle}
      aria-label={muted ? 'Unmute sound' : 'Mute sound'}
      title={muted ? 'Unmute sound' : 'Mute sound'}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <polygon points="4 9 8 9 13 4 13 20 8 15 4 15 4 9" fill="currentColor" />
        {muted ? (
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="17" y1="9" x2="23" y2="15" />
            <line x1="23" y1="9" x2="17" y2="15" />
          </g>
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M17 8a5 5 0 0 1 0 8" />
            <path d="M19.5 5.5a9 9 0 0 1 0 13" />
          </g>
        )}
      </svg>
    </button>
  );
}
