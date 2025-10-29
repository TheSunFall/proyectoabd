"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/app/lib/AuthContext";
import Dropdown from "./Dropdown";

export default function Navbar() {
  const pathname = usePathname();
  const { user, loggedIn, ready, logout } = useAuth();
  const router = useRouter();
  if (!ready) {
    return null;
  }

  return (
    <nav className="text-foreground-secondary bg-primary-bg p-4 px-6 dark:bg-secondary-bg border-secondary border-b-2">
      <div className="w-full flex px-8 justify-between items-center">
        <div className="text-xl">
          <Link
            href="/"
            className={pathname === "/" ? "font-medium" : "font-light"}
          >
            Reservini Naturalini
          </Link>
        </div>
        <div className="space-x-4">
          <Link
            href="/individuals"
            className={`hidden md:inline p-3 hover:text-highlight-text-hover hover:font-semibold ${
              pathname.match("/individuals*")
                ? "text-highlight-text font-semibold"
                : "text-foreground-secondary"
            }`}
          >
            Individuos
          </Link>
          <Link
            href="/sightings"
            className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
              pathname.match("/sightings*")
                ? "text-highlight-text font-semibold"
                : "text-foreground-secondary"
            }`}
          >
            Avistamientos
          </Link>
          <Link
            href="/services"
            className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
              pathname.match("/services*")
                ? "text-highlight-text font-semibold"
                : "text-foreground-secondary"
            }`}
          >
            Personas
          </Link>
          {loggedIn ? (
            <Dropdown title={user?.username ?? ""}>
              <button
                type="button"
                onClick={() => {
                  router.push(`/profiles/${user?.id}`);
                }}
              >
                Perfil
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.refresh();
                }}  
              >
                Cerrar sesión
              </button>
            </Dropdown>
          ) : (
            <Link
              href={"/auth/login"}
              className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold text-foreground-secondary`}
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
