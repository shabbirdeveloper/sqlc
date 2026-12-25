export const internationalRegions = ["europe"] as const;
export type Region = (typeof internationalRegions)[number];

export function isRegion(value: string): value is Region {
  return internationalRegions.some((region) => region === value);
}
