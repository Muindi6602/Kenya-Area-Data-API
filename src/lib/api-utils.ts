import { NextResponse } from "next/server";
import { SITE_URL, type ApiVersion } from "./config";

/**
 * Small helpers shared by every API route so each route file only has to
 * describe *what* it returns, not how responses are built.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function baseHeaders(version: string): Record<string, string> {
  return { ...CORS_HEADERS, "X-API-Version": version };
}

/** Successful JSON response. The data is static, so it can be cached at the edge. */
export function ok(body: unknown, version: string) {
  return NextResponse.json(body, {
    status: 200,
    headers: {
      ...baseHeaders(version),
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

/** v1 error shape (unchanged since the first release): { "error": "message" } */
export function errorV1(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { ...baseHeaders("v1"), "Cache-Control": "no-store" } },
  );
}

export type ErrorCode =
  | "INVALID_API_KEY"
  | "MISSING_PARAMETER"
  | "INVALID_PARAMETER"
  | "COUNTY_NOT_FOUND"
  | "CONSTITUENCY_NOT_FOUND"
  | "WARD_NOT_FOUND";

/** v2 error shape: machine-readable code, human message, optional suggestions. */
export function errorV2(
  code: ErrorCode,
  message: string,
  status: number,
  extra: { suggestions?: string[]; hint?: string } = {},
) {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(extra.hint ? { hint: extra.hint } : {}),
        ...(extra.suggestions?.length ? { did_you_mean: extra.suggestions } : {}),
        docs: `${SITE_URL}/#docs`,
      },
    },
    { status, headers: { ...baseHeaders("v2"), "Cache-Control": "no-store" } },
  );
}

/** Preflight response for browsers calling the API from another origin. */
export function preflight(version: ApiVersion | "index" = "index") {
  return new Response(null, { status: 204, headers: baseHeaders(version) });
}

/** Reads a query parameter and treats empty / whitespace-only values as "not provided". */
export function param(searchParams: URLSearchParams, name: string): string | null {
  const value = searchParams.get(name);
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}
