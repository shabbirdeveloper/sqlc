import Link from "next/link";

import { parseArticleBody, type ArticleInline } from "@/lib/article-body";

function Inline({ content }: { content: ArticleInline[] }) {
  return content.map(({ text, href }, index) => {
    if (!href) return text;
    const className = "font-medium text-primary underline underline-offset-4";
    return href.startsWith("/")
      ? <Link key={index} href={href} className={className}>{text}</Link>
      : <a key={index} href={href} rel="noopener noreferrer" className={className}>{text}</a>;
  });
}

export function ArticleBody({ body }: { body: string }) {
  return parseArticleBody(body).map((block, index) => {
    if (block.type === "heading") {
      return block.level === 2
        ? <h2 key={index} className="pt-5 font-heading text-3xl font-semibold leading-tight tracking-tight text-foreground"><Inline content={block.content} /></h2>
        : <h3 key={index} className="pt-2 font-heading text-2xl font-semibold leading-tight tracking-tight text-foreground"><Inline content={block.content} /></h3>;
    }
    if (block.type === "list") {
      const items = block.items.map((item, itemIndex) => <li key={itemIndex}><Inline content={item} /></li>);
      return block.ordered
        ? <ol key={index} className="list-decimal space-y-2 ps-6">{items}</ol>
        : <ul key={index} className="list-disc space-y-2 ps-6">{items}</ul>;
    }
    return <p key={index}><Inline content={block.content} /></p>;
  });
}
