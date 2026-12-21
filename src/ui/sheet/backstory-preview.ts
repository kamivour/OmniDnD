/** Plain text for a two-line preview: markdown markers removed, whitespace collapsed. */
export function backstoryPreview(text: string | undefined): string {
  if (!text) return '';
  return text
    .replace(/^\s{0,3}(#{1,6}|[-*+]|\d+\.|>)\s+/gm, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
