import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, MessageCircle, Share2, X } from 'lucide-react';
import { WEDDING_DATA } from '../data/wedding';
import { BENGALI_COPY, type SiteLang } from '../data/translations';
import { CornerFiligree, OrnamentalDivider } from './RajbariMotifs';

export const RsvpSection: React.FC<{ lang?: SiteLang }> = ({ lang = 'en' }) => {
  const isBn = lang === 'bn';
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<'attending' | 'unable'>('attending');
  const [blessingNote, setBlessingNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [sharedMsg, setSharedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!sharedMsg) return;
    const timer = window.setTimeout(() => setSharedMsg(null), 2000);
    return () => window.clearTimeout(timer);
  }, [sharedMsg]);

  const composedMessage = [
    `Namaskar!`,
    guestName.trim()
      ? `This is ${guestName.trim()}.`
      : `Warm wishes to Sreejonee & Rohit and the family.`,
    attendance === 'attending'
      ? `We would be honoured to attend the wedding celebration of Sreejonee & Rohit on Sunday, 20th February, 2028 at PARKSTONE, Kolkata.`
      : `Unfortunately, we will be unable to attend in person, and we send our warmest blessings for Sreejonee & Rohit.`,
    blessingNote.trim() ? `Message: ${blessingNote.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const whatsappHref = WEDDING_DATA.rsvp.whatsappNumber
    ? `https://wa.me/${WEDDING_DATA.rsvp.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(composedMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(composedMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleShareInvite = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: WEDDING_DATA.sharing.title,
          text: WEDDING_DATA.sharing.description,
          url,
        });
        setSharedMsg('Invitation link shared.');
        return;
      } catch {
        // User cancelled or share failed; fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSharedMsg('Invitation link copied to clipboard.');
      setTimeout(() => setSharedMsg(null), 2600);
    } catch {
      setSharedMsg('Copy the link from your browser address bar to share.');
    }
  };

  return (
    <section
      id="rsvp"
      data-nav-surface="light"
      aria-labelledby="rsvp-heading"
      className="on-ivory stationery-surface reveal-section relative px-4 py-16 text-[#641D2B] sm:px-8 sm:py-24"
    >
      <div className="stationery-frame relative mx-auto max-w-2xl bg-[#F2E8D8] p-6 sm:p-10">
        <CornerFiligree className="pointer-events-none absolute left-3 top-3 h-9 w-9" />
        <CornerFiligree className="pointer-events-none absolute right-3 top-3 h-9 w-9 rotate-90" />
        <CornerFiligree className="pointer-events-none absolute bottom-3 right-3 h-9 w-9 rotate-180" />
        <CornerFiligree className="pointer-events-none absolute bottom-3 left-3 h-9 w-9 -rotate-90" />

        <div className="text-center">
          <h2 id="rsvp-heading" className="font-display mt-1 text-3xl font-semibold text-[#641D2B] sm:text-4xl">
            {isBn ? BENGALI_COPY.rsvp.heading : 'RSVP & Blessings'}
          </h2>
          <OrnamentalDivider className="mx-auto my-5 h-6 w-48" color="#B88945" />
          <p className="text-base leading-relaxed text-[#641D2B]/85">
            {isBn
              ? BENGALI_COPY.rsvp.subtitle
              : 'Send your attendance confirmation and heartfelt blessings for Sreejonee & Rohit directly via WhatsApp.'}
          </p>
        </div>

        {/* No fake backend submission form — prepares a real WhatsApp message */}
        <div className="mt-7 space-y-5">
          <div>
            <label htmlFor="rsvp-name" className="block text-xs font-bold uppercase tracking-[0.16em] text-[#641D2B]">
              {isBn ? BENGALI_COPY.rsvp.nameLabel : 'Your Name (optional)'}
            </label>
            <input
              id="rsvp-name"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder={isBn ? BENGALI_COPY.rsvp.namePlaceholder : 'e.g. Mr. & Mrs. Chatterjee'}
              className="mt-2 min-h-[46px] w-full border border-[#B88945] bg-[#FFF9EF] px-4 py-2.5 text-base text-[#641D2B] placeholder:text-[#641D2B]/45 focus:border-[#641D2B]"
            />
          </div>

          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-[0.16em] text-[#641D2B]">
              {isBn ? BENGALI_COPY.rsvp.attendanceLegend : 'Attendance Confirmation'}
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setAttendance('attending')}
                aria-pressed={attendance === 'attending'}
                className={`min-h-[46px] border px-4 py-2.5 text-sm font-bold transition-colors ${
                  attendance === 'attending'
                    ? 'border-[#641D2B] bg-[#641D2B] text-[#FFF9EF]'
                    : 'border-[#B88945] bg-[#FFF9EF] text-[#641D2B] hover:bg-[#641D2B]/8'
                }`}
              >
                {isBn ? BENGALI_COPY.rsvp.attending : 'Joyfully Attending'}
              </button>
              <button
                type="button"
                onClick={() => setAttendance('unable')}
                aria-pressed={attendance === 'unable'}
                className={`min-h-[46px] border px-4 py-2.5 text-sm font-bold transition-colors ${
                  attendance === 'unable'
                    ? 'border-[#641D2B] bg-[#641D2B] text-[#FFF9EF]'
                    : 'border-[#B88945] bg-[#FFF9EF] text-[#641D2B] hover:bg-[#641D2B]/8'
                }`}
              >
                {isBn ? BENGALI_COPY.rsvp.unable : 'Sending Blessings from Afar'}
              </button>
            </div>
          </fieldset>

          <div>
            <label htmlFor="rsvp-message" className="block text-xs font-bold uppercase tracking-[0.16em] text-[#641D2B]">
              {isBn ? BENGALI_COPY.rsvp.messageLabel : 'Message for the Bride & Groom'}
            </label>
            <textarea
              id="rsvp-message"
              rows={3}
              value={blessingNote}
              onChange={(e) => setBlessingNote(e.target.value)}
              placeholder={
                isBn
                  ? BENGALI_COPY.rsvp.messagePlaceholder
                  : 'Write a blessing or wish for Sreejonee and Rohit…'
              }
              className="mt-2 w-full border border-[#B88945] bg-[#FFF9EF] px-4 py-3 text-base text-[#641D2B] placeholder:text-[#641D2B]/45 focus:border-[#641D2B]"
            />
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-[#641D2B] px-5 py-3 text-sm font-bold tracking-wide text-[#FFF9EF] transition-colors hover:bg-[#4B141F]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              >
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375s.406 0 .578.016c.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.766 1.266 1.641 2.047 1.125 1 2.078 1.313 2.375 1.469.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.266.094 1.719.813 2.016.953.297.141.484.219.563.344.078.125.078.719-.172 1.422z" />
              </svg>
              <span>{isBn ? BENGALI_COPY.rsvp.composeWhatsapp : 'Compose in WhatsApp'}</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="flex min-h-[48px] items-center justify-center gap-2 border border-[#641D2B] bg-[#FFF9EF] px-5 py-3 text-sm font-bold tracking-wide text-[#641D2B] transition-colors hover:bg-[#641D2B]/8"
            >
              {copied ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />}
              <span>{copied ? (isBn ? BENGALI_COPY.rsvp.copied : 'Copied') : (isBn ? BENGALI_COPY.rsvp.copyMessage : 'Copy Message')}</span>
            </button>
          </div>

          {!WEDDING_DATA.rsvp.whatsappNumber && (
            <p className="border-t border-[#B88945]/45 pt-4 text-xs leading-relaxed text-[#641D2B]/80">
              {isBn
                ? BENGALI_COPY.rsvp.previewNote
                : 'Preview note: No official RSVP phone number or deadline has been supplied yet. Tapping “Compose in WhatsApp” opens a pre-filled message so you can pick your family contact directly.'}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleShareInvite}
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#641D2B] underline underline-offset-4 hover:text-[#A52B32]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? BENGALI_COPY.rsvp.shareInvite : 'Share this Invitation'}</span>
            </button>
          </div>
        </div>
      </div>

      {sharedMsg &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-[9999] flex -translate-x-1/2 items-center gap-2.5 border border-[#D8C29A] bg-[#2B0910]/95 px-5 py-3 text-sm font-medium text-[#FFF9EF] shadow-xl backdrop-blur-sm"
          >
            <Share2 className="h-4 w-4 shrink-0 text-[#D8C29A]" aria-hidden="true" />
            <span>{isBn ? sharedMsg : 'Invitation has been shared.'}</span>
          </div>,
          document.body
        )}
    </section>
  );
};

interface CreditsModalProps {
  open: boolean;
  onClose: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B0910]/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-title"
      onClick={onClose}
    >
      <div
        className="on-ivory stationery-surface stationery-frame relative max-h-[85vh] w-full max-w-3xl overflow-y-auto p-6 text-[#641D2B] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close asset inventory and notes"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center text-[#641D2B] hover:bg-[#641D2B]/10"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 id="credits-title" className="font-display text-3xl font-semibold text-[#641D2B]">
          Asset Inventory &amp; Family Review Notes
        </h3>

        <div className="mt-5 border border-[#B88945]/60 bg-[#FFF9EF] p-4 text-sm leading-relaxed">
          <p className="font-bold">Items flagged for family confirmation before final public release:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[#641D2B]/90">
            <li>Date/weekday verification: Saturday 19 Feb 2028 and Sunday 20 Feb 2028 both match the Gregorian calendar.</li>
            <li>Sharing title order: Set to Bride-first (“Sreejonee &amp; Rohit”) to match Section B1 preference (note: B2 showed “[Groom] &amp; [Bride]”).</li>
            <li>Ceremony &amp; Haldi end times: Left blank as requested; calendar dialog never invents a duration automatically.</li>
            <li>RSVP WhatsApp number &amp; deadline: Not yet supplied; set in <code>src/data/wedding.ts</code> once approved.</li>
            <li>Website domain: Not supplied; canonical preview URL resolves dynamically.</li>
          </ul>
        </div>

        <h4 className="font-display mt-6 text-2xl font-semibold text-[#641D2B]">
          Bengali Interface Labels
        </h4>
        <div className="mt-2 overflow-x-auto border border-[#B88945]/50">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#B88945]/50 bg-[#E8DAC2]">
                <th className="p-2.5 font-bold">English</th>
                <th className="p-2.5 font-bold">Bengali</th>
                <th className="p-2.5 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {WEDDING_DATA.bengaliInterfaceLabels.map((lbl) => (
                <tr key={lbl.en} className="border-b border-[#B88945]/30 last:border-b-0">
                  <td className="p-2.5">{lbl.en}</td>
                  <td className="font-bn-body p-2.5" lang="bn">{lbl.bn}</td>
                  <td className="p-2.5 text-xs">{lbl.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 className="font-display mt-6 text-2xl font-semibold text-[#641D2B]">
          Asset Inventory &amp; Credits
        </h4>
        <div className="mt-2 overflow-x-auto border border-[#B88945]/50">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#B88945]/50 bg-[#E8DAC2]">
                <th className="p-2.5 font-bold">Asset</th>
                <th className="p-2.5 font-bold">Purpose</th>
                <th className="p-2.5 font-bold">Source &amp; Licence</th>
                <th className="p-2.5 font-bold">Dimensions / Format</th>
              </tr>
            </thead>
            <tbody>
              {WEDDING_DATA.assetInventory.map((item) => (
                <tr key={item.name} className="border-b border-[#B88945]/30 last:border-b-0">
                  <td className="p-2.5 font-bold">{item.name}</td>
                  <td className="p-2.5">{item.purpose}</td>
                  <td className="p-2.5">{item.source} · {item.licence}</td>
                  <td className="p-2.5">{item.dimensions} · {item.format}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
