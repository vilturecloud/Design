export type BrandId =
  | "valentino"
  | "roman"
  | "niro"
  | "platinum"
  | "lifestone"
  | "infiniti";

export interface Brand {
  id: BrandId;
  name: string;
  shortName: string;
  website: string;
  catalogueUrl: string;
  logo: string | null;
}
