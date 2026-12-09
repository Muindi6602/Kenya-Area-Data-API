import { API_BASE, SITE_URL, AREAS_API_KEY, INSTITUTIONS_API_KEY } from "@/lib/config";
import { ok, preflight } from "@/lib/api-utils";

/** GET /api -> a self-describing index, handy when exploring from a terminal. */
export async function GET() {
  const areas = `apiKey=${AREAS_API_KEY}`;
  const insti = `apiKey=${INSTITUTIONS_API_KEY}`;
  return ok({
    name: "Kenya Data API",
    docs: SITE_URL,
    auth: "Send your key as ?apiKey=KEY or in the x-api-key header.",
    areas_with_coordinates: {
      counties: `${API_BASE}/counties?${areas}`,
      constituencies: `${API_BASE}/constituencies?${areas}&county=Machakos`,
      wards: `${API_BASE}/wards?${areas}&county=Machakos&constituency=Machakos%20Town`,
    },
    institutions_without_coordinates: {
      all: `${API_BASE}/institutions?${insti}`,
      filtered: `${API_BASE}/institutions?${insti}&county=Machakos&category=University`,
      available_filters: `${API_BASE}/institutions/filters?${insti}`,
    },
  });
}
export const OPTIONS = preflight;