"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";
import { useAuth } from "@/app/lib/AuthContext";
import Alert from "@/components/Alert";

export default function Page() {
  const [alertMsg, setAlertMsg] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error" | "warning">(
    "success",
  );
  const { login } = useAuth();
  const router = useRouter();
  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name_user: formData.get("usr"),
        password: formData.get("password"),
      }),
    });

    if (res.ok) {
      const data = await res.json();
      login(data.token);
      router.push("/");
    } else {
      if (res.status === 401) {
        setAlertType("error");
        setAlertMsg("Sus credenciales son incorrectas, intente de nuevo");
      } else {
        setAlertMsg("Hubo un error en el servidor, intente más tarde");
        setAlertType("error");
      }
    }
  }
  return (
    <div className="h-full w-full flex bg-[url(/bg.jpg)] ">
      <form
        onSubmit={handleLogin}
        className="m-auto bg-primary-bg/75 p-16 rounded-lg shadow-xl flex flex-col gap-4 backdrop-blur-2xl"
      >
        <h1 className="text-4xl">Bienvenido</h1>
        <label htmlFor="usr">Nombre de usuario:</label>
        <input
          id="usr"
          name="usr"
          type="text"
          required
          className="w-72 rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
        />
        <label htmlFor="password">Contraseña:</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="w-72 rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
        />
        <button
          type="submit"
          className="rounded-md px-4 py-2 text-white shadow-sm bg-lime-800 hover:bg-lime-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          Iniciar sesión
        </button>
        <p className="text-sm">
          ¿No tienes una cuenta?{" "}
          <Link href={"/auth/register"} className="font-bold text-secondary">
            Registrarse
          </Link>
        </p>
      </form>
      <Alert
        message={alertMsg}
        type={alertType}
        onClose={() => setAlertMsg("")}
      ></Alert>
    </div>
  );
}
