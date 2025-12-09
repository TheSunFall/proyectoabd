"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";

export default function NewSpeciePage() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    if (ready && (!user || user.role !== "Administrador")) {
      router.push("/");
    }
  }, [ready, user, router]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const proceed = confirm("¿Crear nueva especie?");
    if (!proceed) return;
    const formData = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const res = await fetch("/api/species", {
        method: "POST",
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
      const json = await res.json();
      if (res.ok) {
        alert("Especie creada");
        router.push("/species");
      } else {
        alert(json?.error || json?.msg || "Error al crear especie");
      }
    } catch (err) {
      console.error(err);
      alert("Error de red. Intente de nuevo");
    } finally {
      setLoading(false);
    }
  }

  if (!ready) return <div className="p-8">Cargando...</div>;
  if (!user || user.role !== "Administrador") return null;

  return (
    <form onSubmit={submit} className="h-full w-full p-8">
      <h1 className="text-3xl mb-6">Nueva Especie</h1>
      <div className="w-full h-fit p-8 bg-primary-bg rounded-lg shadow">
        <div className="flex flex-col gap-6">
          <div>
            <label htmlFor="scientific_name" className="block font-medium">
              Nombre científico
            </label>
            <input
              id="scientific_name"
              name="scientific_name"
              required
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="common_name" className="block font-medium">
              Nombre común
            </label>
            <input
              id="common_name"
              name="common_name"
              required
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="risk_category" className="block font-medium">
              Categoría de riesgo
            </label>
            <input
              id="risk_category"
              name="risk_category"
              required
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="estimated_population" className="block font-medium">
              Población estimada
            </label>
            <input
              id="estimated_population"
              name="estimated_population"
              type="number"
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="description_esp" className="block font-medium">
              Descripción
            </label>
            <textarea
              id="description_esp"
              name="description_esp"
              rows={4}
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div className="flex gap-4 justify-end">
            <button
              type="reset"
              className="px-4 py-2 rounded-md bg-red-800 text-white hover:bg-red-900"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-md bg-secondary text-white hover:bg-secondary-hover disabled:opacity-60"
            >
              {loading ? "Creando..." : "Crear Especie"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
