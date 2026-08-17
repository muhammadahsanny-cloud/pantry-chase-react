import { useCallback, useEffect, useRef, useState } from 'react';
import { buildWalls, buildDots, countDots } from '../game/maze';
import {
  makeEntity,
  updateEntity,
  decideCatDir,
  entitiesCollided,
  dirForKey,
} from '../game/engine';
import { drawScene } from '../game/render';
import { MOUSE_SPEED, CAT_SPEED, MOUSE_START, CAT_START } from '../game/constants';

export function usePantryChase(canvasRef) {
  const [phase, setPhase] = useState('idle'); // idle | playing | won | lost
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [best, setBest] = useState(0);

  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);
  const scoreRef = useRef(0);
  const totalRef = useRef(0);
  const runningRef = useRef(false);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx && stateRef.current) drawScene(ctx, stateRef.current);
  }, [canvasRef]);

  const resetGame = useCallback(() => {
    const walls = buildWalls();
    const dots = buildDots(walls);
    const mouse = makeEntity(MOUSE_START.r, MOUSE_START.c, MOUSE_SPEED);
    const cat = makeEntity(CAT_START.r, CAT_START.c, CAT_SPEED);
    dots[mouse.cell.r][mouse.cell.c] = false;
    const totalDots = countDots(dots);

    stateRef.current = { walls, dots, mouse, cat };
    scoreRef.current = 0;
    totalRef.current = totalDots;
    setScore(0);
    setTotal(totalDots);
    draw();
  }, [draw]);

  const finish = useCallback((won) => {
    runningRef.current = false;
    setPhase(won ? 'won' : 'lost');
    setBest((b) => Math.max(b, scoreRef.current));
  }, []);

  const loop = useCallback(
    (now) => {
      if (!runningRef.current) return;
      const dt = Math.min(now - lastTimeRef.current, 40);
      lastTimeRef.current = now;
      const { walls, dots, mouse, cat } = stateRef.current;

      updateEntity(walls, mouse, dt);
      if (dots[mouse.cell.r][mouse.cell.c]) {
        dots[mouse.cell.r][mouse.cell.c] = false;
        scoreRef.current += 1;
        setScore(scoreRef.current);
        if (scoreRef.current >= totalRef.current) {
          finish(true);
          draw();
          return;
        }
      }

      cat.pendingDir = decideCatDir(walls, cat, mouse);
      updateEntity(walls, cat, dt);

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

  return { phase, score, total, best, start };
}
