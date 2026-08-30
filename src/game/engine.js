import { COLS, ROWS, CELL } from './constants';

export function inBounds(r, c) {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS;
}

export function canMoveTo(walls, r, c) {
  return inBounds(r, c) && !walls[r][c];
}

export function neighbors(walls, r, c) {
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  const out = [];
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (canMoveTo(walls, nr, nc)) out.push({ r: nr, c: nc, dr, dc });
  }
  return out;
}

export function bfsNextStep(walls, from, to) {
  if (from.r === to.r && from.c === to.c) return null;
  const key = (r, c) => r + ',' + c;
  const visited = new Set([key(from.r, from.c)]);
  const prev = {};
  const queue = [from];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    if (cur.r === to.r && cur.c === to.c) break;
    for (const n of neighbors(walls, cur.r, cur.c)) {
      const k = key(n.r, n.c);
      if (!visited.has(k)) {
        visited.add(k);
        prev[k] = cur;
        queue.push({ r: n.r, c: n.c });
      }
    }
  }
  const targetKey = key(to.r, to.c);
  if (!visited.has(targetKey)) return null;
  let step = { r: to.r, c: to.c };
  const trail = [step];
  while (!(step.r === from.r && step.c === from.c)) {
    step = prev[key(step.r, step.c)];
    trail.push(step);
  }
  trail.reverse();
  return trail.length > 1 ? trail[1] : null;
}

export function cellCenter(r, c) {
  return { x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 };
}

export function angleOfDir(d) {
  return Math.atan2(d.dy, d.dx);
}

