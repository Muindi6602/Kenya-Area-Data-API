import { NextResponse } from "next/server";
import { SITE_URL } from "./config";

/** Small helpers shared by every API route. */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-api-key",
  "Access-Control-Max-Age": "86400",
};

/** Successful JSON response. The data is static, so it can be cached at the edge. */
export function ok(body: unknown) {
  return NextResponse.json(body, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      Vary: "x-api-key",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

export type ErrorCode =
  | "INVALID_API_KEY"
  | "MISSING_PARAMETER"
  | "INVALID_PARAMETER"
  | "COUNTY_NOT_FOUND"
  | "CONSTITUENCY_NOT_FOUND"
  | "ENDPOINT_REMOVED";

/** Error shape: { error: { code, message, hint?, did_you_mean?, docs } } */
export function fail(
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
        docs: SITE_URL,
      },
    },
    { status, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
  );
}

/** Preflight response for browsers calling the API from another origin. */
export async function preflight() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

/** Reads a query parameter; empty or whitespace-only values count as "not provided". */
export function param(searchParams: URLSearchParams, name: string): string | null {
  const value = searchParams.get(name);
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/** Returns an error response when the key is wrong, or null when the request may continue. */
export function checkKey(request: Request, searchParams: URLSearchParams, expected: string) {
  const key =
    param(searchParams, "apiKey") ||
    param(searchParams, "api_key") ||
    request.headers.get("x-api-key")?.trim() ||
    null;
  if (key === expected) return null;
  return fail("INVALID_API_KEY", "Missing or invalid apiKey.", 401, {
    hint: "Add ?apiKey=YOUR_KEY to the URL, or send it in the x-api-key header.",
  });
}