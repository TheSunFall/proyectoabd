import type { Individual } from "./individual";
import type { User } from "./User";

export interface Sighting {
  ID_SIGHTING: string;
  ID_INDIVIDUAL: string;
  ID_USER: string;
  DATETIME: Date;
  COORDINATES: string;
  NOTES: string;
}

export type SightingSummary = Sighting & { COMMON_NAME: string } & {
  NAME_USER: string;
};

export type SightingFull = Sighting & Individual & User;
