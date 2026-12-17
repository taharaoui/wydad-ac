import { NextResponse } from 'next/server';
import { API_BASE, BOTOLA_LEAGUE_ID } from '@/lib/goal-api';

export const dynamic = 'force-dynamic';

/**
 * Deployment check: is the Goal API key configured? Never returns the key itself, and never calls
 * the API: it allows 1,000 requests a day for the whole site (lib/goal-api.ts), and a check hit by
 * a monitor would eat into them.
 */
export async function GET() {
  const key = process.env.GOAL_API_KEY;
  return NextResponse.json(
    {
      goalApiKeyConfigured: Boolean(key),
      goalApiKeyLength: key?.length ?? 0,
      goalApiBaseUrl: API_BASE,
      league: BOTOLA_LEAGUE_ID,
      vercelEnv: process.env.VERCEL_ENV ?? null,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
