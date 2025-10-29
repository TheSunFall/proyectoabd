"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import type { Sighting } from "@/app/lib/types/sighting";
import type { Specie } from "@/app/lib/types/specie";
import ImageSelector from "@/components/ImageSelector";
import SightingsCard from "@/components/SightingsCard";

export default function Species({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = React.use(params);
  const [specie, setSpecie] = useState<Specie>();
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [formEnable, setFormEnable] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res_sp = await fetch(`/api/species/${id}`);
        const res_sg = await fetch(`/api/sightings?type=id&id_specie=${id}`);
        const json_sp = await res_sp.json();
        const json_sg = await res_sg.json();
        setSpecie(json_sp.rows[0]);
        setSightings(json_sg.rows);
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
  }, [id]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    console.log(formData);

    const res_sp: Response = await fetch(`/api/species/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        scientific_name: formData.get("scientific_name"),
        common_name: formData.get("common_name"),
        risk_category: formData.get("risk_category"),
        estimated_population: formData.get("estimated_pop"),
        description: formData.get("description_esp"),
      }),
    });

    if (res_sp.ok) {
      alert("Registro exitoso");
    } else {
      const errorMessage = await res_sp.text();
      alert(errorMessage);
    }
  }

  async function delete_sp() {
    const res: Response = await fetch(`/api/species/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      alert("Eliminación exitosa");
      router.push("/species");
    } else {
      const errorMessage = await res.text();
      alert(errorMessage);
    }
  }

  return (
    <div className="h-full w-full">
      {loading ? (
        <div className="text-center text-gray-500 py-8 text-lg">
          Cargando especie...
        </div>
      ) : (
        <div className="w-full h-full flex flex-col">
          <form
            onSubmit={submit}
            className="w-11/12 md:h-1/2 mr-auto px-4 md:px-16 py-6 flex flex-col md:grid md:grid-cols-[2fr_1fr_3fr] md:grid-rows-[repeat(4,1fr)_3fr_1fr] md:gap-8 items-center"
          >
            <ImageSelector
              className="md:row-start-1 md:row-end-6 justify-self-center"
              name="uploadimg"
            />

            <label htmlFor="scientific_name">Nombre científico: </label>
            <input
              name="scientific_name"
              type="text"
              defaultValue={specie?.SCIENTIFIC_NAME ?? ""}
              readOnly={!formEnable}
              spellCheck={formEnable}
              required
              className={`w-full rounded-md px-4 py-2 shadow-sm focus:outline-none ${
                formEnable
                  ? "border border-primary focus:ring-2 focus:ring-secondary"
                  : "bg-primary-bg"
              }`}
            />
            <label htmlFor="common_name">Nombre común: </label>
            <input
              name="common_name"
              type="text"
              defaultValue={specie?.COMMON_NAME}
              readOnly={!formEnable}
              spellCheck={formEnable}
              required
              className={`w-full rounded-md px-4 py-2 shadow-sm focus:outline-none ${
                formEnable
                  ? "border border-primary focus:ring-2 focus:ring-secondary"
                  : "bg-primary-bg"
              }`}
            />
            <label htmlFor="risk_category">Categoría de riesgo: </label>
            <select
              name="risk_category"
              required
              defaultValue={specie?.RISK_CATEGORY || ""}
              onChange={(e) => {
                if (!formEnable) e.preventDefault();
              }}
              className={`border-none text-foreground bg-teal-700 p-3 rounded-xl hover:bg-teal-800 ${
                !formEnable ? "pointer-events-none" : ""
              }`}
            >
              <option value="EX">Extinta</option>
              <option value="EW">Extinta en Estado Silvestre</option>
              <option value="CR">En Peligro Crítico</option>
              <option value="EN">En Peligro</option>
              <option value="VU">Vulnerable</option>
              <option value="NT">Casi Amenazada</option>
              <option value="LC">Preocupación Menor</option>
              <option value="DD">Datos Insuficientes</option>
              <option value="NE">No Evaluada</option>
            </select>

            <label htmlFor="estimated_pop">Población estimada: </label>
            <input
              name="estimated_pop"
              type="number"
              defaultValue={specie?.ESTIMATED_POPULATION}
              min={0}
              step={1}
              readOnly={!formEnable}
              spellCheck={formEnable}
              required
              className={`w-full rounded-md px-4 py-2 shadow-sm focus:outline-none ${
                formEnable
                  ? "border border-primary focus:ring-2 focus:ring-secondary"
                  : "bg-primary-bg"
              }`}
            />
            <label htmlFor="description_esp">Descripción: </label>
            <textarea
              name="description_esp"
              defaultValue={specie?.DESCRIPTION}
              readOnly={!formEnable}
              spellCheck={formEnable}
              required
              className={`w-full h-full rounded-md px-4 py-2 shadow-sm focus:outline-none ${
                formEnable
                  ? "border border-primary focus:ring-2 focus:ring-secondary"
                  : "bg-primary-bg"
              }`}
            />
            <div className="col-start-2 col-end-4 justify-self-end flex gap-4">
              <button
                type="reset"
                style={{ display: `${formEnable ? "initial" : "none"}` }}
                onClick={() => setFormEnable(false)}
                className="rounded-md px-4 py-2 text-white shadow-sm bg-red-800 hover:bg-red-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                Cancelar
              </button>
              <button
                type="reset"
                style={{ display: `${formEnable ? "initial" : "none"}` }}
                className="rounded-md px-4 py-2 text-white shadow-sm bg-orange-800 hover:bg-orange-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                Borrar todo
              </button>
              <button
                type="submit"
                onClick={() => setFormEnable(false)}
                style={{ display: `${formEnable ? "initial" : "none"}` }}
                className="rounded-md px-4 py-2 text-white shadow-sm bg-lime-800 hover:bg-lime-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                Confirmar
              </button>
              <button
                type="button"
                style={{ display: `${!formEnable ? "initial" : "none"}` }}
                onClick={() =>
                  confirm(
                    "¿Seguro que quiere eliminar esta especie? Esta operación no se puede deshacer",
                  )
                    ? delete_sp()
                    : {}
                }
                className="rounded-md px-4 py-2 text-white shadow-sm bg-red-800 hover:bg-red-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                Eliminar especie
              </button>
              <button
                type="button"
                style={{ display: `${!formEnable ? "initial" : "none"}` }}
                onClick={() => setFormEnable(true)}
                className="rounded-md px-4 py-2 text-white shadow-sm bg-teal-700 hover:bg-teal-800 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                Editar
              </button>
            </div>
          </form>
          <div className="px-4 md:px-16 flex flex-col md:flex-row">
            <div className="w-1/2 pr-8">
              <h1 className="text-xl py-4">Avistamientos recientes:</h1>
              {sightings.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                sightings.map((t: Sighting, idx: number) =>
                  SightingsCard(
                    t.ID_SIGHTING,
                    specie?.COMMON_NAME ?? "",
                    t.COORDINATES,
                    t.DATETIME,
                    idx,
                  ),
                )
              )}
            </div>
            <div className="w-1/2 pl-8">
              <h1 className="text-xl py-4">Hábitats:</h1>
              {sightings.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-lg">
                  No se encontraron resultados.
                </div>
              ) : (
                sightings.map((t: Sighting, idx: number) =>
                  SightingsCard(
                    t.ID_SIGHTING,
                    specie?.COMMON_NAME ?? "",
                    t.COORDINATES,
                    t.DATETIME,
                    idx,
                  ),
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
