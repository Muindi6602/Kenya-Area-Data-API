// v2: same tree as v1, plus latitude/longitude for counties, constituencies and wards.
import { areasV2, options } from "@/lib/handlers";

export const GET = areasV2;
export const OPTIONS = options("v2");
