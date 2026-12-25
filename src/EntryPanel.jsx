// Manages entry input, ordering, activation, and deletion confirmations.
import { useState } from 'react';
import { CircleCheck, CircleOff, Plus, RotateCcw, Trash, TriangleAlert, UserRound, UserRoundMinus, UserRoundPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MAX_ENTRIES, MAX_CHARS, createId } from './lib';
import { SortableItem, SortableList } from './SortableList';
import InfoDialog from './InfoDialog';

export default function EntryPanel({ entries, setEntries, locked }) {
  const [draft, setDraft] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const name = draft.trim();

  function add() {
    if (!name || entries.length >= MAX_ENTRIES) return;
    setEntries([...entries, { id: createId(), name, active: true }]);
    setDraft('');
  }

  function confirmDeletion() {
    if (!confirmAction) return;
    if (confirmAction.type === 'entry') {
      setEntries(current => current.filter(entry => entry.id !== confirmAction.id));
    } else {
      setEntries([]);
    }
    setConfirmAction(null);
  }

  return (
    <>
      <fieldset className="panel" disabled={locked}>
        <div className="panel-title">
          <UserRound aria-hidden="true" size={16} /><label htmlFor="draft">Add an entry</label>
          <InfoDialog title="entries" disabled={locked}
            what="Enabled entries can be randomly chosen as winners. Duplicate names count as separate entries."
            how="Add up to 50 entries, each up to 20 characters. Enable, disable or remove entries, and drag their handles to reorder them. Keyboard users can pick up a handle with Space, move it with the arrow keys and press Space to drop." />
        </div>
        <div className="counted-input">
          <Input id="draft" type="text" value={draft} maxLength={MAX_CHARS} aria-describedby="entry-character-count"
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) add(); }} />
          <span id="entry-character-count" className="input-count">
            {draft.length}/{MAX_CHARS}
          </span>
        </div>
        <div className="row">
          <span>{entries.length}/{MAX_ENTRIES} entries</span>
          <Button className="gap-2" onClick={add} disabled={!name || entries.length >= MAX_ENTRIES}>
            <Plus aria-hidden="true" size={16} />Add
          </Button>
        </div>
        <SortableList className="item-list" items={entries} setItems={setEntries} disabled={locked}>
          {entries.map(e => (
            <SortableItem key={e.id} id={e.id} name={e.name} disabled={locked || entries.length < 2}
              className={`list-card${e.active ? '' : ' off'}`}>
              <div className="list-card-details">
                <div className="list-card-badges">
                  <span className={`list-card-status${e.active ? ' is-active' : ''}`}>
                    {e.active ? <CircleCheck aria-hidden="true" size={14} /> : <CircleOff aria-hidden="true" size={14} />}
                    {e.active ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <span className="list-card-name">{e.name}</span>
              </div>
              <div className="list-card-actions">
                <Button className="gap-2" size="sm" variant="secondary"
                  aria-label={`${e.active ? 'Disable' : 'Enable'} ${e.name}`}
                  onClick={() => setEntries(entries.map(x => x.id === e.id ? { ...x, active: !x.active } : x))}>
                  {e.active ? <UserRoundMinus aria-hidden="true" size={14} /> : <UserRoundPlus aria-hidden="true" size={14} />}
                  {e.active ? 'Disable' : 'Enable'}
                </Button>
                <Button className="gap-2" size="sm" variant="destructive" aria-label={`Remove ${e.name}`}
                  onClick={() => setConfirmAction({ type: 'entry', id: e.id, name: e.name })}>
                  <Trash aria-hidden="true" size={14} />Remove
                </Button>
              </div>
            </SortableItem>
          ))}
        </SortableList>
        <div className="row">
          <Button className="gap-2" variant="secondary" disabled={!entries.length}
            onClick={() => setEntries(entries.map(e => ({ ...e, active: true })))}>
            <RotateCcw aria-hidden="true" size={16} />Reset all
          </Button>
          <Button className="gap-2" variant="destructive" disabled={!entries.length}
            onClick={() => setConfirmAction({ type: 'clear' })}>
            <Trash aria-hidden="true" size={16} />Clear list
          </Button>
        </div>
      </fieldset>
      <Dialog open={confirmAction !== null} onOpenChange={open => { if (!open) setConfirmAction(null); }}>
        <DialogContent>
          <DialogTitle className="flex items-center gap-2 pr-10">
            <TriangleAlert className="shrink-0 text-destructive" aria-hidden="true" size={20} />
            {confirmAction?.type === 'clear' ? 'Clear all entries?' : 'Remove entry?'}
          </DialogTitle>
          <DialogDescription>
            {confirmAction?.type === 'clear'
              ? `Delete all ${entries.length} entries? This cannot be undone.`
              : `Delete “${confirmAction?.name}”? This cannot be undone.`}
          </DialogDescription>
          <div className="row center">
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>Cancel</Button>
            <Button className="gap-2" variant="destructive" onClick={confirmDeletion}>
              <Trash aria-hidden="true" size={16} />
              {confirmAction?.type === 'clear' ? 'Delete all' : 'Delete'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
