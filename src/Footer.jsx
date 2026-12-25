// Renders the footer and locally displayed privacy and terms dialogs.
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

function PolicyDialog({ label, summary, children, disabled }) {
  return (
    <Dialog>
      <DialogTrigger disabled={disabled} render={
        <Button type="button" variant="link" size="sm" disabled={disabled} />
      }>
        {label}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogTitle className="pr-10">{label}</DialogTitle>
        <DialogDescription>{summary}</DialogDescription>
        <div className="policy-copy">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default function Footer({ disabled = false }) {
  return (
    <footer className="site-footer">
      <span>&copy; {new Date().getFullYear()} &middot; Tuyokly</span>
      <nav className="footer-links" aria-label="Legal information">
        <PolicyDialog label="Privacy" disabled={disabled}
          summary="Tuyokly keeps your event information in your browser.">
          <section>
            <h3>Information stored</h3>
            <p>Entries, prizes, recent winners and settings are stored in this browser on this device. App files may also be cached for offline use.</p>
          </section>
          <section>
            <h3>Sharing and storage</h3>
            <p>The app does not upload your entries, prizes or winners to an app server. Your hosting provider or browser may process ordinary connection information when the app is loaded.</p>
          </section>
          <section>
            <h3>Your choices</h3>
            <p>Remove entries and prizes or clear winners in the app. You can also clear the site data in your browser; this may remove saved settings and offline data. Copies and exported files remain wherever you saved them.</p>
            <p>Only enter personal information you have permission to use, especially when it concerns children. Anyone with access to this browser may be able to view its saved data.</p>
          </section>
        </PolicyDialog>
        <PolicyDialog label="Terms" disabled={disabled}
          summary="Use Tuyokly responsibly and only for lawful, non-gambling activities.">
          <section>
            <h3>Permitted uses</h3>
            <p>Tuyokly is intended for lawful, non-gambling activities, such as party games and free-to-enter giveaways with rewards or prizes; choosing recitation, presentation or performance order at school; deciding participation or turn order at sports events; and randomly selecting activities or participants at community events and gatherings.</p>
          </section>
          <section>
            <h3>No gambling</h3>
            <p>Do not use Tuyokly for gambling, betting, wagering, paid-entry games of chance, or any activity where participants risk money or items of value for a chance to win.</p>
          </section>
          <section>
            <h3>Your responsibility</h3>
            <p>You are responsible for following applicable laws and event rules, obtaining any necessary permissions, protecting participants’ information and awarding any prizes. Organizers should check the results before relying on them.</p>
          </section>
          <section>
            <h3>Availability</h3>
            <p>The app is provided as is, without a guarantee of uninterrupted availability or fitness for a particular purpose. Browser data can be lost, so keep a copy of results you need.</p>
          </section>
        </PolicyDialog>
      </nav>
    </footer>
  );
}
