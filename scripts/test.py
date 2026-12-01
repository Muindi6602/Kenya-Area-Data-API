import json
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://kenyaareadata.vercel.app"
AREAS_API_KEY = "keyPub1569gsvndc123kg9sjhg"
INSTITUTIONS_API_KEY = "keypubinsti1569ftyf555cfcfj88"


def request_json(
    path: str,
    params: dict[str, str] | None = None,
    headers: dict[str, str] | None = None,
):
    query = ""
    if params:
        clean_params = {k: v for k, v in params.items() if v is not None and v != ""}
        if clean_params:
            query = "?" + urllib.parse.urlencode(clean_params)

    url = f"{BASE_URL}{path}{query}"
    req_headers = {
        "Accept": "application/json",
        "User-Agent": "KenyaDataAPI-TestScript/1.0",
    }
    if headers:
        req_headers.update(headers)

    req = urllib.request.Request(url, headers=req_headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            status = resp.status
            raw = resp.read().decode("utf-8", errors="replace")
            try:
                data = json.loads(raw)
            except json.JSONDecodeError:
                data = raw
            return status, url, data
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            data = raw
        return e.code, url, data
    except Exception as exc:
        return 0, url, {"error": str(exc)}


def summarize(data) -> str:
    if isinstance(data, list):
        return f"list with {len(data)} item(s)"
    if isinstance(data, dict):
        if "error" in data:
            return f"ERROR payload: {json.dumps(data)}"
        keys = list(data.keys())
        return f"dict with {len(keys)} key(s): {keys[:5]}"
    return str(data)[:160]


def run_check(
    label: str,
    path: str,
    params: dict[str, str] | None = None,
    headers: dict[str, str] | None = None,
) -> bool:
    status, url, data = request_json(path, params=params, headers=headers)
    ok = 200 <= status < 300 and not (isinstance(data, dict) and "error" in data)
    icon = "PASS" if ok else "FAIL"
    print(f"[{icon}] {label} -> HTTP {status}")
    print(f"       URL: {url}")
    print(f"       Result: {summarize(data)}")
    if not ok:
        pretty = json.dumps(data, indent=2) if isinstance(data, (dict, list)) else str(data)
        print(f"       Detail: {pretty[:500]}")
    return ok


def main():
    print(f"Testing production API at {BASE_URL}...\n")
    results: list[bool] = []

    # 1. Areas endpoints (all data)
    results.append(
        run_check("Areas /api/areas (query apiKey)", "/api/areas", {"apiKey": AREAS_API_KEY})
    )
    results.append(
        run_check("Areas /api/areas (query api_key)", "/api/areas", {"api_key": AREAS_API_KEY})
    )
    results.append(
        run_check(
            "Areas /api/areas (x-api-key header)",
            "/api/areas",
            headers={"x-api-key": AREAS_API_KEY},
        )
    )
    results.append(
        run_check("Areas /api/v1/areas (all)", "/api/v1/areas", {"apiKey": AREAS_API_KEY})
    )
    results.append(
        run_check("Areas /api/v2/areas (all)", "/api/v2/areas", {"apiKey": AREAS_API_KEY})
    )

    # 2. Areas filtering: County, Constituency, Ward
    results.append(
        run_check(
            "Filter Areas by County (Machakos)",
            "/api/areas",
            {"apiKey": AREAS_API_KEY, "county": "Machakos"},
        )
    )
    results.append(
        run_check(
            "Filter Areas by County + Constituency (Machakos / Machakos Town)",
            "/api/areas",
            {
                "apiKey": AREAS_API_KEY,
                "county": "Machakos",
                "constituency": "Machakos Town",
            },
        )
    )
    results.append(
        run_check(
            "Filter Areas v2 by County + Constituency + Ward",
            "/api/v2/areas",
            {
                "apiKey": AREAS_API_KEY,
                "county": "Machakos",
                "constituency": "Machakos Town",
                "ward": "Muvuti/Kiima-Kimwe",
            },
        )
    )

    # 3. Institutions endpoints & filters
    results.append(
        run_check(
            "Institutions /api/institutions (all)",
            "/api/institutions",
            {"apiKey": INSTITUTIONS_API_KEY},
        )
    )
    results.append(
        run_check(
            "Institutions /api/institutions (query api_key)",
            "/api/institutions",
            {"api_key": INSTITUTIONS_API_KEY, "county": "Nairobi"},
        )
    )
    results.append(
        run_check(
            "Filter Institutions (county=Machakos, category=University, type=Public)",
            "/api/institutions",
            {
                "apiKey": INSTITUTIONS_API_KEY,
                "county": "Machakos",
                "category": "University",
                "type": "Public",
            },
        )
    )

    passed = sum(1 for r in results if r)
    total = len(results)
    print(f"\nSummary: {passed}/{total} checks passed.")
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()