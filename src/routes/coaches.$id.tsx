import { useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { company, getCoach, money, rateLabel } from "@/data/fleet";
import { hourlyFor, tripTotal, useRental } from "@/lib/rental-store";

export const Route = createFileRoute("/coaches/$id")({ component: CoachPage });

function CoachPage() {
  const { id } = Route.useParams();
  const coach = getCoach(id);
  const navigate = useNavigate();
  const prices = useRental((state) => state.prices);
  const hidden = useRental((state) => state.hidden);
  const book = useRental((state) => state.book);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    date: "2027-01-09",
    start: "18:00",
    hours: coach ? String(coach.minHours) : "4",
    guests: coach ? String(coach.maxGuests) : "10",
    pickup: "",
    message: "",
  });
  const [error, setError] = useState("");

  if (!coach || hidden.includes(coach.id)) {
    return (
      <SiteFrame>
        <h1 className="font-display text-4xl">That coach is off the lot</h1>
        <Link to="/fleet" search={{ date: "", guests: "", group: "" }} className="mt-4 inline-flex h-11 items-center text-sm text-accent">
          Back to the fleet
        </Link>
      </SiteFrame>
    );
  }

  const hourly = hourlyFor(prices, coach.id, coach.hourly);
  const hours = Number(form.hours) || 0;
  const total = tripTotal(hourly, hours);

  return (
    <SiteFrame>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div>
          <p className="text-sm font-medium tracking-wide text-accent uppercase">{coach.group}</p>
          <h1 className="mt-1 font-display text-4xl">{coach.title}</h1>
          <img
            src={coach.image}
            alt={coach.title}
            className="mt-4 h-64 w-full rounded-2xl object-cover outline outline-1 -outline-offset-1 outline-ink/15 sm:h-80"
          />
          <p className="mt-4 text-base leading-relaxed text-muted">{coach.blurb}</p>
          <p className="mt-2 text-base leading-relaxed text-muted">{coach.overview}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {coach.features.map((feature) => (
              <li key={feature} className="rounded-full bg-accent-soft px-3 py-2 text-sm text-ink">
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <form
          className="h-fit rounded-2xl bg-surface p-4 shadow-card"
          onSubmit={(event) => {
            event.preventDefault();
            const result = book({
              vehicleId: coach.id,
              name: form.name,
              email: form.email,
              phone: form.phone,
              date: form.date,
              start: form.start,
              hours: Number(form.hours),
              guests: Number(form.guests),
              pickup: form.pickup,
              message: form.message,
            });
            if (!result.ok) {
              setError(result.reason);
              return;
            }
            navigate({ to: "/trips" });
          }}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl">Hold these hours</h2>
            <p className="text-sm font-medium">{rateLabel(hourly)}</p>
          </div>
          <p className="mt-1 text-sm text-muted">
            {coach.guestsLabel}. {coach.minHours}-hour minimum. No deposit until the desk confirms.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Date">
              <input type="date" required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} className={inputClass} />
            </Field>
            <Field label="Start">
              <input type="time" required value={form.start} onChange={(event) => setForm({ ...form, start: event.target.value })} className={inputClass} />
            </Field>
            <Field label="Hours">
              <input
                type="number"
                required
                min={coach.minHours}
                max={14}
                value={form.hours}
                onChange={(event) => setForm({ ...form, hours: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Guests">
              <input
                type="number"
                required
                min={coach.minGuests}
                max={coach.maxGuests}
                value={form.guests}
                onChange={(event) => setForm({ ...form, guests: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Name">
              <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} />
            </Field>
            <Field label="Phone">
              <input required inputMode="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} />
            </Field>
          </div>
          <Field label="Email">
            <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} />
          </Field>
          <Field label="Pickup">
            <input required value={form.pickup} onChange={(event) => setForm({ ...form, pickup: event.target.value })} placeholder="Address in Chicago or the suburbs" className={inputClass} />
          </Field>
          <Field label="Notes">
            <textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Venue, quinceañera, United Center…" className={`${inputClass} min-h-20 py-3`} />
          </Field>
          <p className="mt-3 text-sm">
            {total == null ? "The desk will quote this before confirming." : `${money(total)} for ${hours} hours. Held until we call.`}
          </p>
          {error ? <p className="mt-2 text-sm text-accent">{error}</p> : null}
          <button type="submit" className="mt-4 h-11 w-full rounded-full bg-accent text-sm font-medium text-accent-ink">
            Request this coach
          </button>
          <p className="mt-3 text-sm text-muted">
            Or call <a href={`tel:${company.tel}`} className="text-ink">{company.phone}</a>
          </p>
        </form>
      </div>
    </SiteFrame>
  );
}

const inputClass = "mt-1 h-11 w-full rounded-xl bg-bg px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-accent";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mt-3 block text-sm">
      {label}
      {children}
    </label>
  );
}
