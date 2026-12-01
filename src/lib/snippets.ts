/** Copy-paste examples for the docs. Kept out of the component so they are easy to edit. */

export const LANGUAGES = [
  "cURL", "JavaScript", "Node.js", "TypeScript", "Python", "PHP", "Java", "C#", "Ruby", "Go", "Rust",
] as const;
export type Language = (typeof LANGUAGES)[number];

type Shape = "v1-areas" | "v2-areas" | "institutions";

const TS_TYPES: Record<Shape, string> = {
  "v1-areas": `type Areas = Record<string, Record<string, string[]>>; // county -> constituency -> wards`,
  "v2-areas": `type Coord = { lat: number; lng: number } | null; // null = not available yet
type Areas = Record<string, {
  coords: Coord;
  constituencies: Record<string, { coords: Coord; wards: Record<string, Coord> }>;
}>;
type Response = { data: Areas; meta: { count: number; missing_coordinates: number } };`,
  institutions: `type Institution = {
  Name: string;
  Category: "University" | "College";
  "Institution Type": "Public" | "Private";
  Location: string;
};`,
};

export function snippet(lang: Language, url: string, shape: Shape): string {
  const v2 = shape === "v2-areas";
  const errorLine = v2 ? "(await res.json()).error.message" : "(await res.json()).error";

  switch (lang) {
    case "cURL":
      return `curl "${url}"`;

    case "JavaScript":
      return `const res = await fetch("${url}");
if (!res.ok) throw new Error(${errorLine});

const ${v2 ? "{ data, meta }" : "data"} = await res.json();
console.log(data);`;

    case "Node.js":
      return `// Node 18+ has fetch built in
const res = await fetch("${url}");
if (!res.ok) throw new Error(${errorLine});

const ${v2 ? "{ data, meta }" : "data"} = await res.json();
console.log(data);`;

    case "TypeScript":
      return `${TS_TYPES[shape]}

const res = await fetch("${url}");
if (!res.ok) throw new Error(${errorLine});

const ${v2 ? "{ data, meta }: Response" : `data: ${shape === "institutions" ? "Institution[]" : "Areas"}`} = await res.json();
console.log(data);`;

    case "Python":
      return `import requests

res = requests.get("${url}", timeout=10)
res.raise_for_status()

${v2 ? 'body = res.json()\nprint(body["data"])' : "print(res.json())"}`;

    case "PHP":
      return `<?php
$json = file_get_contents("${url}");
if ($json === false) { die("Request failed"); }

$body = json_decode($json, true);
print_r($body);`;

    case "Java":
      return `import java.net.URI;
import java.net.http.*;

HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("${url}"))
    .GET()
    .build();

HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.body());`;

    case "C#":
      return `using var client = new HttpClient();
var json = await client.GetStringAsync("${url}");
Console.WriteLine(json);`;

    case "Ruby":
      return `require "net/http"
require "json"

body = JSON.parse(Net::HTTP.get(URI("${url}")))
puts body`;

    case "Go":
      return `package main

import (
	"fmt"
	"io"
	"net/http"
)

func main() {
	res, err := http.Get("${url}")
	if err != nil { panic(err) }
	defer res.Body.Close()

	body, _ := io.ReadAll(res.Body)
	fmt.Println(string(body))
}`;

    case "Rust":
      return `// Cargo.toml: reqwest = { version = "0.12", features = ["blocking", "json"] }
fn main() -> Result<(), reqwest::Error> {
    let body: serde_json::Value = reqwest::blocking::get("${url}")?.json()?;
    println!("{body:#}");
    Ok(())
}`;
  }
}
