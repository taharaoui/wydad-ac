'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';

const ICONS = {
  whatsapp: 'M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88M20.46 3.49A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.94L.06 24l6.31-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41',
  x: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  facebook: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
} as const;

/**
 * Share buttons: copy the link, WhatsApp, X, Facebook, and the phone's own share sheet where the
 * browser offers one. Plain links to each network's share page: no script, no tracking.
 */
export function ShareBar({ url, title }: { url: string; title: string }) {
  const t = useTranslations('news');
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator !== 'undefined' && typeof navigator.share === 'function'), []);

  const e = encodeURIComponent;
  const links = [
    { key: 'whatsapp', name: 'WhatsApp', href: `https://wa.me/?text=${e(`${title} ${url}`)}` },
    { key: 'x', name: 'X', href: `https://x.com/intent/post?url=${e(url)}&text=${e(title)}` },
    { key: 'facebook', name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}` },
  ] as const;
  const btn = 'flex h-11 w-11 items-center justify-center rounded-full border border-border text-fg transition-colors hover:border-wydad-red hover:text-wydad-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wydad-red focus-visible:ring-offset-2';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(t('share_copy'), url);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="me-1 font-condensed text-sm font-bold uppercase tracking-[0.12em] text-fg-secondary">{t('share')}</span>
      {native && (
        <button type="button" className={btn} aria-label={t('share_native')} onClick={() => navigator.share({ title, url }).catch(() => {})}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14" />
          </svg>
        </button>
      )}
      <button type="button" className={btn} aria-label={t('share_copy')} onClick={copy}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {copied ? <path d="M20 6 9 17l-5-5" /> : <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />}
        </svg>
      </button>
      {links.map((l) => (
        <a key={l.key} href={l.href} target="_blank" rel="noopener noreferrer" className={btn} aria-label={t('share_on', { network: l.name })}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d={ICONS[l.key]} />
          </svg>
        </a>
      ))}
      <span role="status" className="ms-1 text-sm text-fg-secondary">{copied ? t('share_copied') : ''}</span>
    </div>
  );
}
