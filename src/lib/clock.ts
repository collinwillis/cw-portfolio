/**
 * The visitor's own clock, formatted the way their devices show it. Shared by
 * server and client code (no 'use client'), so the inline script that paints
 * the lock screen before hydration uses the exact same functions as React.
 */

/** 'h12' or 'h23', from the visitor's locale. Every clock on the page follows it. */
export function hourCycle(): string {
  try {
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle || 'h12';
  } catch {
    return 'h12';
  }
}

/**
 * 9:41 in 12-hour locales, 09:41 in 24-hour ones. withPeriod adds AM/PM in
 * 12-hour locales only, the way a Mac menu bar does.
 */
export function clockText(date: Date, cycle: string, withPeriod: boolean): string {
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const hours = date.getHours();
  if (cycle === 'h23' || cycle === 'h24') return String(hours).padStart(2, '0') + ':' + minutes;
  const period = withPeriod ? (hours >= 12 ? ' PM' : ' AM') : '';
  return (hours % 12 || 12) + ':' + minutes + period;
}

/**
 * Thursday, November 19, in the order the visitor's English puts it (Thursday
 * 19 November in en-GB), read from the same locale as hourCycle(). Other
 * languages get US English, like the rest of the page. Self-contained, since
 * the inline script embeds its source.
 */
export function lockDateText(date: Date): string {
  let locale = 'en-US';
  try {
    const own = new Intl.DateTimeFormat().resolvedOptions().locale;
    if (/^en(-|$)/i.test(own)) locale = own;
  } catch {}
  return date.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' });
}

/** Thu Nov 19, as the menu bar shows it (Thu 19 Nov in en-GB), from the same locale as lockDateText. */
export function menuDateText(date: Date): string {
  let locale = 'en-US';
  try {
    const own = new Intl.DateTimeFormat().resolvedOptions().locale;
    if (/^en(-|$)/i.test(own)) locale = own;
  } catch {}
  return date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' }).replace(/,/g, '');
}

export function formatClock(date: Date, withPeriod = false) {
  return clockText(date, hourCycle(), withPeriod);
}

export const formatLockDate = lockDateText;
export const formatMenuDate = menuDateText;

/**
 * Runs inline, right after the lock screen's markup, before first paint: it
 * writes the visitor's date and time into the lock screen and marks it ready,
 * which starts the entrance. Built from the functions above, so the first
 * paint and React's later renders always agree. It also sets html[data-js]
 * first, so CSS can hide what scripts will reveal without hiding it from
 * visitors who have scripts turned off.
 */
export const LOCK_READY_SCRIPT = `(function(){try{
document.documentElement.setAttribute('data-js','');
var hourCycle=${hourCycle.toString()};
var clockText=${clockText.toString()};
var lockDateText=${lockDateText.toString()};
var lock=document.querySelector('[data-lock]');
if(!lock)return;
var now=new Date();
var date=lock.querySelector('[data-lock-date]');
var clock=lock.querySelector('[data-lock-clock]');
if(date)date.textContent=lockDateText(now);
if(clock)clock.textContent=clockText(now,hourCycle(),false);
lock.setAttribute('data-ready','');
}catch(e){}})();`;
