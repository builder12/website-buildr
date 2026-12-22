import type { ReactNode } from "react";

type Block =
  | { type: "h"; level: number; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; text: string }
  | { type: "quote"; text: string };

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (line.trim() === "" || line.trim() === "---") {
      index += 1;
      continue;
    }
    if (line.startsWith("```")) {
      const buffer: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] ?? "").startsWith("```")) {
        buffer.push(lines[index] ?? "");
        index += 1;
      }
      index += 1;
      blocks.push({ type: "code", text: buffer.join("\n") });
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: "h", level: heading[1].length, text: heading[2] });
      index += 1;
      continue;
    }
    if (line.startsWith("> ")) {
      const buffer = [line.slice(2)];
      index += 1;
      while (index < lines.length && (lines[index] ?? "").startsWith("> ")) {
        buffer.push((lines[index] ?? "").slice(2));
        index += 1;
      }
      blocks.push({ type: "quote", text: buffer.join(" ") });
      continue;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^[-*]\s/, ""));
        index += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\d+\.\s/, ""));
        index += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }
    const buffer = [line];
    index += 1;
    while (
      index < lines.length &&
      (lines[index] ?? "").trim() !== "" &&
      !/^(#{1,4}\s|```|[-*]\s|\d+\.\s|>\s|---)/.test(lines[index] ?? "")
    ) {
      buffer.push(lines[index] ?? "");
      index += 1;
    }
    blocks.push({ type: "p", text: buffer.join(" ") });
  }
  return blocks;
}

function inline(text: string, key: string): ReactNode[] {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let count = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const token = match[0];
    const id = `${key}-${count}`;
    if (token.startsWith("`")) {
      nodes.push(
        <code key={id} className="rounded bg-accent-soft px-1 py-0.5 text-sm text-ink">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={id} className="font-semibold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      const linked = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(token);
      if (linked) {
        nodes.push(
          <a
            key={id}
            href={linked[2]}
            className="underline decoration-line underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            {linked[1]}
          </a>,
        );
      }
    }
    last = start + token.length;
    count += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function MarkdownView({ source }: { source: string }) {
  const blocks = parseBlocks(source);
  return (
    <div className="space-y-3 text-base leading-relaxed text-ink">
      {blocks.map((block, index) => {
        const key = `b${index}`;
        if (block.type === "h") {
          const className =
            block.level === 1
              ? "font-display text-2xl leading-tight"
              : "font-display text-xl leading-tight";
          return (
            <h3 key={key} className={className}>
              {inline(block.text, key)}
            </h3>
          );
        }
        if (block.type === "code") {
          return (
            <pre
              key={key}
              className="overflow-x-auto rounded-xl bg-ink p-4 text-sm leading-relaxed text-accent-ink"
            >
              {block.text}
            </pre>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote key={key} className="border-l-2 border-accent pl-3 text-muted">
              {inline(block.text, key)}
            </blockquote>
          );
        }
        if (block.type === "ul" || block.type === "ol") {
          const Tag = block.type === "ul" ? "ul" : "ol";
          return (
            <Tag key={key} className={block.type === "ul" ? "list-disc space-y-1 pl-5" : "list-decimal space-y-1 pl-5"}>
              {block.items.map((item, itemIndex) => (
                <li key={`${key}-${itemIndex}`}>{inline(item, `${key}-${itemIndex}`)}</li>
              ))}
            </Tag>
          );
        }
        return <p key={key}>{inline(block.text, key)}</p>;
      })}
    </div>
  );
}
