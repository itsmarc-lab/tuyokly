// Restores the state recorded before a result so a redraw can replace it.
export function undoDraw(entries, prizes, winner) {
  return {
    entries: winner.autoDisabled
      ? entries.map(entry => entry.id === winner.id ? { ...entry, active: true } : entry)
      : entries,
    prizes: winner.awardedPrize
      ? prizes.map(prize => prize.id === winner.awardedPrize.id
        ? { ...prize, won: winner.awardedPrize.won }
        : prize)
      : prizes,
    history: winner.previousHistory,
    prizeId: winner.previousPrizeId
  };
}
