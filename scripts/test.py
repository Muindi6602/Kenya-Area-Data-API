import json
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://kenyaareadata.vercel.app"  # or http://localhost:3000
AREAS_API_KEY = "keyPub1569gsvndc123kg9sjhg"
INSTITUTIONS_API_KEY = "keypubinsti1569ftyf555cfcfj88"


def get(path, params=None, headers=None):
    query = ""
    if params:
        query = "?" + urllib.parse.urlencode({k: v for k, v in params.items() if v})
    url = f"{BASE_URL}{path}{query}"
    req = urllib.request.Request(
        url,
        headers={"Accept": "application/json", "User-Agent": "KenyaDataAPI-Test/2.0", **(headers or {})},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, url, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        try:
            body = json.loads(e.read().decode("utf-8"))
        except Exception:
            body = None
        return e.code, url, body
    except Exception as exc:
        return 0, url, {"error": str(exc)}


def check(label, path, params=None, headers=None, expect=200, rows=None, error_code=None):
    status, url, body = get(path, params, headers)
    problems = []
    if status != expect:
        problems.append(f"expected HTTP {expect}, got {status}")
    if rows is not None and not (isinstance(body, dict) and len(body.get("data", [])) == rows):
        got = len(body.get("data", [])) if isinstance(body, dict) and isinstance(body.get("data"), list) else "?"
        problems.append(f"expected {rows} rows, got {got}")
    if error_code and not (isinstance(body, dict) and body.get("error", {}).get("code") == error_code):
        problems.append(f"expected error code {error_code}")
    print(f"[{'FAIL' if problems else 'PASS'}] {label} -> HTTP {status}")
    print(f"       {url}")
    for p in problems:
        print(f"       - {p}")
    return not problems


def main():
    print(f"Testing {BASE_URL}\n")
    a = {"apiKey": AREAS_API_KEY}
    i = {"apiKey": INSTITUTIONS_API_KEY}
    results = [
        check("Counties", "/api/counties", a, rows=47),
        check("Counties (x-api-key header)", "/api/counties", headers={"x-api-key": AREAS_API_KEY}, rows=47),
        check("Counties without key", "/api/counties", expect=401, error_code="INVALID_API_KEY"),
        check("Constituencies of Machakos", "/api/constituencies", {**a, "county": "Machakos"}, rows=8),
        check("Constituencies without county", "/api/constituencies", a, expect=400, error_code="MISSING_PARAMETER"),
        check("Unknown county", "/api/constituencies", {**a, "county": "Machak"}, expect=404, error_code="COUNTY_NOT_FOUND"),
        check("Wards of Machakos Town", "/api/wards", {**a, "county": "Machakos", "constituency": "Machakos Town"}, rows=7),
        check("Wards without constituency", "/api/wards", {**a, "county": "Machakos"}, expect=400, error_code="MISSING_PARAMETER"),
        check("Institutions (all)", "/api/institutions", i, rows=501),
        check("Institutions (Machakos, University)", "/api/institutions", {**i, "county": "Machakos", "category": "University"}, rows=5),
        check("Institutions bad category", "/api/institutions", {**i, "category": "school"}, expect=400, error_code="INVALID_PARAMETER"),
        check("Institution filters", "/api/institutions/filters", i),
        check("Old /api/areas is gone", "/api/areas", a, expect=410, error_code="ENDPOINT_REMOVED"),
    ]
    passed = sum(results)
    print(f"\nSummary: {passed}/{len(results)} checks passed.")
    sys.exit(0 if passed == len(results) else 1)


if __name__ == "__main__":
    main()