import { describe, expect, it } from 'vitest';
import { dayStreak, visitsThisWeek } from '../../src/utils/streak';

/** A check-in at local `hour` o'clock, `daysAgo` days before `now`. */
const at = (now: Date, daysAgo: number, hour = 18) => ({
  checkedInAt: new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour).toISOString(),
});

// A Thursday, mid-morning.
const NOW = new Date(2026, 11, 3, 10);

describe('dayStreak', () => {
  it('is zero with no visits', () => {
    expect(dayStreak([], NOW)).toEqual({ days: 0, capped: false });
  });

  it('counts consecutive days ending today', () => {
    expect(dayStreak([at(NOW, 0, 7), at(NOW, 1), at(NOW, 2)], NOW).days).toBe(3);
  });

  it('keeps a streak alive that has not been extended yet today', () => {
    expect(dayStreak([at(NOW, 1), at(NOW, 2)], NOW).days).toBe(2);
  });

  it('breaks after a whole missed day', () => {
    expect(dayStreak([at(NOW, 2), at(NOW, 3)], NOW).days).toBe(0);
    expect(dayStreak([at(NOW, 0, 7), at(NOW, 2), at(NOW, 3)], NOW).days).toBe(1);
  });

  it('counts two check-ins on one day once', () => {
    expect(dayStreak([at(NOW, 0, 7), at(NOW, 0, 9), at(NOW, 1)], NOW).days).toBe(2);
  });

  it('flags a streak that runs past the oldest fetched visit', () => {
    const thirty = Array.from({ length: 30 }, (_, i) => at(NOW, i, 7));
    expect(dayStreak(thirty, NOW)).toEqual({ days: 30, capped: true });
  });

  it('is not capped when the run ends inside the fetched window', () => {
    const visits = [...Array.from({ length: 5 }, (_, i) => at(NOW, i, 7)), ...Array.from({ length: 25 }, (_, i) => at(NOW, i + 7, 7))];
    expect(dayStreak(visits, NOW)).toEqual({ days: 5, capped: false });
  });
});

describe('visitsThisWeek', () => {
  it('counts distinct days since Monday', () => {
    // Thursday: Mon (3 ago), Wed (1 ago) twice, today; last Sunday (4 ago) is out.
    expect(visitsThisWeek([at(NOW, 0, 7), at(NOW, 1, 7), at(NOW, 1, 19), at(NOW, 3), at(NOW, 4)], NOW)).toBe(3);
  });

  it('treats Sunday as the end of the week, not the start', () => {
    const sunday = new Date(2026, 11, 6, 10);
    expect(visitsThisWeek([at(sunday, 0), at(sunday, 6)], sunday)).toBe(2);
  });
});
