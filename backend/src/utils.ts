export const BD_BOUNDS = {
  minLat: 20.5,
  maxLat: 26.7,
  minLon: 88.0,
  maxLon: 92.7
};

export function inBangladesh(lat: number, lon: number) {
  return (
    lat >= BD_BOUNDS.minLat &&
    lat <= BD_BOUNDS.maxLat &&
    lon >= BD_BOUNDS.minLon &&
    lon <= BD_BOUNDS.maxLon
  );
}
