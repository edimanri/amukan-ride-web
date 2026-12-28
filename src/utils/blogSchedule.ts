import type { CollectionEntry } from 'astro:content';

export function isPreviewOrScheduledVisible(): boolean {
  return (
    process.env.VERCEL_ENV === 'preview' ||
    process.env.SHOW_SCHEDULED === 'true'
  );
}

export function isFutureScheduled(
  entry: CollectionEntry<'blog'>,
  now = new Date()
): boolean {
  if (!entry.data.pubDate) return false;
  return entry.data.pubDate.getTime() > now.getTime();
}

export function isBlogPostPublic(
  entry: CollectionEntry<'blog'>,
  now = new Date()
): boolean {
  if (isPreviewOrScheduledVisible()) return true;
  if (entry.data.draft) return false;
  if (entry.data.pubDate && entry.data.pubDate.getTime() > now.getTime()) {
    return false;
  }
  return true;
}
