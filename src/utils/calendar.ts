import type { WeddingFunction } from '../data/wedding';

/**
 * Escape text according to RFC 5545 for .ics files.
 */
function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Fold content lines at <= 75 UTF-8 octets (RFC 5545 §3.1) without splitting
 * multi-byte UTF-8 Bengali characters.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  const maxBytes = 74;
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const char of Array.from(line)) {
    const charBytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? maxBytes : maxBytes - 1; // account for leading space
    if (currentBytes + charBytes > limit && current.length > 0) {
      parts.push(current);
      current = char;
      currentBytes = charBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current) parts.push(current);

  return parts.map((p, idx) => (idx === 0 ? p : ` ${p}`)).join('\r\n');
}

/**
 * Format an ISO timestamp with +05:30 offset into local floating Asia/Kolkata
 * YYYYMMDDTHHMMSS string for TZID=Asia/Kolkata.
 */
export function toKolkataIcsDateTime(isoWithOffset: string): string {
  const d = new Date(isoWithOffset);
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const hh = map.hour === '24' ? '00' : map.hour;
  return `${map.year}${map.month}${map.day}T${hh}${map.minute}${map.second}`;
}

/**
 * Format an ISO timestamp into UTC YYYYMMDDTHHMMSSZ for Google Calendar URLs.
 */
export function toGoogleUtcDateTime(isoWithOffset: string): string {
  const d = new Date(isoWithOffset);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

/**
 * Compute explicit end time ISO only when the user explicitly selects a
 * reminder duration for events whose end time was not supplied by the family.
 */
export function addMinutesToIso(startIso: string, minutes: number): string {
  const d = new Date(startIso);
  d.setMinutes(d.getMinutes() + minutes);
  return d.toISOString();
}

export interface CalendarEventInput {
  id: string;
  title: string;
  description: string;
  location: string;
  startIso: string;
  endIso: string;
}

/**
 * Build a Google Calendar template URL (Asia/Kolkata timezone).
 */
export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toGoogleUtcDateTime(event.startIso)}/${toGoogleUtcDateTime(event.endIso)}`,
    details: event.description,
    location: event.location,
    ctz: 'Asia/Kolkata',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Build a valid UTF-8 .ics file string with VTIMEZONE for Asia/Kolkata,
 * deterministic unique UID, RFC 5545 escaping, and UTF-8 safe line folding.
 */
export function buildIcsContent(event: CalendarEventInput): string {
  const dtStamp = toGoogleUtcDateTime(new Date().toISOString());
  const dtStart = toKolkataIcsDateTime(event.startIso);
  const dtEnd = toKolkataIcsDateTime(event.endIso);
  const uid = `${event.id}-20280220@sreejonee-rohit-wedding.local`;

  const rawLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sreejonee and Rohit Wedding//Kolkata//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
    `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return rawLines.map(foldIcsLine).join('\r\n') + '\r\n';
}

export function downloadIcsFile(event: CalendarEventInput, filename: string): void {
  const content = buildIcsContent(event);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Resolve the official end ISO for a wedding function without ever inventing
 * a duration: calendarEndIso first, then endIso, otherwise null.
 */
export function getSuppliedEndIso(fn: WeddingFunction): string | null {
  return fn.calendarEndIso || fn.endIso || null;
}

/**
 * Detect WhatsApp / common in-app browsers where .ics downloads may need guidance.
 */
export function isWhatsAppInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /WhatsApp|FBAN|FBAV|Instagram/i.test(navigator.userAgent || '');
}
