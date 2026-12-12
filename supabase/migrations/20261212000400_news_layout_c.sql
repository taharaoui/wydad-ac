-- News "layout C" and the editorial article page: the fields they show, the "À la une" slot per tab,
-- and the source of an item so match previews, match reports and curated external links can plug in
-- later (no generator is built here).
--
-- Additive only: every new column is nullable or has a default, existing articles keep rendering, and
-- no policy changes (the public still reads published articles whose date has passed; the newsroom
-- writes, as before). Running this again changes nothing.

alter table public.news_articles
  -- Lead image: caption and photo credit, shown under it
  add column if not exists cover_caption text check (cover_caption is null or length(cover_caption) <= 300),
  add column if not exists cover_credit text check (cover_credit is null or length(cover_credit) <= 120),
  -- When the article took the "À la une" slot (featured): the most recent pin wins
  add column if not exists pinned_at timestamptz,
  -- Optional video shown instead of the lead image (YouTube or Vimeo link), and its length in seconds
  add column if not exists video_url text check (video_url is null or video_url ~ '^https://(www\.)?(youtube\.com|youtu\.be|vimeo\.com|player\.vimeo\.com)/'),
  add column if not exists video_duration integer check (video_duration is null or video_duration between 1 and 36000),
  -- Social sharing image when it should differ from the lead image (same domain or https)
  add column if not exists og_image_url text check (og_image_url is null or og_image_url ~ '^(https://|/)'),
  -- Links the FR, AR and EN versions of one story (hreflang)
  add column if not exists translation_group_id uuid,
  -- Who or what wrote the item. curated_external items have no page: their card opens external_url
  add column if not exists source_type text not null default 'editorial'
    check (source_type in ('editorial', 'auto_match_preview', 'auto_match_report', 'curated_external')),
  add column if not exists external_url text check (external_url is null or external_url ~ '^https?://'),
  -- Last change to the text or images after publication ("Mis à jour"); pinning or retagging doesn't count
  add column if not exists edited_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'news_external_needs_url') then
    alter table public.news_articles add constraint news_external_needs_url
      check (source_type <> 'curated_external' or external_url is not null);
  end if;
end
$$;

create index if not exists news_articles_pinned_idx on public.news_articles (pinned_at desc) where featured;
create index if not exists news_articles_translation_idx on public.news_articles (translation_group_id) where translation_group_id is not null;

-- Articles pinned before this migration keep their slot, dated by their last update
update public.news_articles set pinned_at = updated_at where featured and pinned_at is null;

-- Same rules as before (authorship, workflow dates, publication checks), plus:
--   * pinned_at follows the "À la une" flag;
--   * edited_at records a content change to an article already online;
--   * a curated external link needs a title and its link, not a body or the responsive check
--     (it has no page on the site).
create or replace function public.news_articles_editorial() returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  hash text;
  cat record;
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, auth.uid());
  else
    new.created_by := old.created_by;
  end if;
  new.updated_by := coalesce(auth.uid(), new.updated_by);

  if new.status = 'review' and (tg_op = 'INSERT' or old.status <> 'review') then
    new.submitted_at := now();
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;

  if not new.featured then
    new.pinned_at := null;
  elsif tg_op = 'INSERT' or not old.featured or new.pinned_at is null then
    new.pinned_at := now();
  end if;

  -- Publication rules for CMS articles (legacy multilingual articles predate them)
  if new.status = 'published' and new.language is not null then
    hash := public.article_content_hash(new.language, new.title, new.excerpt, new.body, new.body_format, new.cover_url, new.cover_mobile_url, new.cover_position);
    -- Only once readers could see it: edits to a scheduled article are not updates
    if tg_op = 'UPDATE' and old.status = 'published' and old.published_at <= now() and hash <> old.content_hash then
      new.edited_at := now();
    end if;
    if tg_op = 'INSERT' or old.status <> 'published' or hash <> old.content_hash or new.category_id <> old.category_id
      or new.source_type is distinct from old.source_type then
      select kind, active into cat from public.categories where id = new.category_id;
      if cat.kind <> 'category' or not cat.active then
        raise exception 'publish_rules: choose an active category (not a group)' using errcode = 'check_violation';
      end if;
      if new.source_type = 'curated_external' then
        if new.external_url is null then
          raise exception 'publish_rules: an external link needs its address' using errcode = 'check_violation';
        end if;
      else
        if length(trim(coalesce(new.excerpt ->> new.language, ''))) = 0 or length(trim(coalesce(new.body ->> new.language, ''))) = 0 then
          raise exception 'publish_rules: title, summary and text are required' using errcode = 'check_violation';
        end if;
        if new.cover_url is null or length(trim(coalesce(new.cover_alt, ''))) = 0 then
          raise exception 'publish_rules: a featured image with its alt text is required' using errcode = 'check_violation';
        end if;
        if new.responsive_report is null
          or new.responsive_report ->> 'hash' is distinct from hash
          or (new.responsive_report ->> 'ok') is distinct from 'true' then
          raise exception 'publish_rules: the desktop, tablet and mobile checks must pass for this exact version' using errcode = 'check_violation';
        end if;
      end if;
    end if;
  end if;
  return new;
end
$$;
