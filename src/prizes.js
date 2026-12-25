// Selects an eligible prize from a manual choice or the ordered list.
export const isGone = (prize, autoOff) => autoOff && prize.won >= prize.qty;

export function findCurrentPrize(prizes, selectedId, autoOff) {
  return prizes.find(prize => prize.id === selectedId && !isGone(prize, autoOff))
    ?? prizes.find(prize => !isGone(prize, autoOff));
}
