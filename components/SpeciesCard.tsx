import Image from "next/image";
import type { Specie } from "@/app/lib/types/specie";

export default function SpeciesCard(sg: Specie, idx: number) {
  return (
    <a
      key={sg.ID_SPECIE?.toString() ?? idx}
      href={`/species/${sg.ID_SPECIE}`}
      className="flex gap-4 p-4 rounded-xl bg-primary-bg hover:bg-primary-bg-hover hover:cursor-pointer shadow-xl outline outline-gray-800"
    >
      <Image
        src={`/species/${sg.ID_SPECIE.trim()}.png`}
        alt="Especie"
        width={72}
        height={72}
        className="object-cover rounded-full self-center"
      />
      <div>
        <p className={"text-lg font-semibold"}>{sg.COMMON_NAME}</p>
        <p>Nombre científico: {sg.SCIENTIFIC_NAME}</p>
        <p>Población estimada: {sg.ESTIMATED_POPULATION.toString()}</p>
      </div>
    </a>
  );
}
