import { useCallback, useEffect, useRef, useState } from 'react';
import { buildDots, countDots } from '../game/maze';
import { MAP_DEFS, DEFAULT_MAP } from '../game/maps';
import {
  makeEntity,
  updateEntity,
  updateCatDecision,
  updateDogEncounter,
  entitiesCollided,
  cellCenter,
  dirForKey,
} from '../game/engine';
import { drawScene } from '../game/render';
import { MOUSE_SPEED, DIFFICULTIES, DEFAULT_DIFFICULTY, DEFAULT_SPEED } from '../game/constants';
import { playCrumbSound, playCatchSound, startBackgroundMusic, stopBackgroundMusic } from '../game/sound';
import {
  loadUsername,
  saveUsername,
  loadLeaderboard,
  addLeaderboardEntry,
} from '../game/leaderboard';

export function usePantryChase(canvasRef) {
  const [phase, setPhase] = useState('idle'); // idle | playing | won | lost
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [best, setBest] = useState(0);
  const [map, setMap] = useState(DEFAULT_MAP);
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  const [username, setUsername] = useState(() => loadUsername());
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard());

  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);
  const scoreRef = useRef(0);
  const totalRef = useRef(0);
  const runningRef = useRef(false);
  const speedRef = useRef(DEFAULT_SPEED);
  const difficultyRef = useRef(DEFAULT_DIFFICULTY);
  const mapRef = useRef(DEFAULT_MAP);
  const usernameRef = useRef(username);
  const elapsedRef = useRef(0);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && stateRef.current) drawScene(ctx, stateRef.current);
  }, [canvasRef]);

  const resetGame = useCallback(() => {
    const mapDef = MAP_DEFS[mapRef.current];
    const walls = mapDef.buildWalls();
    const dots = buildDots(walls);
    const diff = DIFFICULTIES[difficultyRef.current];
    const mouse = makeEntity(mapDef.mouseStart.r, mapDef.mouseStart.c, MOUSE_SPEED);
    const cat = makeEntity(mapDef.catStart.r, mapDef.catStart.c, MOUSE_SPEED * diff.catSpeedMult);
    dots[mouse.cell.r][mouse.cell.c] = false;
    const totalDots = countDots(dots);
    const dog = mapDef.dogCell ? { pos: cellCenter(mapDef.dogCell.r, mapDef.dogCell.c) } : null;

    stateRef.current = { walls, dots, mouse, cat, map: mapDef, dog, dogBullying: false };
    scoreRef.current = 0;
    totalRef.current = totalDots;
    elapsedRef.current = 0;
    setScore(0);
    setTotal(totalDots);
    draw();
  }, [draw]);

  const finish = useCallback((won) => {
    runningRef.current = false;
    stopBackgroundMusic();
    if (!won) playCatchSound();
    setPhase(won ? 'won' : 'lost');
    setBest((b) => Math.max(b, scoreRef.current));

    const entry = {
      name: usernameRef.current.trim() || 'anonymous',
      score: scoreRef.current,
      total: totalRef.current,
      timeMs: Math.round(elapsedRef.current),
      difficulty: difficultyRef.current,
      map: mapRef.current,
      completed: won,
      date: Date.now(),
    };
    setLeaderboard(addLeaderboardEntry(entry));
  }, []);

  const loop = useCallback(
    (now) => {
      if (!runningRef.current) return;
      const rawDt = Math.min(now - lastTimeRef.current, 40);
      lastTimeRef.current = now;
      const dt = rawDt * speedRef.current;
      elapsedRef.current += dt;
      const { walls, dots, mouse, cat, dog } = stateRef.current;

      updateEntity(walls, mouse, dt);
      if (dots[mouse.cell.r][mouse.cell.c]) {
        dots[mouse.cell.r][mouse.cell.c] = false;
        scoreRef.current += 1;
        setScore(scoreRef.current);
        playCrumbSound();
        if (scoreRef.current >= totalRef.current) {
          finish(true);
          draw();
          return;
        }
      }

      let catFrozen = false;
      if (dog) {
        const { stunned } = updateDogEncounter(cat, dog.pos, elapsedRef.current);
        stateRef.current.dogBullying = stunned;
        catFrozen = stunned;
      }

      if (!catFrozen) {
        const diff = DIFFICULTIES[difficultyRef.current];
        updateCatDecision(walls, cat, mouse, diff.randomness, diff.lookahead);
        updateEntity(walls, cat, dt);
      }

      if (entitiesCollided(mouse, cat)) {
        finish(false);
        draw();
        return;
      }

      draw();
      rafRef.current = requestAnimationFrame(loop);
    },
    [draw, finish],
  );

  const start = useCallback(() => {
    resetGame();
    runningRef.current = true;
    setPhase('playing');
    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(loop);
    startBackgroundMusic();
  }, [resetGame, loop]);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      const target = e.target;
      // Without this check, typing "s"/"a"/"d"/arrow keys into the name
      // field (or anything else focused) got hijacked as movement input and
      // preventDefault()'d, silently eating those characters as you typed.
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const dir = dirForKey(e.key);
      if (dir) {
        e.preventDefault();
        if (stateRef.current) stateRef.current.mouse.pendingDir = dir;
      }
      if (e.key === ' ' && !runningRef.current) {
        start();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [start]);

  const changeMap = useCallback(
    (key) => {
      if (!MAP_DEFS[key] || runningRef.current) return;
      mapRef.current = key;
      setMap(key);
      resetGame();
    },
    [resetGame],
  );

  const changeDifficulty = useCallback(
    (key) => {
      if (!DIFFICULTIES[key] || runningRef.current) return;
      difficultyRef.current = key;
      setDifficulty(key);
      resetGame();
    },
    [resetGame],
  );

  const changeSpeed = useCallback((value) => {
    speedRef.current = value;
    setSpeed(value);
  }, []);

  const changeUsername = useCallback((name) => {
    usernameRef.current = name;
    setUsername(name);
    saveUsername(name);
  }, []);

  return {
    phase,
    score,
    total,
    best,
    start,
    map,
    changeMap,
    difficulty,
    changeDifficulty,
    speed,
    changeSpeed,
    username,
    changeUsername,
    leaderboard,
  };
}
