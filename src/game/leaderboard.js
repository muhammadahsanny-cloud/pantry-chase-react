const NAME_KEY = 'pantrychase.username';
const BOARD_KEY = 'pantrychase.leaderboard';
const MAX_ENTRIES = 50;

export function loadUsername() {
  return localStorage.getItem(NAME_KEY) ?? '';
}

export function saveUsername(name) {
  localStorage.setItem(NAME_KEY, name);
}

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(BOARD_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addLeaderboardEntry(entry) {
  const list = loadLeaderboard();
  list.push(entry);
  list.sort((a, b) => b.score - a.score || a.timeMs - b.timeMs);
  const trimmed = list.slice(0, MAX_ENTRIES);
  localStorage.setItem(BOARD_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function topScores(list, limit = 5) {
  return [...list].sort((a, b) => b.score - a.score || a.timeMs - b.timeMs).slice(0, limit);
}

export function topTimes(list, limit = 5) {
  return list
    .filter((e) => e.completed)
    .sort((a, b) => a.timeMs - b.timeMs)
    .slice(0, limit);
}

export function formatTime(ms) {
  const totalSeconds = ms / 1000;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = (totalSeconds % 60).toFixed(1);
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}
