import { localDateInput } from './dates';

/**
 * How many days in a row a member has come in, counted back from today.
 *
 * A streak that has not been extended *yet* today is still alive: someone who
 * trains every evening should not see zero every morning. So the count starts
 * from today when there is a visit today, otherwise from yesterday, and is
 * zero only once a whole day has been missed.
 *
 * Days are the member's local calendar days, and several check-ins on one day
 * count once. `capped` is set when the streak runs past the oldest visit the
 * server sent (it sends the latest 30), so the true count may be higher and
 * the screen should say "30+" rather than a number that is only a floor.
 */
export function dayStreak(
  checkIns: readonly { checkedInAt: string }[],
  now: Date = new Date(),
  fetchedLimit = 30,
): { days: number; capped: boolean } {
  const days = new Set(checkIns.map(c => localDateInput(new Date(c.checkedInAt))));
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(localDateInput(cursor))) cursor.setDate(cursor.getDate() - 1);

  let count = 0;
  while (days.has(localDateInput(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  // Every day we were sent was part of the run, and there may be more before.
  const capped = count > 0 && checkIns.length >= fetchedLimit && count === days.size;
  return { days: count, capped };
}

/** Distinct days visited since Monday of the current week. */
export function visitsThisWeek(checkIns: readonly { checkedInAt: string }[], now: Date = new Date()): number {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const days = new Set(
    checkIns
      .map(c => new Date(c.checkedInAt))
      .filter(d => d >= monday)
      .map(localDateInput),
  );
  return days.size;
}
