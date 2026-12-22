import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { company } from "@/data/fleet";

const links = [
  { to: "/fleet", label: "Fleet" },
  { to: "/trips", label: "Trips" },
  { to: "/desk", label: "Desk" },
] as const;

export function SiteFrame({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="leading-tight">
            <span className="block font-display text-xl">Chicago Bus</span>
            <span className="block text-xs tracking-wide text-muted">Rentals</span>
          </Link>
          <nav className="flex items-center gap-1">
            <a href={`tel:${company.tel}`} className="mr-1 hidden h-11 items-center text-sm text-muted sm:inline-flex">
              {company.phone}
            </a>
            {links.map((link) => {
              const active = path === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`inline-flex h-11 items-center rounded-full px-3 text-sm font-medium ${active ? "bg-accent text-accent-ink" : "text-ink"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
