import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Library,
  Plus,
  Search,
  Settings2,
  X,
} from "lucide-react";
import { MarkdownView } from "@/components/markdown-view";
import {
  categoryLabel,
  catalog,
  entryUrl,
  formatTemp,
  kitDocument,
  parseTemp,
  tempBucket,
  type CatalogEntry,
  type CatalogFile,
} from "@/lib/catalog";
import { useKit } from "@/lib/kit-store";
import { loadEntryBody } from "@/lib/load-entry";

const PAGE = 24;
const BUCKETS = ["0–0.2", "0.2–0.4", "0.4–0.6", "0.6–0.8", "0.8–1", "Instruction only"];
const bodyCache = new Map<string, string>();

type View = "browse" | "settings";
type KindFilter = "skill" | "prompt" | "kit";

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function downloadText(filename: string, value: string) {
  const blob = new Blob([value], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function TempScale({ settings }: { settings?: string }) {
  const range = parseTemp(settings);
  if (!range) {
    return <p className="text-sm leading-relaxed text-muted">{settings || "No sampling note on this one."}</p>;
  }
  const width = Math.max((range.high - range.low) * 100, 2);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-2xl leading-none text-ink">{formatTemp(range)}</p>
        <p className="text-sm text-muted">0 exact · 1 creative</p>
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-accent-soft" aria-hidden="true">
        <div
          className="absolute inset-y-0 rounded-full bg-accent"
          style={{ left: `${range.low * 100}%`, width: `${width}%` }}
        />
      </div>
      {range.note ? <p className="mt-2 text-sm leading-relaxed text-muted">{range.note}</p> : null}
    </div>
  );
}

export function LibraryApp() {
  const [view, setView] = useState<View>("browse");
  const [kind, setKind] = useState<KindFilter>("skill");
  const [category, setCategory] = useState("all");
  const [bucket, setBucket] = useState("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const names = useKit((state) => state.names);
  const toggle = useKit((state) => state.toggle);
  const clear = useKit((state) => state.clear);

  const byName = useMemo(() => {
    const map = new Map<string, CatalogEntry>();
    for (const entry of catalog.entries) map.set(entry.name, entry);
    return map;
  }, [catalog]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of catalog.entries) {
      if (entry.kind !== "skill") continue;
      counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [catalog]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalog.entries.filter((entry) => {
      if (kind === "kit" && !names.includes(entry.name)) return false;
      if (kind !== "kit" && entry.kind !== kind) return false;
      if (kind === "skill" && category !== "all" && entry.category !== category) return false;
      if ((kind === "prompt" || kind === "kit") && bucket !== "all" && entry.kind === "prompt") {
        if (tempBucket(parseTemp(entry.settings)) !== bucket) return false;
      }
      if (kind === "kit" && bucket !== "all" && entry.kind === "skill") return false;
      if (!needle) return true;
      const haystack = [
        entry.name,
        entry.category,
        entry.description,
        entry.use_when ?? "",
        entry.settings ?? "",
        ...(entry.variables ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [bucket, catalog, category, kind, names, query]);

  useEffect(() => {
    setShown(PAGE);
  }, [bucket, category, kind, query]);

  const visible = filtered.slice(0, shown);
  const selected = selectedName ? byName.get(selectedName) ?? null : null;
  const kitEntries = names.map((name) => byName.get(name)).filter((entry): entry is CatalogEntry => Boolean(entry));

  function openEntry(entry: CatalogEntry) {
    setSelectedName(entry.name);
    setMobileOpen(true);
  }

  function showBucket(next: string) {
    setBucket(next);
    setKind("prompt");
    setView("browse");
    setCategory("all");
  }

  return (
    <div className="flex h-dvh flex-col bg-bg text-ink">
      <header className="shrink-0 border-b border-line bg-bg">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-ink text-accent-ink">
                <Library className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="font-display text-2xl leading-none">AI Skills</h1>
                <p className="mt-1 text-sm text-muted">
                  {catalog.skills.toLocaleString()} skills · {catalog.prompts} prompt settings
                </p>
              </div>
            </div>
            <p className="hidden text-right text-sm text-muted sm:block">
              {names.length} in your kit
            </p>
          </div>
          <div className="flex gap-2">
            <ViewButton active={view === "browse"} onClick={() => setView("browse")} label="Library" icon={<Library className="size-4" />} />
            <ViewButton active={view === "settings"} onClick={() => setView("settings")} label="Settings" icon={<Settings2 className="size-4" />} />
          </div>
          {view === "browse" ? (
            <>
              <label className="relative block">
                <span className="sr-only">Search skills and prompts</span>
                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search methods, triggers, settings"
                  className="h-11 w-full rounded-full bg-surface pr-4 pl-11 text-base shadow-card outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <KindButton active={kind === "skill"} onClick={() => { setKind("skill"); setBucket("all"); }} label="Skills" />
                <KindButton active={kind === "prompt"} onClick={() => setKind("prompt")} label="Prompts" />
                <KindButton active={kind === "kit"} onClick={() => setKind("kit")} label={`Kit ${names.length}`} />
              </div>
              {kind === "skill" ? (
                <div className="flex items-center gap-2">
                  <div className="chip-row flex min-w-0 flex-1 gap-2 overflow-x-auto">
                    <Chip active={category === "all"} onClick={() => setCategory("all")} label="All" />
                    {categories.slice(0, 5).map(([slug, count]) => (
                      <Chip
                        key={slug}
                        active={category === slug}
                        onClick={() => setCategory(slug)}
                        label={`${categoryLabel(slug)} ${count}`}
                      />
                    ))}
                  </div>
                  <label className="sr-only" htmlFor="category">
                    Category
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="h-11 max-w-40 shrink-0 rounded-full bg-surface px-3 text-sm shadow-card outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <option value="all">All categories</option>
                    {categories.map(([slug, count]) => (
                      <option key={slug} value={slug}>
                        {categoryLabel(slug)} ({count})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
              {kind === "prompt" ? (
                <div className="chip-row -mx-4 flex gap-2 overflow-x-auto px-4">
                  <Chip active={bucket === "all"} onClick={() => setBucket("all")} label="All settings" />
                  {BUCKETS.map((item) => (
                    <Chip key={item} active={bucket === item} onClick={() => setBucket(item)} label={item} />
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </header>

      <div className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <main className="min-h-0 overflow-y-auto px-4 py-4">
          {view === "settings" ? (
            <SettingsPanel
              catalog={catalog}
              kitEntries={kitEntries}
              onBucket={showBucket}
              onClear={clear}
            />
          ) : (
            <>
              <p className="mb-3 text-sm text-muted">
                {filtered.length.toLocaleString()} {filtered.length === 1 ? "match" : "matches"}
              </p>
              {visible.length === 0 ? (
                <div className="rounded-2xl bg-surface p-6 shadow-card">
                  <h2 className="font-display text-xl">Nothing in this cut</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {kind === "kit"
                      ? "Your kit is empty. Add a skill or a prompt and its setting stays with it."
                      : "Try another word, or clear the temperature filter."}
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {visible.map((entry) => (
                    <li key={entry.name}>
                      <article className={`rounded-2xl bg-surface p-4 ${selected?.name === entry.name ? "shadow-selected" : "shadow-card"}`}>
                        <button type="button" onClick={() => openEntry(entry)} className="block w-full text-left">
                          <div className="flex items-baseline justify-between gap-3">
                            <h2 className="font-display text-xl leading-tight">{entry.name}</h2>
                            <span className="shrink-0 text-xs font-medium tracking-wide text-accent uppercase">
                              {entry.kind}
                            </span>
                          </div>
                          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{entry.description}</p>
                          {entry.kind === "prompt" ? (
                            <p className="mt-3 text-sm font-medium text-ink">{entry.settings || "No sampling note"}</p>
                          ) : null}
                        </button>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className="text-xs text-muted">{categoryLabel(entry.category)}</span>
                          <button
                            type="button"
                            onClick={() => toggle(entry.name)}
                            className="inline-flex h-11 items-center gap-2 rounded-full bg-accent-soft px-4 text-sm font-medium text-ink"
                          >
                            {names.includes(entry.name) ? <Check className="size-4" /> : <Plus className="size-4" />}
                            {names.includes(entry.name) ? "In kit" : "Add"}
                          </button>
                        </div>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
              {shown < filtered.length ? (
                <button
                  type="button"
                  onClick={() => setShown((count) => count + PAGE)}
                  className="mt-4 h-11 w-full rounded-full bg-surface text-sm font-medium shadow-card"
                >
                  Show more
                </button>
              ) : null}
            </>
          )}
        </main>
        <aside className="hidden min-h-0 overflow-y-auto border-l border-line bg-surface lg:block">
          <Detail
            entry={selected}
            related={selected ? selected.related.map((name) => byName.get(name)).filter((item): item is CatalogEntry => Boolean(item)) : []}
            inKit={selected ? names.includes(selected.name) : false}
            onToggle={() => selected && toggle(selected.name)}
            onOpen={openEntry}
          />
        </aside>
      </div>

      {mobileOpen && selected ? (
        <div className="fixed inset-0 z-30 flex flex-col bg-bg lg:hidden">
          <div className="flex items-center gap-2 border-b border-line px-3 py-2">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium"
            >
              <ArrowLeft className="size-4" />
              Library
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Detail
              entry={selected}
              related={selected.related.map((name) => byName.get(name)).filter((item): item is CatalogEntry => Boolean(item))}
              inKit={names.includes(selected.name)}
              onToggle={() => toggle(selected.name)}
              onOpen={openEntry}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium ${active ? "bg-ink text-accent-ink" : "bg-surface text-ink shadow-card"}`}
    >
      {icon}
      {label}
    </button>
  );
}

function KindButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-11 rounded-full px-4 text-sm font-medium ${active ? "bg-accent text-accent-ink" : "bg-accent-soft text-ink"}`}
    >
      {label}
    </button>
  );
}

function Chip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-11 shrink-0 rounded-full px-3 text-sm ${active ? "bg-ink text-accent-ink" : "bg-surface text-ink shadow-card"}`}
    >
      {label}
    </button>
  );
}

function Detail({
  entry,
  related,
  inKit,
  onToggle,
  onOpen,
}: {
  entry: CatalogEntry | null;
  related: CatalogEntry[];
  inKit: boolean;
  onToggle: () => void;
  onOpen: (entry: CatalogEntry) => void;
}) {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!entry) return;
    const cached = bodyCache.get(entry.path);
    if (cached) {
      setBody(cached);
      setStatus("ready");
      return;
    }
    let cancel = false;
    setStatus("loading");
    setBody("");
    loadEntryBody({ data: { path: entry.path } })
      .then((result) => {
        if (cancel) return;
        bodyCache.set(entry.path, result.body);
        setBody(result.body);
        setStatus("ready");
      })
      .catch((reason: unknown) => {
        if (cancel) return;
        setStatus("error");
        setMessage(reason instanceof Error ? reason.message : "This method could not be loaded.");
      });
    return () => {
      cancel = true;
    };
  }, [entry]);

  if (!entry) {
    return (
      <div className="p-6">
        <h2 className="font-display text-2xl">Read a method</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Skills tell an agent how to do the work. Prompts are ready to run, and each one carries the temperature it was written for.
        </p>
      </div>
    );
  }

  async function onCopy() {
    const setting = entry?.kind === "prompt" ? `\n\nSetting: ${entry.settings}` : "";
    const ok = await copyText(`# ${entry?.name}\n${entryUrl(entry as CatalogEntry)}${setting}\n\n${body}`);
    setCopied(ok ? "Copied" : "Copy blocked");
    window.setTimeout(() => setCopied(""), 1600);
  }

  return (
    <div className="flex flex-col gap-5 p-5">
      <div>
        <p className="text-xs font-medium tracking-wide text-accent uppercase">{entry.kind}</p>
        <h2 className="mt-1 font-display text-3xl leading-tight">{entry.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{entry.description}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink"
        >
          {inKit ? <Check className="size-4" /> : <Plus className="size-4" />}
          {inKit ? "In kit" : "Add to kit"}
        </button>
        <button
          type="button"
          onClick={onCopy}
          disabled={status !== "ready"}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium shadow-card disabled:opacity-50"
        >
          <Copy className="size-4" />
          {copied || "Copy method"}
        </button>
      </div>
      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <h3 className="text-sm font-medium text-muted">{entry.kind === "prompt" ? "Model setting" : "Use when"}</h3>
        <div className="mt-2">
          {entry.kind === "prompt" ? <TempScale settings={entry.settings} /> : <p className="text-base leading-relaxed">{entry.use_when}</p>}
        </div>
      </section>
      {entry.variables && entry.variables.length > 0 ? (
        <section>
          <h3 className="text-sm font-medium text-muted">Fill these in</h3>
          <ul className="mt-2 space-y-2">
            {entry.variables.map((variable) => (
              <li key={variable} className="rounded-xl bg-accent-soft px-3 py-2 text-sm leading-relaxed">
                {variable}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section>
        <h3 className="text-sm font-medium text-muted">Method</h3>
        <div className="mt-3">
          {status === "loading" ? <p className="text-sm text-muted">Loading the full method…</p> : null}
          {status === "error" ? <p className="text-sm text-ink">{message}</p> : null}
          {status === "ready" ? <MarkdownView source={body} /> : null}
        </div>
      </section>
      {related.length > 0 ? (
        <section>
          <h3 className="text-sm font-medium text-muted">Related</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {related.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onOpen(item)}
                className="h-11 rounded-full bg-surface px-3 text-sm shadow-card"
              >
                {item.name}
              </button>
            ))}
          </div>
        </section>
      ) : null}
      <a href={entryUrl(entry)} className="text-sm text-accent underline underline-offset-2" target="_blank" rel="noreferrer">
        Source file
      </a>
    </div>
  );
}

function SettingsPanel({
  catalog,
  kitEntries,
  onBucket,
  onClear,
}: {
  catalog: CatalogFile;
  kitEntries: CatalogEntry[];
  onBucket: (bucket: string) => void;
  onClear: () => void;
}) {
  const [note, setNote] = useState("");

  const chart = useMemo(() => {
    const counts = new Map(BUCKETS.map((bucket) => [bucket, 0]));
    for (const entry of catalog.entries) {
      if (entry.kind !== "prompt") continue;
      const key = tempBucket(parseTemp(entry.settings));
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return BUCKETS.map((bucket) => ({ bucket, count: counts.get(bucket) ?? 0 }));
  }, [catalog]);

  const promptsInKit = kitEntries.filter((entry) => entry.kind === "prompt");
  const document = kitDocument(kitEntries);

  async function onCopyKit() {
    const ok = await copyText(document);
    setNote(ok ? "Kit copied" : "Copy blocked — use download");
  }

  return (
    <div className="space-y-6 pb-8">
      <section>
        <h2 className="font-display text-3xl leading-tight">Settings travel with the prompt</h2>
        <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
          A skill is a method. A prompt is a finished template plus the temperature it was tested at. Zero stays exact. One is free to improvise. If your tool has no temperature control, skip the number and run the prompt as written.
        </p>
      </section>
      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <h3 className="font-display text-xl">Where the 250 prompts sit</h3>
        <p className="mt-1 text-sm text-muted">Open a band to see those prompts.</p>
        <ul className="mt-4 space-y-2">
          {chart.map((row) => {
            const max = Math.max(...chart.map((item) => item.count), 1);
            return (
              <li key={row.bucket}>
                <button
                  type="button"
                  onClick={() => onBucket(row.bucket)}
                  className="flex h-11 w-full items-center gap-3 rounded-xl bg-accent-soft px-3 text-sm"
                >
                  <span className="w-32 shrink-0 text-left">{row.bucket}</span>
                  <span className="h-2 flex-1 rounded-full bg-surface" aria-hidden="true">
                    <span
                      className="block h-2 rounded-full bg-accent"
                      style={{ width: `${(row.count / max) * 100}%` }}
                    />
                  </span>
                  <span className="w-8 text-right font-medium tabular-nums">{row.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="rounded-2xl bg-surface p-4 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl">Your kit</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {kitEntries.length === 0
                ? "Nothing saved on this device yet."
                : `${kitEntries.length} saved here · ${promptsInKit.length} with a temperature.`}
            </p>
          </div>
          {kitEntries.length > 0 ? (
            <button type="button" onClick={onClear} className="inline-flex h-11 items-center gap-2 text-sm text-muted">
              <X className="size-4" />
              Clear
            </button>
          ) : null}
        </div>
        {promptsInKit.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {promptsInKit.map((entry) => (
              <li key={entry.name} className="border-t border-line pt-3">
                <p className="text-sm font-medium">{entry.name}</p>
                <p className="mt-1 text-sm text-muted">{entry.settings}</p>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={onCopyKit} className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink">
            <Copy className="size-4" />
            Copy kit
          </button>
          <button
            type="button"
            onClick={() => downloadText("AGENTS.md", document)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-accent-soft px-4 text-sm font-medium"
          >
            <Download className="size-4" />
            Download AGENTS.md
          </button>
        </div>
        {note ? <p className="mt-2 text-sm text-muted">{note}</p> : null}
      </section>
      <section>
        <h3 className="font-display text-xl">How an agent should pick</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{catalog.protocol}</p>
        <p className="mt-4 text-sm text-muted">
          Library by Amey Thakur, {catalog.license}.{" "}
          <a href={catalog.homepage} className="text-accent underline underline-offset-2" target="_blank" rel="noreferrer">
            Project site
          </a>
        </p>
      </section>
    </div>
  );
}
