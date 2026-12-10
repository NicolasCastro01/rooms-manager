import { CheckHealth } from '@/application/check-health';
import { SystemClock } from '@/infrastructure/system-clock';

export const makeCheckHealth = (): CheckHealth => new CheckHealth(new SystemClock());
