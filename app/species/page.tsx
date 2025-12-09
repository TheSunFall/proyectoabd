"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "../lib/AuthContext";
import type { Specie } from "../lib/types/specie";

export default function () {
  const router = useRouter();
  const [specieList, setSpecies] = useState<Specie[]>([]);
  const { user, ready } = useAuth();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (ready && (!user || user.role !== "Administrador")) {
      router.push("/");
    }
  }, [ready, user, router]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/species");
        const json = await res.json();
        setSpecies(json.rows);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(msg);
      } finally {
        setLoading(false);
      }
    };

    if (ready && user?.role === "Administrador") {
      fetchData();
    }
  }, [ready, user]);

  const search = async (term: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/species?searchval=${term}`);
      const json = await res.json();
      setSpecies(json.rows);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(msg);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: <search cambia entre renders>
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

  if (!ready) {
    return (
      <div className="text-center text-gray-500 py-8 text-lg">Cargando...</div>
    );
  }

  if (!user || user.role !== "Administrador") {
    return null;
  }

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
                + Agregar
              </button>
            </Link>
          </div>

          <section className="w-full rounded-lg p-4 md:p-6 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold">Especies</h2>
            <div className="flex flex-col gap-6">
              {loading ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  Cargando especies...
                </div>
              ) : !specieList || specieList.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                specieList.map((specie: Specie, idx: number) => (
                  <Card
                    key={specie.ID_SPECIE || idx}
                    href={`/species/${specie.ID_SPECIE}`}
                  >
                    <div className="flex flex-row gap-4 ">
                      <p className={"text-lg font-semibold"}>
                        {specie.ID_SPECIE}
                      </p>
                      <div>
                        <p>Nombre común: {specie.COMMON_NAME}</p>
                        <p>Nombre científico: {specie.SCIENTIFIC_NAME}</p>
                      </div>
                      <div>
                        <p>Categoría de riesgo: {specie.RISK_CATEGORY}</p>
                        <p>
                          Población estimada:{" "}
                          {specie.ESTIMATED_POPULATION || "N/A"}
                        </p>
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
