"use client";

import type React from "react";
import ImageSelector from "@/components/ImageSelector";

export default function Species() {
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
        id_specie: Math.random().toString(36).substring(2, 10),
        scientific_name: formData.get("scientific_name"),
        common_name: formData.get("common_name"),
        risk_category: formData.get("risk_category"),
        estimated_population: formData.get("estimated_pop"),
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
    <form
      onSubmit={submit}
      className="w-full h-4/5 px-4 md:px-16 py-6 grid grid-cols-[1fr_1fr_3fr] grid-rows-[repeat(4,1fr)_3fr_1fr] gap-6 justify-self-start items-center"
    >
      <ImageSelector classes="row-start-1 row-end-6" name="uploadimg" />

      <label htmlFor="scientific_name">Nombre científico: </label>
      <input
        name="scientific_name"
        type="text"
        required
        className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
      />
      <label htmlFor="common_name">Nombre común: </label>
      <input
        name="common_name"
        type="text"
        required
        className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
      />
      <label htmlFor="risk_category">Categoría de riesgo: </label>
      <select
        name="risk_category"
        required
        className="border-none text-foreground bg-teal-700 p-3 rounded-xl hover:bg-teal-800"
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
        className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
      />
      <label htmlFor="description_esp">Descripción: </label>
      <textarea
        name="description_esp"
        required
        className="w-full h-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
      />
      <div className="col-start-2 col-end-4 justify-self-end flex gap-4">
        <button
          type="reset"
          className="rounded-md px-4 py-2 text-white shadow-sm bg-red-800 hover:bg-red-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          Borrar todo
        </button>
        <button
          type="submit"
          className="rounded-md px-4 py-2 text-white shadow-sm bg-lime-800 hover:bg-lime-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          Confirmar
        </button>
      </div>
    </form>
  );
}
