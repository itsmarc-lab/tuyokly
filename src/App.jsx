// Coordinates saved draw state, result handling, and the main application layout.
import { useEffect, useState } from 'react';
import { ArrowDownUp, Copy, Disc3, Download, GalleryVerticalEnd, Play, Settings, SlidersVertical, Trash, TriangleAlert, Trophy, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import Wheel from './Wheel';
import Strip from './Strip';
import PrizePanel from './PrizePanel';
import EntryPanel from './EntryPanel';
import InfoDialog from './InfoDialog';
import Footer from './Footer';
import WinnerModal from './WinnerModal';
import { randomIndex, prepareSound, playSpin, playTick, playWin, startSpinVibration, vibrate } from './lib';
import { findCurrentPrize, isGone } from './prizes';
import { winnersAsCsv, winnersAsText } from './winnersExport';
import { addWinner, normalizeWinnerHistory } from './winners';
import { undoDraw } from './redraw';

const MODES = [
  { label: 'Wheel', icon: Disc3 },
  { label: 'Slider', icon: SlidersVertical },
  { label: 'Slot reel', icon: GalleryVerticalEnd }
];
const ACTION_LABELS = {
  Wheel: ['Spin', 'Spinning…'],
  Slider: ['Slide', 'Sliding…'],
  'Slot reel': ['Roll', 'Rolling…']
};
const DEFAULT_ENTRIES = Array.from({ length: 5 }, (_, i) => ({
  id: `example-entry-${i + 1}`, name: `Group ${i + 1}`, active: true
}));
const DEFAULT_PRIZES = [
  { id: 'example-prize-phone', name: 'Phone', qty: 1, won: 0 },
  { id: 'example-prize-laptop', name: 'Laptop', qty: 1, won: 0 },
  { id: 'example-prize-voucher', name: 'Voucher', qty: 3, won: 0 }
];
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
function useStored(key, fallback, normalize = value => value) {
  const [value, setValue] = useState(() => normalize(load(key, fallback)));
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [entries, setEntries] = useStored('entries', DEFAULT_ENTRIES);
  const [history, setHistory] = useStored('history', [], normalizeWinnerHistory);
  const [newestFirst, setNewestFirst] = useState(true);
  const [winnerNotice, setWinnerNotice] = useState('');
  const [confirmClearWinners, setConfirmClearWinners] = useState(false);
  const [muted, setMuted] = useStored('muted', false);
  const [auto, setAuto] = useStored('auto', false);
  const [prizes, setPrizes] = useStored('prizes', DEFAULT_PRIZES);
  const [prizeId, setPrizeId] = useState(null);
  const [autoOff, setAutoOff] = useStored('autoOffPrize', true);
  // the chosen prize, or the next available one
  const current = findCurrentPrize(prizes, prizeId, autoOff);
  const [time, setTime] = useStored('seconds', 5);
  const seconds = Math.min(20, Math.max(2, Number(time) || 5));
  const [mode, setMode] = useState('Wheel');
  const [spin, setSpin] = useState(null);
  const [winner, setWinner] = useState(null);
  // the list shown while spinning and in the result, frozen at spin time
  const [frozen, setFrozen] = useState(null);
  const [installEvent, setInstallEvent] = useState(null);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const active = frozen ?? entries.filter(e => e.active);
  const visibleWinners = newestFirst ? history : [...history].reverse();
  const winnerResults = visibleWinners.map(result => prizes.length === 0
    ? `${result.number}. ${result.label}`
    : result.label);
  const busy = !!spin || !!winner;

  useEffect(() => {
    setWinnerNotice('');
  }, [history, newestFirst]);

  useEffect(() => {
    if (prizeId && !prizes.some(p => p.id === prizeId && !isGone(p, autoOff))) {
      setPrizeId(null);
    }
  }, [prizes, prizeId, autoOff]);

  useEffect(() => {
    const save = e => { e.preventDefault(); setInstallEvent(e); };
    const markInstalled = () => { setInstalled(true); setInstallEvent(null); };
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
    window.addEventListener('beforeinstallprompt', save);
    window.addEventListener('appinstalled', markInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', save);
      window.removeEventListener('appinstalled', markInstalled);
    };
  }, []);

  async function installApp() {
    if (!installEvent) {
      setInstallHelpOpen(true);
      return;
    }
    setInstallEvent(null);
    try {
      await installEvent.prompt();
    } catch {
      setInstallHelpOpen(true);
    }
  }

  useEffect(() => {
    if (!spin) return;
    const stopSpinVibration = startSpinVibration();
    const timer = setTimeout(() => {
      stopSpinVibration();
      const won = spin.entry;
      let prize = '';
      if (current) {
        const nth = current.won + 1;
        prize = current.qty > 1 ? `${current.name} (${nth} of ${Math.max(nth, current.qty)})` : current.name;
        setPrizes(list => list.map(p => p.id === current.id ? { ...p, won: p.won + 1 } : p));
      }
      setWinner({
        ...won,
        prize,
        awardedPrize: current ? { id: current.id, won: current.won } : null,
        autoDisabled: auto,
        previousHistory: spin.previousHistory,
        previousPrizeId: spin.previousPrizeId
      });
      setSpin(null);
      const label = prize ? `${won.name} won ${prize}` : won.name;
      setHistory(h => addWinner(h, label, !!prize));
      if (auto) setEntries(list => list.map(e => e.id === won.id ? { ...e, active: false } : e));
      vibrate(35);
      if (!muted) playWin();
    }, seconds * 1000 + 200);
    return () => {
      clearTimeout(timer);
      stopSpinVibration();
    };
  }, [spin]);

  function start(drawEntries, previousHistory, previousPrizeId) {
    const index = randomIndex(drawEntries.length);
    setFrozen(drawEntries);
    setSpin({ id: Date.now(), index, entry: drawEntries[index], previousHistory, previousPrizeId });
    vibrate(25);
    if (!muted) {
      if (mode === 'Wheel') prepareSound();
      else playSpin(seconds);
    }
  }

  function close(action) {
    if (action === 'redraw') {
      const restored = undoDraw(entries, prizes, winner);
      setEntries(restored.entries);
      setPrizes(restored.prizes);
      setHistory(restored.history);
      setPrizeId(restored.prizeId);
      setWinner(null);
      start(frozen, restored.history, restored.prizeId);
      return;
    }
    if (action === 'disable') setEntries(entries.map(e => e.id === winner.id ? { ...e, active: false } : e));
    if (action === 'remove') setEntries(entries.filter(e => e.id !== winner.id));
    setWinner(null);
    setFrozen(null);
  }

  async function copyWinners() {
    if (!navigator.clipboard?.writeText) {
      setWinnerNotice('Clipboard is unavailable. Use a secure connection and try again.');
      return;
    }
    try {
      await navigator.clipboard.writeText(winnersAsText(winnerResults));
      setWinnerNotice('Winners copied.');
    } catch {
      setWinnerNotice('Could not copy winners. Check clipboard permissions and try again.');
    }
  }

  function exportWinners(format) {
    let url;
    try {
      const csv = format === 'csv';
      const content = csv ? winnersAsCsv(winnerResults) : winnersAsText(winnerResults);
      const blob = new Blob([content], { type: csv ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8' });
      url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tuyokly-winners.${format}`;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
      }
      setWinnerNotice('Export started.');
    } catch {
      setWinnerNotice('Could not export winners. Please try again.');
    } finally {
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  return (
    <>
    <main style={{ '--spin': `${seconds}s` }}>
      <header>
        <h1 className="brand">
          <span className="brand-icon">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" aria-hidden="true" />
          </span>
          <span className="brand-name">Tuyokly</span>
        </h1>
        <div className="row">
          {!installed && <Button className="gap-2 header-action" aria-label="Install for offline use" onClick={installApp}>
            <Download aria-hidden="true" size={16} /><span className="header-action-label">Install for offline use</span>
          </Button>}
          <Button className="gap-2 header-action" aria-label={muted ? 'Sound off' : 'Sound on'} onClick={() => setMuted(!muted)} aria-pressed={muted}>
            {muted ? <VolumeX aria-hidden="true" size={16} /> : <Volume2 aria-hidden="true" size={16} />}
            <span className="header-action-label">{muted ? 'Sound off' : 'Sound on'}</span>
          </Button>
        </div>
      </header>

      <Dialog open={installHelpOpen} onOpenChange={setInstallHelpOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogTitle className="pr-10">Install for offline use</DialogTitle>
          <DialogDescription>
            Use your browser's menu to install Tuyokly or add it to your home screen.
          </DialogDescription>
          <div className="info-copy">
            <p>On iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen.</p>
            <p>On Android, open your browser's menu and choose Install app or Add to Home screen. The wording varies by browser.</p>
            <p>Open Tuyokly while online first so its files can be saved for offline use. Installation and offline availability depend on your browser.</p>
          </div>
        </DialogContent>
      </Dialog>

      <section className="stage">
        <div className="stage-header">
          <nav className="mode-buttons" aria-label="Drawing mode">
            {MODES.map(({ label, icon: Icon }) => (
              <Button key={label} className="gap-2" variant={mode === label ? 'default' : 'secondary'}
                disabled={busy} aria-pressed={mode === label} onClick={() => setMode(label)}>
                <Icon aria-hidden="true" size={16} />{label}
              </Button>
            ))}
          </nav>
          <div className="mode-select">
            <select aria-label="Drawing mode" value={mode} disabled={busy} onChange={e => setMode(e.target.value)}>
              {MODES.map(({ label }) => <option key={label} value={label}>{label}</option>)}
            </select>
          </div>
          <InfoDialog title="drawing" disabled={busy}
            what="The drawing randomly chooses a winner from enabled entries. The three modes show the same kind of draw in different ways."
            how="Add at least one entry, choose a mode and optionally select a prize, then press Spin, Slide or Roll." />
        </div>
        {mode === 'Wheel'
          ? <Wheel seconds={seconds} entries={active} spin={spin} onTick={muted ? undefined : playTick} />
          : <Strip seconds={seconds} key={mode} entries={active} spin={spin}
            vertical={mode === 'Slot reel'} slider={mode === 'Slider'} />}
        <Button size="lg" className="spin gap-2" onClick={() => start(active, history, prizeId)} disabled={busy || !active.length}>
          <Play aria-hidden="true" size={20} />
          {ACTION_LABELS[mode][spin ? 1 : 0]}
        </Button>
        {!active.length && <p>Add or enable an entry to start spinning.</p>}
        <fieldset className="spin-settings" disabled={busy}>
          <legend className="sr-only">Settings</legend>
          <div className="settings-title"><span className="settings-label"><Settings aria-hidden="true" size={16} />Settings</span>
            <InfoDialog title="settings" disabled={busy}
              what="These settings control the drawing duration and whether winners can be chosen again."
              how="Set a duration between 2 and 20 seconds. Enable auto-disable to exclude each winner until you enable them again." />
          </div>
          <label className="spin-time">
            Spin time in seconds (2 to 20)
            <Input type="number" min={2} max={20} value={time} disabled={busy}
              onChange={e => setTime(e.target.value)} onBlur={() => setTime(seconds)} />
          </label>
          <label className="settings-checkbox">
            <input type="checkbox" checked={auto} disabled={busy} onChange={e => setAuto(e.target.checked)} />
            Auto-disable each winner
          </label>
        </fieldset>
      </section>

      <aside>
        <PrizePanel prizes={prizes} setPrizes={setPrizes} current={current} onSelect={setPrizeId}
          hasManualSelection={prizeId !== null}
          autoOff={autoOff} setAutoOff={setAutoOff} locked={busy} />
        <EntryPanel entries={entries} setEntries={setEntries} locked={busy} />
        <div className="panel">
          <div className="row">
            <h3 className="font-bold">Winners</h3>
            <div className="header-actions">
              <Button className="gap-2" size="sm" variant="secondary" aria-pressed={!newestFirst} disabled={!history.length}
                onClick={() => setNewestFirst(!newestFirst)}>
                <ArrowDownUp aria-hidden="true" size={16} />{newestFirst ? 'Newest first' : 'Oldest first'}
              </Button>
              <InfoDialog title="winners" disabled={busy}
                what="This list keeps the latest 20 winning entries and their prizes, if any."
                how="Prize winners show a trophy while prizes are listed. With no prizes listed, numbers show draw order. Sort, copy or export the list, or clear the records to start over." />
            </div>
          </div>
          {history.length > 0 ? (
            <ul className="winner-list">
              {visibleWinners.map(result => (
                <li key={result.number}>
                  {prizes.length === 0
                    ? <span className="winner-order" aria-label={`Order ${result.number}`}>{result.number}</span>
                    : result.hasPrize && <Trophy className="winner-trophy" role="img" aria-label="Prize winner" size={18} />}
                  <span className="winner-badge">{result.label}</span>
                </li>
              ))}
            </ul>
          ) : <p className="winner-empty">No winners yet.</p>}
          <div className="winner-actions">
            <Button className="gap-2" variant="secondary" disabled={!history.length} onClick={copyWinners}>
              <Copy aria-hidden="true" size={16} />Copy winners
            </Button>
            <Button className="gap-2" variant="secondary" disabled={!history.length} onClick={() => exportWinners('txt')}>
              <Download aria-hidden="true" size={16} />Export TXT
            </Button>
            <Button className="gap-2" variant="secondary" disabled={!history.length} onClick={() => exportWinners('csv')}>
              <Download aria-hidden="true" size={16} />Export CSV
            </Button>
            <Button className="gap-2" disabled={busy || !history.length} onClick={() => setConfirmClearWinners(true)}>
              <Trash aria-hidden="true" size={16} />Clear winners
            </Button>
          </div>
          {winnerNotice && <p className="winner-notice" role="status">{winnerNotice}</p>}
        </div>
      </aside>

      <Dialog open={confirmClearWinners} onOpenChange={setConfirmClearWinners}>
        <DialogContent>
          <DialogTitle className="flex items-center gap-2 pr-10">
            <TriangleAlert className="shrink-0 text-destructive" aria-hidden="true" size={20} />Clear all winners?
          </DialogTitle>
          <DialogDescription>
            Delete all {history.length} winner records? This cannot be undone.
          </DialogDescription>
          <div className="row center">
            <Button variant="secondary" onClick={() => setConfirmClearWinners(false)}>Cancel</Button>
            <Button className="gap-2" variant="destructive" onClick={() => {
              setHistory([]);
              setConfirmClearWinners(false);
            }}>
              <Trash aria-hidden="true" size={16} />Delete all
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {winner && <WinnerModal winner={winner} prize={winner.prize} auto={auto} onClose={close} />}
    </main>
    <Footer disabled={busy} />
    </>
  );
}
