"use client";

import { useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";

export default function NewHabitatPage() {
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
    const proceed = confirm("¿Crear nuevo hábitat?");
    if (!proceed) return;
    const formData = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const res = await fetch("/api/habitats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name_habit: formData.get("name_habit"),
          type_habit: formData.get("type_habit"),
          description_habit: formData.get("description_habit"),
        }),
      });
      const json = await res.json();
      if (res.ok) {
        alert("Hábitat creado");
        router.push("/habitats");
      } else {
        alert(json?.error || json?.msg || "Error al crear hábitat");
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
      <h1 className="text-3xl mb-6">Nuevo Hábitat</h1>
      <div className="w-full h-fit p-8 bg-primary-bg rounded-lg shadow">
        <div className="flex flex-col gap-6">
          <div>
            <label htmlFor="name_habit" className="block font-medium">
              Nombre
            </label>
            <input
              id="name_habit"
              name="name_habit"
              required
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="type_habit" className="block font-medium">
              Tipo
            </label>
            <input
              id="type_habit"
              name="type_habit"
              required
              className="mt-1 block w-full rounded-md border border-primary px-3 py-2"
            />
          </div>

          <div>
            <label htmlFor="description_habit" className="block font-medium">
              Descripción
            </label>
            <textarea
              id="description_habit"
              name="description_habit"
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
              {loading ? "Creando..." : "Crear Hábitat"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
