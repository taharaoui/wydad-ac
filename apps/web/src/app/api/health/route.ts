import { NextResponse } from 'next/server';
import { API_BASE, COMPETITION_ID } from '@/lib/stats-api';

export const dynamic = 'force-dynamic';

/**
 * Deployment check: is the TheStatsAPI key configured, and does the API answer from here?
 * Never returns the key itself.
 */
export async function GET() {
  const key = process.env.STATS_API_KEY;
  const result: Record<string, unknown> = {
    statsApiKeyConfigured: Boolean(key),
    statsApiKeyLength: key?.length ?? 0,
    statsApiBaseUrl: API_BASE,
    vercelEnv: process.env.VERCEL_ENV ?? null,
  };

  if (key) {
    try {
      const res = await fetch(`${API_BASE}/football/competitions/${COMPETITION_ID}`, {
        headers: { Authorization: `Bearer ${key}` },
        cache: 'no-store',
      });
      result.apiStatus = res.status;
      result.rateLimitPerMinute = res.headers.get('x-ratelimit-limit');
      result.rateLimitRemaining = res.headers.get('x-ratelimit-remaining');
      if (!res.ok) result.apiError = (await res.text()).slice(0, 300);
    } catch (err) {
      result.apiStatus = 'network-error';
      result.apiError = err instanceof Error ? err.message : String(err);
    }
  }

  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
