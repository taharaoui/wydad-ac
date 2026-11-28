import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getPlayerById } from '@/services/players';
import { Link } from '@/i18n/navigation';

/** Rendered on first visit, then cached: player ids are database ids, not known at build time */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = await params;
  const player = await getPlayerById(id);
  return player ? { title: player.name } : {};
}

export default async function PlayerDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'team' });
  const tf = await getTranslations({ locale, namespace: 'football' });

  const player = await getPlayerById(id);
  if (!player) notFound();

  const positionColors: Record<string, string> = {
    goalkeeper: 'bg-accent-gold-bg text-accent-gold',
    defender: 'bg-accent-blue-bg text-accent-blue',
    midfielder: 'bg-accent-green-bg text-accent-green',
    forward: 'bg-wydad-red-soft text-wydad-red',
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back link */}
      <Link
        href="/team"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
      >
        <svg className="h-4 w-4 rtl:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        {t('back_to_squad')}
      </Link>

      {/* Player header */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-surface-dark to-surface-dark-secondary">
        <div className="grid sm:grid-cols-3">
          {/* The player's shirt, or his number until there is one */}
          {player.jersey_image_url ? (
            <div className="relative aspect-[4/5] bg-[#e5e6e8]">
              <Image
                src={player.jersey_image_url}
                alt={tf('jersey_alt', { name: player.jersey_name ?? player.name, number: String(player.number) })}
                fill
                priority
                sizes="(min-width: 640px) 300px, 100vw"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-square items-center justify-center bg-white/5 sm:aspect-auto sm:min-h-[320px]">
              <span className="font-display text-8xl font-bold text-white/10">{player.number}</span>
            </div>
          )}

          {/* Info */}
          <div className="p-6 sm:col-span-2 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white text-2xl font-bold text-wydad-logo">
                {player.number}
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-display-md font-bold text-white sm:text-display-lg">
                  {player.name}
                </h1>
                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${positionColors[player.position] || ''}`}>
                  {t(player.position)}
                </span>
              </div>
            </div>
            <p className="mt-6 font-condensed text-lg font-bold text-white/60">{tf('season')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
