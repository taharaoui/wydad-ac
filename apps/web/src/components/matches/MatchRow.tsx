import { Link } from '@/i18n/navigation';
import type { Match } from '@/types';
import { isWydad } from '@/lib/clubs';
import { TeamCrest } from '@/components/ui/TeamCrest';
import { LocalKickoff } from '@/components/ui/LocalKickoff';

/** A game in a calendar list: date (and time until it's played), both teams, score, matchday; a link when `href` is given */
export function MatchRow({ match, locale, href }: { match: Match; locale: string; href?: string }) {
  const isFinished = match.status === 'finished';
  const isLive = match.status === 'live';

  const isWydadHome = isWydad(match.home_team.id);
  const wydadScore = isWydadHome ? match.score_home : match.score_away;
  const opponentScore = isWydadHome ? match.score_away : match.score_home;
  const isWin = wydadScore !== null && opponentScore !== null && wydadScore > opponentScore;
  const isDraw = wydadScore !== null && opponentScore !== null && wydadScore === opponentScore;

  const cls = 'group flex items-center gap-4 rounded-xl border border-border bg-surface p-4';
  const body = (
    <>
      {/* Date column */}
      <div className="w-16 shrink-0 text-center">
        <p className="text-xs text-fg-muted">
          <LocalKickoff iso={match.kickoff} locale={locale} kind="date" />
        </p>
        {!isFinished && !isLive && (
          <p className="mt-0.5 text-sm font-semibold text-fg">
            <LocalKickoff iso={match.kickoff} locale={locale} kind="time" />
          </p>
        )}
        {isLive && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-wydad-red">
            <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-wydad-logo" />
            {match.minute}&apos;
          </span>
        )}
        {isFinished && (
          <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${
            isWin ? 'bg-accent-green-bg text-accent-green' :
            isDraw ? 'bg-accent-gold-bg text-accent-gold' :
            'bg-wydad-red-soft text-wydad-red'
          }`}>
            {isWin ? 'W' : isDraw ? 'D' : 'L'}
          </span>
        )}
      </div>

      {/* Teams + score */}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className={`flex items-center gap-2 text-sm font-medium ${
            isWydad(match.home_team.id) ? 'font-bold text-fg' : 'text-fg-secondary'
          }`}>
            <TeamCrest team={match.home_team} size={20} fallbackClassName="rounded bg-surface-secondary text-fg-muted" />
            <span className="truncate">{match.home_team.name}</span>
          </p>
          <p className={`mt-1.5 flex items-center gap-2 text-sm font-medium ${
            isWydad(match.away_team.id) ? 'font-bold text-fg' : 'text-fg-secondary'
          }`}>
            <TeamCrest team={match.away_team} size={20} fallbackClassName="rounded bg-surface-secondary text-fg-muted" />
            <span className="truncate">{match.away_team.name}</span>
          </p>
        </div>

        {(isFinished || isLive) && (
          <div className="shrink-0 text-end">
            <p className={`text-sm font-bold leading-5 ${
              isWydad(match.home_team.id) ? 'text-fg' : 'text-fg-secondary'
            }`}>
              {match.score_home}
            </p>
            <p className={`mt-1.5 text-sm font-bold leading-5 ${
              isWydad(match.away_team.id) ? 'text-fg' : 'text-fg-secondary'
            }`}>
              {match.score_away}
            </p>
          </div>
        )}
      </div>

      {/* Matchday */}
      {match.matchday && (
        <div className="hidden shrink-0 sm:block">
          <span className="text-xs text-fg-muted">
            J{match.matchday}
          </span>
        </div>
      )}

      {/* Arrow */}
      {href && (
        <svg className="h-4 w-4 shrink-0 text-fg-muted transition-colors group-hover:text-wydad-red rtl:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      )}
    </>
  );
  return href ? (
    <Link href={href} className={`${cls} transition-all hover:border-wydad-red/30 hover:shadow-sm`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
