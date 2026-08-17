import { COLS, ROWS, CELL, COLORS } from './constants';

function drawFloor(ctx) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? COLORS.tileA : COLORS.tileB;
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
  }
}

function drawWalls(ctx, walls) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (walls[r][c]) {
        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
        ctx.strokeStyle = COLORS.wallEdge;
        ctx.lineWidth = 2;
        ctx.strokeRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
      }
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

export function drawScene(ctx, { walls, dots, mouse, cat }) {
  drawFloor(ctx);
  drawWalls(ctx, walls);
  drawDots(ctx, dots);
  drawMouse(ctx, mouse);
  drawCat(ctx, cat);
}
