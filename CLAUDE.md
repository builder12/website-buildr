# Chicago Bus Rentals website

TanStack Start, React 19, Vite and Tailwind 4. Node 22, npm.

- `npm run dev`: dev server on port 8080
- `npm run build`, `npm run typecheck`, `npm run lint`, `npm test`
- Pages are in `src/routes/`, the fleet is in `src/data/fleet.ts`, and bookings are in `src/lib/rental-store.ts` (stored in the visitor's browser only).
- Always use the npm scripts to run Vite: they load `.grok/app-env.json`, which keeps sign-in off.
- This repository is public. Never commit keys or customer data.
- `AGENTS.md` and `.grok/` were written for Grok's app builder, and some tests read them. Their instructions (such as `/workspace` paths) don't apply here.
- Keep the website separate from the AI skills: website code and content never go in `.claude/`, and AI skills never go in `src/` or `public/`.
