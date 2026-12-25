// Stores bounded winner history with stable draw-order numbers.
export function normalizeWinnerHistory(saved) {
  return Array.isArray(saved) && saved.every(item => typeof item !== 'string') ? saved : [];
}

export function addWinner(history, label, hasPrize) {
  return [{ label, number: (history[0]?.number ?? 0) + 1, hasPrize }, ...history].slice(0, 20);
}
