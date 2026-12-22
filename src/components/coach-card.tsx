import { Link } from "@tanstack/react-router";
import type { Coach } from "@/data/fleet";
import { rateLabel } from "@/data/fleet";

export function CoachCard({ coach, hourly, note }: { coach: Coach; hourly: number | null; note?: string }) {
  return (
    <article className="rounded-2xl bg-surface p-2 shadow-card">
      <Link to="/coaches/$id" params={{ id: coach.id }} className="block">
        <img
          src={coach.image}
          alt={coach.title}
          className="h-44 w-full rounded-xl object-cover outline outline-1 -outline-offset-1 outline-ink/15"
        />
        <div className="px-3 pt-3 pb-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl leading-tight">{coach.title}</h2>
            <p className="shrink-0 text-sm font-medium">{rateLabel(hourly)}</p>
          </div>
          <p className="mt-1 text-sm text-muted">
            {coach.guestsLabel} · {coach.minHours} hr min
            {note ? ` · ${note}` : ""}
          </p>
        </div>
      </Link>
    </article>
  );
}
