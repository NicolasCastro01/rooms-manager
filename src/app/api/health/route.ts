import { makeCheckHealth } from '@/main/composition-root';

export const dynamic = 'force-dynamic';

export function GET(): Response {
  const health = makeCheckHealth().execute();
  return Response.json({ status: health.status, checkedAt: health.checkedAt.toISOString() });
}
