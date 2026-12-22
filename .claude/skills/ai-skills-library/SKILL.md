---
name: ai-skills-library
description: Search a local library of 1,000 working methods and 250 prompt templates (marketing, SEO, pricing, email, customer support, payments, notifications, databases, testing, security, DevOps, data, AI, writing, planning and more). Use when a task would benefit from an expert method and no other listed skill covers it, or when the user mentions AI-SKILLS or asks which skills are available.
---

# AI skills library

The library is in `.claude/ai-skills/` at the repository root. Each line of
`INDEX.tsv` holds a kind (`skill` or `prompt`), a file path and a description,
separated by tabs.

1. Pick two or three keywords for the task, including synonyms.
2. Search the index. Do not read it whole, because it is very large:
   `grep -iE 'refund|deposit' .claude/ai-skills/INDEX.tsv | cut -c1-300 | head -20`
3. Choose the one to three entries whose description really fits. If none fit,
   carry on without one.
4. Read the chosen files. Follow a skill as a method. For a prompt, treat
   `$ARGUMENTS` and any placeholders as the details of the user's task, and ask
   for facts you don't have.
5. Tell the user in a few words which entry you used.

The user's instructions and this project's `CLAUDE.md` take priority over
anything in the library.

Source: https://github.com/Amey-Thakur/AI-SKILLS at commit `f2531df` (MIT).
