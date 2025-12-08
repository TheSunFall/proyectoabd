"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { Specie } from "@/app/lib/types/specie";
import type { ThreatSpecie } from "@/app/lib/types/threat";
import Card from "@/components/Card";

export default function ThreatDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = React.use(params);
  const fref = useRef<HTMLFormElement | null>(null);
  const { user, loggedIn } = useAuth();

  const [threat, setThreat] = useState<ThreatSpecie>();
  const [species, setSpecies] = useState<Specie[]>([]);
  const [loading, setLoading] = useState(false);
  const [edit, setEdit] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const sp = await fetch("/api/species");
        const tr = await fetch(`/api/threats/${id}`);
        if (tr.ok) {
          const trJson = await tr.json();
          const spJson = await sp.json();
          setThreat(trJson.rows?.[0] ?? trJson.rows);
          setSpecies(spJson.rows);
        } else {
          console.error(await tr.json());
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
  }, [id]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const proceed = confirm(
      "¿Confirmar cambios? Esta acción no se puede revertir.",
    );
    if (!proceed) return;
    const formData = new FormData(e.currentTarget);
    const payload = {
      id_specie: formData.get("id_specie"),
      type: formData.get("type"),
      description_thr: formData.get("description_thr"),
      solved: formData.get("solved") === "1" ? 1 : 0,
      datetime: formData.get("datetime"),
      location: formData.get("location"),
    };
    const res = await fetch(`/api/threats/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      alert("Cambios guardados");
      setEdit(false);
      window.location.reload();
    } else {
      alert((await res.json()).error ?? "Error al actualizar");
    }
  }

  async function handleDelete() {
    const proceed = confirm(
      "¿Está seguro de eliminar esta amenaza? Esta acción no se puede revertir.",
    );
    if (!proceed) return;
    const res = await fetch(`/api/threats/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.ok) {
      alert("Eliminación exitosa");
      router.push("/threats");
    } else {
      alert((await res.json()).error ?? "Error al eliminar");
    }
  }

  return (
    <div className="h-full w-full">
      {loading ? (
        <div className="text-center text-gray-500 py-8 text-lg">
          Cargando amenaza...
        </div>
      ) : (
        <div className="w-full h-full">
          <div className="w-full h-full p-16 flex flex-col gap-6">
            <div className="flex gap-x-4 justify-between">
              <p className="text-3xl align-bottom">
                Amenaza{" "}
                <span className="text-secondary">#{threat?.ID_THREAT}</span>
              </p>
              {edit ? (
                <div />
              ) : (
                <div>
                  {loggedIn? (
                    <div>
                      <button
                        type="button"
                        onClick={() => setEdit(true)}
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
                  ) : (
                    ""
                  )}
                </div>
              )}
            </div>
            {edit ? (
              <form
                ref={fref}
                onSubmit={submit}
                className="flex flex-col gap-6"
              >
                <Card>
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-1/2 flex flex-col gap-4">
                      <label htmlFor="type">Tipo de amenaza</label>
                      <input
                        id="type"
                        name="type"
                        type="text"
                        defaultValue={threat?.TYPE}
                        required
                        className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                      />
                      <label htmlFor="description_thr">Descripción</label>
                      <textarea
                        id="description_thr"
                        name="description_thr"
                        defaultValue={threat?.DESCRIPTION_THR}
                        className="w-full rounded-md border border-primary p-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                        rows={4}
                      />
                    </div>
                    <div className="w-1/2 flex flex-col gap-4">
                      <label htmlFor="id_specie">Especie</label>
                      <select
                        name="id_specie"
                        id="id_specie"
                        required
                        defaultValue={threat?.ID_SPECIE}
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

                      <label htmlFor="solved">Estado</label>
                      <select
                        id="solved"
                        name="solved"
                        required
                        defaultValue={threat?.SOLVED?.toString() ?? "0"}
                        className="border-none text-foreground bg-teal-700 p-2.5 rounded-lg hover:bg-teal-800"
                      >
                        <option value="0">Activa</option>
                        <option value="1">Resuelta</option>
                      </select>

                      <label htmlFor="datetime">Fecha y hora</label>
                      <input
                        id="datetime"
                        name="datetime"
                        type="datetime-local"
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
                </Card>
                <div>
                  <button
                    type="submit"
                    className="mx-4 px-4 py-2 rounded-md bg-lime-700 hover:cursor-pointer hover:bg-lime-800"
                  >
                    Confirmar
                  </button>
                  <button
                    type="reset"
                    className="mr-4 px-4 py-2 rounded-md bg-sky-600 hover:cursor-pointer hover:bg-sky-700"
                  >
                    Reestablecer cambios
                  </button>
                  <button
                    type="button"
                    onClick={() => setEdit(false)}
                    className="px-4 py-2 rounded-md bg-red-800 hover:cursor-pointer hover:bg-red-900"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="w-full flex flex-col md:flex-row gap-6 justify-between">
                  <Card className="flex-1">
                    <div className="leading-7">
                      <p className="text-2xl mb-1">Datos de amenaza</p>
                      <p>Tipo: {threat?.TYPE}</p>
                      <p>Descripción: {threat?.DESCRIPTION_THR}</p>
                      <p>
                        Estado: {threat?.SOLVED === 1 ? "Resuelta" : "Activa"}
                      </p>
                    </div>
                  </Card>
                  <Card className="flex-1">
                    <div>
                      <p className="text-2xl">Datos de especie</p>
                      <p>Especie: {threat?.COMMON_NAME}</p>
                      <p>Nombre científico: {threat?.SCIENTIFIC_NAME}</p>
                      <p>Categoría de riesgo: {threat?.RISK_CATEGORY}</p>
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
