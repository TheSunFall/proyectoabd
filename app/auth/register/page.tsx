"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { useAuth } from "@/app/lib/AuthContext";

export default function Page() {
  const router = useRouter();
  const { login } = useAuth();
  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        names: formData.get("names"),
        lastnames: formData.get("lastnames"),
        name_user: formData.get("username"),
        password: formData.get("password"),
        email: formData.get("email"),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      alert("Registro exitoso. Iniciando sesión...");
      const loginRes = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name_user: formData.get("username"),
          password: formData.get("password"),
        }),
      });
      const loginData = await loginRes.json();
      if (loginRes.ok) {
        login(loginData.token);
        router.push("/");
      } else {
        alert(loginData.error ?? "Error al iniciar sesión automáticamente.");
      }
    } else {
      alert(data.error);
    }
  }
  return (
    <div className="h-full w-full flex items-center justify-evenly bg-[url(/bg.jpg)]">
      <form
        onSubmit={register}
        className="bg-primary-bg/75 p-12 rounded-lg shadow-xl flex flex-col gap-4 backdrop-blur-2xl"
      >
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center gap-4">
            <h1 className="text-2xl">Cree su cuenta</h1>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="username">Nombre de usuario:</label>
            <input
              id="username"
              name="username"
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
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="names">Nombres:</label>
            <input
              id="names"
              name="names"
              type="text"
              required
              className="w-72 rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <label htmlFor="lastnames">Apellidos:</label>
            <input
              id="lastnames"
              name="lastnames"
              type="text"
              required
              className="w-72 rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <label htmlFor="email">Correo electrónico:</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-72 rounded-md border border-primary p-1 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-md py-2 text-white shadow-sm bg-lime-800 hover:bg-lime-700 hover:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          Registrar
        </button>
        <p className="text-sm">
          ¿Ya tienes una cuenta?{" "}
          <Link href={"/auth/login"} className="font-bold text-secondary">
            Iniciar sesión
          </Link>
        </p>
      </form>
    </div>
  );
}
