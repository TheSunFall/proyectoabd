"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import type { Habitat } from "@/app/lib/types/habitat";
import type { IndividualFull } from "@/app/lib/types/individual";
import type { Sighting } from "@/app/lib/types/sighting";
import Card from "@/components/Card";

export default function ({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = React.use(params);
  const [individual, setIndividual] = useState<IndividualFull>();
  const [loading, setLoading] = useState(false);
  const [formEnable, setFormEnable] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/individuals/${id}?type=full`);
        if (res.ok) {
          const json = await res.json();
          setIndividual(json.rows);
        } else {
          console.log(await res.json());
        }
        setLoading(false);
      } catch (err: unknown) {
        if (err instanceof Error) {
          console.error(err.message);
        } else {
          console.error("Ha ocurrido un error");
        }
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  async function handleEdit() {
    const proceed = confirm(
      "¿Está seguro de eliminar a este individuo? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const res = await fetch(`/api/individuals/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Eliminación exitosa");
        router.push("/individuals");
      } else {
        alert(res.json());
      }
    }
  }

  async function handleDelete() {
    const proceed = confirm(
      "¿Está seguro de eliminar a este individuo? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const res = await fetch(`/api/individuals/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        alert("Eliminación exitosa");
        router.push("/individuals");
      } else {
        alert(res.json());
      }
    }
  }

  return (
    <div className="h-full w-full">
      {loading ? (
        <div className="text-center text-gray-500 py-8 text-lg">
          Cargando individuo...
        </div>
      ) : (
        <div className="w-full h-full">
          <div className="w-full h-full p-16 flex flex-col gap-6">
            <div className="flex gap-x-4 justify-between">
              <p className="text-3xl align-bottom">
                Individuo{" "}
                <span className="text-secondary">
                  #{individual?.ID_INDIVIDUAL}
                </span>
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => handleEdit()}
                  className="mx-4 px-4 py-2 rounded-md bg-sky-600 hover:cursor-pointer hover:bg-sky-700"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete()}
                  className="px-4 py-2 rounded-md bg-red-800 hover:cursor-pointer hover:bg-red-900"
                >
                  Eliminar
                </button>
              </div>
            </div>
            <Card img_url="">
              <div>
                <p className="text-2xl">Datos de individuo</p>
                <p>Sexo: {individual?.GENDER}</p>
                <p>Edad aproximada: {individual?.APPROX_AGE}</p>
                <p>Estado de salud {individual?.HEALTH_STATUS}</p>
                <p>
                  Fecha de registro:{" "}
                  {individual?.REGISTER_DATE.toLocaleString()}
                </p>
              </div>
            </Card>
            <Card img_url="" className="bg-amber-600">
              <div>
                <p className="text-2xl">Datos de especie</p>
                <p>Especie: {individual?.COMMON_NAME}</p>
                <p>Nombre científico: {individual?.SCIENTIFIC_NAME}</p>
                <p>Categoría de riesgo: {individual?.RISK_CATEGORY}</p>
                <p>Población estimada: {individual?.ESTIMATED_POPULATION}</p>
                <p>{individual?.DESCRIPTION_ESP}</p>
              </div>
            </Card>
            <Card img_url="" className="bg-amber-600">
              <div>
                <p className="text-2xl">Datos de hábitat</p>
                <p>Nombre: {individual?.NAME_HABIT}</p>
                <p>Tipo: {individual?.TYPE_HABIT}</p>
                <p>{individual?.DESCRIPTION_HABIT}</p>
              </div>
            </Card>
            <Card>
              <div>
                <p className="text-2xl">Avistamientos recientes</p>
                <div className="m-4 flex flex-col md:flex-row gap-4">
                  {individual?.sightings?.map((sg: Sighting, idx: number) => (
                    <Card key={sg.ID_SIGHTING ?? idx}>
                      <div>
                        <p>Fecha y hora: {sg.DATETIME.toString()}</p>
                        <p>Ubicación: {sg.COORDINATES}</p>
                        <p>{sg.NOTES}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
