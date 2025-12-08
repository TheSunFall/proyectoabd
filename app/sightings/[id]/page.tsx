"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { Sighting, SightingFull } from "@/app/lib/types/sighting";
import Card from "@/components/Card";

export default function ({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user, loggedIn } = useAuth();
  const { id } = React.use(params);
  const [sighting, setSighting] = useState<SightingFull>();
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/sightings/${id}`);
        if (res.ok) {
          const json = await res.json();
          setSighting(json.rows[0]);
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

  async function handleDelete() {
    const proceed = confirm(
      "¿Está seguro de eliminar a este avistamiento? Esta acción no se puede revertir.",
    );
    if (proceed) {
      const res = await fetch(`/api/sightings/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        alert("Eliminación exitosa");
        router.push("/sightings");
      } else {
        alert(res.json());
      }
    }
  }

  return (
    <div className="h-full w-full">
      {loading ? (
        <div className="text-center text-gray-500 py-8 text-lg">
          Cargando avistamiento...
        </div>
      ) : (
        <div className="w-full h-full">
          <div className="w-full h-full p-16 flex flex-col gap-6">
            <div className="flex gap-x-4 justify-between">
              <p className="text-3xl align-bottom">
                Avistamiento{" "}
                <span className="text-secondary">#{sighting?.ID_SIGHTING}</span>
              </p>
              <div>
                {loggedIn? (
                  <button
                    type="button"
                    onClick={() => handleDelete()}
                    className="px-4 py-2 rounded-md bg-red-800 hover:cursor-pointer hover:bg-red-900"
                  >
                    Eliminar
                  </button>
                ) : (
                  ""
                )}
              </div>
            </div>
            <Link
              href={`/invididuals/${sighting?.ID_INDIVIDUAL}`}
              className="text-2xl hover:brightness-150"
            >
              Individuo{" "}
              <span className="text-primary">{sighting?.ID_INDIVIDUAL}</span>
            </Link>
            <Link
              href={`/users/${sighting?.ID_USER}`}
              className="text-2xl hover:brightness-150"
            >
              Registrado por{" "}
              <span className="text-primary">{sighting?.NAME_USER}</span>
            </Link>
            <Card img_url="">
              <div>
                <p className="text-2xl">Datos de avistamiento</p>
                <p>
                  Fecha:{" "}
                  {sighting?.DATETIME
                    ? new Date(sighting.DATETIME).toLocaleDateString()
                    : ""}
                </p>
                <p>
                  Hora:{" "}
                  {sighting?.DATETIME
                    ? new Date(sighting.DATETIME).toLocaleTimeString()
                    : ""}
                </p>
                <p>Ubicación: {sighting?.COORDINATES}</p>
                <p>Notas adicionales: {sighting?.NOTES}</p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
