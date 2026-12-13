import { Node, mergeAttributes } from '@tiptap/react';

/**
 * Inline image of an article: <figure><img src alt><figcaption>…</figcaption></figure>. One block,
 * edited as a whole (remove it and insert it again to change it). The server keeps only images of
 * the site and of its storage (lib/editorial/sanitize.ts).
 */
export const Figure = Node.create({
  name: 'figure',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return { src: { default: '' }, alt: { default: '' }, caption: { default: '' } };
  },
  parseHTML() {
    return [
      {
        tag: 'figure',
        getAttrs: (el) => {
          const img = (el as HTMLElement).querySelector('img');
          if (!img) return false;
          return { src: img.getAttribute('src') ?? '', alt: img.getAttribute('alt') ?? '', caption: (el as HTMLElement).querySelector('figcaption')?.textContent ?? '' };
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    const { src, alt, caption, ...rest } = HTMLAttributes as { src: string; alt: string; caption: string };
    const img = ['img', { src, alt }] as const;
    return caption ? ['figure', mergeAttributes(rest), img, ['figcaption', {}, caption]] : ['figure', mergeAttributes(rest), img];
  },
});
