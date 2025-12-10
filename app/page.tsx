"use client";

import { useAuth } from "@/app/lib/AuthContext";
import Card from "@/components/Card";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="p-8 md:p-16 flex flex-col gap-6">
      <h1 className="text-3xl font-semibold">
        Bienvenido a la Reserva Natural EcoWild{user ? `, ${user.username}` : ""}
      </h1>
      <p className="text-foreground-secondary">
        Accede rápidamente a los módulos principales.
      </p>
      <div className="grid gap-6 md:grid-cols-3">
        <Card href="/individuals" className="p-6 flex flex-col gap-2">
          <p className="text-xl font-semibold">Individuos</p>
          <p className="text-foreground-secondary">
            Gestiona individuos y consulta detalles completos.
          </p>
        </Card>
        <Card href="/sightings" className="p-6 flex flex-col gap-2">
          <p className="text-xl font-semibold">Avistamientos</p>
          <p className="text-foreground-secondary">
            Revisa y registra avistamientos recientes.
          </p>
        </Card>
        <Card href="/threats" className="p-6 flex flex-col gap-2">
          <p className="text-xl font-semibold">Amenazas</p>
          <p className="text-foreground-secondary">
            Monitorea amenazas activas y su estado.
          </p>
        </Card>
      </div>
    </div>
  );
}
