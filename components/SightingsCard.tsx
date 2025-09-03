import { Sighting } from "@/app/lib/types/sighting";
import { Specie } from "@/app/lib/types/specie";

export default function SightingsCard(id_sg: string, name: string, coordinates: string, time: Date, idx: number) {
  return (
    <a
      key={idx}
      href={`/sightings/${id_sg}`}
      className="flex gap-4 p-4 rounded-xl bg-primary-bg hover:bg-primary-bg-hover hover:cursor-pointer shadow-xl outline outline-gray-800"
    >
      <div>
        <p className={"text-lg font-semibold"}>{name}</p>
        <p>Ubicación: {coordinates}</p>
        <p>Fecha: {time.toString()}</p>
      </div>
    </a>
  );
}
