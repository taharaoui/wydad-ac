'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface NewsTabPanel {
  key: string;
  label: string;
  /** Rendered on the server; hidden panels stay in the page so switching is instant */
  content: ReactNode;
}

/**
 * Team tabs (WAI-ARIA tablist): arrow keys, Home and End move between tabs, mirrored in Arabic.
 * The active tab is kept in the address (?{param}=football) so it can be shared; the page itself
 * stays static, the tab is read in the browser after load.
 */
export function NewsTabs({ panels, label, param, defaultKey = 'all' }: { panels: NewsTabPanel[]; label: string; param: string; defaultKey?: string }) {
  const id = useId();
  const [active, setActive] = useState(defaultKey);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Tab from a shared link
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get(param);
    if (wanted && panels.some((p) => p.key === wanted)) setActive(wanted);
  }, [panels, param]);

  const select = (key: string, focus = false) => {
    setActive(key);
    const url = new URL(window.location.href);
    if (key === defaultKey) url.searchParams.delete(param);
    else url.searchParams.set(param, key);
    window.history.replaceState(window.history.state, '', url);
    if (focus) tabs.current[panels.findIndex((p) => p.key === key)]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    let next: number | undefined;
    if (step) next = (index + step + panels.length) % panels.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = panels.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    select(panels[next].key, true);
  };

  return (
    <div>
      {panels.length > 1 && (
        <div role="tablist" aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {panels.map((p, i) => {
            const selected = p.key === active;
            return (
              <button
                key={p.key}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${p.key}`}
                aria-selected={selected}
                aria-controls={`${id}-panel-${p.key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(p.key)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                  selected ? 'border-fg bg-fg text-surface' : 'border-border text-fg-secondary hover:border-fg hover:text-fg'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}
      {panels.map((p) => (
        <div
          key={p.key}
          role={panels.length > 1 ? 'tabpanel' : undefined}
          id={`${id}-panel-${p.key}`}
          aria-labelledby={panels.length > 1 ? `${id}-tab-${p.key}` : undefined}
          tabIndex={panels.length > 1 ? 0 : undefined}
          hidden={p.key !== active}
          className="mt-6 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red/40"
        >
          {p.content}
        </div>
      ))}
    </div>
  );
}
