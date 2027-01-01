export type ArticleInline = { text: string; href?: string };
export type ArticleBlock =
  | { type: "heading"; level: 2 | 3; content: ArticleInline[] }
  | { type: "list"; ordered: boolean; items: ArticleInline[][] }
  | { type: "paragraph"; content: ArticleInline[] };

const linkPattern = /\[([^\]\n]+)\]\(([^()\s]+)\)/g;
const bulletPattern = /^[-*]\s+/;
const numberPattern = /^\d+[.)]\s+/;

/** Links go to a page on this site or to an https address; anything else stays plain text. */
function isSafeHref(href: string): boolean {
  return /^\/(?![/\\])/.test(href) || (href.startsWith("https://") && URL.canParse(href));
}

function parseInline(text: string): ArticleInline[] {
  const parts: ArticleInline[] = [];
  let end = 0;
  for (const match of text.matchAll(linkPattern)) {
    const [source, label, href] = match;
    if (!isSafeHref(href)) continue;
    if (match.index > end) parts.push({ text: text.slice(end, match.index) });
    parts.push({ text: label, href });
    end = match.index + source.length;
  }
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
}

/**
 * Reads the article text written in the admin. Blocks are separated by a blank line:
 * "## " and "### " start a heading, "- " or "1. " on every line makes a list, and the rest is a paragraph.
 */
export function parseArticleBody(body: string): ArticleBlock[] {
  return body.split(/\r?\n\s*\n/).map((block) => block.trim()).filter(Boolean).map((block): ArticleBlock => {
    const heading = /^(#{2,3})\s+([^\n]+)$/.exec(block);
    if (heading) return { type: "heading", level: heading[1].length === 2 ? 2 : 3, content: parseInline(heading[2]) };

    const lines = block.split(/\r?\n/).map((line) => line.trim());
    for (const [pattern, ordered] of [[bulletPattern, false], [numberPattern, true]] as const) {
      if (lines.length > 1 && lines.every((line) => pattern.test(line))) {
        return { type: "list", ordered, items: lines.map((line) => parseInline(line.replace(pattern, ""))) };
      }
    }
    return { type: "paragraph", content: parseInline(block) };
  });
}

const wordsPerMinute = 200;

/** Minutes needed to read the text, so that a short article is never labelled as a long one. */
export function estimateReadingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}
