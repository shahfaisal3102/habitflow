import { describe, expect, it } from 'vitest';
import { calculateHabitStreak } from '../src/modules/streaks/streaks.calculator';
import { parseDateOnly } from '../src/utils/dateUtils';

describe('Streak Calculation Engine', () => {
  it('calculates daily consecutive streak and consistency accurately', () => {
    const result = calculateHabitStreak({
      startDate: parseDateOnly('2026-12-20'),
      scheduledDaysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [
        parseDateOnly('2026-12-20'),
        parseDateOnly('2026-12-21'),
        parseDateOnly('2026-12-22'),
        parseDateOnly('2026-12-23'),
      ],
      referenceDateStr: '2026-12-23',
      allowOneDayRecovery: false,
    });

    expect(result.currentStreak).toBe(4);
    expect(result.longestStreak).toBe(4);
    expect(result.dailyConsistency).toBe(100);
  });

  it('preserves active streak if today is not checked in yet', () => {
    const result = calculateHabitStreak({
      startDate: parseDateOnly('2026-12-20'),
      scheduledDaysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [
        parseDateOnly('2026-12-20'),
        parseDateOnly('2026-12-21'),
        parseDateOnly('2026-12-22'),
      ],
      referenceDateStr: '2026-12-23',
      allowOneDayRecovery: false,
    });

    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(3);
  });

  it('respects custom daysOfWeek schedule without breaking on unscheduled days', () => {
    // Mon (1), Wed (3), Fri (5) in Dec 2026: Dec 21=Mon, Dec 23=Wed, Dec 25=Fri
    const result = calculateHabitStreak({
      startDate: parseDateOnly('2026-12-21'),
      scheduledDaysOfWeek: [1, 3, 5],
      completedDates: [
        parseDateOnly('2026-12-21'),
        parseDateOnly('2026-12-23'),
        parseDateOnly('2026-12-25'),
      ],
      referenceDateStr: '2026-12-25',
      allowOneDayRecovery: false,
    });

    expect(result.currentStreak).toBe(3);
    expect(result.dailyConsistency).toBe(100);
  });

  it('uses 1-day recovery credit for a single missed day and resets on 2+ missed days', () => {
    const withRecovery = calculateHabitStreak({
      startDate: parseDateOnly('2026-12-20'),
      scheduledDaysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [
        parseDateOnly('2026-12-20'),
        parseDateOnly('2026-12-21'),
        // missed 2026-12-22
        parseDateOnly('2026-12-23'),
      ],
      referenceDateStr: '2026-12-23',
      allowOneDayRecovery: true,
    });

    expect(withRecovery.currentStreak).toBe(3);
    expect(withRecovery.recoveryCreditsUsed).toBe(1);

    const broken = calculateHabitStreak({
      startDate: parseDateOnly('2026-12-20'),
      scheduledDaysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [
        parseDateOnly('2026-12-20'),
        // missed 21 and 22
        parseDateOnly('2026-12-23'),
      ],
      referenceDateStr: '2026-12-23',
      allowOneDayRecovery: true,
    });

    expect(broken.currentStreak).toBe(1);
    expect(broken.longestStreak).toBe(1);
  });
});