export function shortestAngleLerp(a, b, t) {
  const diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

export function posToCell(pos) {
  return { r: Math.round(pos.y / CELL - 0.5), c: Math.round(pos.x / CELL - 0.5) };
}

export function makeEntity(r, c, speed) {
  const center = cellCenter(r, c);
  return {
    cell: { r, c },
    pos: { x: center.x, y: center.y },
    dir: { dx: 0, dy: 0 },
    pendingDir: { dx: 0, dy: 0 },
    angle: 0,
    turning: false,
    turnT: 0,
    turnDuration: 90,
    fromAngle: 0,
    toAngle: 0,
    speed,
    lastDecisionKey: null,
  };
}

export function updateEntity(walls, e, dt) {
  const center = cellCenter(e.cell.r, e.cell.c);
  const distToCenter = Math.hypot(e.pos.x - center.x, e.pos.y - center.y);
  // Scale the turn-catching window with this frame's step size so a fast
  // frame (high speed setting, or a lag spike) can't step clean over a
  // fixed-size window and silently drop a direction change until the next
  // cell. The 9px floor (vs. a cell's 15px half-width) is deliberately
  // generous - a tiny window meant most keypresses had to wait for the
  // entity to traverse most of the way to the next cell before a turn
  // could even begin, which read as input lag.
  const NEAR = Math.max(9, e.speed * dt * 0.6);

  if (e.turning) {
    e.turnT += dt / e.turnDuration;
    const t = Math.min(1, e.turnT);
    const angle = shortestAngleLerp(e.fromAngle, e.toAngle, t);
    const ndx = Math.cos(angle);
    const ndy = Math.sin(angle);
    e.pos = { x: e.pos.x + ndx * e.speed * dt, y: e.pos.y + ndy * e.speed * dt };
    e.angle = angle;
    if (t >= 1) {
      e.turning = false;
      e.dir = { dx: Math.round(Math.cos(e.toAngle)), dy: Math.round(Math.sin(e.toAngle)) };
      e.angle = e.toAngle;
      e.cell = posToCell(e.pos);
      const aligned = cellCenter(e.cell.r, e.cell.c);
      if (e.dir.dx !== 0) e.pos.y = aligned.y;
      if (e.dir.dy !== 0) e.pos.x = aligned.x;
    }
    return;
  }

  const wantsTurn =
    (e.pendingDir.dx !== e.dir.dx || e.pendingDir.dy !== e.dir.dy) &&
    (e.pendingDir.dx !== 0 || e.pendingDir.dy !== 0);

  if (
    wantsTurn &&
    distToCenter <= NEAR &&
    canMoveTo(walls, e.cell.r + e.pendingDir.dy, e.cell.c + e.pendingDir.dx)
  ) {
    const isReversal =
      (e.dir.dx !== 0 || e.dir.dy !== 0) &&
      e.dir.dx === -e.pendingDir.dx &&
      e.dir.dy === -e.pendingDir.dy;

    if (isReversal) {
      // A straight flip-around has no "corner" to arc through, so animating
      // it via the turn lerp made entities spin a full loop in place. Snap
      // it instead - the reversal is discrete anyway, so snapping position
      // here doesn't cost any responsiveness.
      e.pos = { x: center.x, y: center.y };
      e.dir = { dx: e.pendingDir.dx, dy: e.pendingDir.dy };
      e.angle = angleOfDir(e.dir);
      e.cell = posToCell(e.pos);
      return;
    }

    // Start the arc from wherever the entity actually is (which is already
    // within NEAR of the corner) instead of teleporting it to the exact
    // center first - that snap was making a turn wait until the entity was
    // pixel-close to the corner before it could even begin.
    e.turning = true;
    e.turnT = 0;
    e.fromAngle = e.dir.dx === 0 && e.dir.dy === 0 ? angleOfDir(e.pendingDir) : angleOfDir(e.dir);
    e.toAngle = angleOfDir(e.pendingDir);
    return;
  }

  if (e.dir.dx !== 0 || e.dir.dy !== 0) {
    const aheadWall = walls[e.cell.r + e.dir.dy][e.cell.c + e.dir.dx];
    const newPos = { x: e.pos.x + e.dir.dx * e.speed * dt, y: e.pos.y + e.dir.dy * e.speed * dt };
    if (aheadWall) {
      if (e.dir.dx > 0) newPos.x = Math.min(newPos.x, center.x);
      if (e.dir.dx < 0) newPos.x = Math.max(newPos.x, center.x);
      if (e.dir.dy > 0) newPos.y = Math.min(newPos.y, center.y);
      if (e.dir.dy < 0) newPos.y = Math.max(newPos.y, center.y);
    }
    e.pos = newPos;
    e.cell = posToCell(e.pos);
    e.angle = angleOfDir(e.dir);
  }
}

// Since the cat can never out-speed the mouse (see catSpeedMult in
// constants.js), "efficient" chasing on hard comes from aiming ahead of the
// mouse's current heading instead of tailing its exact cell - projecting a
// few cells along its direction so the cat can cut corners and intercept.
function predictMouseCell(walls, mouse, lookahead) {
  const { dx, dy } = mouse.dir;
  if (!lookahead || (dx === 0 && dy === 0)) return mouse.cell;
  let { r, c } = mouse.cell;
  for (let i = 0; i < lookahead; i++) {
    const nr = r + dy;
    const nc = c + dx;
    if (!canMoveTo(walls, nr, nc)) break;
    r = nr;
    c = nc;
  }
  return { r, c };
}

export function decideCatDir(walls, cat, mouse, randomness = 0.12, lookahead = 0) {
  if (Math.random() < randomness) {
    const opts = neighbors(walls, cat.cell.r, cat.cell.c);
    // Prefer options that don't immediately backtrack, so a "wander" roll
    // doesn't just make the cat reverse into the cell it came from.
    const forward = opts.filter((n) => !(n.dc === -cat.dir.dx && n.dr === -cat.dir.dy));
    const pool = forward.length ? forward : opts;
    if (pool.length) {
      const n = pool[Math.floor(Math.random() * pool.length)];
      return { dx: n.dc, dy: n.dr };
    }
  }
  const target = predictMouseCell(walls, mouse, lookahead);
  const next = bfsNextStep(walls, cat.cell, target) ?? bfsNextStep(walls, cat.cell, mouse.cell);
  if (next) return { dx: next.c - cat.cell.c, dy: next.r - cat.cell.r };
  return cat.dir;
}

// Re-evaluating decideCatDir every animation frame (60fps) gave a ~12-30%
// chance of a "wander" roll many times per cell, so the cat kept overriding
// its own path and looked like it was jittering/spinning for no reason.
// Only make a new decision once per cell, right as the cat passes its center.
export function updateCatDecision(walls, cat, mouse, randomness, lookahead = 0) {
  const center = cellCenter(cat.cell.r, cat.cell.c);
  const distToCenter = Math.hypot(cat.pos.x - center.x, cat.pos.y - center.y);
  const key = cat.cell.r + ',' + cat.cell.c;
  if (!cat.turning && distToCenter <= 3 && cat.lastDecisionKey !== key) {
    cat.lastDecisionKey = key;
    cat.pendingDir = decideCatDir(walls, cat, mouse, randomness, lookahead);
  }
}

export function entitiesCollided(mouse, cat) {
  const dist = Math.hypot(mouse.pos.x - cat.pos.x, mouse.pos.y - cat.pos.y);
  return dist < CELL * 0.55;
}

const DOG_STUN_MS = 2000;
const DOG_COOLDOWN_MS = 4000;

// The backyard's guard dog only bullies the cat, never the mouse (they're
// friends) - when the cat wanders into the dog's zone it freezes in place
// for a couple of seconds, then a cooldown stops it from getting stun-locked
// there forever if the chase keeps looping it back through.
export function updateDogEncounter(cat, dogPos, elapsedMs) {
  const dist = Math.hypot(cat.pos.x - dogPos.x, cat.pos.y - dogPos.y);
  const inZone = dist < CELL * 1.3;
  const stunUntil = cat.dogStunUntil || 0;
  const cooldownUntil = cat.dogCooldownUntil || 0;
  const stunned = elapsedMs < stunUntil;

  if (inZone && !stunned && elapsedMs >= cooldownUntil) {
    cat.dogStunUntil = elapsedMs + DOG_STUN_MS;
    cat.dogCooldownUntil = elapsedMs + DOG_STUN_MS + DOG_COOLDOWN_MS;
    return { stunned: true };
  }

  return { stunned };
}

const KEY_DIRS = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
  w: [-1, 0],
  s: [1, 0],
  a: [0, -1],
  d: [0, 1],
};

export function dirForKey(key) {
  const m = KEY_DIRS[key];
  return m ? { dx: m[1], dy: m[0] } : null;
}
