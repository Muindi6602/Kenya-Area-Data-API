export interface Institution {
  Name: string;
  Category: string;
  "Institution Type": string;
  Location: string;
}

export interface InstitutionQuery {
  county?: string | null;
  type?: string | null;
  category?: string | null;
  /** counties=all returns the list of locations that have institutions. */
  counties?: string | null;
}

export type InstitutionResult =
  | { ok: true; body: unknown }
  | { ok: false; status: number; message: string };

/**
 * Institutions query (v1 behaviour, unchanged) with one bug fix:
 * `?counties=all` is now handled first. Before, it was checked after the
 * "no filters" shortcut, so it silently returned the full list instead.
 */
export function queryInstitutions(data: Institution[], q: InstitutionQuery): InstitutionResult {
  if (q.counties === "all") {
    return { ok: true, body: [...new Set(data.map((i) => i.Location))].sort() };
  }
  if (!q.county && !q.type && !q.category) return { ok: true, body: data };

  let rows = [...data];

  if (q.county) {
    const wanted = q.county.toLowerCase();
    const short = wanted.replace("county", "").trim();
    rows = rows.filter((i) => {
      const loc = i.Location.toLowerCase();
      return loc === wanted || loc.includes(short);
    });
    if (rows.length === 0) {
      return { ok: false, status: 404, message: "County not found or no institutions in this county" };
    }
  }
  if (q.type) {
    const wanted = q.type.toLowerCase();
    rows = rows.filter((i) => i["Institution Type"].toLowerCase() === wanted);
    if (rows.length === 0) {
      return { ok: false, status: 404, message: "No institutions found with the specified type" };
    }
  }
  if (q.category) {
    const wanted = q.category.toLowerCase();
    rows = rows.filter((i) => i.Category.toLowerCase().includes(wanted));
    if (rows.length === 0) {
      return { ok: false, status: 404, message: "No institutions found with the specified category" };
    }
  }
  return { ok: true, body: rows };
}
