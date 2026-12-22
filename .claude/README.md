# AI skills

Everything here is for Claude. None of it is part of the Chicago Bus Rentals
website, and the website must not import from this folder.

- `skills/`: skills that load in every session, including `ai-skills-library`,
  which searches the full library.
- `ai-skills/`: the full library of 1,000 skills and 250 prompts, with `INDEX.tsv`.
- `ai-skills-browser/`: an unused app for browsing the skills, moved here from
  the website's `src/`. It is kept for reference and isn't built.
- `settings.json`: Claude settings for this project.

The skills are copied from https://github.com/Amey-Thakur/AI-SKILLS at commit
`f2531df` (MIT, see `skills/AI-SKILLS-LICENSE`).
