// Provides a reusable help dialog for explaining a section and its controls.
import { Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function InfoDialog({ title, what, how, disabled = false }) {
  return (
    <Dialog>
      <DialogTrigger disabled={disabled} render={
        <Button type="button" className="info-trigger" variant="ghost" size="icon-sm" aria-label={`About ${title}`} disabled={disabled} />
      }>
        <Info aria-hidden="true" size={18} />
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogTitle className="pr-10">About {title}</DialogTitle>
        <DialogDescription>{what}</DialogDescription>
        <div className="info-copy">
          <h3>How to use it</h3>
          <p>{how}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
