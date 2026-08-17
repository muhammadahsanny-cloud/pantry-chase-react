import { COLS, ROWS } from './constants';

export function buildWalls() {
  const w = [];
  for (let r = 0; r < ROWS; r++) {
    w.push(new Array(COLS).fill(false));
  }
  for (let c = 0; c < COLS; c++) {
    w[0][c] = true;
    w[ROWS - 1][c] = true;
  }
  for (let r = 0; r < ROWS; r++) {
    w[r][0] = true;
    w[r][COLS - 1] = true;
  }

  const markRect = (x1, y1, x2, y2) => {
    for (let r = y1; r <= y2; r++) {
      for (let c = x1; c <= x2; c++) {
        w[r][c] = true;
      }
    }
  };

  markRect(2, 2, 4, 3);
  markRect(12, 2, 14, 3);
  markRect(2, 11, 4, 12);
  markRect(12, 11, 14, 12);
  markRect(7, 6, 9, 8);
  markRect(5, 5, 5, 9);
  markRect(11, 5, 11, 9);
  markRect(7, 1, 9, 1);
  markRect(7, 13, 9, 13);

  return w;
}

export function buildDots(walls) {
  const d = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      row.push(!walls[r][c]);
    }
    d.push(row);
  }
  return d;
}

export function countDots(dots) {
  let total = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (dots[r][c]) total++;
    }
  }
  return total;
}
