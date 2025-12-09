"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import type { UserSightings } from "@/app/lib/types/User";
import type { Sighting } from "@/app/lib/types/sighting";
import Card from "@/components/Card";

export default function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = React.use(params);
  const { loggedIn, user: sessionUser } = useAuth();
  const [user, setUser] = useState<UserSightings>();
  const [loading, setLoading] = useState(true);
  const [formEnable, setFormEnable] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/profiles/${id}`);
        const json = await res.json();
        setUser(json.rows[0]);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(msg);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const res: Response = await fetch(`/api/profiles/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id_role: formData.get("id_role"),
        name_user: formData.get("name_user"),
        passwd: formData.get("passwd"),
        email: formData.get("email"),
        names: formData.get("names"),
        lastnames: formData.get("lastnames"),
      }),
    });

    if (res.ok) {
      alert("Cambios guardados");
      setFormEnable(false);
      router.refresh();
    } else {
      const errorMessage = await res.text();
      alert(errorMessage);
    }
  }

  async function handleDelete() {
    const proceed = confirm(
      "¿Seguro que quiere eliminar este usuario? Esta operación no se puede deshacer",
    );
    if (!proceed) return;

    const res: Response = await fetch(`/api/profiles/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.ok) {
      alert("Eliminación exitosa");
      router.push("/profiles");
    } else {
      const errorMessage = await res.text();
      alert(errorMessage);
    }
  }

  return (
    <div className="h-full w-full">
      {loading ? (
        <div className="text-center text-gray-500 py-8 text-lg">
          Cargando usuario...
        </div>
      ) : (
        <div className="w-full h-full">
          {formEnable ? (
            <form
              onSubmit={submit}
              className="w-11/12 mr-auto px-4 md:px-16 py-6 flex flex-col gap-6"
            >
              <div className="flex flex-col md:flex-row md:items-center md:gap-6">
                <div>
                  <p className="text-2xl font-semibold">
                    Usuario{" "}
                    <span className="text-secondary">#{user?.ID_USER}</span>
                  </p>
                  <p className="text-sm text-gray-500">{user?.EMAIL}</p>
                </div>
                <div className="ml-auto flex gap-3">
                  <button
                    type="submit"
                    className="rounded-md px-4 py-2 text-white shadow-sm bg-lime-700 hover:bg-lime-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    Guardar
                  </button>
                  <button
                    type="reset"
                    onClick={() => setFormEnable(false)}
                    className="rounded-md px-4 py-2 text-white shadow-sm bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    Cancelar
                  </button>
                </div>
              </div>

              <Card className="grid md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <label htmlFor="names">Nombres</label>
                  <input
                    id="names"
                    name="names"
                    type="text"
                    defaultValue={user?.NAMES ?? ""}
                    className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                  <label htmlFor="lastnames">Apellidos</label>
                  <input
                    id="lastnames"
                    name="lastnames"
                    type="text"
                    defaultValue={user?.LASTNAMES ?? ""}
                    className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    defaultValue={user?.EMAIL ?? ""}
                    className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <label htmlFor="name_user">Usuario</label>
                  <input
                    id="name_user"
                    name="name_user"
                    type="text"
                    defaultValue={user?.NAME_USER ?? ""}
                    className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                  <label htmlFor="id_role">Rol</label>
                  <input
                    id="id_role"
                    name="id_role"
                    type="text"
                    defaultValue={user?.ID_ROLE ?? user?.ROLE ?? ""}
                    className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                  <label htmlFor="passwd">Contraseña</label>
                  <input
                    id="passwd"
                    name="passwd"
                    type="password"
                    placeholder="******"
                    className="w-full rounded-md border border-primary px-4 py-2 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
              </Card>
            </form>
          ) : (
            <div className="w-full h-full p-6 md:p-12 flex flex-col gap-6">
              <div className="flex gap-x-4 justify-between items-center">
                <div>
                  <p className="text-3xl align-bottom">
                    Usuario{" "}
                    <span className="text-secondary">#{user?.ID_USER}</span>
                  </p>
                  <p className="text-gray-500">{user?.EMAIL}</p>
                </div>
                {loggedIn && sessionUser?.role === "Administrador" ? (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormEnable(true)}
                      className="px-4 py-2 rounded-md bg-sky-600 hover:cursor-pointer hover:bg-sky-700 text-white"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="px-4 py-2 rounded-md bg-red-800 hover:cursor-pointer hover:bg-red-900 text-white"
                    >
                      Eliminar
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <div className="leading-7">
                    <p className="text-2xl mb-1">Datos personales</p>
                    <p>
                      Nombre: {user?.NAMES} {user?.LASTNAMES}
                    </p>
                    <p>Email: {user?.EMAIL}</p>
                  </div>
                </Card>
                <Card>
                  <div className="leading-7">
                    <p className="text-2xl mb-1">Credenciales</p>
                    <p>Usuario: {user?.NAME_USER}</p>
                    <p>Rol: {user?.ID_ROLE ?? user?.ROLE}</p>
                  </div>
                </Card>
                <Card>
                  <div>
                    <p className="text-2xl">Avistamientos recientes</p>
                    <div className="md:m-4 grid md:grid-cols-3 gap-4">
                      {(user?.sightings?.length === 0 ? (<p>Ningún avistamiento registrado</p>) : user?.sightings?.map(
                        (sg: Sighting, idx: number) => (
                          <Card key={sg.ID_SIGHTING ?? idx}>
                            <div>
                              <p>Fecha y hora: {sg.DATETIME.toString()}</p>
                              <p>Ubicación: {sg.COORDINATES}</p>
                              <p>{sg.NOTES}</p>
                            </div>
                          </Card>
                        ),
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
