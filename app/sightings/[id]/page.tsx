"use client";

import ImageSelector from "@/components/ImageSelector";
import React from "react";
import { useEffect, useState } from "react";

export default function Species({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = React.use(params);
  const [specie, setSpecie] = useState();
  const [loading, setLoading] = useState(true);
  const [formEnable, setFormEnable] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/species/${id}`);
        const json = await res.json();
        setSpecie(json.rows[0]);
      } catch (err: any) {
        console.log(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    console.log(formData);

    const res: Response = await fetch("/api/species", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id_specie: 3,
        scientific_name: formData.get("scientific_name"),
        common_name: formData.get("common_name"),
        risk_category: formData.get("risk_category"),
        estimated_pop: formData.get("estimated_pop"),
        description: formData.get("description_esp"),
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
    <div className="h-full w-full">
      {loading ? (
        <div className="text-center text-gray-500 py-8 text-lg">
          Cargando especie...
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="w-11/12 md:h-1/2 mx-auto px-4 md:px-16 py-6 flex flex-col md:grid md:grid-cols-[1fr_1fr_3fr] md:grid-rows-[repeat(4,1fr)_3fr_1fr] gap-6 items-center"
        >
          <ImageSelector
            classes="md:row-start-1 md:row-end-6 justify-self-center"
            enable={formEnable}
            name="uploadimg"
          />

          <label htmlFor="scientific_name">Nombre científico: </label>
          <input
            name="scientific_name"
            type="text"
            required
            className={`w-full rounded-md px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary ${
              formEnable ? "border border-primary" : "border-none"
            }`}
          />
          <label htmlFor="common_name">Nombre común: </label>
          <input
            name="common_name"
            type="text"
            required
            className={`w-full rounded-md px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary ${
              formEnable ? "border border-primary" : "border-none"
            }`}
          />
          <label htmlFor="risk_category">Categoría de riesgo: </label>
          <select
            name="risk_category"
            required
            className="border-none text-foreground bg-primary-bg p-3 rounded-xl hover:bg-primary-bg-hover"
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
            readOnly={!formEnable}
            required
            className={`w-full rounded-md px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary ${
              formEnable ? "border border-primary" : "border-none"
            }`}
          />
          <label htmlFor="description_esp">Descripción: </label>
          <textarea
            name="description_esp"
            readOnly={!formEnable}
            required
            className={`w-full h-full rounded-md px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary ${
              formEnable ? "border border-primary" : "border-none bg-primary-bg"
            }`}
          />
          <div className="col-start-2 col-end-4 justify-self-end flex gap-4">
            <button
              type="reset"
              style={{ display: `${formEnable ? "initial" : "none"}` }}
              className="rounded-md px-4 py-2 text-white shadow-sm bg-red-800 hover:bg-red-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              Borrar todo
            </button>
            <button
              type="submit"
              style={{ display: `${formEnable ? "initial" : "none"}` }}
              className="rounded-md px-4 py-2 text-white shadow-sm bg-lime-800 hover:bg-lime-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
            >
              Confirmar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
