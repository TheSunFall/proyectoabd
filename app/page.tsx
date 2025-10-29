"use client";

import { useAuth } from "@/app/lib/AuthContext";
import Card from "@/components/Card";

export default function Home() {
  const { user, loggedIn, ready } = useAuth();
  return (
    <div className="p-16 flex flex-col gap-4">
      <h1 className="text-2xl">
        Bienvenido a la Reservini Naturalini, {user?.username}
      </h1>
      <p>wa</p>
      <div className="grid grid-cols-2 gap-8">
        <Card href="/individuals">
          <p>wa</p>
          <p>za</p>
        </Card>
        <Card href="/sightings">
          <p>wa</p>
          <p>za</p>
        </Card>
      </div>
    </div>
  );
}
