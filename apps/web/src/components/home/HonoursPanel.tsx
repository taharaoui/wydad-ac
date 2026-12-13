"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

export interface HonoursCompetition {
  id: string;
  name: string;
  scope: "national" | "international";
  /** Year of each title won (a season counts in the year it ended) */
  years: number[];
}

export interface HonoursSport {
  key: "football" | "basket";
  competitions: HonoursCompetition[];
}

export interface ShelfTrophy {
  id: string;
  src: string;
  mask: string;
  alt: string;
  /** Silhouette inside the render: left, top, right, bottom, as fractions of the image */
  box: [number, number, number, number];
  /** Relative to the tallest trophy on the shelf (1) */
  height: number;
  /** Width / height of the render */
  aspect: number;
}

/** Share of the shelf's width the trophies take, in cqw (the rest is air at both ends) */
const SHELF_WIDTH = 92;
const GAP = 0.045;
/** Height of the ledge's front, where the total is engraved, in cqw */
const FRONT = 16;

/**
 * The home museum's interactive part: the shelf of trophies on the left, and on the right the titles
 * per competition up to the year chosen on the slider. Moving back in time dims the trophies not yet
 * won; pointing at a competition lights its trophy.
 */
export function HonoursPanel({
  sports,
  shelf,
  currentYear,
}: {
  sports: HonoursSport[];
  shelf: ShelfTrophy[];
  currentYear: number;
}) {
  const t = useTranslations("museum");
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [sportKey, setSportKey] = useState<HonoursSport["key"]>(sports[0].key);
  const [year, setYear] = useState(currentYear);
  const [lit, setLit] = useState<string | null>(null);

  const sport = sports.find((s) => s.key === sportKey) ?? sports[0];
  const allYears = sport.competitions.flatMap((c) => c.years);
  const firstYear = allYears.length ? Math.min(...allYears) : currentYear;
  const counts = sport.competitions.map((c) => ({
    ...c,
    count: c.years.filter((y) => y <= year).length,
  }));
  const shown = counts.filter((c) => c.count > 0);
  const most = Math.max(1, ...shown.map((c) => c.count));
  const total = shown.reduce((n, c) => n + c.count, 0);
  const football = sports.find((s) => s.key === "football");
  const longest = sports.reduce((a, b) =>
    b.competitions.length > a.competitions.length ? b : a,
  );
  const wonBy = (trophy: string) =>
    (football?.competitions.find((c) => c.id === trophy)?.years ?? []).some(
      (y) => y <= (sportKey === "football" ? year : currentYear),
    );

  const choose = (key: HonoursSport["key"], focus = false) => {
    setSportKey(key);
    setYear(currentYear);
    setLit(null);
    if (focus) tabs.current[sports.findIndex((s) => s.key === key)]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    let next: number | undefined;
    if (step) next = (index + step + sports.length) % sports.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = sports.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    choose(sports[next].key, true);
  };

  const onRangeKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step = { PageUp: 10, PageDown: -10 }[e.key];
    if (!step) return;
    e.preventDefault();
    setYear((y) => Math.min(currentYear, Math.max(firstYear, y + step)));
  };

  // Shelf geometry: every trophy's silhouette height in cqw, scaled so the row fills SHELF_WIDTH
  const silhouette = (s: ShelfTrophy) =>
    ((s.box[2] - s.box[0]) * s.aspect) / (s.box[3] - s.box[1]);
  const units =
    shelf.reduce((w, s) => w + s.height * silhouette(s), 0) +
    GAP * Math.max(0, shelf.length - 1);
  const unit = SHELF_WIDTH / units;
  const pct =
    currentYear > firstYear
      ? (year - firstYear) / (currentYear - firstYear)
      : 1;

  return (
    <div className="lg:grid lg:grid-cols-[8fr_3fr] lg:gap-12">
      {/* The shelf */}
      <div
        className="relative isolate aspect-[16/10] overflow-hidden rounded-3xl bg-museum-stone lg:aspect-auto lg:min-h-[30rem]"
        style={{ containerType: "size" }}
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_75%_80%_at_50%_0%,rgb(242_226_196/0.11),transparent_70%)]"
        />

        {/* Trophies standing on the ledge */}
        <ul
          className="absolute inset-x-0 flex items-end justify-center"
          style={{ bottom: `${FRONT}cqw`, gap: `${GAP * unit}cqw` }}
        >
          {shelf.map((s) => {
            const h = s.height * unit;
            const [x0, y0, x1, y1] = s.box;
            const inner = (h / (y1 - y0)) * s.aspect;
            const won = wonBy(s.id);
            const dim = !won || (lit !== null && lit !== s.id);
            const mask = `url(${s.mask}) center / 100% 100% no-repeat`;
            return (
              <li
                key={s.id}
                className="relative shrink-0"
                style={{ width: `${h * silhouette(s)}cqw`, height: `${h}cqw` }}
              >
                {/* Its own light, falling from the ceiling */}
                <div
                  aria-hidden
                  className={`absolute bottom-0 left-1/2 -z-10 h-[100cqh] w-[150%] min-w-[10cqw] -translate-x-1/2 bg-gradient-to-b from-transparent via-[rgb(242_226_196/0.025)] to-[rgb(242_226_196/0.075)] blur-[1.2cqw] transition-opacity duration-500 [clip-path:polygon(42%_0,58%_0,96%_100%,4%_100%)] motion-reduce:transition-none ${dim ? "opacity-0" : "opacity-100"}`}
                />
                <div
                  aria-hidden
                  className="absolute -bottom-[0.6cqw] left-1/2 h-[1.4cqw] w-[115%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-[0.8cqw]"
                />
                <div
                  className={`absolute transition-[opacity,filter] duration-500 motion-reduce:transition-none ${dim ? (won ? "opacity-35" : "opacity-15 grayscale") : "opacity-100"}`}
                  style={{
                    width: `${100 / (x1 - x0)}%`,
                    height: `${100 / (y1 - y0)}%`,
                    left: `${(-x0 / (x1 - x0)) * 100}%`,
                    top: `${(-y0 / (y1 - y0)) * 100}%`,
                    mask,
                    WebkitMask: mask,
                  }}
                >
                  <Image
                    src={s.src}
                    alt={s.alt}
                    fill
                    sizes={`(min-width: 1024px) ${Math.ceil(inner * 8.6)}px, ${Math.ceil(inner * 0.92)}vw`}
                    className="object-cover"
                  />
                </div>
              </li>
            );
          })}
        </ul>

        {/* The ledge, and its front with the total engraved like a museum plaque */}
        <div
          className="absolute inset-x-0 bottom-0 flex flex-col"
          style={{ height: `${FRONT}cqw` }}
        >
          <div
            aria-hidden
            className="h-[1.1cqw] shrink-0 border-t border-museum-champagne/40 bg-gradient-to-b from-[#3a332b] to-[#221e1a]"
          />
          <div
            aria-hidden
            className="flex flex-1 items-center justify-center bg-gradient-to-b from-[#141210] to-[#0d0c0b] shadow-[inset_0_10px_18px_-10px_rgb(0_0_0/0.9)]"
          >
            <span
              className={`flex items-center gap-[1.6cqw] transition-opacity duration-500 ${sportKey === "football" ? "opacity-100" : "opacity-0"}`}
            >
              <span className="font-serif text-[7.5cqw] font-medium leading-none text-museum-ivory/90 [font-variant-numeric:lining-nums_tabular-nums]">
                <Counter value={sportKey === "football" ? total : 0} />
              </span>
              <span className="flex flex-col gap-[0.5cqw] font-body text-[max(10px,1.3cqw)] font-medium uppercase leading-none tracking-[0.3em] text-museum-champagne rtl:tracking-normal">
                <span>{t("home_total", { count: total })}</span>
                <span className="text-museum-ivory/60 [font-variant-numeric:tabular-nums]">
                  {firstYear} – {year}
                </span>
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* The numbers */}
      <div className="mt-8 flex flex-col lg:mt-0">
        <div
          role="tablist"
          aria-label={t("home_sports")}
          className="flex h-11 rounded-full border border-museum-ivory/15 bg-museum-ivory/[0.04] p-1"
        >
          {sports.map((s, i) => {
            const selected = s.key === sportKey;
            return (
              <button
                key={s.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${s.key}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(s.key)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`flex-1 rounded-full text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-museum-champagne ${
                  selected
                    ? "bg-museum-ivory text-museum-hall"
                    : "text-museum-ivory/75 hover:text-museum-ivory"
                }`}
              >
                {t(s.key === "football" ? "home_football" : "home_basket")}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${sportKey}`}
          className="grid flex-1"
        >
          {/* On wide screens the column sets the shelf's height: the longest sport, invisible, keeps it
              the same from one tab to the other */}
          <div
            aria-hidden
            className="invisible col-start-1 row-start-1 hidden flex-col lg:flex"
          >
            <StatGrid competitions={longest.competitions} />
            <div className="h-[6.25rem]" />
          </div>

          <div className="col-start-1 row-start-1 flex flex-col">
            {sport.competitions.length === 0 ? (
              <p className="mt-8 max-w-xs text-sm leading-relaxed text-museum-ivory/75">
                {t("home_basket_empty")}
              </p>
            ) : (
              <>
                {/* This sport's full list, invisible, keeps the slider in place while the year changes */}
                <div className="grid">
                  <ul className="col-start-1 row-start-1 mt-8 grid grid-cols-2 content-start gap-x-5 gap-y-4 sm:gap-x-6 sm:gap-y-5">
                    {shown.map((c) => (
                      <Stat
                        key={c.id}
                        name={c.name}
                        scope={c.scope}
                        count={c.count}
                        share={c.count / most}
                        onLight={(on) => setLit(on ? c.id : null)}
                      />
                    ))}
                  </ul>
                  <div
                    aria-hidden
                    className="invisible col-start-1 row-start-1"
                  >
                    <StatGrid competitions={sport.competitions} />
                  </div>
                </div>

                <div className="mt-auto pt-8">
                  <div className="relative h-11">
                    <input
                      type="range"
                      min={firstYear}
                      max={currentYear}
                      step={1}
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      onKeyDown={onRangeKey}
                      aria-label={t("home_year")}
                      aria-valuetext={t("home_year_value", { year })}
                      className="honours-range absolute inset-0 h-11 w-full"
                      style={
                        {
                          "--fill": `calc(32px + ${pct} * (100% - 64px))`,
                        } as CSSProperties
                      }
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 flex h-7 w-16 -translate-y-1/2 items-center justify-center text-[13px] font-bold text-museum-hall [font-variant-numeric:tabular-nums]"
                      style={{
                        insetInlineStart: `calc(${pct} * (100% - 64px))`,
                      }}
                    >
                      {year}
                    </span>
                  </div>
                  <div
                    aria-hidden
                    className="mt-1 flex justify-between text-[11px] text-museum-ivory/60 [font-variant-numeric:tabular-nums]"
                  >
                    <span>{firstYear}</span>
                    <span>{currentYear}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Every competition at its full count: the space the list can take (rendered invisible) */
function StatGrid({ competitions }: { competitions: HonoursCompetition[] }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-4 sm:gap-x-6 sm:gap-y-5">
      {competitions.map((c) => (
        <Stat
          key={c.id}
          name={c.name}
          scope={c.scope}
          count={c.years.length}
          share={1}
        />
      ))}
    </ul>
  );
}

function Stat({
  name,
  scope,
  count,
  share,
  onLight,
}: {
  name: string;
  scope: HonoursCompetition["scope"];
  count: number;
  share: number;
  onLight?: (on: boolean) => void;
}) {
  return (
    <li
      onMouseEnter={() => onLight?.(true)}
      onMouseLeave={() => onLight?.(false)}
    >
      <div className="flex items-center gap-2.5">
        <CompetitionIcon scope={scope} />
        <span
          aria-hidden
          className="font-serif text-3xl font-semibold leading-none sm:text-4xl [font-variant-numeric:lining-nums_tabular-nums]"
        >
          <Counter value={count} />
        </span>
        <span className="sr-only">{count}, </span>
      </div>
      <p className="mt-2 line-clamp-2 min-h-[2.5em] text-xs sm:text-[13px] leading-[1.25] text-museum-ivory/75">
        {name}
      </p>
      <div aria-hidden className="mt-2 h-1 rounded-full bg-museum-ivory/10">
        <div
          className="h-full rounded-full bg-wydad-red transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </li>
  );
}

/** A cup for national titles, a globe for international ones */
function CompetitionIcon({ scope }: { scope: HonoursCompetition["scope"] }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6 shrink-0 text-museum-champagne sm:h-7 sm:w-7"
    >
      {scope === "national" ? (
        <path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm0 1.5H5a3 3 0 0 0 3 3.5m8-3.5h3a3 3 0 0 1-3 3.5M12 13v4m-3.5 3h7l-1-3h-5l-1 3Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M4 12h16M12 4c2.2 2.2 3.2 5 3.2 8s-1 5.8-3.2 8c-2.2-2.2-3.2-5-3.2-8s1-5.8 3.2-8Z" />
        </>
      )}
    </svg>
  );
}

/** A number that runs to its new value (at once with reduced motion) */
function Counter({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = value;
      setShown(value);
      return;
    }
    const began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - began) / 450);
      const v = Math.round(start + (value - start) * (1 - (1 - p) ** 3));
      from.current = v;
      setShown(v);
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{shown}</>;
}
