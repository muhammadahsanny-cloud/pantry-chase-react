import { COLS, ROWS, CELL, COLORS } from './constants';

function cellRectPx(x1, y1, x2, y2) {
  return {
    x: x1 * CELL,
    y: y1 * CELL,
    w: (x2 - x1 + 1) * CELL,
    h: (y2 - y1 + 1) * CELL,
  };
}

function drawFloor(ctx, map) {
  const zones = map?.floor?.zones;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const zone = zones?.find((z) => c >= z.x1 && c <= z.x2 && r >= z.y1 && r <= z.y2);
      ctx.fillStyle = zone
        ? (r + c) % 2 === 0
          ? zone.colorA
          : zone.colorB
        : (r + c) % 2 === 0
          ? COLORS.tileA
          : COLORS.tileB;
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
  }
}

function decorAt(map, r, c) {
  return map?.decor?.find((d) => c >= d.x1 && c <= d.x2 && r >= d.y1 && r <= d.y2) ?? null;
}

function drawCabinet(ctx, x, y, w, h) {
  ctx.fillStyle = '#f5f1e8';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c9c0a9';
  ctx.lineWidth = 2;
  const doors = Math.max(1, Math.round(w / CELL));
  for (let i = 0; i < doors; i++) {
    const dx = x + (i * w) / doors;
    const dw = w / doors;
    ctx.strokeRect(dx + 3, y + 3, dw - 6, h - 6);
    ctx.fillStyle = '#8a7f66';
    ctx.fillRect(dx + dw - 8, y + h / 2 - 2, 4, 4);
  }
}

function drawTV(ctx, x, y, w, h) {
  ctx.strokeStyle = '#2f2a22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h * 0.35);
  ctx.lineTo(x + w * 0.3, y + 2);
  ctx.moveTo(x + w / 2, y + h * 0.35);
  ctx.lineTo(x + w * 0.7, y + 2);
  ctx.stroke();

  ctx.fillStyle = '#4a4238';
  ctx.fillRect(x + 4, y + h * 0.35, w - 8, h * 0.6);
  ctx.fillStyle = '#8fd3d8';
  ctx.fillRect(x + 8, y + h * 0.42, w - 16, h * 0.42);
}

function drawSofa(ctx, x, y, w, h) {
  ctx.fillStyle = '#9c4830';
  ctx.fillRect(x + 2, y + h * 0.08, w - 4, h * 0.32);
  ctx.fillStyle = '#b5563c';
  ctx.fillRect(x + 2, y + h * 0.35, w - 4, h * 0.6);
  ctx.fillStyle = '#8a3e29';
  ctx.fillRect(x, y + h * 0.4, 6, h * 0.5);
  ctx.fillRect(x + w - 6, y + h * 0.4, 6, h * 0.5);
}

function drawDivider(ctx, x, y, w, h) {
  ctx.fillStyle = '#d9cdb8';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#b9ac93';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function drawTree(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(cx - w * 0.18, cy - h * 0.05, w * 0.36, h * 0.75);
  ctx.fillStyle = '#3f7d3a';
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.35, w * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d8f47';
  ctx.beginPath();
  ctx.arc(cx - w * 0.35, cy - h * 0.55, w * 0.5, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.4, cy - h * 0.5, w * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawBush(ctx, x, y, w, h) {
  ctx.fillStyle = '#4d8f47';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a6e37';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawDoghouse(ctx, x, y, w, h) {
  const bodyY = y + h * 0.4;
  ctx.fillStyle = '#f3ead9';
  ctx.fillRect(x + 2, bodyY, w - 4, h * 0.58);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(x - 2, bodyY + 2);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w + 2, bodyY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a1c05';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.82, w * 0.22, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
}

const DECOR_DRAWERS = {
  cabinet: drawCabinet,
  tv: drawTV,
  sofa: drawSofa,
  divider: drawDivider,
  tree: drawTree,
  bush: drawBush,
  doghouse: drawDoghouse,
};

function drawWalls(ctx, walls, map) {
  const drawn = new Set();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!walls[r][c]) continue;
      const decor = decorAt(map, r, c);
      if (decor) {
        const id = `${decor.type}:${decor.x1},${decor.y1}`;
        if (drawn.has(id)) continue;
        drawn.add(id);
        const { x, y, w, h } = cellRectPx(decor.x1, decor.y1, decor.x2, decor.y2);
        DECOR_DRAWERS[decor.type]?.(ctx, x, y, w, h);
        continue;
      }
      ctx.fillStyle = COLORS.wall;
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
      ctx.strokeStyle = COLORS.wallEdge;
      ctx.lineWidth = 2;
      ctx.strokeRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
    }
  }
}

