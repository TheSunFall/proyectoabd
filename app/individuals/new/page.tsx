"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import type { Habitat } from "@/app/lib/types/habitat";
import type { Specie } from "@/app/lib/types/specie";

export default function Individual() {
  const router = useRouter();
  const [species, setSpecies] = useState<Specie[]>([]);
  const [habitats, setHabitats] = useState<Habitat[]>([]);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const sp = await fetch("/api/species");
        const h = await fetch("/api/habitats");
        if (sp.ok && h.ok) {
          const spjson = await sp.json();
          const hjson = await h.json();
          setSpecies(spjson.rows);
          setHabitats(hjson.rows);
          setLoading(false);
        } else {
          alert(sp.text);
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

    await fetch("/api/individuals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        gender: formData.get("gender"),
        approx_age: formData.get("approx_age"),
        health_status: formData.get("health_status"),
        id_habitat: formData.get("id_habitat"),
        id_specie: formData.get("id_specie"),
      }),
    })
      .then((sp) => sp.json())
      .then(() => alert("Registro exitoso"))
      .then(() => router.push("/individuals"))
      .catch((error) => {
        alert("Hubo un error al registrar. Intente de nuevo");
        console.log(error);
      });
  }

  return (
    <form onSubmit={submit} className="h-full w-full p-8">
      <h1 className="text-4xl mb-6 ml-4">Registrar individuo</h1>
      <div className="w-full h-fit p-8 bg-primary-bg rounded-lg shadow-xl">
        <div className="flex flex-col md:flex-row gap-24">
          <div className="w-full flex flex-col gap-6">
            <p className="text-2xl">Datos de individuo:</p>
            <div className="flex flex-col gap-4 justify-center md:justify-start">
              <label htmlFor="gender">Sexo: </label>
              <select
                name="gender"
                id="gender"
                required
                className="border-none text-foreground bg-teal-700 p-2.5 rounded-lg hover:bg-teal-800"
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
              <label htmlFor="approx_age">Edad: </label>
              <input
                id="approx_age"
                name="approx_age"
                type="text"
                required
                className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <label htmlFor="health_status">Estado de salud: </label>
              <select
                name="health_status"
                id="health_status"
                required
                className="border-none text-foreground bg-teal-700 p-2.5 rounded-lg hover:bg-teal-800"
              >
                <option value="Saludable">Saludable</option>
                <option value="Herido leve">Herido leve</option>
                <option value="Malo">Malo</option>
              </select>
            </div>
          </div>
          <div className="w-full flex flex-col gap-6">
            <p className="text-2xl">Especie</p>
            <div className="flex flex-col gap-8">
              <div className="flex justify-start">
                {loading ? (
                  <p>Cargando...</p>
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
                        {s.SCIENTIFIC_NAME}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p>Error al cargar las especies. Intente nuevamente</p>
                )}
              </div>
              <div className="flex justify-start">
                {loading ? (
                  <p>Cargando...</p>
                ) : habitats && habitats.length > 0 ? (
                  <select
                    name="id_habitat"
                    id="id_habitat"
                    required
                    className="border-none text-foreground bg-secondary p-2.5 rounded-lg hover:bg-secondary-hover"
                  >
                    {habitats.map((h: Habitat, idx: number) => (
                      <option
                        key={h.ID_HABITAT ?? idx}
                        value={h.ID_HABITAT}
                        className="flex gap-4 bg-secondary-bg"
                      >
                        {h.NAME_HABIT}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p>Error al cargar las especies. Intente nuevamente</p>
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
