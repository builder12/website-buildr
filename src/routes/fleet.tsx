import { createFileRoute } from "@tanstack/react-router";
import { CoachCard } from "@/components/coach-card";
import { SiteFrame } from "@/components/site-frame";
import { fleet, groups, prettyDate, type CoachGroup } from "@/data/fleet";
import { hourlyFor, useRental } from "@/lib/rental-store";

type FleetSearch = { date: string; guests: string; group: string };

export const Route = createFileRoute("/fleet")({
  validateSearch: (search: Record<string, unknown>): FleetSearch => ({
    date: typeof search.date === "string" ? search.date : "",
    guests: typeof search.guests === "string" ? search.guests : "",
    group: typeof search.group === "string" ? search.group : "",
  }),
  component: FleetPage,
});

function FleetPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const prices = useRental((state) => state.prices);
  const hidden = useRental((state) => state.hidden);
  const bookings = useRental((state) => state.bookings);
  const guestCount = Number(search.guests);
  const group = groups.includes(search.group as CoachGroup) ? (search.group as CoachGroup) : "";

  const shown = fleet.filter((coach) => {
    if (hidden.includes(coach.id)) return false;
    if (group && coach.group !== group) return false;
    if (guestCount && (guestCount < coach.minGuests || guestCount > coach.maxGuests)) return false;
    return true;
  });

  return (
    <SiteFrame>
      <h1 className="font-display text-4xl">The fleet</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        2 to 56 guests. You get the whole vehicle. Chicago 15 and the 15-passenger party bus are $200 an hour.
      </p>
      <div className="mt-4 flex gap-2 overflow-x-auto">
        <Filter
          active={!group}
          label="All"
          onClick={() => navigate({ search: { ...search, group: "" } })}
        />
        {groups.map((item) => (
          <Filter
            key={item}
            active={group === item}
            label={item}
            onClick={() => navigate({ search: { ...search, group: item } })}
          />
        ))}
      </div>
      {search.date ? (
        <p className="mt-4 text-sm text-muted">
          Showing coaches for {prettyDate(search.date)}
          {guestCount ? ` · ${guestCount} guests` : ""}. A hold on the date does not block a different hour.
        </p>
      ) : null}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((coach) => {
          const held = search.date
            ? bookings.some(
                (booking) => booking.vehicleId === coach.id && booking.date === search.date && booking.status !== "cancelled",
              )
            : false;
          return (
            <CoachCard
              key={coach.id}
              coach={coach}
              hourly={hourlyFor(prices, coach.id, coach.hourly)}
              note={held ? "Hold that day" : coach.availableNow ? "Available now" : undefined}
            />
          );
        })}
      </div>
      {shown.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-surface p-6 shadow-card">
          <h2 className="font-display text-xl">Nothing in this size</h2>
          <p className="mt-2 text-sm text-muted">Try another guest count, or clear the coach filter.</p>
        </div>
      ) : null}
    </SiteFrame>
  );
}

function Filter({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-11 shrink-0 rounded-full px-4 text-sm font-medium ${active ? "bg-accent text-accent-ink" : "bg-surface text-ink shadow-card"}`}
    >
      {label}
    </button>
  );
}
