import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HONOURS, seasonYear, type Lang } from "@/lib/palmares";
import {
  HonoursPanel,
  type HonoursSport,
  type ShelfTrophy,
} from "./HonoursPanel";

/**
 * Trophies on the home shelf, left to right: the league plate and the Champions League trophy in the
 * middle, the others around them. `box` is the trophy's silhouette inside its render (left, top,
 * right, bottom, as fractions of the image), measured on public/trophies/<id>-mask.png, so every
 * trophy stands on the same shelf line whatever the framing of its render. `height` is relative to
 * the tallest (1). Renders exist only for these eight; the others are counted on the right.
 */
const SHELF: {
  id: string;
  box: [number, number, number, number];
  height: number;
}[] = [
  {
    id: "north-african-championship",
    box: [0.281, 0.012, 0.692, 0.952],
    height: 0.74,
  },
  { id: "arab-champions-cup", box: [0.242, 0.083, 0.806, 0.996], height: 0.7 },
  { id: "throne-cup", box: [0.089, 0.046, 0.883, 0.996], height: 0.84 },
  { id: "botola", box: [0.014, 0.102, 0.964, 0.861], height: 0.8 },
  { id: "caf-champions-league", box: [0.331, 0.098, 0.667, 0.888], height: 1 },
  {
    id: "african-cup-winners-cup",
    box: [0.256, 0.075, 0.714, 0.923],
    height: 0.74,
  },
  { id: "caf-super-cup", box: [0.228, 0.145, 0.783, 0.813], height: 0.66 },
  { id: "afro-asian-cup", box: [0.128, 0.05, 0.864, 0.871], height: 0.68 },
];

/**
 * The museum on the home page: the club's trophies on one shelf, and beside it the titles per
 * competition up to a chosen year, for football and basketball. Counts come from the club's one list
 * of honours (lib/club-info.ts, through lib/palmares.ts), never typed here. The full museum stays on
 * /club/honours.
 */
export async function MuseumShowcase({
  locale,
  title,
}: {
  locale: string;
  title?: string;
}) {
  const t = await getTranslations("museum");
  const lang = locale as Lang;

  const football: HonoursSport = {
    key: "football",
    competitions: HONOURS.map((h) => ({
      id: h.id,
      name: h.name[lang],
      scope: h.scope,
      years: h.seasons.map(seasonYear),
    })),
  };
  // No basketball honours are recorded on the site yet: the tab says so instead of showing numbers
  const basket: HonoursSport = { key: "basket", competitions: [] };

  const shelf: ShelfTrophy[] = SHELF.flatMap(({ id, box, height }) => {
    const h = HONOURS.find((x) => x.id === id);
    if (!h?.photo?.mask) return [];
    return [
      {
        id,
        src: h.photo.src,
        mask: h.photo.mask,
        alt: h.photo.alt[lang],
        box,
        height,
        aspect: h.photo.width / h.photo.height,
      },
    ];
  });

  return (
    <div className="relative mx-3 sm:mx-4 md:mx-8">
      <section
        aria-labelledby="home-museum"
        className="relative isolate overflow-hidden rounded-[1.25rem] bg-museum-hall text-museum-ivory sm:rounded-[1.5rem] md:rounded-[2rem]"
      >
        {/* One warm light from the ceiling */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_30%_0%,rgb(242_226_196/0.07),transparent_75%)]"
          aria-hidden
        />

        <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-12 lg:py-16">
          <p className="font-body text-[11px] font-medium uppercase tracking-[0.42em] text-museum-champagne sm:text-xs rtl:tracking-normal">
            {t("home_label")}
          </p>
          <h2
            id="home-museum"
            className="mt-3 max-w-3xl font-serif text-[2.2rem] font-medium leading-[1.05] sm:text-5xl lg:text-[3.5rem]"
          >
            {title ?? t("home_title")}
          </h2>

          <div className="mt-8">
            <HonoursPanel
              sports={[football, basket]}
              shelf={shelf}
              currentYear={new Date().getFullYear()}
            />
          </div>

          <Link
            href="/club/honours"
            className="group mt-8 inline-flex min-h-11 items-center gap-3 rounded-full border border-museum-champagne/40 px-6 py-2.5 font-body text-sm font-semibold text-museum-ivory transition-colors hover:border-museum-champagne hover:bg-museum-champagne hover:text-museum-hall focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-museum-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-museum-hall"
          >
            {t("home_cta_full")}
            <span
              aria-hidden
              className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
            >
              →
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
