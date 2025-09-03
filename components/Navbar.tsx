"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="bg-primary-bg p-4 px-6 dark:bg-secondary-bg border-secondary border-b-2">
      <div className="w-full flex px-8 justify-between items-center">
        <div className="text-white text-xl">
          <Link
            href="/"
            className={pathname === "/" ? "font-medium" : "font-light"}
          >
            Reservini Naturalini
          </Link>
        </div>
        <div className="space-x-4">
          <Link
            href="/species"
            className={`hidden md:inline p-3 hover:text-highlight-text-hover hover:font-semibold ${
              pathname.match("/species*")
                ? "text-highlight-text font-semibold"
                : "text-foreground"
            }`}
          >
            Especies
          </Link>
          <Link
            href="/sightings"
            className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
              pathname.match("/sightings*")
                ? "text-highlight-text font-semibold"
                : "text-foreground"
            }`}
          >
            Avistamientos
          </Link>
          <Link
            href="/services"
            className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
              pathname.match("/services*")
                ? "text-highlight-text font-semibold"
                : "text-foreground"
            }`}
          >
            Personas
          </Link>
        </div>
      </div>
    </nav>
  );
}
