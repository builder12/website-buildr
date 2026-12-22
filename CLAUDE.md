# Chicago Bus Rentals website

TanStack Start, React 19, Vite and Tailwind 4. Node 22, npm.

- `npm run dev`: dev server on port 8080
- `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`
- Pages are in `src/routes/`, the fleet is in `src/data/fleet.ts`, and bookings are in `src/lib/rental-store.ts` (stored in the visitor's browser only).
- Always use the npm scripts to run Vite: they load `.grok/app-env.json`, which keeps sign-in off.
- This repository is public. Never commit keys or customer data.
- `AGENTS.md` and `.grok/` were written for Grok's app builder, and some tests read them. Their instructions (such as `/workspace` paths) don't apply here.
- The full skills library is in `.claude/ai-skills/`; the `ai-skills-library` skill searches it. Both it and the other skills in `.claude/skills/` are copied from https://github.com/Amey-Thakur/AI-SKILLS at commit `f2531df` (MIT, see `.claude/skills/AI-SKILLS-LICENSE`).
