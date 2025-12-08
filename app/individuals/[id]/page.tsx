"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { Habitat } from "@/app/lib/types/habitat";
import type { IndividualFull } from "@/app/lib/types/individual";
import type { Sighting } from "@/app/lib/types/sighting";
import Card from "@/components/Card";

export default function ({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = React.use(params);
  const fref = useRef<HTMLFormElement | null>(null);

  const { user, loggedIn } = useAuth();
  const [individual, setIndividual] = useState<IndividualFull>();
  const [loading, setLoading] = useState(false);
  const [habitats, setHabitats] = useState<Habitat[]>([]);
  const [edit, setEdit] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const hres = await fetch("/api/habitats");
        const res = await fetch(`/api/individuals/${id}?type=full`);
        if (res.ok) {
          const json = await res.json();
          const hjson = await hres.json();
          setIndividual(json.rows);
          setHabitats(hjson.rows);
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

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const proceed = confirm(
      "¿Confirmar cambios? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const formData = new FormData(e.currentTarget);
      const res = await fetch(`/api/individuals/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          gender: formData.get("gender"),
          approx_age: formData.get("approx_age"),
          health_status: formData.get("health_status"),
          id_habitat: formData.get("id_habitat"),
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
      "¿Está seguro de eliminar a este individuo? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const res = await fetch(`/api/individuals/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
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
              {edit ? (
                <div></div>
              ) : (
                <div>
                  {loggedIn? (
                    <div>
                      {" "}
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
                    <div className="w-1/2 flex flex-col">
                      <p className="text-2xl">Datos de individuo:</p>
                      <div>
                        <div className="flex flex-col gap-4 justify-center md:justify-start">
                          <label htmlFor="approx_age">Edad: </label>
                          <input
                            id="approx_age"
                            name="approx_age"
                            type="text"
                            defaultValue={individual?.APPROX_AGE}
                            required
                            className="w-full rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                          />
                          <label htmlFor="health_status">
                            Estado de salud:{" "}
                          </label>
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
                    </div>
                    <div className="w-1/2 flex flex-col">
                      <p className="text-2xl">Datos de hábitat:</p>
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
                    </div>
                  </div>
                </Card>
                <div>
                  <button
                    type="submit"
                    onClick={() => submit}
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
                  <Card img_url="" className="flex-1">
                    <div className="leading-7">
                      <p className="text-2xl mb-1">Datos de individuo</p>
                      <p>
                        Sexo:{" "}
                        {individual?.GENDER === "M" ? "Masculino" : "Femenino"}
                      </p>
                      <p>Edad aproximada: {individual?.APPROX_AGE} años</p>
                      <p>Estado de salud {individual?.HEALTH_STATUS}</p>
                      <p>
                        Fecha de registro:{" "}
                        {individual?.REGISTER_DATE.toLocaleString()}
                      </p>
                    </div>
                  </Card>
                  <Card img_url="" className="flex-1">
                    <div>
                      <p className="text-2xl">Datos de especie</p>
                      <p>Especie: {individual?.COMMON_NAME}</p>
                      <p>Nombre científico: {individual?.SCIENTIFIC_NAME}</p>
                      <p>Categoría de riesgo: {individual?.RISK_CATEGORY}</p>
                      <p>
                        Población estimada: {individual?.ESTIMATED_POPULATION}
                      </p>
                      <p>{individual?.DESCRIPTION_ESP}</p>
                    </div>
                  </Card>
                  <Card img_url="" className="flex-1">
                    <div>
                      <p className="text-2xl">Datos de hábitat</p>
                      <p>Nombre: {individual?.NAME_HABIT}</p>
                      <p>Tipo: {individual?.TYPE_HABIT}</p>
                      <p>{individual?.DESCRIPTION_HABIT}</p>
                    </div>
                  </Card>
                </div>
                <Card>
                  <div>
                    <p className="text-2xl">Avistamientos recientes</p>
                    <div className="md:m-4 grid md:grid-cols-3 gap-4">
                      {individual?.sightings?.map(
                        (sg: Sighting, idx: number) => (
                          <Card key={sg.ID_SIGHTING ?? idx}>
                            <div>
                              <p>Fecha y hora: {sg.DATETIME.toString()}</p>
                              <p>Ubicación: {sg.COORDINATES}</p>
                              <p>{sg.NOTES}</p>
                            </div>
                          </Card>
                        ),
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
