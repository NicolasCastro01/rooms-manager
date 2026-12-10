import type { HealthStatus } from '@/domain/health-status';
import type { Clock } from '@/domain/ports/clock';

export class CheckHealth {
  constructor(private readonly clock: Clock) {}

  execute(): HealthStatus {
    return { status: 'ok', checkedAt: this.clock.now() };
  }
}
