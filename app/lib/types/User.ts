import type { Sighting } from "./sighting";

export interface User {
  ID_USER: string;
  NAMES: string;
  LASTNAMES: string;
  NAME_USER: string;
  PASSWORD: string;
  ROLE: string;
  EMAIL?: string;
  ID_ROLE?: string;
}

export type UserSightings = User & {sightings: Sighting[]}