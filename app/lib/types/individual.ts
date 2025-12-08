import type { Habitat } from "./habitat";
import type { Sighting } from "./sighting";
import type { Specie } from "./specie";

export interface Individual {
  ID_INDIVIDUAL: string;
  GENDER: string;
  APPROX_AGE: number;
  HEALTH_STATUS: string;
  REGISTER_DATE: Date;
}

export type IndividualSpecie = Individual & Specie;

export type IndividualFull = Individual &
  Specie &
  Habitat & { sightings?: Sighting[] };
