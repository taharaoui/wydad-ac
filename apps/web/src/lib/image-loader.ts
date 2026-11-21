import { mediaSrc } from './media';

/**
 * next/image loader. Images are served at their source size: the Vercel image optimizer is
 * metered per plan, and once its quota runs out every optimized image answers 402.
 */
export default function imageLoader({ src }: { src: string; width: number; quality?: number }): string {
  return mediaSrc(src);
}
