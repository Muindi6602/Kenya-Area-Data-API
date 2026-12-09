"""
fix_coordinates_interactive.py

1. Fixes the known ward spelling mistake.
2. Finds every ward / constituency / county whose coordinates are null.
3. For each one, prints the full path (county / constituency / ward) and a
   ready-to-click Google Maps search link, then asks YOU to type the coords.
4. Saves coordinates.json after every single entry (with a timestamped backup
   made once at the start).

Usage (from the project folder):
    python scripts/fix_coordinates_interactive.py
    python scripts/fix_coordinates_interactive.py --file path/to/coordinates.json

Input at each prompt:
    -1.23456, 36.78901     -> save that coordinate
    s                      -> skip this one (stays null)
    q                      -> quit (everything entered so far is already saved)
    ?                      -> reprint the path and search link
"""

import argparse
import json
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_FILE = ROOT / "public" / "data" / "coordinates.json"
OUTPUT_DIR = Path(__file__).resolve().parent / "output"

# (county, constituency, wrong name, correct name)
RENAMES = [
    ("Taita Taveta", "Wundanyi", "Wuming everybody/Kishushe", "Wumingu/Kishushe"),
]


def has_coord(c):
    return (
        isinstance(c, dict)
        and isinstance(c.get("lat"), (int, float))
        and isinstance(c.get("lng"), (int, float))
    )


def say(text=""):
    try:
        print(text)
    except UnicodeEncodeError:
        print(text.encode(sys.stdout.encoding or "utf-8", errors="replace").decode(
            sys.stdout.encoding or "utf-8", errors="replace"))


def apply_renames(data):
    results = []
    for county, constituency, old, new in RENAMES:
        wards = data.get(county, {}).get("constituencies", {}).get(constituency, {}).get("wards")
        label = f"{county} / {constituency}: '{old}' -> '{new}'"
        if wards is None:
            results.append(("FAIL", label + "  (constituency not found)"))
        elif old in wards:
            rebuilt = {(new if k == old else k): v for k, v in wards.items()}
            wards.clear()
            wards.update(rebuilt)
            results.append(("OK", label))
        elif new in wards:
            results.append(("SKIP", label + "  (already corrected)"))
        else:
            results.append(("FAIL", label + "  (old name not found)"))
    return results


def find_missing(data):
    missing = []
    for county, cv in data.items():
        if not has_coord(cv.get("coords")):
            missing.append({"level": "county", "county": county,
                            "constituency": None, "ward": None})
        for constituency, kv in cv["constituencies"].items():
            if not has_coord(kv.get("coords")):
                missing.append({"level": "constituency", "county": county,
                                "constituency": constituency, "ward": None})
            for ward, wv in kv["wards"].items():
                if not has_coord(wv):
                    missing.append({"level": "ward", "county": county,
                                    "constituency": constituency, "ward": ward})
    return missing


def build_path(item):
    parts = [item["county"]]
    if item["constituency"]:
        parts.append(item["constituency"])
    if item["ward"]:
        parts.append(item["ward"])
    return " / ".join(parts)


def search_link(item):
    if item["level"] == "ward":
        q = f"{item['ward']} ward, {item['constituency']}, {item['county']} County, Kenya"
    elif item["level"] == "constituency":
        q = f"{item['constituency']} constituency, {item['county']} County, Kenya"
    else:
        q = f"{item['county']} County, Kenya"
    return "https://www.google.com/maps/search/?api=1&query=" + q.replace(" ", "+")


def print_prompt(item, index, total):
    say()
    say("=" * 72)
    say(f"[{index}/{total}]  level: {item['level']}")
    say(f"  path: {build_path(item)}")
    say(f"  open: {search_link(item)}")
    say("  enter:  lat, lng   |   s = skip   |   q = quit   |   ? = reprint")
    say("=" * 72)


