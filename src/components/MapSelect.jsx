import { MAP_DEFS } from '../game/maps';

export default function MapSelect({ map, onChange }) {
  return (
    <div className="map-select">
      {Object.values(MAP_DEFS).map((m) => (
        <button
          key={m.key}
          type="button"
          className={`map-card${map === m.key ? ' active' : ''}`}
          onClick={() => onChange(m.key)}
        >
          <span className="map-card-label">{m.label}</span>
          <span className="map-card-blurb">{m.blurb}</span>
        </button>
      ))}
    </div>
  );
}
