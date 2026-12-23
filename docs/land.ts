import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { MultiPolygon, Position } from "geojson";
import world from "world-atlas/land-110m.json";

// The atlas stitches land across ±180°. Leaflet draws straight lines in this
// projection, so split each coastline at the date line before closing rings.
function split(ring: Position[]) {
  const sections: Position[][] = [[ring[0]]];
  for (let i = 1; i < ring.length; i++) {
    const [x, y] = ring[i];
    const [a, b] = ring[i - 1];
    if (Math.abs(x - a) > 180) {
      const edge = Math.sign(a) * 180;
      const width = x + edge * 2 - a;
      const lat = width === 0 ? b : b + ((y - b) * (edge - a)) / width;
      sections[sections.length - 1].push([edge, lat]);
      sections.push([[-edge, lat]]);
    }
    sections[sections.length - 1].push([x, y]);
  }
  if (sections.length === 1) return [ring];
  const start = sections.shift()!;
  const end = sections.pop()!;
  sections.push(end.concat(start.slice(1)));
  for (const section of sections) {
    const first = section[0],
      last = section[section.length - 1];
    // Antarctica wraps the pole, so close along the bottom of the map.
    if (first[0] !== last[0]) section.push([last[0], -90], [first[0], -90]);
    section.push(first);
  }
  return sections;
}
const topology = world as unknown as Topology<{ land: GeometryCollection }>;
const land = feature(topology, topology.objects.land).features[0]
  .geometry as MultiPolygon;
export const coast: MultiPolygon = {
  type: "MultiPolygon",
  coordinates: land.coordinates.flatMap(([outline, ...holes]) =>
    split(outline).map((section) => [section, ...holes]),
  ),
};
