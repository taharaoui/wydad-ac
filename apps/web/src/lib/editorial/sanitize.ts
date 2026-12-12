import 'server-only';
import sanitizeHtml from 'sanitize-html';
import { SUPABASE_URL } from '@/lib/supabase/config';

/**
 * Inline images: only those of the site itself or uploaded to its storage (admin uploads). An image
 * from another site is removed: nothing is hotlinked.
 */
export function isOwnImage(src: string | undefined): boolean {
  if (!src) return false;
  if (/^\/(images|assets)\/[\w./-]+$/.test(src) && !src.includes('..')) return true;
  return !!SUPABASE_URL && src.startsWith(`${SUPABASE_URL}/storage/v1/object/public/`) && !/["'<>\s]/.test(src);
}

/**
 * The only HTML an article body may contain: paragraphs, intertitles, emphasis, lists, quotes, links
 * and images of the site with their caption (figure). Anything else (scripts, styles, iframes,
 * tables, outside images, event handlers) is removed on the server before saving, and again before
 * rendering.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ['p', 'h2', 'h3', 'strong', 'em', 'u', 's', 'a', 'ul', 'ol', 'li', 'blockquote', 'br', 'figure', 'img', 'figcaption'],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt', 'loading'] },
  allowedSchemes: ['https', 'http', 'mailto'],
  allowProtocolRelative: false,
  transformTags: {
    // Intertitles from pasted text: h1 is the article title, deeper levels become h3
    h1: 'h2',
    h4: 'h3',
    h5: 'h3',
    h6: 'h3',
    b: 'strong',
    i: 'em',
    div: 'p',
    a: (tagName, attribs) => {
      const external = /^https?:\/\//.test(attribs.href ?? '') && !/^https?:\/\/(www\.)?wydad/.test(attribs.href ?? '');
      const href = attribs.href ?? '';
      const out: Record<string, string> = external ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href };
      return { tagName, attribs: out };
    },
    // Lazy-loaded, alt always present (empty when the editor left none)
    img: (tagName, attribs) => ({ tagName, attribs: { src: attribs.src ?? '', alt: (attribs.alt ?? '').slice(0, 300), loading: 'lazy' } }),
  },
  exclusiveFilter: (frame) =>
    (frame.tag === 'img' && !isOwnImage(frame.attribs.src)) ||
    // A figure keeps its image; a caption alone is dropped
    (frame.tag === 'figure' && !frame.mediaChildren.length) ||
    (['p', 'h2', 'h3', 'li', 'blockquote', 'figcaption'].includes(frame.tag) && !frame.text.trim() && !frame.mediaChildren.length),
};

export function sanitizeArticleHtml(html: string): string {
  return sanitizeHtml(html, OPTIONS).replace(/\s+$/g, '');
}

/** Plain-text fields: no markup at all */
export function plain(text: string): string {
  return sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} }).replace(/&amp;/g, '&').trim();
}
