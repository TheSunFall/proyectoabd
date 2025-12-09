"use client";

import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "../lib/AuthContext";
import type { User } from "../lib/types/User";

export default function Profiles() {
  const [users, setUsers] = useState<User[]>([]);
  const { loggedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/profiles");
        const json = await res.json();
        setUsers(json.rows);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const search = async (term: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/profiles?searchval=${term}`);
      const json = await res.json();
      setUsers(json.rows);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(msg);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: search cambia entre renders
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm) {
        search(searchTerm);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="w-full h-full">
      <div className="w-full px-4 md:px-8 py-6 space-y-6">
        <div className="grid grid-cols-1">
          <div className="my-4 md:mx-6 flex justify-items-stretch justify-between gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                search(searchTerm);
              }}
              className="flex gap-4 w-3/4 justify-self-start items-center"
            >
              <input
                name="searchval"
                type="text"
                placeholder="Buscar por ID, usuario o nombre"
                className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                onChange={handleInputChange}
              />
              <button
                type="submit"
                className={`rounded-md px-4 py-2 text-white shadow-sm bg-primary hover:bg-blue-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300`}
              >
                Buscar
              </button>
            </form>

            {loggedIn ? (
              <Link href={"/auth/register"}>
                <button
                  type="button"
                  className={`rounded-md px-4 py-2 text-white shadow-sm bg-secondary hover:bg-secondary-hover hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300`}
                >
                  + Registrar
                </button>
              </Link>
            ) : (
              ""
            )}
          </div>

          <section className="w-full rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold">Resultados</h2>
            <div className="flex flex-col gap-6">
              {loading ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  Cargando usuarios...
                </div>
              ) : !users || users.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                users.map((usr: User, idx: number) => (
                  <Card
                    key={usr.ID_USER || idx}
                    href={`/profiles/${usr.ID_USER}`}
                  >
                    <div className="flex flex-row gap-4 ">
                      <p className={"text-lg font-semibold"}>{usr.ID_USER}</p>
                      <div>
                        <p>Usuario: {usr.NAME_USER}</p>
                        <p>
                          Nombre: {usr.NAMES} {usr.LASTNAMES}
                        </p>
                      </div>
                      <div>
                        <p>Rol: {usr.ID_ROLE ?? usr.ROLE}</p>
                        <p>Email: {usr.EMAIL}</p>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
