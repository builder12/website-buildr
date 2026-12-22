import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getCoach, money, prettyDate, prettyTime } from "@/data/fleet";
import { hourlyFor, tripTotal, useRental } from "@/lib/rental-store";

export const Route = createFileRoute("/trips")({ component: TripsPage });

function TripsPage() {
  const bookings = useRental((state) => state.bookings);
  const prices = useRental((state) => state.prices);
  const setStatus = useRental((state) => state.setStatus);

  return (
    <SiteFrame>
      <h1 className="font-display text-4xl">Trips</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        Holds stay on this device. Pending means the desk has not called yet. Confirmed blocks those hours.
      </p>
      <ul className="mt-5 space-y-3">
        {bookings.map((booking) => {
          const coach = getCoach(booking.vehicleId);
          const hourly = coach ? hourlyFor(prices, coach.id, coach.hourly) : null;
          const total = tripTotal(hourly, booking.hours);
          return (
            <li key={booking.id} className="rounded-2xl bg-surface p-4 shadow-card">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-xl">{coach?.title ?? "Coach"}</h2>
                <span className="text-xs font-medium tracking-wide text-accent uppercase">{booking.status}</span>
              </div>
              <p className="mt-2 text-sm text-muted">
                {prettyDate(booking.date)} · {prettyTime(booking.start)} · {booking.hours} hr · {booking.guests} guests
              </p>
              <p className="mt-1 text-sm">{booking.pickup}</p>
              {booking.message ? <p className="mt-1 text-sm text-muted">{booking.message}</p> : null}
              <p className="mt-2 text-sm font-medium">{total == null ? "Quote on confirm" : money(total)}</p>
              <p className="mt-1 text-sm text-muted">
                {booking.name} · {booking.phone}
              </p>
              {booking.status === "pending" ? (
                <button
                  type="button"
                  onClick={() => setStatus(booking.id, "cancelled")}
                  className="mt-3 inline-flex h-11 items-center text-sm text-muted"
                >
                  Cancel hold
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {bookings.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No holds yet.{" "}
          <Link to="/fleet" search={{ date: "", guests: "", group: "" }} className="text-accent">
            Look at the fleet
          </Link>
        </p>
      ) : null}
    </SiteFrame>
  );
}
