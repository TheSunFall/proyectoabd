"use client";

import type React from "react";
import { useEffect, useState } from "react";
import type { Habitat } from "@/app/lib/types/habitat";
import ImageSelector from "@/components/ImageSelector";

export default function Individual() {
  const [habitats, setHabitats] = useState<Habitat[]>([]);
  const [newHabitat, setNewHabitat] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/habitats");
        if (res.ok) {
          const json = await res.json();
          setHabitats(json.rows);
        } else {
          console.log(await res.json());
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
    console.log(formData);

    const res: Response = await fetch("/api/individual", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id_individual: Math.random().toString(36).substring(2, 10),
        gender: formData.get("gender"),
        approx_age: formData.get("approx_age"),
        health_status: formData.get("health_status"),
        register_date: new Date().toISOString(),
        id_specie: formData.get("id_specie"),
      }),
    })
      .then((res) => res.json())
      .catch((error) => {
        alert("Hubo un error al registrar. Intente de nuevo");
        console.log(error);
      });
    if (res.ok) {
      alert("Registro exitoso");
    } else {
      console.log(res);
    }
  }

  return (
    <form onSubmit={submit} className="h-full w-full p-8">
      <h1 className="text-4xl mb-6 ml-4">Registrar especie</h1>
      <div className="w-full p-8 bg-primary-bg rounded-lg shadow-xl">
        <h2 className="text-2xl">Datos de especie</h2>
        <div className="w-full flex flex-col md:flex-row gap-24">
          <div className="w-fit h-full m-auto flex flex-col gap-4">
            <ImageSelector className="w-64 h-64" name="img_file" />
            <label htmlFor="img_file" className="text-center">
              Subir una imagen...
            </label>
          </div>

          <div className="w-1/3 flex flex-col gap-4">
            <label htmlFor="scientific_name">Nombre científico: </label>
            <input
              name="scientific_name"
              type="text"
              required
              className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <label htmlFor="common_name">Nombre común: </label>
            <input
              name="common_name"
              type="text"
              required
              className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <label htmlFor="risk_category">Categoría de riesgo: </label>
            <select
              name="risk_category"
              required
              className="border-none text-foreground bg-teal-700 p-2.5 rounded-lg hover:bg-teal-800"
            >
              <option value="EX">Extinta</option>
              <option value="EW">Extinta en Estado Silvestre</option>
              <option value="CR">En Peligro Crítico</option>
              <option value="EN">En Peligro</option>
              <option value="VU">Vulnerable</option>
              <option value="NT">Casi Amenazada</option>
              <option value="LC">Preocupación Menor </option>
              <option value="DD">Datos Insuficientes</option>
              <option value="NE">No Evaluada</option>
            </select>
            <label htmlFor="estimated_pop">Población estimada: </label>
            <input
              name="estimated_pop"
              type="number"
              min={0}
              step={1}
              required
              className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
          <div className="w-1/3 flex flex-col gap-6">
            <label htmlFor="description_esp">Descripción: </label>
            <textarea
              name="description_esp"
              required
              className="w-full h-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
        </div>
      </div>
      <div className="my-6 w-full p-8 bg-primary-bg rounded-lg shadow-xl">
        <h2 className="text-2xl">Hábitat(s)</h2>
        <div className="flex flex-col md:flex-row md:justify-center gap-6">
          <div className="flex flex-col gap-2">
            <input
              type="radio"
              name="newh"
              id="newh"
              onChange={() => setNewHabitat(false)}
            />
            Existente
            <select
              name="id_habitats"
              disabled={newHabitat}
              required
              className="border-none text-foreground bg-teal-700 p-2.5 rounded-lg hover:bg-teal-800"
            >
              <option value="EX">Extinta</option>
              <option value="EW">Extinta en Estado Silvestre</option>
              <option value="CR">En Peligro Crítico</option>
              <option value="EN">En Peligro</option>
              <option value="VU">Vulnerable</option>
              <option value="NT">Casi Amenazada</option>
              <option value="LC">Preocupación Menor </option>
              <option value="DD">Datos Insuficientes</option>
              <option value="NE">No Evaluada</option>
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="radio"
              name="newh"
              id="newh"
              onChange={() => setNewHabitat(true)}
            />
            Nuevo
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
    </form>
  );
}
