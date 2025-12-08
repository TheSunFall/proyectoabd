"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import type { Specie } from "@/app/lib/types/specie";

export default function NewThreat() {
  const router = useRouter();
  const [species, setSpecies] = useState<Specie[]>([]);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/species");
        if (res.ok) {
          const json = await res.json();
          setSpecies(json.rows);
        } else {
          console.error(await res.json());
        }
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

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      id_specie: formData.get("id_specie"),
      type: formData.get("type"),
      description_thr: formData.get("description_thr"),
      solved: formData.get("solved") === "1" ? 1 : 0,
      datetime: formData.get("datetime"),
      location: formData.get("location"),
    };
    try {
      const res = await fetch("/api/threats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        alert("Amenaza registrada con éxito");
        router.push("/threats");
      } else {
        const err = await res.json();
        alert(err.error ?? "Error al registrar");
      }
    } catch (error) {
      console.error(error);
      alert("Hubo un error al registrar. Intente de nuevo");
    }
  }

  return (
    <form onSubmit={submit} className="h-full w-full p-8">
      <h1 className="text-4xl mb-6 ml-4">Registrar amenaza</h1>
      <div className="w-full h-fit p-8 bg-primary-bg rounded-lg shadow-xl">
        <div className="flex flex-col md:flex-row gap-24">
          <div className="w-full flex flex-col gap-6">
            <p className="text-2xl">Datos de la amenaza</p>
            <div className="flex flex-col gap-4 justify-center md:justify-start">
              <label htmlFor="id_specie">Especie afectada</label>
              {loading ? (
                <p>Cargando especies...</p>
              ) : species && species.length > 0 ? (
                <select
                  name="id_specie"
                  id="id_specie"
                  required
                  className="border-none text-foreground bg-secondary p-2.5 rounded-lg hover:bg-secondary-hover"
                >
                  {species.map((s: Specie, idx: number) => (
                    <option
                      key={s.ID_SPECIE ?? idx}
                      value={s.ID_SPECIE}
                      className="bg-secondary-bg"
                    >
                      {s.COMMON_NAME} - {s.SCIENTIFIC_NAME}
                    </option>
                  ))}
                </select>
              ) : (
                <p>Error al cargar las especies. Intente nuevamente</p>
              )}

              <label htmlFor="type">Tipo de amenaza</label>
              <input
                id="type"
                name="type"
                type="text"
                required
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              />

              <label htmlFor="description_thr">Descripción</label>
              <textarea
                id="description_thr"
                name="description_thr"
                className="w-full rounded-md border border-primary p-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                rows={4}
                placeholder="Detalles de la amenaza"
              />

              <label htmlFor="solved">Estado</label>
              <select
                id="solved"
                name="solved"
                className="border-none text-foreground bg-teal-700 p-2.5 rounded-lg hover:bg-teal-800"
                defaultValue="0"
              >
                <option value="0">Activa</option>
                <option value="1">Resuelta</option>
              </select>

              <label htmlFor="datetime">Fecha</label>
              <input
                id="datetime"
                name="datetime"
                type="date"
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              />

              <label htmlFor="location">Ubicación</label>
              <input
                id="location"
                name="location"
                type="text"
                placeholder="Coordenadas o descripción"
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>
          </div>
        </div>
        <div className="w-full flex justify-end gap-4 items-end">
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
