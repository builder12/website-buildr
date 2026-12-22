export type CoachGroup = "Party coach" | "Wedding shuttle" | "Specialty";

export type Coach = {
  id: string;
  title: string;
  group: CoachGroup;
  guestsLabel: string;
  minGuests: number;
  maxGuests: number;
  hourly: number | null;
  minHours: number;
  blurb: string;
  overview: string;
  features: string[];
  image: string;
  availableNow: boolean;
};

export const company = {
  name: "Chicago Bus Rentals",
  phone: "(708) 465-3444",
  tel: "7084653444",
  email: "contact@chicagobusrentals.com",
  address: "7142 S Honore St, Chicago, IL 60636",
  area: "Chicago, the suburbs, Notre Dame tailgates, Michigan wine tours, and Northwest Indiana.",
};

export const fleet: Coach[] = [
  {
    id: "chicago-15",
    title: "The Chicago 15",
    group: "Party coach",
    guestsLabel: "8–15 guests",
    minGuests: 8,
    maxGuests: 15,
    hourly: 200,
    minHours: 4,
    blurb: "Flagship party coach. Wraparound leather, ice-blue LEDs, lit bar, cooler, Bluetooth.",
    overview:
      "You get the whole cabin, not a seat on someone else’s run. Built for prom, a quinceañera court, and nights out.",
    features: ["Wraparound leather", "Ice-blue LEDs", "Lit bar", "Cooler", "Bluetooth", "Privacy glass", "Chauffeur"],
    image: "/fleet/fleet-chicago15.jpg",
    availableNow: true,
  },
  {
    id: "chicago-40",
    title: "The Chicago 40",
    group: "Party coach",
    guestsLabel: "20–40 guests",
    minGuests: 20,
    maxGuests: 40,
    hourly: null,
    minHours: 5,
    blurb: "Large party bus for concerts, big birthdays, and full nights out. Available now.",
    overview: "Leather seating, LED lighting, sound, and bar space. The desk quotes this coach by date, hours, and route.",
    features: ["Leather seating", "LED lighting", "Sound system", "Bar and cooler", "Whole coach", "Chauffeur"],
    image: "/fleet/PartybusRentals-Chicago-40-interior.jpg",
    availableNow: true,
  },
  {
    id: "party-15",
    title: "15 Passenger Party Bus",
    group: "Party coach",
    guestsLabel: "8–15 guests",
    minGuests: 8,
    maxGuests: 15,
    hourly: 200,
    minHours: 4,
    blurb: "The whole cabin. Fifteen across. Leather, lights, and sound for the core group.",
    overview: "An hourly party coach when the group fits in one cabin and wants the night to stay together.",
    features: ["Leather", "Party lighting", "Bluetooth", "Whole coach", "Chauffeur"],
    image: "/fleet/fleet-chicago15.jpg",
    availableNow: true,
  },
  {
    id: "party-15-bath",
    title: "15 Passenger Party Bus with Bathroom",
    group: "Party coach",
    guestsLabel: "8–15 guests",
    minGuests: 8,
    maxGuests: 15,
    hourly: null,
    minHours: 4,
    blurb: "Full party coach with an onboard restroom. Better for longer nights and wine tours.",
    overview: "Same party cabin, plus a restroom, for wine runs to Michigan and nights that should not stop for a gas station.",
    features: ["Onboard restroom", "Leather", "Party lighting", "Bluetooth", "Chauffeur"],
    image: "/fleet/fleet-chicago15.jpg",
    availableNow: false,
  },
  {
    id: "limo-12",
    title: "12 Passenger Limo Bus",
    group: "Party coach",
    guestsLabel: "6–12 guests",
    minGuests: 6,
    maxGuests: 12,
    hourly: null,
    minHours: 4,
    blurb: "Party lighting and leather for smaller groups. Proms, intimate birthdays, VIP nights.",
    overview: "A shorter limo-style cabin when fifteen seats would be too much and a stretch SUV is too few.",
    features: ["Limo lighting", "Leather", "Bluetooth", "Chauffeur"],
    image: "/fleet/service-wedding.jpg",
    availableNow: false,
  },
  {
    id: "shuttle-12",
    title: "12 Passenger Wedding Shuttle",
    group: "Wedding shuttle",
    guestsLabel: "6–12 guests",
    minGuests: 6,
    maxGuests: 12,
    hourly: null,
    minHours: 4,
    blurb: "Sprinter-style coach for the bridal party. Quiet, and on time for church and portraits.",
    overview: "Hotel, church, portraits, reception. A clean cabin for the wedding party, not a nightclub interior.",
    features: ["Sprinter coach", "Bridal party", "Chauffeur", "Timed loops"],
    image: "/fleet/service-wedding.jpg",
    availableNow: false,
  },
  {
    id: "shuttle-15",
    title: "15 Passenger Wedding Shuttle",
    group: "Wedding shuttle",
    guestsLabel: "8–15 guests",
    minGuests: 8,
    maxGuests: 15,
    hourly: null,
    minHours: 4,
    blurb: "Private coach for the bridal party and close guests between hotel, church, and reception.",
    overview: "One cabin for the people who have to be on time. The desk confirms the loop before the day.",
    features: ["Private shuttle", "Bridal party", "Chauffeur"],
    image: "/fleet/service-wedding.jpg",
    availableNow: false,
  },
  {
    id: "shuttle-20",
    title: "20 Passenger Wedding Shuttle",
    group: "Wedding shuttle",
    guestsLabel: "12–20 guests",
    minGuests: 12,
    maxGuests: 20,
    hourly: null,
    minHours: 4,
    blurb: "Room for a larger bridal party and family. Smooth loops for the full wedding day.",
    overview: "When the party plus parents no longer fit a sprinter, this is the next coach up.",
    features: ["Larger group", "Wedding loops", "Chauffeur"],
    image: "/fleet/service-wedding.jpg",
    availableNow: false,
  },
  {
    id: "shuttle-30",
    title: "30 Passenger Wedding Shuttle",
    group: "Wedding shuttle",
    guestsLabel: "18–30 guests",
    minGuests: 18,
    maxGuests: 30,
    hourly: null,
    minHours: 4,
    blurb: "Full-size coach for larger guest groups. Comfortable transfers between venues.",
    overview: "Guest-list shuttle for the hotel loop. Quoted by hand from the route and the hours.",
    features: ["Guest transfers", "Full-size coach", "Chauffeur"],
    image: "/fleet/PartybusRentals-Chicago-40-interior.jpg",
    availableNow: false,
  },
  {
    id: "shuttle-40",
    title: "40 Passenger Wedding Shuttle with Bathroom",
    group: "Wedding shuttle",
    guestsLabel: "25–40 guests",
    minGuests: 25,
    maxGuests: 40,
    hourly: null,
    minHours: 5,
    blurb: "Full-size coach with a restroom. Longer wedding days and bigger guest lists.",
    overview: "A restroom on board so the hotel-to-venue loop does not need a stop. Five-hour minimum.",
    features: ["Onboard restroom", "25–40 guests", "Wedding loops", "Chauffeur"],
    image: "/fleet/PartybusRentals-Chicago-40-interior.jpg",
    availableNow: false,
  },
  {
    id: "shuttle-56",
    title: "56 Passenger Wedding Shuttle with Bathroom",
    group: "Wedding shuttle",
    guestsLabel: "40–56 guests",
    minGuests: 40,
    maxGuests: 56,
    hourly: null,
    minHours: 5,
    blurb: "Full charter coach for the largest guest list. Restroom on board for the whole day.",
    overview: "The biggest coach on the lot. Quoted by hand. Five-hour minimum.",
    features: ["Onboard restroom", "Largest coach", "Wedding loops", "Chauffeur"],
    image: "/fleet/PartybusRentals-Chicago-40-interior.jpg",
    availableNow: false,
  },
  {
    id: "navigator",
    title: "Navigator Stretch",
    group: "Specialty",
    guestsLabel: "2–8 guests",
    minGuests: 2,
    maxGuests: 8,
    hourly: null,
    minHours: 4,
    blurb: "Eight seats. Black-tie arrival for the couple, parents, or a VIP drop-off.",
    overview: "The stretch SUV for the people who should arrive together and on time. Four-hour minimum.",
    features: ["Eight seats", "Black-tie arrival", "Chauffeur"],
    image: "/fleet/fleet-navigator.jpg",
    availableNow: false,
  },
  {
    id: "trolley",
    title: "Chicago Trolley",
    group: "Specialty",
    guestsLabel: "20–34 guests",
    minGuests: 20,
    maxGuests: 34,
    hourly: null,
    minHours: 4,
    blurb: "Hotel-to-venue loops. Classic open-air style for weddings and sightseeing.",
    overview: "The photo coach. Hotel, church, and reception loops when the group wants the classic look.",
    features: ["Open-air style", "Hotel loops", "20–34 guests", "Chauffeur"],
    image: "/fleet/fleet-trolley.jpg",
    availableNow: false,
  },
];

export const groups: CoachGroup[] = ["Party coach", "Wedding shuttle", "Specialty"];

export function getCoach(id: string): Coach | undefined {
  return fleet.find((coach) => coach.id === id);
}

export function money(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function rateLabel(hourly: number | null): string {
  return hourly == null ? "Call for quote" : `${money(hourly)}/hr`;
}

export function prettyDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(date);
}

export function prettyTime(value: string): string {
  const [hourText, minuteText] = value.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (Number.isNaN(hour)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
}
