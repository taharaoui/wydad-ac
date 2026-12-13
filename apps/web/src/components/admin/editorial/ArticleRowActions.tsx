'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { deleteArticle, duplicateArticle, setPinned, unpublishArticle } from '@/lib/editorial/actions';
import { useToast } from '../Toast';

/** Edit, view, pin, unpublish, duplicate and delete buttons of a row of the article table */
export function ArticleRowActions({
  id,
  title,
  publicUrl,
  canEdit,
  canDelete,
  online = false,
  pinned = false,
  canPublish = false,
}: {
  id: string;
  title: string;
  publicUrl?: string;
  canEdit: boolean;
  canDelete: boolean;
  /** Published (or scheduled): it can be pinned or taken off the site */
  online?: boolean;
  pinned?: boolean;
  canPublish?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const btn = 'inline-flex min-h-9 items-center rounded-md px-2.5 text-sm font-semibold disabled:opacity-50';

  return (
    <div className="flex flex-wrap items-center gap-1">
      <Link href={`/admin/articles/${id}`} className={`${btn} border border-border text-fg hover:border-wydad-logo`}>
        {canEdit ? 'Modifier' : 'Ouvrir'}
      </Link>
      {publicUrl && (
        <a href={publicUrl} target="_blank" rel="noopener" className={`${btn} text-fg-secondary hover:text-wydad-logo`}>
          Voir
        </a>
      )}
      {canPublish && online && (
        <button
          type="button"
          disabled={pending}
          aria-pressed={pinned}
          onClick={() =>
            start(async () => {
              const res = await setPinned(id, !pinned);
              toast(res.message ?? '', res.ok ? 'success' : 'error');
              router.refresh();
            })
          }
          className={`${btn} ${pinned ? 'bg-wydad-logo/10 text-wydad-logo' : 'text-fg-secondary hover:text-wydad-logo'}`}
        >
          {pinned ? 'Retirer de la une' : 'Mettre à la une'}
        </button>
      )}
      {canPublish && online && (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`Retirer « ${title} » du site ? L’article redevient un brouillon.`)) return;
            start(async () => {
              const res = await unpublishArticle(id);
              toast(res.message ?? '', res.ok ? 'success' : 'error');
              router.refresh();
            });
          }}
          className={`${btn} text-fg-secondary hover:text-wydad-logo`}
        >
          Dépublier
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await duplicateArticle(id);
            toast(res.message, res.ok ? 'success' : 'error');
            if (res.id) router.push(`/admin/articles/${res.id}`);
          })
        }
        className={`${btn} text-fg-secondary hover:text-wydad-logo`}
      >
        Dupliquer
      </button>
      {canDelete && (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!window.confirm(`Supprimer définitivement « ${title} » ? Cette action est irréversible.`)) return;
            start(async () => {
              const res = await deleteArticle(id);
              toast(res.message, res.ok ? 'success' : 'error');
              router.refresh();
            });
          }}
          className={`${btn} text-wydad-red hover:bg-wydad-red/10`}
        >
          Supprimer
        </button>
      )}
    </div>
  );
}