def parse_coords(text):
    text = text.strip()
    # Accept "lat, lng", "lat lng", "lat,lng", with optional parentheses / N,S,E,W noise.
    text = text.replace("(", " ").replace(")", " ").replace(",", " ")
    nums = re.findall(r"-?\d+(?:\.\d+)?", text)
    if len(nums) < 2:
        return None
    lat, lng = float(nums[0]), float(nums[1])
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):
        return None
    return {"lat": round(lat, 5), "lng": round(lng, 5)}


def save_file(data, path, crlf, trailing_newline):
    text = json.dumps(data, indent=2, ensure_ascii=False)
    if trailing_newline:
        text += "\n"
    if crlf:
        text = text.replace("\n", "\r\n")
    tmp = path.with_suffix(".tmp")
    tmp.write_bytes(text.encode("utf-8"))
    tmp.replace(path)


def main():
    parser = argparse.ArgumentParser(description="Interactively fill missing coordinates.")
    parser.add_argument("--file", type=Path, default=DEFAULT_FILE,
                        help="path to coordinates.json")
    args = parser.parse_args()

    if not args.file.exists():
        say(f"ERROR: cannot find {args.file}")
        return 2

    raw_bytes = args.file.read_bytes()
    raw = raw_bytes.decode("utf-8")
    uses_crlf = "\r\n" in raw
    ends_with_newline = raw.endswith("\n")
    data = json.loads(raw)

    say(f"File: {args.file}")

    # --- Step 1: spelling ---
    say("\n== 1. Spelling fixes ==")
    renames = apply_renames(data)
    renamed_any = False
    for status, label in renames:
        say(f"[{status:<4}] {label}")
        if status == "OK":
            renamed_any = True

    # Backup once, before any writes.
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    OUTPUT_DIR.mkdir(exist_ok=True)
    backup = OUTPUT_DIR / f"{args.file.stem}.backup-{stamp}{args.file.suffix}"
    shutil.copy2(args.file, backup)
    say(f"\nBackup: {backup}")

    # Persist the rename immediately so it isn't lost if we quit early.
    if renamed_any:
        save_file(data, args.file, uses_crlf, ends_with_newline)
        say("Spelling fix saved.")

    # --- Step 2: interactive coordinate entry ---
    missing = find_missing(data)
    say(f"\n== 2. Missing coordinates: {len(missing)} ==")

    entered, skipped = 0, 0
    order = {"county": 0, "ward": 1, "constituency": 2}
    missing = sorted(missing, key=lambda m: order[m["level"]])

    for i, item in enumerate(missing, start=1):
        print_prompt(item, i, len(missing))

        while True:
            try:
                answer = input("  > ").strip()
            except (EOFError, KeyboardInterrupt):
                say("\nInterrupted. Saving what we have.")
                save_file(data, args.file, uses_crlf, ends_with_newline)
                say(f"Saved: {args.file}")
                return 0

            if answer.lower() == "?":
                print_prompt(item, i, len(missing))
                continue
            if answer.lower() == "q":
                save_file(data, args.file, uses_crlf, ends_with_newline)
                say(f"\nQuit. Saved {entered} new coordinate(s) to {args.file}")
                return 0
            if answer.lower() == "s":
                say("  -> skipped")
                skipped += 1
                break

            coord = parse_coords(answer)
            if coord is None:
                say("  !! couldn't parse that. Try 'lat, lng' like -1.23456, 36.78901")
                continue

            # Write it in.
            cv = data[item["county"]]
            if item["level"] == "county":
                cv["coords"] = coord
            elif item["level"] == "constituency":
                cv["constituencies"][item["constituency"]]["coords"] = coord
            else:
                cv["constituencies"][item["constituency"]]["wards"][item["ward"]] = coord

            save_file(data, args.file, uses_crlf, ends_with_newline)
            say(f"  -> saved {coord['lat']}, {coord['lng']}")
            entered += 1
            break

    say("\n== Summary ==")
    say(f"Spelling fixes applied: {sum(1 for s,_ in renames if s=='OK')}")
    say(f"Coordinates entered:    {entered}")
    say(f"Skipped:                {skipped}")
    say(f"File:                   {args.file}")
    remaining = find_missing(data)
    say(f"Still missing:          {len(remaining)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())