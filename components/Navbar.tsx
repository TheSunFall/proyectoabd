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
            Reserva Natural EcoWild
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
            href="/threats"
            className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
              pathname.match("/threats*")
                ? "text-highlight-text font-semibold"
                : "text-foreground-secondary"
            }`}
          >
            Amenazas
          </Link>
          {user?.role === "Administrador" && (
            <>
              <Link
                href="/species"
                className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
                  pathname.match("/species*")
                    ? "text-highlight-text font-semibold"
                    : "text-foreground-secondary"
                }`}
              >
                Especies
              </Link>
              <Link
                href="/habitats"
                className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
                  pathname.match("/habitats*")
                    ? "text-highlight-text font-semibold"
                    : "text-foreground-secondary"
                }`}
              >
                Hábitats
              </Link>
              <Link
                href="/users"
                className={`hidden md:inline p-2 hover:text-highlight-text-hover hover:font-bold ${
                  pathname.match("/users*")
                    ? "text-highlight-text font-semibold"
                    : "text-foreground-secondary"
                }`}
              >
                Usuarios
              </Link>
            </>
          )}
          {loggedIn ? (
            <Dropdown title={user?.username ?? ""}>
              <button
                type="button"
                onClick={() => {
                  router.push(`/users/${user?.id}`);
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
