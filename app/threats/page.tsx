"use client";

import Link from "next/link";
import type React from "react";
import { useEffect, useState } from "react";
import Card from "@/components/Card";
import { useAuth } from "../lib/AuthContext";
import type { ThreatSpecie } from "../lib/types/threat";

export default function Threats() {
  const [threats, setThreats] = useState<ThreatSpecie[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { loggedIn } = useAuth();

  const fetchThreats = async (term?: string) => {
    setLoading(true);
    try {
      const url = term
        ? `/api/threats?searchval=${encodeURIComponent(term)}`
        : "/api/threats";
      const res = await fetch(url);
      const json = await res.json();
      setThreats(json.rows);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(msg);
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: <fetchThreats cambia entre renders>
  useEffect(() => {
    fetchThreats();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: <search cambia entre renders>
  useEffect(() => {
    const delay = setTimeout(() => {
      if (searchTerm) {
        fetchThreats(searchTerm);
      }
    }, 500);
    return () => clearTimeout(delay);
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
                fetchThreats(searchTerm);
              }}
              className="flex gap-4 w-3/4 justify-self-start items-center"
            >
              <input
                name="searchval"
                type="text"
                placeholder="Buscar por ID, especie o tipo"
                className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                onChange={handleInputChange}
              />
              <button
                type="submit"
                className="rounded-md px-4 py-2 text-white shadow-sm bg-primary hover:bg-blue-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                Buscar
              </button>
            </form>

            {loggedIn ? (
              <Link href={"/threats/new"}>
                <button
                  type="button"
                  className="rounded-md px-4 py-2 text-white shadow-sm bg-secondary hover:bg-secondary-hover hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  + Agregar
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
                  Cargando amenazas...
                </div>
              ) : threats.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                threats.map((t: ThreatSpecie, idx: number) => (
                  <Card
                    key={t.ID_THREAT ?? idx}
                    href={`/threats/${t.ID_THREAT}`}
                  >
                    <div className="flex flex-row gap-6 align-bottom">
                      <div>
                        <p className="text-lg font-semibold">
                          Amenaza #{t.ID_THREAT}
                        </p>
                        <p>Tipo: {t.TYPE}</p>
                        <p>Estado: {t.SOLVED === 1 ? "Resuelta" : "Activa"}</p>
                      </div>
                      <div>
                        <p>Especie: {t.COMMON_NAME}</p>
                        <p>Nombre científico: {t.SCIENTIFIC_NAME}</p>
                        <p>Categoría de riesgo: {t.RISK_CATEGORY}</p>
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
