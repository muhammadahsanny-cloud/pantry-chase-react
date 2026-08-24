import { COLS, ROWS } from './constants';
import { buildWalls as buildPantryWalls } from './maze';

function emptyGrid() {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => false));
}

function border(w) {
  for (let c = 0; c < COLS; c++) {
    w[0][c] = true;
    w[ROWS - 1][c] = true;
  }
  for (let r = 0; r < ROWS; r++) {
    w[r][0] = true;
    w[r][COLS - 1] = true;
  }
  return w;
}

function rect(w, x1, y1, x2, y2) {
  for (let r = y1; r <= y2; r++) {
    for (let c = x1; c <= x2; c++) w[r][c] = true;
  }
  return w;
}

function buildHouseWalls() {
  const w = border(emptyGrid());
  // wall between kitchen (left) and living room (right), with a doorway gap
  rect(w, 8, 1, 8, 5);
  rect(w, 8, 9, 8, 13);
  // kitchen: upper + lower cabinet runs and a small island
  rect(w, 2, 2, 6, 2);
  rect(w, 2, 12, 6, 12);
  rect(w, 3, 7, 5, 7);
  // living room: TV stand and a one-seat sofa
  rect(w, 13, 2, 14, 3);
  rect(w, 10, 11, 11, 12);
  return w;
}

function buildBackyardWalls() {
  const w = border(emptyGrid());
  rect(w, 2, 2, 3, 3); // tree
  rect(w, 6, 8, 7, 8); // bush
  rect(w, 11, 4, 12, 4); // bush
  rect(w, 13, 10, 14, 11); // doghouse
  return w;
}

export const MAP_DEFS = {
  pantry: {
    key: 'pantry',
    label: 'Pantry',
    blurb: 'the original maze',
    buildWalls: buildPantryWalls,
    mouseStart: { r: 13, c: 1 },
    catStart: { r: 1, c: 15 },
    floor: null,
    decor: [],
  },
  house: {
    key: 'house',
    label: 'House',
    blurb: 'kitchen + living room',
    buildWalls: buildHouseWalls,
    mouseStart: { r: 13, c: 1 },
    catStart: { r: 1, c: 15 },
    floor: {
      zones: [
        { x1: 0, y1: 0, x2: 7, y2: ROWS - 1, colorA: '#f1ece1', colorB: '#e7dfcf' },
        { x1: 9, y1: 0, x2: COLS - 1, y2: ROWS - 1, colorA: '#7c5aa6', colorB: '#71519a' },
      ],
    },
    decor: [
      { type: 'cabinet', x1: 2, y1: 2, x2: 6, y2: 2 },
      { type: 'cabinet', x1: 2, y1: 12, x2: 6, y2: 12 },
      { type: 'cabinet', x1: 3, y1: 7, x2: 5, y2: 7 },
      { type: 'tv', x1: 13, y1: 2, x2: 14, y2: 3 },
      { type: 'sofa', x1: 10, y1: 11, x2: 11, y2: 12 },
      { type: 'divider', x1: 8, y1: 1, x2: 8, y2: 5 },
      { type: 'divider', x1: 8, y1: 9, x2: 8, y2: 13 },
    ],
  },
  backyard: {
    key: 'backyard',
    label: 'Backyard',
    blurb: 'watch out for the guard dog',
    buildWalls: buildBackyardWalls,
    mouseStart: { r: 13, c: 1 },
    catStart: { r: 1, c: 15 },
    dogCell: { r: 12, c: 13 },
    floor: {
      zones: [{ x1: 0, y1: 0, x2: COLS - 1, y2: ROWS - 1, colorA: '#6fae4e', colorB: '#67a447' }],
    },
    decor: [
      { type: 'tree', x1: 2, y1: 2, x2: 3, y2: 3 },
      { type: 'bush', x1: 6, y1: 8, x2: 7, y2: 8 },
      { type: 'bush', x1: 11, y1: 4, x2: 12, y2: 4 },
      { type: 'doghouse', x1: 13, y1: 10, x2: 14, y2: 11 },
    ],
  },
};

export const DEFAULT_MAP = 'pantry';
