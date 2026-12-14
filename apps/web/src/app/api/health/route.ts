import { NextResponse } from 'next/server';
import { API_BASE, COMPETITION_ID } from '@/lib/stats-api';

export const dynamic = 'force-dynamic';

/**
 * Deployment check: is the TheStatsAPI key configured? Never returns the key itself, and never calls
 * the API: it allows 200 requests a month for the whole site (lib/stats-api.ts), and a check hit by
 * a monitor would use them up.
 */
export async function GET() {
  const key = process.env.STATS_API_KEY;
  return NextResponse.json(
    {
      statsApiKeyConfigured: Boolean(key),
      statsApiKeyLength: key?.length ?? 0,
      statsApiBaseUrl: API_BASE,
      competition: COMPETITION_ID,
      vercelEnv: process.env.VERCEL_ENV ?? null,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
