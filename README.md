# Kenya Data API

Next.js 16 app: website + REST API for Kenya counties, constituencies, wards (with coordinates) and institutions.

## Install and run

```bash
npm install        # adds the new dependencies: leaflet, @types/leaflet
npm run dev        # http://localhost:3000
npm run build && npm start
```

Deploy to Vercel as before (push, or `vercel --prod`). `vercel.json` is now empty because CORS headers are set in code.

## Pages

| URL | What |
| --- | --- |
| `/` | v2: names + coordinates + map |
| `/v1` | v1: names only (no coordinates, no map) |

## API

Public keys: areas `keyPub1569gsvndc123kg9sjhg`, institutions `keypubinsti1569ftyf555cfcfj88`.

| URL | Notes |
| --- | --- |
| `/api` | JSON index of all endpoints |
| `/api/areas` | v1, original URL (unchanged) |
| `/api/v1/areas` | v1, same response |
| `/api/v2/areas` | v2, with coordinates |
| `/api/institutions`, `/api/v1/institutions` | institutions |

v2 params: `county`, `constituency`, `ward`, `format=tree|flat`, `level=counties|constituencies|wards` (flat only).
Responses are `{ data, meta }`; errors are `{ error: { code, message, did_you_mean? } }`.

## Code map

- `src/lib/areas-core.ts` – query logic (used by the API and the website preview)
- `src/lib/handlers.ts` – route handlers; `src/app/api/**/route.ts` just export them
- `src/lib/api-utils.ts` – responses, CORS, errors
- `src/components/` – UI (`MapView` = Leaflet map, `AreaExplorer`, `ApiDocs`, ...)
- `public/data/` – `areas.json` (v1), `coordinates.json` (v2), `institutions.json`

## Notes

- 34 areas have `null` coordinates (see `meta.missing_coordinates`); the UI falls back to the parent area's centre.
- Coordinates are boundary centres from `tigawanna/kenya_wards_geojson_data`. Check its licence before commercial use.
- Map tiles: OpenStreetMap (attribution is shown on the map).
