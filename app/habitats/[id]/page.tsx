"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { Habitat } from "@/app/lib/types/habitat";
import Card from "@/components/Card";

export default function HabitatDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const { id } = React.use(params);
    const fref = useRef<HTMLFormElement | null>(null);

    const { user, ready } = useAuth();
    const [habitat, setHabitat] = useState<Habitat>();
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
                const res = await fetch(`/api/habitats/${id}`);
                if (res.ok) {
                    const json = await res.json();
                    setHabitat(json.rows[0]);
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
            const res = await fetch(`/api/habitats/${id}`, {
                method: "PUT",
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
            if (res.ok) {
                alert("Cambios exitosos");
                setEdit(false);
                window.location.reload();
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

    if (loading) return <div>Cargando hábitat...</div>;

    return (
        <div className="w-full h-full">
            <div className="w-full px-4 md:px-12 py-12 space-y-6">
                {habitat ? (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h1 className="text-3xl">{habitat.NAME_HABIT}</h1>

                            <div className="space-x-2">

                                {!edit && (
                                    <button
                                        type="button"
                                        onClick={() => setEdit(true)}
                                        className="rounded-md px-4 py-2 text-white shadow-sm bg-primary hover:bg-blue-700"
                                    >
                                        Editar
                                    </button>
                                )}
                            </div>
                        </div>
                        <p className="text-xl text-secondary">#{habitat?.ID_HABITAT}</p>
                        {!edit ? (
                            <Card>
                                <div>

                                    <div>
                                        <p className="font-semibold">Nombre</p>
                                        <p className="text-lg">{habitat.NAME_HABIT}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold">Tipo</p>
                                        <p className="text-lg">{habitat.TYPE_HABIT}</p>
                                    </div>
                                    <div>
                                        <p className="font-semibold">Descripción</p>
                                        <p className="text-lg">
                                            {habitat.DESCRIPTION_HABIT || "Sin descripción"}
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        ) : (
                            <form ref={fref} onSubmit={submit} className="space-y-4">
                                <div>
                                    <label
                                        htmlFor="name_habit"
                                        className="block text-sm font-medium"
                                    >
                                        Nombre
                                    </label>
                                    <input
                                        id="name_habit"
                                        type="text"
                                        name="name_habit"
                                        defaultValue={habitat.NAME_HABIT}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="type_habit"
                                        className="block text-sm font-medium"
                                    >
                                        Tipo
                                    </label>
                                    <input
                                        id="type_habit"
                                        type="text"
                                        name="type_habit"
                                        defaultValue={habitat.TYPE_HABIT}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="description_habit"
                                        className="block text-sm font-medium"
                                    >
                                        Descripción
                                    </label>
                                    <textarea
                                        id="description_habit"
                                        name="description_habit"
                                        defaultValue={habitat.DESCRIPTION_HABIT || ""}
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
                    <p>No se encontró el hábitat</p>
                )}
            </div>
        </div>
    );
}
