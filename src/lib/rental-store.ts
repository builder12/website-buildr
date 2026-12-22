import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getCoach } from "@/data/fleet";

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type Booking = {
  id: string;
  vehicleId: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  start: string;
  hours: number;
  guests: number;
  pickup: string;
  message: string;
  status: BookingStatus;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  note: string;
};

type BookInput = Omit<Booking, "id" | "status">;

type RentalState = {
  bookings: Booking[];
  prices: Record<string, number>;
  hidden: string[];
  inquiries: Inquiry[];
  book: (input: BookInput) => { ok: true; id: string } | { ok: false; reason: string };
  setStatus: (id: string, status: BookingStatus) => void;
  setPrice: (vehicleId: string, price: number) => void;
  toggleHidden: (vehicleId: string) => void;
  inquire: (input: Omit<Inquiry, "id">) => void;
};

const seed: Booking[] = [
  {
    id: "seed-quince",
    vehicleId: "chicago-15",
    name: "Marisol Vega",
    email: "marisol@example.com",
    phone: "7085550144",
    date: "2026-12-27",
    start: "17:00",
    hours: 5,
    guests: 14,
    pickup: "7142 S Honore St, Chicago",
    message: "Quinceañera court. Church, then the hall.",
    status: "pending",
  },
  {
    id: "seed-trolley",
    vehicleId: "trolley",
    name: "Elena Ward",
    email: "elena@example.com",
    phone: "7085550192",
    date: "2026-12-28",
    start: "14:00",
    hours: 4,
    guests: 28,
    pickup: "Ambassador Gold Coast, Chicago",
    message: "Hotel to church to reception.",
    status: "confirmed",
  },
];

function minutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export function timesOverlap(aStart: string, aHours: number, bStart: string, bHours: number): boolean {
  const a0 = minutes(aStart);
  const b0 = minutes(bStart);
  return a0 < b0 + bHours * 60 && b0 < a0 + aHours * 60;
}

export function isHeld(
  bookings: Booking[],
  vehicleId: string,
  date: string,
  start: string,
  hours: number,
  ignoreId?: string,
): boolean {
  return bookings.some(
    (booking) =>
      booking.id !== ignoreId &&
      booking.vehicleId === vehicleId &&
      booking.status !== "cancelled" &&
      booking.date === date &&
      timesOverlap(booking.start, booking.hours, start, hours),
  );
}

export function hourlyFor(prices: Record<string, number>, vehicleId: string, fallback: number | null): number | null {
  const override = prices[vehicleId];
  if (typeof override === "number" && override > 0) return override;
  return fallback;
}

export function tripTotal(hourly: number | null, hours: number): number | null {
  if (hourly == null) return null;
  return hourly * hours;
}

export const useRental = create<RentalState>()(
  persist(
    (set, get) => ({
      bookings: seed,
      prices: {},
      hidden: [],
      inquiries: [],
      book: (input) => {
        const coach = getCoach(input.vehicleId);
        if (!coach) return { ok: false, reason: "That coach is not on the lot." };
        if (get().hidden.includes(coach.id)) return { ok: false, reason: "That coach is off the schedule right now." };
        if (!input.name.trim() || !input.email.includes("@")) {
          return { ok: false, reason: "Add a name and an email so the desk can confirm." };
        }
        if (input.phone.replace(/\D/g, "").length < 10) {
          return { ok: false, reason: "Add a phone number the desk can call." };
        }
        if (!input.pickup.trim()) return { ok: false, reason: "Add the pickup address." };
        if (!input.date) return { ok: false, reason: "Pick the date." };
        if (input.hours < coach.minHours) {
          return { ok: false, reason: `This coach has a ${coach.minHours}-hour minimum.` };
        }
        if (input.guests < coach.minGuests || input.guests > coach.maxGuests) {
          return { ok: false, reason: `This coach fits ${coach.guestsLabel}.` };
        }
        if (isHeld(get().bookings, coach.id, input.date, input.start, input.hours)) {
          return { ok: false, reason: "That coach is already held for those hours." };
        }
        const id = crypto.randomUUID();
        set({
          bookings: [{ ...input, name: input.name.trim(), pickup: input.pickup.trim(), id, status: "pending" }, ...get().bookings],
        });
        return { ok: true, id };
      },
      setStatus: (id, status) =>
        set({
          bookings: get().bookings.map((booking) => (booking.id === id ? { ...booking, status } : booking)),
        }),
      setPrice: (vehicleId, price) => set({ prices: { ...get().prices, [vehicleId]: price } }),
      toggleHidden: (vehicleId) => {
        const hidden = get().hidden;
        set({
          hidden: hidden.includes(vehicleId) ? hidden.filter((id) => id !== vehicleId) : [...hidden, vehicleId],
        });
      },
      inquire: (input) => {
        if (!input.name.trim() || !input.note.trim()) return;
        set({ inquiries: [{ ...input, id: crypto.randomUUID() }, ...get().inquiries] });
      },
    }),
    { name: "cbr-desk" },
  ),
);
