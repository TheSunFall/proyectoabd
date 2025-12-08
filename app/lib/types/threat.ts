import type { Specie } from "./specie";

export interface Threat {
  ID_THREAT: string;
  ID_SPECIE: string;
  TYPE: string;
  DESCRIPTION_THR: string;
  SOLVED: number;
}

export type ThreatSpecie = Threat & Specie;
