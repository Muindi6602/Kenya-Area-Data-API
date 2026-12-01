// Original URL, kept so existing apps keep working. Same as /api/v1/institutions.
import { institutionsV1, options } from "@/lib/handlers";

export const GET = institutionsV1;
export const OPTIONS = options("v1");
