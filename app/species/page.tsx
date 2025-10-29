"use client";

import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import type { Specie } from "@/app/lib/types/specie";
import SpeciesCard from "@/components/SpeciesCard";

export default function Species() {
  const [speciesList, setSpecies] = useState<Specie[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/species");
        const json = await res.json();
        setSpecies(json.rows);
      } catch (err: unknown) {
        if (err instanceof Error) {
          console.error(err.message);
        } else {
          console.error("Ha ocurrido un error");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <search changes multiple times>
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
      const res = await fetch(`/api/species?name=${term}`);
      const json = await res.json();
      setSpecies(json.rows);
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error(err.message);
      } else {
        console.error("Ha ocurrido un error");
      }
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
                placeholder="Buscar por nombre común o científico"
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
            <Link href={"/species/new"}>
              <button
                type="button"
                className={`rounded-md px-4 py-2 text-white shadow-sm bg-secondary hover:bg-secondary-hover hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300`}
              >
                +Agregar
              </button>
            </Link>
          </div>

          <section className="w-full rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold">Resultados</h2>
            <div className="flex flex-col gap-6">
              {loading ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  Cargando especies...
                </div>
              ) : speciesList.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                speciesList.map((sp: Specie, idx: number) =>
                  SpeciesCard(sp, idx),
                )
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
