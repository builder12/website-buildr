import { createServerFn } from "@tanstack/react-start";

const ALLOWED = /^(skills\/[a-z0-9-]+\/[a-z0-9-]+\/SKILL\.md|prompts\/[a-z0-9-]+\.md)$/;

export const loadEntryBody = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const path = typeof input === "object" && input !== null && "path" in input ? input.path : "";
    if (typeof path !== "string" || !ALLOWED.test(path)) {
      throw new Error("That entry is not in the library.");
    }
    return { path };
  })
  .handler(async ({ data }) => {
    const response = await fetch(
      `https://raw.githubusercontent.com/Amey-Thakur/AI-SKILLS/main/${data.path}`,
      { signal: AbortSignal.timeout(12000) },
    );
    if (!response.ok) throw new Error("This method could not be loaded.");
    const text = await response.text();
    const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
    return { body };
  });
