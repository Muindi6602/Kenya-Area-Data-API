// The old names-only endpoint is gone. This tells anyone still calling it where to go.
import { fail, preflight } from "@/lib/api-utils";

export async function GET() {
  return fail("ENDPOINT_REMOVED", "/api/areas has been replaced by three simpler endpoints.", 410, {
    hint: "Use /api/counties, /api/constituencies?county=NAME and /api/wards?county=NAME&constituency=NAME. See https://kenyaareadata.vercel.app",
  });
}
export const OPTIONS = preflight;