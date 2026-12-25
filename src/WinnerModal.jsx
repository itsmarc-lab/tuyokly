// Displays the draw result and actions for keeping, changing, or redrawing it.
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Check, Play, RotateCcw, Trash, UserRoundMinus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { COLORS } from './lib';

export default function WinnerModal({ winner, prize, auto, onClose }) {
  return (
    <>
    {createPortal(
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 60 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % 4], animationDelay: `${(i % 10) * 0.08}s` }} />
        ))}
      </div>,
      document.body
    )}
    <Dialog open onOpenChange={open => !open && onClose('keep')}>
      <DialogContent showCloseButton={false} className="pop overflow-hidden text-center">
        <DialogDescription>The winner is</DialogDescription>
        <DialogTitle className="text-4xl break-words">{winner.name}</DialogTitle>
        {prize && (
          <div className="prize-card">
            <span>Prize won</span>
            <strong>{prize}</strong>
          </div>
        )}
        <p className="text-sm text-muted-foreground">Redraw discards this result and prize award. The same entry may win again.</p>
        <div className="row center">
          <Button className="gap-2" variant="outline" onClick={() => onClose('redraw')}>
            <RotateCcw aria-hidden="true" size={16} />Redraw
          </Button>
          {auto ? <Button className="gap-2" onClick={() => onClose('keep')}><Play aria-hidden="true" size={16} />Continue</Button> : <>
            <Button className="gap-2" onClick={() => onClose('keep')}><Check aria-hidden="true" size={16} />Keep</Button>
            <Button className="gap-2" variant="secondary" onClick={() => onClose('disable')}>
              <UserRoundMinus aria-hidden="true" size={16} />Disable
            </Button>
            <Button className="gap-2" variant="destructive" onClick={() => onClose('remove')}>
              <Trash aria-hidden="true" size={16} />Remove
            </Button>
          </>}
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}
