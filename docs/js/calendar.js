// The next sitting as an entry for the calendar.
import { tr } from './data.js';

const two = (n) => String(n).padStart(2, '0');
const stamp = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
const address = () => location.origin + location.pathname;
const about = () => tr('First comes what you learned last time.', 'Zuerst kommt, was du beim letzten Mal gelernt hast.');
const escaped = (text) => text.replace(/[\\;,]/g, '\\$&'); // calendar files need a backslash before commas

/** This time tomorrow, or on the day of `next` if there is nothing to do before, to the quarter of an hour, written the way a date field wants it. */
export function tomorrow(now = Date.now(), next = 0) {
  const d = new Date(now);
  do d.setDate(d.getDate() + 1); while (d.getTime() < next && next < Infinity); // the same time of day, on the first day on which something is due
  d.setMinutes(Math.round(d.getMinutes() / 15) * 15, 0, 0);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}T${two(d.getHours())}:${two(d.getMinutes())}`;
}

export const googleLink = (from, minutes) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: 'Map Trainer', dates: `${stamp(from)}/${stamp(from + minutes * 60000)}`, details: `${about()} ${address()}` })}`;

export const calendarFile = (from, minutes) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Map Trainer//EN', 'BEGIN:VEVENT', `UID:${stamp(from)}-${Math.random().toString(36).slice(2)}@map-trainer`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(from)}`, `DTEND:${stamp(from + minutes * 60000)}`, 'SUMMARY:Map Trainer', `DESCRIPTION:${escaped(about())}`, `URL:${address()}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Map Trainer', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');

export function addToCalendar(how, value, minutes) {
  const from = new Date(value).getTime();
  if (!from) return;
  if (how === 'google') return window.open(googleLink(from, minutes), '_blank', 'noopener');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([calendarFile(from, minutes)], { type: 'text/calendar' }));
  a.download = 'map-trainer.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
