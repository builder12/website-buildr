import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { fleet, prettyDate, prettyTime, rateLabel } from "@/data/fleet";
import { hourlyFor, useRental, type BookingStatus } from "@/lib/rental-store";

export const Route = createFileRoute("/desk")({ component: DeskPage });

function DeskPage() {
  const bookings = useRental((state) => state.bookings);
  const prices = useRental((state) => state.prices);
  const hidden = useRental((state) => state.hidden);
  const inquiries = useRental((state) => state.inquiries);
  const setStatus = useRental((state) => state.setStatus);
  const setPrice = useRental((state) => state.setPrice);
  const toggleHidden = useRental((state) => state.toggleHidden);
  const pending = bookings.filter((booking) => booking.status === "pending").length;
  const confirmed = bookings.filter((booking) => booking.status === "confirmed").length;

  return (
    <SiteFrame>
      <h1 className="font-display text-4xl">Desk</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
        Confirm a hold, quote a coach, or take one off the lot. This desk lives on this phone or computer only.
      </p>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          [String(pending), "Pending"],
          [String(confirmed), "Confirmed"],
          [String(inquiries.length), "Notes"],
        ].map(([value, label]) => (
          <div key={label} className="rounded-2xl bg-surface p-3 shadow-card">
            <p className="font-display text-3xl tabular-nums">{value}</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-display text-2xl">Holds</h2>
      <ul className="mt-3 space-y-3">
        {bookings.map((booking) => {
          const coach = fleet.find((item) => item.id === booking.vehicleId);
          return (
            <li key={booking.id} className="rounded-2xl bg-surface p-4 shadow-card">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-xl">{coach?.title ?? "Coach"}</h3>
                <span className="text-xs font-medium tracking-wide uppercase text-accent">{booking.status}</span>
              </div>
              <p className="mt-2 text-sm text-muted">
                {prettyDate(booking.date)} · {prettyTime(booking.start)} · {booking.hours} hr · {booking.guests} guests
              </p>
              <p className="mt-1 text-sm">
                {booking.name} · {booking.phone} · {booking.pickup}
              </p>
              {booking.message ? <p className="mt-1 text-sm text-muted">{booking.message}</p> : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {booking.status !== "confirmed" ? (
                  <DeskButton onClick={() => setStatus(booking.id, "confirmed")} label="Confirm" />
                ) : null}
                {booking.status !== "cancelled" ? (
                  <DeskButton onClick={() => setStatus(booking.id, "cancelled")} label="Cancel" />
                ) : null}
                {booking.status === "cancelled" ? (
                  <DeskButton onClick={() => setStatus(booking.id, "pending" as BookingStatus)} label="Reopen" />
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 font-display text-2xl">Coaches</h2>
      <ul className="mt-3 space-y-3">
        {fleet.map((coach) => (
          <CoachRow
            key={coach.id}
            title={coach.title}
            rate={rateLabel(hourlyFor(prices, coach.id, coach.hourly))}
            off={hidden.includes(coach.id)}
            onToggle={() => toggleHidden(coach.id)}
            onPrice={(price) => setPrice(coach.id, price)}
          />
        ))}
      </ul>

      <h2 className="mt-8 font-display text-2xl">Notes</h2>
      {inquiries.length === 0 ? <p className="mt-2 text-sm text-muted">No notes yet.</p> : null}
      <ul className="mt-3 space-y-3">
        {inquiries.map((note) => (
          <li key={note.id} className="rounded-2xl bg-surface p-4 shadow-card">
            <p className="text-sm font-medium">
              {note.name} · {note.email}
            </p>
            <p className="mt-1 text-sm text-muted">{note.note}</p>
          </li>
        ))}
      </ul>
    </SiteFrame>
  );
}

function DeskButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex h-11 items-center rounded-full bg-accent-soft px-4 text-sm font-medium">
      {label}
    </button>
  );
}

function CoachRow({
  title,
  rate,
  off,
  onToggle,
  onPrice,
}: {
  title: string;
  rate: string;
  off: boolean;
  onToggle: () => void;
  onPrice: (price: number) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <li className="rounded-2xl bg-surface p-4 shadow-card">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-xl">{title}</h3>
        <span className="text-sm text-muted">{off ? "Off the lot" : rate}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          inputMode="numeric"
          placeholder="Hourly $"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="h-11 w-28 rounded-xl bg-bg px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
        <button
          type="button"
          onClick={() => {
            const price = Number(draft);
            if (price > 0) onPrice(price);
          }}
          className="inline-flex h-11 items-center rounded-full bg-accent px-4 text-sm font-medium text-accent-ink"
        >
          Set rate
        </button>
        <button type="button" onClick={onToggle} className="inline-flex h-11 items-center text-sm text-muted">
          {off ? "Put back" : "Take off lot"}
        </button>
      </div>
    </li>
  );
}
