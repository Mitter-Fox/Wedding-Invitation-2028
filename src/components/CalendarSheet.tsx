import React, { useEffect, useState } from 'react';
import { Calendar, Download, ExternalLink, X } from 'lucide-react';
import {
  addMinutesToIso,
  buildGoogleCalendarUrl,
  downloadIcsFile,
  isWhatsAppInAppBrowser,
  type CalendarEventInput,
} from '../utils/calendar';

export interface CalendarTarget {
  id: string;
  title: string;
  description: string;
  location: string;
  startIso: string;
  startDisplay: string;
  suppliedEndIso: string | null;
  suppliedEndDisplay: string | null;
  filename: string;
}

interface CalendarSheetProps {
  target: CalendarTarget | null;
  onClose: () => void;
}

const REMINDER_OPTIONS = [
  { minutes: 60, label: '1 hour reminder' },
  { minutes: 120, label: '2 hours reminder' },
  { minutes: 180, label: '3 hours reminder' },
  { minutes: 240, label: '4 hours reminder' },
];

export const CalendarSheet: React.FC<CalendarSheetProps> = ({ target, onClose }) => {
  const [selectedMinutes, setSelectedMinutes] = useState<number | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    setSelectedMinutes(null);
    setDownloaded(false);
  }, [target?.id]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const hasSuppliedEnd = Boolean(target.suppliedEndIso);
  const resolvedEndIso = hasSuppliedEnd
    ? target.suppliedEndIso!
    : selectedMinutes
      ? addMinutesToIso(target.startIso, selectedMinutes)
      : null;

  const calendarEvent: CalendarEventInput | null = resolvedEndIso
    ? {
        id: target.id,
        title: target.title,
        description: target.description,
        location: target.location,
        startIso: target.startIso,
        endIso: resolvedEndIso,
      }
    : null;

  const inWhatsApp = isWhatsAppInAppBrowser();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B0910]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-sheet-title"
      onClick={onClose}
    >
      <div
        className="on-ivory stationery-surface stationery-frame relative w-full max-w-md p-6 text-[#641D2B] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close calendar dialog"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center text-[#641D2B] transition-colors hover:bg-[#641D2B]/10"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#641D2B]/75">
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Add to Calendar · IST</span>
        </div>

        <h3 id="calendar-sheet-title" className="font-display text-3xl font-semibold leading-tight text-[#641D2B]">
          {target.title}
        </h3>

        <p className="mt-3 text-sm text-[#641D2B]/90">
          <span className="font-bold">Starts:</span> {target.startDisplay}
        </p>
        {hasSuppliedEnd ? (
          <p className="mt-1 text-sm text-[#641D2B]/90">
            <span className="font-bold">Ends:</span> {target.suppliedEndDisplay}
          </p>
        ) : (
          <div className="mt-4 border border-[#B88945]/70 bg-[#FFF9EF] p-4 text-sm leading-relaxed text-[#641D2B]">
            <p className="font-bold">No end time supplied by the family</p>
            <p className="mt-1 text-[#641D2B]/85">
              We never invent an event duration. If you would like to save a reminder in your calendar now, please choose how long you wish your reminder block to last.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {REMINDER_OPTIONS.map((opt) => (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setSelectedMinutes(opt.minutes)}
                  className={`min-h-[44px] border px-3 py-2 text-xs font-bold transition-colors ${
                    selectedMinutes === opt.minutes
                      ? 'border-[#641D2B] bg-[#641D2B] text-[#FFF9EF]'
                      : 'border-[#B88945] bg-[#FFF9EF] text-[#641D2B] hover:bg-[#641D2B]/8'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-3 text-sm text-[#641D2B]/85">
          <span className="font-bold">Venue:</span> {target.location}
        </p>

        {calendarEvent && (
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={buildGoogleCalendarUrl(calendarEvent)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] items-center justify-center gap-2 bg-[#641D2B] px-5 py-3 text-sm font-bold tracking-wide text-[#FFF9EF] transition-colors hover:bg-[#4B141F]"
            >
              <span>Open Google Calendar</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => {
                downloadIcsFile(calendarEvent, target.filename);
                setDownloaded(true);
              }}
              className="flex min-h-[46px] items-center justify-center gap-2 border border-[#641D2B] bg-[#FFF9EF] px-5 py-3 text-sm font-bold tracking-wide text-[#641D2B] transition-colors hover:bg-[#641D2B]/8"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download .ics File (Apple / Outlook)</span>
            </button>

            {downloaded && (
              <p className="text-center text-xs font-bold text-[#641D2B]" role="status">
                Calendar file downloaded with Asia/Kolkata timezone and UTF-8 Bengali text.
              </p>
            )}
          </div>
        )}

        {inWhatsApp && (
          <div className="mt-4 border-t border-[#B88945]/50 pt-3 text-xs leading-relaxed text-[#641D2B]/85">
            <p className="font-bold">Opening from WhatsApp?</p>
            <p className="mt-1">
              In-app browsers sometimes pause .ics downloads. Tap the menu icon (⋮) and choose “Open in browser” (Chrome/Safari), or use the Google Calendar button above.
            </p>
          </div>
        )}
        {!inWhatsApp && (
          <p className="mt-4 border-t border-[#B88945]/50 pt-3 text-xs leading-relaxed text-[#641D2B]/80">
            Note: If you opened this link inside WhatsApp, use “Open in Chrome / Safari” for .ics files, or tap Google Calendar above.
          </p>
        )}
      </div>
    </div>
  );
};
