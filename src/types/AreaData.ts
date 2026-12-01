// Kept for backwards compatibility. Newer code imports from "@/lib/areas-core".
export type AreaData = {
  [county: string]: {
    [constituency: string]: string[];
  };
};
