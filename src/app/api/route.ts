import { API_BASE, AREAS_API_KEY, INSTITUTIONS_API_KEY } from "@/lib/config";
import { ok, preflight } from "@/lib/api-utils";

/** GET /api  -> a self-describing index, handy when exploring from a terminal. */
export async function GET() {
  const k = (key: string) => `apiKey=${key}`;
  return ok(
    {
      name: "Kenya Data API",
      docs: "https://kenyaareadata.vercel.app/#docs",
      versions: {
        v2: {
          status: "current",
          description: "Counties, constituencies and wards with latitude/longitude.",
          endpoints: {
            all: `${API_BASE}/v2/areas?${k(AREAS_API_KEY)}`,
            county: `${API_BASE}/v2/areas?${k(AREAS_API_KEY)}&county=Machakos`,
            constituency: `${API_BASE}/v2/areas?${k(AREAS_API_KEY)}&county=Machakos&constituency=Mavoko`,
            ward: `${API_BASE}/v2/areas?${k(AREAS_API_KEY)}&county=Machakos&constituency=Mavoko&ward=Athi%20River`,
            flat_list: `${API_BASE}/v2/areas?${k(AREAS_API_KEY)}&format=flat&level=wards`,
          },
        },
        v1: {
          status: "stable",
          description: "Names only. Also available at the original URL /api/areas.",
          endpoints: {
            areas: `${API_BASE}/v1/areas?${k(AREAS_API_KEY)}`,
            institutions: `${API_BASE}/v1/institutions?${k(INSTITUTIONS_API_KEY)}`,
          },
        },
      },
    },
    "index",
  );
}
export const OPTIONS = async () => preflight("index");
