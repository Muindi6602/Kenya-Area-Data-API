# Kenya Data API

Next.js app: a simple docs page plus a JSON API for Kenya counties, constituencies and wards (with coordinates) and institutions.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## API

Base URL: `https://kenyaareadata.vercel.app/api`

Send your key as `?apiKey=KEY` or in the `x-api-key` header.

| Endpoint | Key | Returns |
| --- | --- | --- |
| `GET /counties` | areas | all 47 counties, with coordinates |
| `GET /constituencies?county=` | areas | constituencies of a county, with coordinates |
| `GET /wards?county=&constituency=` | areas | wards of a constituency, with coordinates |
| `GET /institutions` | institutions | all institutions (no coordinates) |
| `GET /institutions?county=&category=&type=` | institutions | filtered institutions, all filters optional |
| `GET /institutions/filters` | institutions | every value you can filter by |

Every response is `{ data, meta }`. An area without coordinates has `"coordinates": null`.
Errors are `{ error: { code, message, did_you_mean? } }`.

Keys: areas `keyPub1569gsvndc123kg9sjhg`, institutions `keypubinsti1569ftyf555cfcfj88`.

`/api/areas` (the old names-only endpoint) now answers `410 Gone` with a pointer to the new endpoints. Delete `src/app/api/areas/` when nobody calls it any more.

## Code map

- `src/lib/areas-core.ts` – county / constituency / ward lookups
- `src/lib/institutions-core.ts` – institution filtering
- `src/lib/handlers.ts` – one handler per endpoint; `src/app/api/**/route.ts` just export them
- `src/lib/api-utils.ts` – responses, CORS, API key check, errors
- `src/components/ApiDocs.tsx` – the whole docs + live demo page
- `public/data/` – `coordinates.json` (areas) and `institutions.json`

## Notes

- 34 areas have no coordinates yet (2 constituencies, 32 wards). `meta.missing_coordinates` tells you how many are in a response.
- 2 institution rows in `institutions.json` have no real county (`Location` is just "COUNTY"), so their `county` is `null`.
- Coordinates are boundary centres from `tigawanna/kenya_wards_geojson_data`. Check its licence before commercial use.