function drawDots(ctx, dots) {
  ctx.fillStyle = COLORS.crumb;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (dots[r][c]) {
        const cx = c * CELL + CELL / 2;
        const cy = r * CELL + CELL / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawMouse(ctx, mouse) {
  ctx.save();
  ctx.translate(mouse.pos.x, mouse.pos.y);
  ctx.rotate(mouse.angle);

  ctx.strokeStyle = COLORS.mouse;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.quadraticCurveTo(-15, -5, -19, -1);
  ctx.stroke();

  ctx.fillStyle = COLORS.mouse;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(-2, -9, 4, 0, Math.PI * 2);
  ctx.arc(6, -7, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.mousePink;
  ctx.beginPath();
  ctx.arc(-2, -9, 2, 0, Math.PI * 2);
  ctx.arc(6, -7, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(9, 1, 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a1c05';
  ctx.beginPath();
  ctx.arc(2, -2, 1.3, 0, Math.PI * 2);
  ctx.arc(6, 0, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCat(ctx, cat) {
  ctx.save();
  ctx.translate(cat.pos.x, cat.pos.y);
  ctx.rotate(cat.angle);

  ctx.fillStyle = COLORS.cat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-2, -9);
  ctx.lineTo(3, -16);
  ctx.lineTo(6, -9);
  ctx.closePath();
  ctx.moveTo(6, -8);
  ctx.lineTo(13, -13);
  ctx.lineTo(11, -6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = COLORS.catBelly;
  ctx.beginPath();
  ctx.ellipse(2, 3, 6, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = COLORS.catDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(9, -2);
  ctx.lineTo(15, -4);
  ctx.moveTo(9, 1);
  ctx.lineTo(15, 2);
  ctx.moveTo(9, 4);
  ctx.lineTo(14, 7);
  ctx.stroke();

  ctx.fillStyle = '#2a1c05';
  ctx.beginPath();
  ctx.arc(4, -2, 1.4, 0, Math.PI * 2);
  ctx.arc(0, -3, 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawDog(ctx, pos, bullying) {
  ctx.save();
  ctx.translate(pos.x, pos.y);

  ctx.fillStyle = '#a9a29b';
  ctx.beginPath();
  ctx.ellipse(0, 5, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8f8880';
  ctx.beginPath();
  ctx.ellipse(-9, -6, 5, 8, -0.4, 0, Math.PI * 2);
  ctx.ellipse(9, -6, 5, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#b7b0a8';
  ctx.beginPath();
  ctx.ellipse(0, -4, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f3ead9';
  ctx.beginPath();
  ctx.ellipse(0, 1, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bullying ? '#b23a2c' : '#c04a3a';
  ctx.beginPath();
  ctx.ellipse(0, bullying ? 4 : 2, bullying ? 6 : 4, bullying ? 4 : 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a1c05';
  ctx.beginPath();
  ctx.arc(-4, -6, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -6, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -2, 2.2, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (bullying) {
    ctx.strokeStyle = '#f3ead9';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(12, -14);
    ctx.lineTo(17, -19);
    ctx.moveTo(15, -11);
    ctx.lineTo(21, -13);
    ctx.moveTo(13, -7);
    ctx.lineTo(19, -6);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawScene(ctx, { walls, dots, mouse, cat, map, dog, dogBullying }) {
  drawFloor(ctx, map);
  drawWalls(ctx, walls, map);
  drawDots(ctx, dots);
  drawMouse(ctx, mouse);
  if (dog) drawDog(ctx, dog.pos, dogBullying);
  drawCat(ctx, cat);
}
