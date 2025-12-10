"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { Individual } from "@/app/lib/types/individual";

export default function Sighting() {
  const router = useRouter();
  const [individuals, setIndividuals] = useState<Individual[]>([]);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/individuals");
        if (res.ok) {
          const json = await res.json();
          setIndividuals(json.rows);
          setLoading(false);
        } else {
          alert(res.text);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (err instanceof Error) {
          console.error(err.message);
        } else {
          console.error("Ha ocurrido un error");
        }
      }
    };

    fetchData();
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/sightings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_individual: formData.get("id_individual"),
          id_user: user?.id.toString().trim(),
          datetime: formData.get("datetime"),
          coordinates: formData.get("coordinates"),
          notes: formData.get("notes"),
        }),
      });
      if (res.ok) {
        const _json = await res.json();
        alert("Registro exitoso");
        router.push("/sightings");
      } else {
        alert(res.text);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error(err.message);
      } else {
        console.error("Ha ocurrido un error");
      }
    }
  }

  return (
    <form onSubmit={submit} className="h-full w-full p-8">
      <h1 className="text-4xl mb-6 ml-4">Registrar avistamiento</h1>
      <div className="w-full h-fit p-8 bg-primary-bg rounded-lg shadow-xl">
        <div className="flex flex-col md:flex-row gap-24">
          <div className="w-full flex flex-col gap-6">
            <p className="text-2xl">Datos principales:</p>
            <div className="flex flex-col gap-4 justify-center md:justify-start">
              <label htmlFor="date">Fecha y hora: </label>
              <input
                type="datetime-local"
                name="datetime"
                id="datetime"
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <label htmlFor="coordinates">Coordenadas: </label>
              <input
                type="text"
                name="coordinates"
                id="coordinates"
                placeholder="Ej. -12.123456, -77.123456"
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <label htmlFor="notes">Notas adicionales:</label>
              <textarea
                name="notes"
                id="notes"
                placeholder="Qué estaba haciendo, estado de salud..."
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              ></textarea>
            </div>
          </div>
          <div className="w-full flex flex-col gap-6">
            <p className="text-2xl">Individuo</p>
            <div className="flex flex-col gap-8">
              <div className="flex justify-start">
                {loading ? (
                  <p>Cargando...</p>
                ) : individuals && individuals.length > 0 ? (
                  <select
                    name="id_individual"
                    id="id_individual"
                    required
                    className="border-none text-foreground bg-secondary p-2.5 rounded-lg hover:bg-secondary-hover"
                  >
                    {individuals.map((i: Individual, idx: number) => (
                      <option
                        key={i.ID_INDIVIDUAL ?? idx}
                        value={i.ID_INDIVIDUAL}
                        className="bg-secondary-bg"
                      >
                        Individuo {i.ID_INDIVIDUAL}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p>Error al cargar. Intente nuevamente</p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="w-full flex justify-end gap-4 items-end">
          <p className="mr-auto text-end">
            <span className="text-teal-500 text-xl">ⓘ</span> Si no encuentra una
            especie, pídale al administrador que lo añada
          </p>
          <button
            type="reset"
            className="mt-8 px-4 py-2 rounded-md bg-red-800 hover:cursor-pointer hover:bg-red-900"
          >
            Borrar todo
          </button>
          <button
            type="submit"
            className="mt-8 px-4 py-2 rounded-md bg-secondary hover:cursor-pointer hover:bg-secondary-hover"
          >
            Confirmar
          </button>
        </div>
      </div>
    </form>
  );
}
