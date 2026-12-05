/**
 * Strips HTML tags and decodes common HTML entities returned by external APIs
 * (such as TVMaze show summaries) so text can be rendered safely as plain React text
 * without using dangerouslySetInnerHTML.
 */
const ENTITY_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
};

export function stripHtml(rawHtml: string | null | undefined): string {
  if (!rawHtml) {
    return '';
  }

  const withoutTags = rawHtml.replace(/<[^>]*>/g, ' ');
  const decoded = withoutTags.replace(
    /&(amp|lt|gt|quot|apos|nbsp|#39);/g,
    (match) => ENTITY_MAP[match] ?? match,
  );

  return decoded.replace(/\s+/g, ' ').trim();
}
