import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CoachCard } from "@/components/coach-card";
import { SiteFrame } from "@/components/site-frame";
import { company, fleet, groups } from "@/data/fleet";
import { hourlyFor, useRental } from "@/lib/rental-store";

export const Route = createFileRoute("/")({ component: Home });

const featured = ["chicago-15", "chicago-40", "navigator", "trolley", "party-15", "shuttle-15"];

function Home() {
  const navigate = useNavigate();
  const prices = useRental((state) => state.prices);
  const hidden = useRental((state) => state.hidden);
  const inquire = useRental((state) => state.inquire);
  const [date, setDate] = useState("2026-12-27");
  const [guests, setGuests] = useState("14");
  const [group, setGroup] = useState("");
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState({ name: "", email: "", note: "" });
  const shown = fleet.filter((coach) => featured.includes(coach.id) && !hidden.includes(coach.id));

  return (
    <SiteFrame>
      <section className="grid items-end gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div>
          <p className="text-sm font-medium tracking-wide text-accent uppercase">Tinley Park desk · since 2015</p>
          <h1 className="mt-2 max-w-xl font-display text-5xl leading-tight">The whole coach. Not a shared seat.</h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-muted">
            Party buses, wedding shuttles, the Navigator stretch, and the Chicago trolley. Hold the hours here. The desk confirms by hand. No deposit on the form.
          </p>
          <p className="mt-4 text-sm text-muted">
            <a href={`tel:${company.tel}`} className="font-medium text-ink">
              {company.phone}
            </a>
            {" · "}
            {company.address}
          </p>
        </div>
        <form
          className="rounded-2xl bg-surface p-4 shadow-card"
          onSubmit={(event) => {
            event.preventDefault();
            navigate({ to: "/fleet", search: { date, guests, group } });
          }}
        >
          <h2 className="font-display text-2xl">When is the run?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Date
              <input
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="mt-1 h-11 w-full rounded-xl bg-bg px-3 text-base shadow-card outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </label>
            <label className="block text-sm">
              Guests
              <input
                type="number"
                required
                min={2}
                max={56}
                value={guests}
                onChange={(event) => setGuests(event.target.value)}
                className="mt-1 h-11 w-full rounded-xl bg-bg px-3 text-base shadow-card outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </label>
          </div>
          <label className="mt-3 block text-sm">
            Coach
            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              className="mt-1 h-11 w-full rounded-xl bg-bg px-3 text-base shadow-card outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="">Any coach</option>
              {groups.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="mt-4 h-11 w-full rounded-full bg-accent text-sm font-medium text-accent-ink">
            See what fits
          </button>
        </form>
      </section>

      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-3xl">On the lot</h2>
          <Link to="/fleet" search={{ date: "", guests: "", group: "" }} className="text-sm font-medium text-accent">
            Whole fleet
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((coach) => (
            <CoachCard key={coach.id} coach={coach} hourly={hourlyFor(prices, coach.id, coach.hourly)} />
          ))}
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          ["1", "Name the hours", "Four hours on most coaches. Five on the Chicago 40 and the largest wedding shuttles."],
          ["2", "Hold the cabin", "The request stays pending. Nobody else can take those hours."],
          ["3", "Desk confirms", "We call you. No deposit until the trip is confirmed by hand."],
        ].map(([step, title, body]) => (
          <div key={step} className="rounded-2xl bg-surface p-4 shadow-card">
            <p className="font-display text-3xl text-accent">{step}</p>
            <h3 className="mt-2 font-display text-xl">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 rounded-2xl bg-surface p-5 shadow-card">
        <h2 className="font-display text-3xl">Ask the desk</h2>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
          Wine tour, United Center, a quinceañera, or a hotel loop. It stays on this device until you are at the real desk. Call {company.phone} if it is today.
        </p>
        {sent ? (
          <p className="mt-4 text-sm">Noted. Open Desk to read it.</p>
        ) : (
          <form
            className="mt-4 grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              inquire(note);
              setSent(true);
            }}
          >
            <input
              required
              placeholder="Name"
              value={note.name}
              onChange={(event) => setNote({ ...note, name: event.target.value })}
              className="h-11 rounded-xl bg-bg px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={note.email}
              onChange={(event) => setNote({ ...note, email: event.target.value })}
              className="h-11 rounded-xl bg-bg px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <textarea
              required
              placeholder="Date, pickup, and how many guests"
              value={note.note}
              onChange={(event) => setNote({ ...note, note: event.target.value })}
              className="min-h-24 rounded-xl bg-bg px-3 py-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-accent sm:col-span-2"
            />
            <button type="submit" className="h-11 rounded-full bg-accent text-sm font-medium text-accent-ink sm:col-span-2">
              Send to the desk
            </button>
          </form>
        )}
      </section>
    </SiteFrame>
  );
}
