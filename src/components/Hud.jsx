export default function Hud({ score, total, best }) {
  return (
    <div className="hud">
      <div>
        crumbs <span className="val">{score}</span> / <span className="val">{total}</span>
      </div>
      <div>
        best <span className="val">{best}</span>
      </div>
    </div>
  );
}
