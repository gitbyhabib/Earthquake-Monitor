export type Quake = {
  id: string;
  magnitude: number;
  place: string;
  time: number;
  url?: string;
  coords: [number, number, number]; // [lon, lat, depth]
  isAlerted?: boolean;
};
