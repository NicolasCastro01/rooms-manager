import { describe, expect, it } from 'vitest';
import { CheckHealth } from '@/application/check-health';
import type { Clock } from '@/domain/ports/clock';

class FixedClock implements Clock {
  constructor(private readonly instant: Date) {}

  now(): Date {
    return this.instant;
  }
}

describe('CheckHealth', () => {
  it('reports ok with the instant given by the clock', () => {
    const instant = new Date('2026-01-01T12:00:00.000Z');
    const checkHealth = new CheckHealth(new FixedClock(instant));

    const health = checkHealth.execute();

    expect(health.status).toBe('ok');
    expect(health.checkedAt).toEqual(instant);
  });
});
