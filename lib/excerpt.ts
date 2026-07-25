/**
 * Derive a short plain-text preview from a post's HTML content, for the feed.
 * Pure function (no server-only marker) so it can run wherever needed.
 */
export function makeExcerpt(html: string, maxLength = 140): string {
  const text = html
    .replace(/<[^>]*>/g, " ") // strip tags
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).replace(/\s+\S*$/, "") + "…";
}
