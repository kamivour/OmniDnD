import { Fragment, type ReactNode } from 'react';
import { parseMarkdown, type Inline } from '../markdown';

type RenderText = (text: string) => ReactNode;

function inline(nodes: Inline[], renderText?: RenderText): ReactNode[] {
  return nodes.map((node, index) => {
    switch (node.t) {
      case 'text':
        return renderText ? <Fragment key={index}>{renderText(node.v)}</Fragment> : node.v;
      case 'br':
        return <br key={index} />;
      case 'b':
        return <strong key={index}>{inline(node.c, renderText)}</strong>;
      case 'i':
        return <em key={index}>{inline(node.c, renderText)}</em>;
      case 'code':
        return (
          <code key={index} className="rounded-btn bg-surface-2 px-1">
            {node.v}
          </code>
        );
      case 'a':
        return (
          <a
            key={index}
            href={node.href}
            target="_blank"
            rel="noreferrer noopener"
            className="text-accent underline"
          >
            {inline(node.c, renderText)}
          </a>
        );
    }
  });
}

/** Journal text with light formatting. Typed HTML is shown as text, never run. */
export function Markdown({
  text,
  className,
  renderText,
}: {
  text: string;
  className?: string;
  /** Turns each plain text run into content, e.g. to underline effect names. */
  renderText?: RenderText;
}) {
  return (
    <div className={`flex flex-col gap-2 wrap-anywhere ${className ?? ''}`}>
      {parseMarkdown(text).map((block, index) => {
        switch (block.t) {
          case 'p':
            return <p key={index}>{inline(block.c, renderText)}</p>;
          case 'h':
            return (
              <p key={index} className="font-semibold">
                {inline(block.c, renderText)}
              </p>
            );
          case 'quote':
            return (
              <blockquote key={index} className="border-l-2 border-border pl-3 text-text-muted">
                {inline(block.c, renderText)}
              </blockquote>
            );
          case 'ul':
            return (
              <ul key={index} className="list-disc pl-5">
                {block.items.map((item, at) => (
                  <li key={at}>{inline(item, renderText)}</li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={index} className="list-decimal pl-5">
                {block.items.map((item, at) => (
                  <li key={at}>{inline(item, renderText)}</li>
                ))}
              </ol>
            );
        }
      })}
    </div>
  );
}
