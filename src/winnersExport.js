// Formats displayed results as text or spreadsheet-safe CSV.
export function winnersAsText(winners) {
  return winners.join('\n');
}

export function winnersAsCsv(winners) {
  const rows = winners.map(winner => {
    const safe = /^[\t\r\n]|^\s*[=+\-@]/u.test(winner) ? `'${winner}` : winner;
    return `"${safe.replace(/"/g, '""')}"`;
  });
  return `\uFEFF${['Result', ...rows].join('\r\n')}\r\n`;
}
