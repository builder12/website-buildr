import catalogFile from "@/data/catalog.json";

export type EntryKind = "skill" | "prompt";

export type CatalogEntry = {
  kind: EntryKind;
  name: string;
  category: string;
  description: string;
  path: string;
  related: string[];
  use_when?: string;
  variables?: string[];
  settings?: string;
};

export type CatalogFile = {
  name: string;
  license: string;
  homepage: string;
  repository: string;
  skills: number;
  prompts: number;
  protocol: string;
  entries: CatalogEntry[];
};

const RAW_BASE = "https://raw.githubusercontent.com/Amey-Thakur/AI-SKILLS/main/";

const WORDS: Record<string, string> = {
  ai: "AI",
  api: "API",
  apis: "APIs",
  css: "CSS",
  devops: "DevOps",
  github: "GitHub",
  gpu: "GPU",
  i18n: "i18n",
  iot: "IoT",
  javascript: "JavaScript",
  jvm: "JVM",
  llm: "LLM",
  mcp: "MCP",
  sql: "SQL",
  typescript: "TypeScript",
  ui: "UI",
  ux: "UX",
};

export function categoryLabel(slug: string): string {
  return slug
    .split("-")
    .map((word) => WORDS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function entryUrl(entry: CatalogEntry): string {
  return RAW_BASE + entry.path;
}

export type TempRange = {
  low: number;
  high: number;
  note: string;
};

export function parseTemp(settings?: string): TempRange | null {
  if (!settings) return null;
  const match = settings.match(/Temperature\s+(\d(?:\.\d)?)(?:\s*-\s*(\d(?:\.\d)?))?/i);
  if (!match) return null;
  const low = Number(match[1]);
  const high = match[2] ? Number(match[2]) : low;
  const note = settings
    .replace(/Temperature\s+[\d.\s-]+/i, "")
    .replace(/^[.\s]+/, "")
    .trim();
  return { low, high, note };
}

export function formatTemp(range: TempRange): string {
  const low = range.low.toFixed(1).replace(/\.0$/, "");
  const high = range.high.toFixed(1).replace(/\.0$/, "");
  return low === high ? low : `${low}–${high}`;
}

export function tempBucket(range: TempRange | null): string {
  if (!range) return "Instruction only";
  const mid = (range.low + range.high) / 2;
  if (mid < 0.2) return "0–0.2";
  if (mid < 0.4) return "0.2–0.4";
  if (mid < 0.6) return "0.4–0.6";
  if (mid < 0.8) return "0.6–0.8";
  return "0.8–1";
}

export const catalog = catalogFile as CatalogFile;

export function kitDocument(entries: CatalogEntry[]): string {
  const skills = entries.filter((entry) => entry.kind === "skill");
  const prompts = entries.filter((entry) => entry.kind === "prompt");
  const lines = [
    "# Working methods",
    "",
    "Follow the linked file when the task matches. A skill is a method to apply.",
    "A prompt is a ready template. Respect its temperature when you control sampling:",
    "0 is exact and repeatable, 1 is creative. No temperature control? Skip it.",
    "",
  ];
  if (skills.length) {
    lines.push("## Skills", "");
    for (const entry of skills) {
      lines.push(`- **${entry.name}** — ${entry.use_when || entry.description} ${entryUrl(entry)}`);
    }
    lines.push("");
  }
  if (prompts.length) {
    lines.push("## Prompts and settings", "");
    for (const entry of prompts) {
      lines.push(`- **${entry.name}** — ${entry.settings || "No sampling note."} ${entryUrl(entry)}`);
    }
    lines.push("");
  }
  if (!entries.length) {
    lines.push("No skills or prompts have been added to the kit yet.", "");
  }
  lines.push("Source: https://github.com/Amey-Thakur/AI-SKILLS (MIT)");
  return lines.join("\n");
}
