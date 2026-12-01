// Original URL, kept so existing apps keep working. Same as /api/v1/areas.
import { areasV1, options } from "@/lib/handlers";

export const GET = areasV1;
export const OPTIONS = options("v1");
