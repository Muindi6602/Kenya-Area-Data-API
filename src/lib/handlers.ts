import { AREAS_API_KEY, INSTITUTIONS_API_KEY } from "./config";
import { ok, fail, param, checkKey, preflight } from "./api-utils";
import { listCounties, listConstituencies, listWards, summarize, type Lookup } from "./areas-core";
import { institutionFilters, queryInstitutions } from "./institutions-core";

/** GET /api/counties */
export async function getCounties(request: Request) {
  const denied = checkKey(request, new URL(request.url).searchParams, AREAS_API_KEY);
  if (denied) return denied;

  const data = listCounties();
  return ok({ data, meta: summarize(data) });
}

/** GET /api/constituencies?county=Machakos */
export async function getConstituencies(request: Request) {
  const { searchParams } = new URL(request.url);
  const denied = checkKey(request, searchParams, AREAS_API_KEY);
  if (denied) return denied;

  const county = param(searchParams, "county");
  if (!county) return fail("MISSING_PARAMETER", `"county" is required, e.g. ?county=Machakos`, 400);
  return areaResponse(listConstituencies(county));
}

/** GET /api/wards?county=Machakos&constituency=Machakos%20Town */
export async function getWards(request: Request) {
  const { searchParams } = new URL(request.url);
  const denied = checkKey(request, searchParams, AREAS_API_KEY);
  if (denied) return denied;

  const county = param(searchParams, "county");
  const constituency = param(searchParams, "constituency");
  if (!county || !constituency) {
    return fail(
      "MISSING_PARAMETER",
      `Both "county" and "constituency" are required (ward names repeat across Kenya).`,
      400,
    );
  }
  return areaResponse(listWards(county, constituency));
}

/** GET /api/institutions?county=&category=&type= (all filters optional) */
export async function getInstitutions(request: Request) {
  const { searchParams } = new URL(request.url);
  const denied = checkKey(request, searchParams, INSTITUTIONS_API_KEY);
  if (denied) return denied;

  const result = queryInstitutions({
    county: param(searchParams, "county"),
    category: param(searchParams, "category"),
    type: param(searchParams, "type"),
  });
  if (!result.ok) {
    return fail(result.code, result.message, result.status, { suggestions: result.suggestions });
  }
  return ok({ data: result.data, meta: { ...result.filters, count: result.data.length } });
}

/** GET /api/institutions/filters */
export async function getInstitutionFilters(request: Request) {
  const denied = checkKey(request, new URL(request.url).searchParams, INSTITUTIONS_API_KEY);
  if (denied) return denied;

  return ok({ data: institutionFilters() });
}

function areaResponse<T extends { coordinates: { lat: number; lng: number } | null }>(result: Lookup<T>) {
  if (!result.ok) {
    return fail(result.code, result.message, result.status, { suggestions: result.suggestions });
  }
  return ok({ data: result.data, meta: { ...result.scope, ...summarize(result.data) } });
}

export const options = preflight;