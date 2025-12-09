"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { Specie } from "@/app/lib/types/specie";
import Card from "@/components/Card";

export default function SpecieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = React.use(params);
  const fref = useRef<HTMLFormElement | null>(null);

  const { user, ready } = useAuth();
  const [specie, setSpecie] = useState<Specie>();
  const [loading, setLoading] = useState(false);
  const [edit, setEdit] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (ready && (!user || user.role !== "Administrador")) {
      router.push("/");
    }
  }, [ready, user, router]);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/species/${id}`);
        if (res.ok) {
          const json = await res.json();
          setSpecie(json.rows[0]);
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

    if (ready && user?.role === "Administrador") {
      fetchData();
    }
  }, [id, ready, user]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const proceed = confirm(
      "¿Confirmar cambios? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const formData = new FormData(e.currentTarget);
      const res = await fetch(`/api/species/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          scientific_name: formData.get("scientific_name"),
          common_name: formData.get("common_name"),
          risk_category: formData.get("risk_category"),
          estimated_population: formData.get("estimated_population"),
          description_esp: formData.get("description_esp"),
        }),
      });
      if (res.ok) {
        alert("Cambios exitosos");
        setEdit(false);
        window.location.reload();
      } else {
        alert(res.json());
      }
    }
  }

  async function handleDelete() {
    const proceed = confirm(
      "¿Está seguro de eliminar esta especie? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const res = await fetch(`/api/species/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        alert("Eliminación exitosa");
        router.push("/species");
      } else {
        alert(res.json());
      }
    }
  }

  if (!ready) {
    return <div>Cargando...</div>;
  }

  if (!user || user.role !== "Administrador") {
    return null;
  }

  if (loading) return <div>Cargando especie...</div>;

  return (
    <div className="w-full h-full">
      <div className="w-full px-4 md:px-8 py-6 space-y-6">
        {specie ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold">{specie.ID_SPECIE}</h1>
              <div className="space-x-2">
                {!edit && (
                  <>
                    <button
                      type="button"
                      onClick={() => setEdit(true)}
                      className="rounded-md px-4 py-2 text-white shadow-sm bg-primary hover:bg-blue-700"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="rounded-md px-4 py-2 text-white shadow-sm bg-red-600 hover:bg-red-700"
                    >
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            </div>

            {!edit ? (
              <Card>
                <div>
                  <p className="font-semibold">Nombre común</p>
                  <p className="text-lg">{specie.COMMON_NAME}</p>
                </div>
                <div>
                  <p className="font-semibold">
                    Nombre científico
                  </p>
                  <p className="text-lg">{specie.SCIENTIFIC_NAME}</p>
                </div>
                <div>
                  <p className="font-semibold">
                    Categoría de riesgo
                  </p>
                  <p className="text-lg">{specie.RISK_CATEGORY}</p>
                </div>
                <div>
                  <p className="font-semibold">
                    Población estimada
                  </p>
                  <p className="text-lg">
                    {specie.ESTIMATED_POPULATION || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="font-semibold">Descripción</p>
                  <p className="text-lg">
                    {specie.DESCRIPTION_ESP || "Sin descripción"}
                  </p>
                </div>
              </Card>
            ) : (
              <form ref={fref} onSubmit={submit} className="space-y-4">
                <div>
                  <label
                    htmlFor="scientific_name"
                    className="block text-sm font-medium"
                  >
                    Nombre científico
                  </label>
                  <input
                    id="scientific_name"
                    type="text"
                    name="scientific_name"
                    defaultValue={specie.SCIENTIFIC_NAME}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor="common_name"
                    className="block text-sm font-medium"
                  >
                    Nombre común
                  </label>
                  <input
                    id="common_name"
                    type="text"
                    name="common_name"
                    defaultValue={specie.COMMON_NAME}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor="risk_category"
                    className="block text-sm font-medium"
                  >
                    Categoría de riesgo
                  </label>
                  <input
                    id="risk_category"
                    type="text"
                    name="risk_category"
                    defaultValue={specie.RISK_CATEGORY}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor="estimated_population"
                    className="block text-sm font-medium"
                  >
                    Población estimada
                  </label>
                  <input
                    id="estimated_population"
                    type="number"
                    name="estimated_population"
                    defaultValue={specie.ESTIMATED_POPULATION || ""}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label
                    htmlFor="description_esp"
                    className="block text-sm font-medium"
                  >
                    Descripción
                  </label>
                  <textarea
                    id="description_esp"
                    name="description_esp"
                    defaultValue={specie.DESCRIPTION_ESP || ""}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                    rows={4}
                  />
                </div>
                <div className="space-x-2">
                  <button
                    type="submit"
                    className="rounded-md px-4 py-2 text-white shadow-sm bg-secondary hover:bg-secondary-hover"
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEdit(false)}
                    className="rounded-md px-4 py-2 bg-red-700 hover:bg-red-800"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <p>No se encontró la especie</p>
        )}
      </div>
    </div>
  );
}
