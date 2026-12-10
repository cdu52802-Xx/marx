declare module 'topojson-server' {
  import type { Objects, Topology } from 'topojson-specification';
  export function topology(
    objects: Record<string, GeoJSON.GeoJsonObject>,
    quantization?: number,
  ): Topology<Objects<Record<string, unknown>>>;
}

declare module 'topojson-simplify' {
  import type { Objects, Topology } from 'topojson-specification';
  export function presimplify<T extends Objects<Record<string, unknown>>>(
    topology: Topology<T>,
  ): Topology<T>;
  export function quantile<T extends Objects<Record<string, unknown>>>(
    topology: Topology<T>,
    p: number,
  ): number;
  export function simplify<T extends Objects<Record<string, unknown>>>(
    topology: Topology<T>,
    minWeight?: number,
  ): Topology<T>;
}
