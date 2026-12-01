import {
  AREAS_API_KEY,
  INSTITUTIONS_API_KEY,
  SITE_URL,
  type ApiVersion,
} from "./config";
import { ok, errorV1, errorV2, param, preflight } from "./api-utils";
import { queryV1, queryV2, type AreasV1, type AreasV2 } from "./areas-core";
import { queryInstitutions, type Institution } from "./institutions-core";
import areasJson from "../../public/data/areas.json";
import coordinatesJson from "../../public/data/coordinates.json";
import institutionsJson from "../../public/data/institutions.json";

const areasV1Data = areasJson as unknown as AreasV1;
const areasV2Data = coordinatesJson as unknown as AreasV2;
const institutionsData = institutionsJson as unknown as Institution[];

function getKeyFromRequest(request: Request, searchParams: URLSearchParams): string | null {
  const fromQuery = param(searchParams, "apiKey") || param(searchParams, "api_key");
  if (fromQuery) return fromQuery;
  const fromHeader = request.headers.get("x-api-key")?.trim();
  return fromHeader || null;
}

/** GET /api/v1/areas (also served at /api/areas) */
export async function areasV1(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = getKeyFromRequest(request, searchParams);
  if (key !== AREAS_API_KEY) return errorV1("Invalid API key", 401);

  const result = queryV1(areasV1Data, {
    county: param(searchParams, "county"),
    constituency: param(searchParams, "constituency"),
  });
  return result.ok ? ok(result.body, "v1") : errorV1(result.message, result.status);
}

/** GET /api/v2/areas (same tree as v1, plus coordinates) */
export async function areasV2(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = getKeyFromRequest(request, searchParams);
  if (key !== AREAS_API_KEY) {
    return errorV2("INVALID_API_KEY", "Missing or invalid apiKey.", 401, {
      hint: `Add ?apiKey=<key> to the URL. The public key is on ${SITE_URL}.`,
    });
  }

  const result = queryV2(areasV2Data, {
    county: param(searchParams, "county"),
    constituency: param(searchParams, "constituency"),
    ward: param(searchParams, "ward"),
    format: param(searchParams, "format"),
    level: param(searchParams, "level"),
  });
  if (!result.ok) {
    return errorV2(
      result.code as Parameters<typeof errorV2>[0],
      result.message,
      result.status,
      {
        suggestions: result.suggestions,
      }
    );
  }
  return ok(result.body, "v2");
}

/** GET /api/v1/institutions (also served at /api/institutions) */
export async function institutionsV1(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = getKeyFromRequest(request, searchParams);
  if (key !== INSTITUTIONS_API_KEY) return errorV1("Invalid API key", 401);

  const result = queryInstitutions(institutionsData, {
    county: param(searchParams, "county"),
    type: param(searchParams, "type"),
    category: param(searchParams, "category"),
    counties: param(searchParams, "counties"),
  });
  return result.ok ? ok(result.body, "v1") : errorV1(result.message, result.status);
}

export const options = (version: ApiVersion | "index") => async () => preflight(version);