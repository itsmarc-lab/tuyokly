// Manages prize names, quantities, ordering, selection, and removal.
import { useState } from 'react';
import { Check, Gift, Info, Plus, RotateCcw, Trash, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SortableItem, SortableList } from './SortableList';
import { isGone } from './prizes';
import InfoDialog from './InfoDialog';
import { MAX_CHARS, createId } from './lib';

export default function PrizePanel({ prizes, setPrizes, current, onSelect, hasManualSelection, autoOff, setAutoOff, locked }) {
  const [name, setName] = useState('');
  const [qty, setQty] = useState(1);
  const [prizeToRemove, setPrizeToRemove] = useState(null);

  function add() {
    if (!name.trim() || prizes.length >= 20) return;
    const count = Math.min(99, Math.max(1, Math.floor(Number(qty)) || 1));
    setPrizes([...prizes, { id: createId(), name: name.trim(), qty: count, won: 0 }]);
    setName('');
    setQty(1);
  }

  return (
    <>
    <fieldset className="panel" disabled={locked}>
      <legend className="sr-only">Prizes (optional)</legend>
      <div className="panel-title">
        <Gift aria-hidden="true" size={16} /> Prizes (optional)
        <InfoDialog title="prizes" disabled={locked}
          what="Prizes are optional rewards for winners. Their quantities track how many have been awarded."
          how="Add a name of up to 20 characters and a quantity, then drag prizes into order. The first available prize is used unless you choose Draw this; Use list order clears that choice. Turning off automatic deactivation allows awards after the quantity is exhausted." />
      </div>
      <div className="row">
        <div className="counted-input flex-1 min-w-0">
          <Input aria-label="Prize name" aria-describedby="prize-character-count" placeholder="e.g. Phone" maxLength={MAX_CHARS}
            value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
          <span id="prize-character-count" className="input-count">{name.length}/{MAX_CHARS}</span>
        </div>
        <Input className="w-20" aria-label="Quantity" type="number" min={1} max={99}
          value={qty} onChange={e => setQty(e.target.value)} />
        <Button className="gap-2" onClick={add} disabled={!name.trim() || prizes.length >= 20}>
          <Plus aria-hidden="true" size={16} />Add
        </Button>
      </div>
      {hasManualSelection && (
        <Button className="mt-3 gap-2" size="sm" variant="outline" onClick={() => onSelect(null)}>
          <RotateCcw aria-hidden="true" size={14} />Use list order
        </Button>
      )}
      {prizes.length > 0 && !current && (
        <p className="prize-notice" role="status">
          <Info aria-hidden="true" size={16} />All prizes are given out. The next spin has no prize.
        </p>
      )}
      <SortableList className="item-list" items={prizes} setItems={setPrizes} disabled={locked}>
        {prizes.map(p => (
          <SortableItem key={p.id} id={p.id} name={p.name} disabled={locked || prizes.length < 2}
            className={`list-card${isGone(p, autoOff) ? ' off' : ''}${current?.id === p.id ? ' is-current' : ''}`}>
            <div className="list-card-details">
              <div className="list-card-badges">
                <span className="prize-remaining">{Math.max(0, p.qty - p.won)} of {p.qty} left</span>
                {isGone(p, autoOff) && <span className="list-card-status">All awarded</span>}
              </div>
              <span className="list-card-name">{p.name}</span>
            </div>
            <div className="list-card-actions">
              <Button className="gap-2" size="sm" variant={current?.id === p.id ? 'default' : 'secondary'}
                aria-label={`${current?.id === p.id ? 'Drawing' : 'Draw'} ${p.name}`}
                aria-pressed={current?.id === p.id} disabled={isGone(p, autoOff)} onClick={() => onSelect(p.id)}>
                {current?.id === p.id && <Check aria-hidden="true" size={14} />}
                {current?.id === p.id ? 'Drawing' : 'Draw this'}
              </Button>
              <Button className="gap-2" size="sm" variant="destructive" aria-label={`Remove ${p.name}`}
                onClick={() => setPrizeToRemove(p)}>
                <Trash aria-hidden="true" size={14} />Remove
              </Button>
            </div>
          </SortableItem>
        ))}
      </SortableList>
      <label className="settings-checkbox">
        <input type="checkbox" checked={autoOff} onChange={e => setAutoOff(e.target.checked)} />
        <span>Disable a prize once it is all won</span>
      </label>
      {prizes.length > 0 && (
        <Button className="mt-3 gap-2" variant="outline" onClick={() => setPrizes(prizes.map(p => ({ ...p, won: 0 })))}>
          <RotateCcw aria-hidden="true" size={16} />Reset prize counts
        </Button>
      )}
    </fieldset>
    <Dialog open={prizeToRemove !== null} onOpenChange={open => { if (!open) setPrizeToRemove(null); }}>
      <DialogContent>
        <DialogTitle className="flex items-center gap-2 pr-10">
          <TriangleAlert className="shrink-0 text-destructive" aria-hidden="true" size={20} />Remove prize?
        </DialogTitle>
        <DialogDescription>Delete “{prizeToRemove?.name}”? This cannot be undone.</DialogDescription>
        <div className="row center">
          <Button variant="secondary" onClick={() => setPrizeToRemove(null)}>Cancel</Button>
          <Button className="gap-2" variant="destructive" disabled={locked} onClick={() => {
            if (!prizeToRemove) return;
            setPrizes(currentPrizes => currentPrizes.filter(prize => prize.id !== prizeToRemove.id));
            setPrizeToRemove(null);
          }}>
            <Trash aria-hidden="true" size={16} />Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
