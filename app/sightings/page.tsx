"use client";

import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "../lib/AuthContext";
import type { SightingSummary } from "../lib/types/sighting";

export default function Sightings() {
  const [sightingsList, setSightings] = useState<SightingSummary[]>([]);
  const { loggedIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/sightings");
        const json = await res.json();
        setSightings(json.rows);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <search cambia entre renders>
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm) {
        search(searchTerm);
      }
    }, 500); // 500ms delay

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const search = async (term: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/sightings?searchval=${term}`);
      const json = await res.json();
      setSightings(json.rows);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="species w-full h-full">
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
                placeholder="Buscar por ID, usuario, especie"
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
            <Link href={"/sightings/new"}>
              {loggedIn ? (
                <button
                  type="button"
                  className={`rounded-md px-4 py-2 text-white shadow-sm bg-secondary hover:bg-secondary-hover hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300`}
                >
                  + Agregar
                </button>
              ) : (
                ""
              )}
            </Link>
          </div>

          <section className="w-full rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold">Resultados</h2>
            <div className="flex flex-col gap-6">
              {loading ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  Cargando avistamientos...
                </div>
              ) : !sightingsList || sightingsList.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                sightingsList.map((s: SightingSummary, idx: number) => (
                  <Card
                    key={s.ID_SIGHTING ?? idx}
                    href={`/sightings/${s.ID_SIGHTING}`}
                  >
                    <div className="flex flex-row gap-6 align-bottom">
                      <div>
                        <p className="text-xl font-bold">{s.COMMON_NAME}</p>
                        <p>Individuo {s.ID_INDIVIDUAL}</p>
                        <p>Registrado por {s.NAME_USER}</p>
                      </div>
                      <div className="mt-auto">
                        <p>
                          El {s.DATETIME.toString().split("T")[0]} a las{" "}
                          {s.DATETIME.toString().split("T")[1]}
                        </p>
                        <p>En {s.COORDINATES}</p>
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
