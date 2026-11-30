import Link from "next/link";
import type { ReactNode } from "react";
import type { ArticleBlock } from "@/types";

/** Renders [label](/path) inline links; everything else stays plain text. */
function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push(
      <Link
        key={match.index}
        href={match[2]}
        className="font-semibold text-lime underline-offset-4 hover:underline"
      >
        {match[1]}
      </Link>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

export function ArticleContent({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="space-y-6 text-base leading-[1.85] text-white/85">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={i} className="display pt-6 text-2xl text-white sm:text-3xl">
                {block.text}
              </h2>
            );
          case "p":
            return (
              <p key={i}>
                <Inline text={block.text} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="list-disc space-y-2 pl-6 marker:text-lime">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-bold marker:text-lime">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-4 border-magenta pl-5 text-lg italic text-white">
                <Inline text={block.text} />
              </blockquote>
            );
          case "note":
            return (
              <p key={i} className="rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm text-white/80">
                <Inline text={block.text} />
              </p>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[34rem] border-collapse text-left text-sm leading-relaxed">
                  <thead className="bg-surface text-xs uppercase tracking-wider text-lime">
                    <tr>
                      {block.head.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r} className="border-t border-line align-top">
                        {row.map((cell, c) => (
                          <td key={c} className={`px-4 py-3 ${c === 0 ? "font-semibold text-white" : ""}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  {block.caption && (
                    <caption className="caption-bottom border-t border-line px-4 py-3 text-left text-xs text-muted">
                      <Inline text={block.caption} />
                    </caption>
                  )}
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
