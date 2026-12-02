import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

interface Team {
  key: string;
  href: string;
  name: string;
  kicker: string;
  image: string;
  imagePosition: string;
  links: { label: string; href: string }[];
}

/** Entry points to the three teams the club presents: first team, Espoirs (U25) and basketball */
export function TeamsHub({ title }: { title?: string }) {
  const t = useTranslations('home');
  const tFoot = useTranslations('football');
  const tBasket = useTranslations('basketball');

  const teams: Team[] = [
    {
      key: 'first_team',
      href: '/team',
      name: tFoot('first_team'),
      kicker: tFoot('section'),
      image: '/images/news/wydad-amal-tiznit-lineup.jpg',
      imagePosition: 'center 88%',
      links: [
        { label: tFoot('squad'), href: '/team' },
        { label: tFoot('fixtures'), href: '/matches' },
        { label: tFoot('standings'), href: '/standings' },
      ],
    },
    {
      key: 'espoirs',
      href: '/team/espoirs',
      name: tFoot('espoirs'),
      kicker: tFoot('section'),
      // The Benjelloun complex, where the club's young players train
      image: '/images/club/complexe-benjelloun.webp',
      imagePosition: 'center',
      links: [
        { label: tFoot('squad'), href: '/team/espoirs' },
        { label: tFoot('staff'), href: '/team/espoirs/staff' },
        { label: tFoot('fixtures'), href: '/team/espoirs/fixtures' },
      ],
    },
    {
      key: 'basketball',
      href: '/basketball',
      name: tBasket('title'),
      kicker: tBasket('section'),
      image: '/images/sections/basketball/DeW_Tegsgve.jpg',
      imagePosition: 'center 20%',
      links: [
        { label: tBasket('squad'), href: '/basketball/squad' },
        { label: tFoot('fixtures'), href: '/basketball' },
        { label: tBasket('standings'), href: '/basketball/standings' },
      ],
    },
  ];

  return (
    <section aria-labelledby="home-teams" className="pb-16">
      <h2 id="home-teams" className="mb-6 font-condensed text-4xl font-extrabold uppercase italic leading-none text-fg rtl:not-italic">
        {title ?? t('teams_title')}
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3 lg:gap-6">
        {teams.map((team) => (
          <li key={team.key} className="group relative aspect-[16/11] overflow-hidden bg-wydad-burgundy sm:aspect-[3/4]">
            <Image
              src={team.image}
              alt=""
              fill
              sizes="(min-width: 640px) 33vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
              style={{ objectPosition: team.imagePosition }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/5" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <p className="font-condensed text-xs font-bold uppercase tracking-[0.16em] text-white/75">{team.kicker}</p>
              <h3 className="mt-1 font-condensed text-3xl font-extrabold uppercase italic leading-none text-white rtl:not-italic lg:text-4xl">
                {/* The whole card opens the team; its quick links sit above this stretched link */}
                <Link href={team.href} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-4 focus-visible:after:ring-inset focus-visible:after:ring-white">
                  {team.name}
                </Link>
              </h3>
              <span className="mt-3 block h-[3px] w-10 bg-wydad-logo transition-all duration-300 group-hover:w-16" aria-hidden />
              <ul className="relative mt-4 flex flex-wrap gap-x-4 gap-y-1">
                {team.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-8 items-center font-condensed text-sm font-bold uppercase tracking-wide text-white/80 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
