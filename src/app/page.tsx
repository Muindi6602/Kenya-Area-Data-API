"use client";

import { useEffect, useState } from "react";
import { Copy, Code, Globe, MapPin, ChevronDown, MessageCircle, Building2, GraduationCap, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

// Define types for Areas JSON structure
interface WardData {
  [ward: string]: string[];
}

interface ConstituencyData {
  [constituency: string]: WardData;
}

interface AreaData {
  [county: string]: ConstituencyData;
}

// Define types for Institutions JSON structure
interface Institution {
  Name: string;
  Category: string;
  "Institution Type": string;
  Location: string;
}

export default function HomePage() {
  // State for Areas
  const [areas, setAreas] = useState<AreaData>({});
  const [counties, setCounties] = useState<string[]>([]);
  const [constituencies, setConstituencies] = useState<string[]>([]);
  const [wards, setWards] = useState<string[]>([]);
  const [selectedCounty, setSelectedCounty] = useState("");
  const [selectedConstituency, setSelectedConstituency] = useState("");
  const [selectedWard, setSelectedWard] = useState("");
  
  // State for Institutions
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionCounties, setInstitutionCounties] = useState<string[]>([]);
  const [filteredInstitutions, setFilteredInstitutions] = useState<Institution[]>([]);
  const [selectedInstCounty, setSelectedInstCounty] = useState("");
  const [selectedInstType, setSelectedInstType] = useState("");
  const [selectedInstCategory, setSelectedInstCategory] = useState("");
  
  // Pagination for Institutions
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // Stats
  const [areaStats, setAreaStats] = useState({
    counties: 0,
    constituencies: 0,
    wards: 0
  });
  
  const [institutionStats, setInstitutionStats] = useState({
    total: 0,
    universities: 0,
    colleges: 0,
    public: 0,
    private: 0
  });
  
  // UI State
  const [dataType, setDataType] = useState<"areas" | "institutions">("areas");
  const [apiKeyCopied, setApiKeyCopied] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("JavaScript");
  const [activeTab, setActiveTab] = useState("docs");
  const [showWhatsApp, setShowWhatsApp] = useState(true);
  const [isWhatsAppExpanded, setIsWhatsAppExpanded] = useState(false);
  const [userMessage, setUserMessage] = useState("");

  // Public API keys
  const AREAS_API_KEY = "keyPub1569gsvndc123kg9sjhg";
  const INSTITUTIONS_API_KEY = "keypubinsti1569ftyf555cfcfj88";
  const BASE_URL = "https://kenyaareadata.vercel.app/api";

  // Languages for examples with their respective icons
  const languages = [
    { name: "JavaScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" },
    { name: "Node.js", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" },
    { name: "TypeScript", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" },
    { name: "Python", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" },
    { name: "PHP", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg" },
    { name: "Java", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" },
    { name: "C#", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg" },
    { name: "Ruby", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/ruby/ruby-original.svg" },
    { name: "Go", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original.svg" },
    { name: "Rust", icon: "https://img.icons8.com/?size=48&id=haeAxVQEIg0F&format=png" },
  ];

  // Load JSON data
  useEffect(() => {
    // Load Areas Data
    fetch("/data/areas.json")
      .then((res) => res.json())
      .then((data: AreaData) => {
        setAreas(data);
        const countiesList = Object.keys(data);
        setCounties(countiesList);
        
        // Calculate area stats
        let totalConstituencies = 0;
        let totalWards = 0;
        
        countiesList.forEach(county => {
          const constituenciesInCounty = Object.keys(data[county]);
          totalConstituencies += constituenciesInCounty.length;
          
          constituenciesInCounty.forEach(constituency => {
            const wardsInConstituency = data[county][constituency];
            const wardsArray = Array.isArray(wardsInConstituency) ? wardsInConstituency : Object.keys(wardsInConstituency);
            totalWards += wardsArray.length;
          });
        });
        
        setAreaStats({
          counties: countiesList.length,
          constituencies: totalConstituencies,
          wards: totalWards
        });
      })
      .catch((error) => console.error("Error loading areas data:", error));

    // Load Institutions Data
    fetch("/data/institutions.json")
      .then((res) => res.json())
      .then((data: Institution[]) => {
        setInstitutions(data);
        setFilteredInstitutions(data);
        
        // Extract unique counties
        const uniqueCounties = [...new Set(data.map(item => item.Location))].sort();
        setInstitutionCounties(uniqueCounties);
        
        // Calculate stats
        const stats = {
          total: data.length,
          universities: data.filter(i => i.Category === "University").length,
          colleges: data.filter(i => i.Category === "College").length,
          public: data.filter(i => i["Institution Type"] === "Public").length,
          private: data.filter(i => i["Institution Type"] === "Private").length
        };
        setInstitutionStats(stats);
      })
      .catch((error) => console.error("Error loading institutions data:", error));
  }, []);

  // Handle county selection for Areas
  useEffect(() => {
    if (selectedCounty && areas[selectedCounty]) {
      const constituencyList = Object.keys(areas[selectedCounty]);
      setConstituencies(constituencyList);
      setSelectedConstituency("");
      setSelectedWard("");
      setWards([]);
    } else {
      setConstituencies([]);
      setWards([]);
    }
  }, [selectedCounty, areas]);

  // Handle constituency selection for Areas
  useEffect(() => {
    if (selectedConstituency && areas[selectedCounty]?.[selectedConstituency]) {
      const wardList = areas[selectedCounty][selectedConstituency];
      const wardsArray = Array.isArray(wardList) ? wardList : Object.keys(wardList);
      setWards(wardsArray);
      setSelectedWard("");
    } else {
      setWards([]);
    }
  }, [selectedConstituency, selectedCounty, areas]);

  // Filter institutions based on selections
  useEffect(() => {
    let filtered = [...institutions];
    
    if (selectedInstCounty) {
      filtered = filtered.filter(item => 
        item.Location.toLowerCase().includes(selectedInstCounty.toLowerCase())
      );
    }
    
    if (selectedInstType) {
      filtered = filtered.filter(item => 
        item["Institution Type"].toLowerCase() === selectedInstType.toLowerCase()
      );
    }
    
    if (selectedInstCategory) {
      filtered = filtered.filter(item => 
        item.Category.toLowerCase() === selectedInstCategory.toLowerCase()
      );
    }
    
    setFilteredInstitutions(filtered);
    setCurrentPage(1); // Reset to first page on filter change
  }, [selectedInstCounty, selectedInstType, selectedInstCategory, institutions]);

  // Copy API key
  const handleCopy = () => {
    const keyToCopy = dataType === "areas" ? AREAS_API_KEY : INSTITUTIONS_API_KEY;
    navigator.clipboard.writeText(keyToCopy);
    setApiKeyCopied(true);
    setTimeout(() => setApiKeyCopied(false), 2000);
  };

  // Get current API key
  const getCurrentApiKey = () => {
    return dataType === "areas" ? AREAS_API_KEY : INSTITUTIONS_API_KEY;
  };

  // Get button colors based on data type
  const getButtonColors = () => {
    return dataType === "areas" 
      ? {
          primary: "bg-indigo-600 hover:bg-indigo-700",
          secondary: "text-indigo-700 border-indigo-100",
          active: "bg-indigo-600 text-white",
          inactive: "text-gray-600 hover:text-indigo-600"
        }
      : {
          primary: "bg-emerald-600 hover:bg-emerald-700",
          secondary: "text-emerald-700 border-emerald-100",
          active: "bg-emerald-600 text-white",
          inactive: "text-gray-600 hover:text-emerald-600"
        };
  };

  const buttonColors = getButtonColors();

  // Get paginated institutions
  const getPaginatedInstitutions = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredInstitutions.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(filteredInstitutions.length / itemsPerPage);

  // Get code snippet based on selected language and current selections
  const getCodeSnippet = () => {
    const selectedLangName = languages.find(lang => lang.name === selectedLanguage)?.name || "JavaScript";
    
    const endpoint = dataType === "areas" ? "areas" : "institutions";
    let queryParams = `apiKey=${getCurrentApiKey()}`;
    let description = "";
    let dataAccess = "";
    
    if (dataType === "areas") {
      if (selectedCounty && !selectedConstituency) {
        queryParams += `&county=${encodeURIComponent(selectedCounty)}`;
        description = `Get constituencies in ${selectedCounty}`;
        dataAccess = `// Returns all constituencies and wards in ${selectedCounty} county`;
      } else if (selectedCounty && selectedConstituency) {
        queryParams += `&county=${encodeURIComponent(selectedCounty)}&constituency=${encodeURIComponent(selectedConstituency)}`;
        description = `Get wards in ${selectedConstituency}`;
        dataAccess = `// Returns all wards in ${selectedConstituency} constituency, ${selectedCounty} county`;
      } else {
        description = "Get all counties";
        dataAccess = "// Returns all counties with their constituencies and wards";
      }
    } else {
      if (selectedInstCounty && !selectedInstType && !selectedInstCategory) {
        queryParams += `&county=${encodeURIComponent(selectedInstCounty)}`;
        description = `Get institutions in ${selectedInstCounty}`;
        dataAccess = `// Returns all institutions in ${selectedInstCounty}`;
      } else if (selectedInstCounty && selectedInstType && !selectedInstCategory) {
        queryParams += `&county=${encodeURIComponent(selectedInstCounty)}&type=${encodeURIComponent(selectedInstType)}`;
        description = `Get ${selectedInstType} institutions in ${selectedInstCounty}`;
        dataAccess = `// Returns all ${selectedInstType} institutions in ${selectedInstCounty}`;
      } else if (selectedInstCounty && selectedInstType && selectedInstCategory) {
        queryParams += `&county=${encodeURIComponent(selectedInstCounty)}&type=${encodeURIComponent(selectedInstType)}&category=${encodeURIComponent(selectedInstCategory)}`;
        description = `Get ${selectedInstType} ${selectedInstCategory}s in ${selectedInstCounty}`;
        dataAccess = `// Returns all ${selectedInstType} ${selectedInstCategory}s in ${selectedInstCounty}`;
      } else if (selectedInstCategory && !selectedInstType) {
        queryParams += `&category=${encodeURIComponent(selectedInstCategory)}`;
        description = `Get all ${selectedInstCategory}s`;
        dataAccess = `// Returns all ${selectedInstCategory}s in Kenya`;
      } else if (selectedInstType && !selectedInstCategory) {
        queryParams += `&type=${encodeURIComponent(selectedInstType)}`;
        description = `Get all ${selectedInstType} institutions`;
        dataAccess = `// Returns all ${selectedInstType} institutions in Kenya`;
      } else {
        description = "Get all institutions";
        dataAccess = "// Returns all educational institutions in Kenya";
      }
    }
    
    const fullUrl = `${BASE_URL}/${endpoint}?${queryParams}`;
    
    switch (selectedLangName) {
      case "JavaScript":
        return `// ${description}
fetch('${fullUrl}')
  .then(response => response.json())
  .then(data => {
    ${dataAccess}
    console.log(data);
  })
  .catch(error => console.error('Error:', error));`;

      case "Node.js":
        return `const https = require('https');

// ${description}
https.get('${fullUrl}', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    ${dataAccess.toLowerCase()}
    console.log(JSON.parse(data));
  });
}).on('error', (err) => {
  console.error('Error:', err);
});`;

      case "TypeScript":
        const typeInterface = dataType === "areas" 
          ? `interface KenyaAreas {
  [county: string]: {
    [constituency: string]: string[];
  };
}`
          : `interface Institution {
  Name: string;
  Category: string;
  "Institution Type": string;
  Location: string;
}`;
        
        return `${typeInterface}

// ${description}
fetch('${fullUrl}')
  .then(response => response.json() as Promise<${dataType === "areas" ? "KenyaAreas" : "Institution[]"}>)
  .then(data => {
    ${dataAccess}
    console.log(data);
  })
  .catch(error => console.error('Error:', error));`;

      case "Python":
        return `import requests

# ${description}
url = "${fullUrl}"
response = requests.get(url)

if response.status_code == 200:
    data = response.json()
    ${dataAccess.toLowerCase()}
    print(data)
else:
    print(f"Error: {response.status_code}")`;

      case "PHP":
        return `<?php
// ${description}
$url = "${fullUrl}";
$response = file_get_contents($url);
$data = json_decode($response, true);
${dataAccess.toLowerCase()}
print_r($data);
?>`;

      case "Java":
        return `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Main {
    public static void main(String[] args) throws Exception {
        // ${description}
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("${fullUrl}"))
                .GET()
                .build();
        
        HttpResponse<String> response = client.send(request, 
            HttpResponse.BodyHandlers.ofString());
        
        ${dataAccess.toLowerCase()}
        System.out.println(response.body());
    }
}`;

      case "C#":
        return `using System;
using System.Net.Http;
using System.Threading.Tasks;

class Program {
    static async Task Main() {
        // ${description}
        using HttpClient client = new HttpClient();
        string url = "${fullUrl}";
        
        HttpResponseMessage response = await client.GetAsync(url);
        if (response.IsSuccessStatusCode) {
            string content = await response.Content.ReadAsStringAsync();
            ${dataAccess.toLowerCase()}
            Console.WriteLine(content);
        }
    }
}`;

      case "Ruby":
        return `require 'net/http'
require 'json'

# ${description}
uri = URI("${fullUrl}")
response = Net::HTTP.get(uri)
data = JSON.parse(response)

${dataAccess.toLowerCase()}
puts data`;

      case "Go":
        return `package main

import (
    "encoding/json"
    "fmt"
    "io/ioutil"
    "net/http"
)

func main() {
    // ${description}
    url := "${fullUrl}"
    resp, err := http.Get(url)
    if err != nil {
        panic(err)
    }
    defer resp.Body.Close()
    
    body, _ := ioutil.ReadAll(resp.Body)
    var data map[string]interface{}
    json.Unmarshal(body, &data)
    
    ${dataAccess.toLowerCase()}
    fmt.Println(data)
}`;

      case "Rust":
        return `use serde_json::Value;
use reqwest;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // ${description}
    let url = "${fullUrl}";
    let response = reqwest::get(url).await?;
    let data: Value = response.json().await?;
    
    ${dataAccess.toLowerCase()}
    println!("{:#}", data);
    
    Ok(())
}`;

      default:
        return `// ${description}
// ${fullUrl}`;
    }
  };

  return (
    <main className="min-h-screen bg-white text-gray-800 font-sans text-sm leading-relaxed overflow-x-hidden">
      {/* Hero Section */}
      <section className="text-center py-12 md:py-20 px-4 bg-gradient-to-br from-indigo-50 to-blue-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto relative z-10"
        >
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full mb-6 shadow-sm">
            <Globe className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-medium text-indigo-800">v2.5.0 • Free API</span>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 text-indigo-900">
            Kenya Data API
          </h1>
          <p className="max-w-2xl mx-auto mb-8 text-gray-600 text-sm md:text-base">
            Structured access to Kenya&apos;s administrative areas ({areaStats.counties} counties, {areaStats.constituencies.toLocaleString()} constituencies, {areaStats.wards.toLocaleString()} wards) 
            and educational institutions ({institutionStats.total} universities and colleges). Developer-friendly and completely free.
          </p>
          
          {/* Data Type Switcher */}
          <div className="flex justify-center mb-8">
            <div className="bg-white p-1 rounded-full shadow-lg inline-flex">
              <button
                onClick={() => setDataType("areas")}
                className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all ${
                  dataType === "areas"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-gray-600 hover:text-indigo-600"
                }`}
              >
                <MapPin className="w-4 h-4" />
                Areas Data
              </button>
              <button
                onClick={() => setDataType("institutions")}
                className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium transition-all ${
                  dataType === "institutions"
                    ? "bg-emerald-600 text-white shadow-md"
                    : "text-gray-600 hover:text-emerald-600"
                }`}
              >
                <Building2 className="w-4 h-4" />
                Institutions Data
              </button>
            </div>
          </div>
          
          <div className="flex justify-center items-center gap-4 mb-6">
            <button
              onClick={handleCopy}
              className={`flex items-center gap-2 px-6 py-3 text-white rounded-full shadow-lg transition duration-300 text-sm font-medium cursor-pointer group ${
                dataType === "areas" ? "bg-indigo-600 hover:bg-indigo-700" : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              <Copy className="w-4 h-4 group-hover:scale-110 transition" />
              {apiKeyCopied ? "Copied! ✓" : `Copy ${dataType === "areas" ? "Areas" : "Institutions"} API Key`}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
        {dataType === "areas" ? (
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-indigo-700">{areaStats.counties}</div>
              <div className="text-xs text-gray-600">Counties</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-purple-700">{areaStats.constituencies.toLocaleString()}</div>
              <div className="text-xs text-gray-600">Constituencies</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{areaStats.wards.toLocaleString()}</div>
              <div className="text-xs text-gray-600">Wards</div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-indigo-700">{institutionStats.total}</div>
              <div className="text-xs text-gray-600">Total Institutions</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-purple-700">{institutionStats.universities}</div>
              <div className="text-xs text-gray-600">Universities</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{institutionStats.colleges}</div>
              <div className="text-xs text-gray-600">Colleges</div>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-amber-700">{institutionStats.public}</div>
              <div className="text-xs text-gray-600">Public</div>
            </div>
            <div className="bg-gradient-to-br from-cyan-50 to-teal-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-cyan-700">{institutionStats.private}</div>
              <div className="text-xs text-gray-600">Private</div>
            </div>
          </div>
        )}
      </section>

      {/* Try It Out Section - Interactive explorer */}
      <section className="max-w-5xl mx-auto py-10 md:py-16 px-4 sm:px-6">
        <motion.h2
          className="text-lg md:text-xl font-bold text-center mb-6 md:mb-8 flex items-center justify-center gap-2"
          style={{ color: dataType === "areas" ? "#4f46e5" : "#059669" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {dataType === "areas" ? (
            <>
              <Globe className="w-5 h-5" />
              Explore Kenya Areas
            </>
          ) : (
            <>
              <Building2 className="w-5 h-5" />
              Explore Kenya Institutions
            </>
          )}
        </motion.h2>
        
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          {dataType === "areas" ? (
            /* Areas Explorer */
            <div className="space-y-6">
              <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
                {/* County Dropdown */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    County
                    {selectedCounty && (
                      <span className="ml-auto text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                        {counties.length} available
                      </span>
                    )}
                  </label>
                  <select
                    value={selectedCounty}
                    onChange={(e) => setSelectedCounty(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition bg-white"
                  >
                    <option value="">Select a county...</option>
                    {counties.map((county) => (
                      <option key={county} value={county}>
                        {county} County
                      </option>
                    ))}
                  </select>
                  {selectedCounty && (
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      API: <code className="bg-gray-100 px-1 rounded">?county={encodeURIComponent(selectedCounty)}</code>
                    </p>
                  )}
                </div>

                {/* Constituency Dropdown */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    Constituency
                    {selectedCounty && constituencies.length > 0 && (
                      <span className="ml-auto text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                        {constituencies.length} available
                      </span>
                    )}
                  </label>
                  <select
                    value={selectedConstituency}
                    onChange={(e) => setSelectedConstituency(e.target.value)}
                    className={`w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition bg-white ${
                      !selectedCounty ? "opacity-50 cursor-not-allowed bg-gray-50" : ""
                    }`}
                    disabled={!selectedCounty}
                  >
                    <option value="">{selectedCounty ? "Select constituency..." : "Select a county first"}</option>
                    {constituencies.map((c) => (
                      <option key={c} value={c}>
                        {c} Constituency
                      </option>
                    ))}
                  </select>
                  {selectedCounty && selectedConstituency && (
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      API: <code className="bg-gray-100 px-1 rounded">?county={encodeURIComponent(selectedCounty)}&constituency={encodeURIComponent(selectedConstituency)}</code>
                    </p>
                  )}
                </div>

                {/* Ward Dropdown */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    Ward
                    {selectedConstituency && wards.length > 0 && (
                      <span className="ml-auto text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                        {wards.length} available
                      </span>
                    )}
                  </label>
                  <select
                    value={selectedWard}
                    onChange={(e) => setSelectedWard(e.target.value)}
                    className={`w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition bg-white ${
                      !selectedConstituency ? "opacity-50 cursor-not-allowed bg-gray-50" : ""
                    }`}
                    disabled={!selectedConstituency}
                  >
                    <option value="">{selectedConstituency ? "Select ward..." : "Select a constituency first"}</option>
                    {wards.map((w) => (
                      <option key={w} value={w}>
                        {w} Ward
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Preview of selected area */}
              {selectedCounty && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-indigo-600" />
                    Selected Area
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <p><span className="font-medium">County:</span> {selectedCounty}</p>
                    {selectedConstituency && <p><span className="font-medium">Constituency:</span> {selectedConstituency}</p>}
                    {selectedWard && <p><span className="font-medium">Ward:</span> {selectedWard}</p>}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Institutions Explorer */
            <div className="space-y-6">
              <div className="grid gap-4 sm:gap-6 md:grid-cols-4">
                {/* County Filter */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    County
                  </label>
                  <select
                    value={selectedInstCounty}
                    onChange={(e) => setSelectedInstCounty(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition bg-white"
                  >
                    <option value="">All Counties</option>
                    {institutionCounties.map((county) => (
                      <option key={county} value={county}>
                        {county}
                      </option>
                    ))}
                  </select>
                  {selectedInstCounty && (
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      API: <code className="bg-gray-100 px-1 rounded">?county={encodeURIComponent(selectedInstCounty)}</code>
                    </p>
                  )}
                </div>

                {/* Institution Type Filter */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <Filter className="w-4 h-4 text-emerald-600" />
                    Institution Type
                  </label>
                  <select
                    value={selectedInstType}
                    onChange={(e) => setSelectedInstType(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition bg-white"
                  >
                    <option value="">All Types</option>
                    <option value="Public">Public</option>
                    <option value="Private">Private</option>
                  </select>
                  {selectedInstType && (
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      API: <code className="bg-gray-100 px-1 rounded">?type={encodeURIComponent(selectedInstType)}</code>
                    </p>
                  )}
                </div>

                {/* Category Filter */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    Category
                  </label>
                  <select
                    value={selectedInstCategory}
                    onChange={(e) => setSelectedInstCategory(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition bg-white"
                  >
                    <option value="">All Categories</option>
                    <option value="University">Universities</option>
                    <option value="College">Colleges</option>
                  </select>
                  {selectedInstCategory && (
                    <p className="text-xs text-gray-500 mt-1 font-mono">
                      API: <code className="bg-gray-100 px-1 rounded">?category={encodeURIComponent(selectedInstCategory)}</code>
                    </p>
                  )}
                </div>

                {/* Results Count */}
                <div className="space-y-2">
                  <label className="block font-medium text-gray-700 flex items-center gap-1">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    Results
                  </label>
                  <div className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm bg-gray-50 flex items-center justify-between">
                    <span>{filteredInstitutions.length} institutions</span>
                    <span className="text-xs text-gray-500">
                      {filteredInstitutions.length === institutionStats.total ? "all" : "filtered"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Combined filters display */}
              {(selectedInstCounty || selectedInstType || selectedInstCategory) && (
                <div className="text-xs text-gray-500 mt-1 font-mono bg-gray-50 p-2 rounded">
                  <span className="font-medium text-gray-700">Current API:</span>{' '}
                  <code className="bg-gray-100 px-1 rounded">
                    ?{selectedInstCounty ? `county=${encodeURIComponent(selectedInstCounty)}` : ''}
                    {selectedInstCounty && (selectedInstType || selectedInstCategory) ? '&' : ''}
                    {selectedInstType ? `type=${encodeURIComponent(selectedInstType)}` : ''}
                    {selectedInstType && selectedInstCategory ? '&' : ''}
                    {selectedInstCategory ? `category=${encodeURIComponent(selectedInstCategory)}` : ''}
                  </code>
                </div>
              )}

              {/* Institutions Table with Pagination */}
              {filteredInstitutions.length > 0 && (
                <div className="mt-6 border-t border-gray-100 pt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    Institutions ({filteredInstitutions.length} total)
                  </h3>
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {getPaginatedInstitutions().map((inst, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-xs text-gray-900 font-medium">{inst.Name}</td>
                            <td className="px-4 py-3 text-xs">
                              <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                                {inst.Category}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs">
                              <span className={`px-2 py-1 rounded-full ${
                                inst["Institution Type"] === "Public" 
                                  ? "bg-green-100 text-green-700" 
                                  : "bg-purple-100 text-purple-700"
                              }`}>
                                {inst["Institution Type"]}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-gray-600">{inst.Location}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className={`flex items-center gap-1 px-3 py-1 rounded text-sm ${
                          currentPage === 1
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-emerald-600 hover:bg-emerald-50"
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </button>
                      <span className="text-xs text-gray-600">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className={`flex items-center gap-1 px-3 py-1 rounded text-sm ${
                          currentPage === totalPages
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-emerald-600 hover:bg-emerald-50"
                        }`}
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Documentation Section */}
      <section id="documentation" className="bg-gray-50 py-12 md:py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            className="text-lg md:text-xl font-bold text-center mb-6 md:mb-8 flex items-center justify-center gap-2"
            style={{ color: dataType === "areas" ? "#4f46e5" : "#059669" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Code className="w-5 h-5" />
            API Documentation
          </motion.h2>

          {/* Tab Navigation */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
            {[
              { id: "docs", label: "Documentation", icon: Code },
              { id: "examples", label: "Code Examples", icon: Globe },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-sm font-medium flex items-center gap-2 border-b-2 transition ${
                    activeTab === tab.id
                      ? dataType === "areas" 
                        ? "border-indigo-600 text-indigo-600"
                        : "border-emerald-600 text-emerald-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="bg-white shadow-md rounded-xl md:rounded-2xl p-4 md:p-6 text-sm">
            {activeTab === "docs" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-md md:text-lg font-semibold mb-3 text-gray-800 flex items-center gap-2">
                    <span className={`w-1 h-5 rounded-full ${
                      dataType === "areas" ? "bg-indigo-600" : "bg-emerald-600"
                    }`}></span>
                    Quick Start
                  </h3>
                  <p className="mb-4 text-gray-600 text-xs md:text-sm">
                    {dataType === "areas" 
                      ? "Access Kenya's administrative areas with a simple REST API. Use the public key below for all requests."
                      : "Access Kenya's educational institutions with a simple REST API. Use the public key below for all requests."}
                  </p>
                  <div className="bg-gray-100 rounded-lg p-4 font-mono text-sm flex items-center justify-between">
                    <span className={dataType === "areas" ? "text-indigo-600" : "text-emerald-600"}>
                      {getCurrentApiKey()}
                    </span>
                    <button
                      onClick={handleCopy}
                      className="text-gray-500 hover:text-gray-700 transition"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-md md:text-lg font-semibold mb-3 text-gray-800 flex items-center gap-2">
                    <span className={`w-1 h-5 rounded-full ${
                      dataType === "areas" ? "bg-indigo-600" : "bg-emerald-600"
                    }`}></span>
                    Base URL
                  </h3>
                  <pre className="bg-gray-900 text-green-300 rounded-lg p-3 overflow-x-auto text-xs">
                    {`${BASE_URL}/${dataType === "areas" ? "areas" : "institutions"}`}
                  </pre>
                </div>

                <div>
                  <h3 className="text-md md:text-lg font-semibold mb-3 text-gray-800 flex items-center gap-2">
                    <span className={`w-1 h-5 rounded-full ${
                      dataType === "areas" ? "bg-indigo-600" : "bg-emerald-600"
                    }`}></span>
                    {dataType === "areas" ? "Areas Endpoints" : "Institutions Endpoints"}
                  </h3>
                  <div className="space-y-4">
                    {dataType === "areas" ? (
                      <>
                        <div className="border-l-4 border-indigo-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Get All Counties</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/areas?apiKey={AREAS_API_KEY}
                          </code>
                          <p className="text-xs text-gray-600">Returns all 47 counties with their constituencies and wards.</p>
                        </div>
                        
                        <div className="border-l-4 border-indigo-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Get Constituencies in a County</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/areas?apiKey={AREAS_API_KEY}&county=Mombasa
                          </code>
                          <p className="text-xs text-gray-600">Returns all constituencies and wards in Mombasa county.</p>
                        </div>
                        
                        <div className="border-l-4 border-indigo-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Get Wards in a Constituency</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/areas?apiKey={AREAS_API_KEY}&county=Mombasa&constituency=Changamwe
                          </code>
                          <p className="text-xs text-gray-600">Returns all wards in Changamwe constituency, Mombasa county.</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="border-l-4 border-emerald-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Get All Institutions</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/institutions?apiKey={INSTITUTIONS_API_KEY}
                          </code>
                          <p className="text-xs text-gray-600">Returns all educational institutions in Kenya.</p>
                        </div>
                        
                        <div className="border-l-4 border-emerald-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Get All Counties</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/institutions?apiKey={INSTITUTIONS_API_KEY}&counties=all
                          </code>
                          <p className="text-xs text-gray-600">Returns list of all counties with institutions.</p>
                        </div>
                        
                        <div className="border-l-4 border-emerald-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Get Institutions by County</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/institutions?apiKey={INSTITUTIONS_API_KEY}&county=Nairobi
                          </code>
                          <p className="text-xs text-gray-600">Returns all institutions in Nairobi county.</p>
                        </div>
                        
                        <div className="border-l-4 border-emerald-600 pl-4">
                          <h4 className="font-medium text-gray-800 mb-1">Filter by Type and Category</h4>
                          <code className="bg-gray-100 px-2 py-1 rounded text-xs block mb-2 break-all">
                            GET {BASE_URL}/institutions?apiKey={INSTITUTIONS_API_KEY}&type=Public&category=University&county=Mombasa
                          </code>
                          <p className="text-xs text-gray-600">Returns public universities in Mombasa county.</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-md md:text-lg font-semibold mb-3 text-gray-800 flex items-center gap-2">
                    <span className={`w-1 h-5 rounded-full ${
                      dataType === "areas" ? "bg-indigo-600" : "bg-emerald-600"
                    }`}></span>
                    Example Response
                  </h3>
                  <pre className="bg-gray-900 text-green-300 rounded-lg p-3 overflow-x-auto text-xs">
                    {dataType === "areas" ? `{
  "Mombasa": {
    "Changamwe": ["Port Reitz", "Kipevu", "Airport", "Changamwe", "Chaani"],
    "Jomvu": ["Jomvu Kuu", "Miritini", "Mikindani"],
    "Kisauni": ["Mkomani", "Bamburi", "Mtopanga", "Magogoni", "Shanzu"],
    "Likoni": ["Mtongwe", "Shika adabu", "Bofu", "Likoni", "Timbwani"],
    "Mvita": ["Mji wa Kale", "Tudor", "Majengo", "Tononoka", "Ganjoni"]
  }
}` : `[
  {
    "Name": "UNIVERSITY OF NAIROBI",
    "Category": "University",
    "Institution Type": "Public",
    "Location": "NAIROBI COUNTY"
  },
  {
    "Name": "KENYATTA UNIVERSITY",
    "Category": "University",
    "Institution Type": "Public",
    "Location": "NAIROBI COUNTY"
  },
  {
    "Name": "STRATHMORE UNIVERSITY",
    "Category": "University",
    "Institution Type": "Private",
    "Location": "NAIROBI COUNTY"
  }
]`}
                  </pre>
                </div>
              </motion.div>
            )}

            {activeTab === "examples" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-md md:text-lg font-semibold text-gray-800">
                    Code Examples
                  </h3>
                  <p className="text-xs text-gray-500">
                    {dataType === "areas" ? (
                      <>
                        {!selectedCounty && "Showing: Get all counties"}
                        {selectedCounty && !selectedConstituency && `Showing: Get constituencies in ${selectedCounty}`}
                        {selectedCounty && selectedConstituency && `Showing: Get wards in ${selectedConstituency}`}
                      </>
                    ) : (
                      <>
                        {!selectedInstCounty && !selectedInstType && !selectedInstCategory && "Showing: Get all institutions"}
                        {selectedInstCounty && !selectedInstType && !selectedInstCategory && `Showing: Get institutions in ${selectedInstCounty}`}
                        {selectedInstCounty && selectedInstType && !selectedInstCategory && `Showing: Get ${selectedInstType} institutions in ${selectedInstCounty}`}
                        {selectedInstCounty && selectedInstType && selectedInstCategory && `Showing: Get ${selectedInstType} ${selectedInstCategory}s in ${selectedInstCounty}`}
                        {selectedInstCategory && !selectedInstType && `Showing: Get all ${selectedInstCategory}s`}
                        {selectedInstType && !selectedInstCategory && `Showing: Get all ${selectedInstType} institutions`}
                      </>
                    )}
                  </p>
                </div>

                {/* Language Selector */}
                <div className="flex flex-wrap gap-2 mb-4 overflow-x-auto py-2">
                  {languages.map((lang) => (
                    <button
                      key={lang.name}
                      onClick={() => setSelectedLanguage(lang.name)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition whitespace-nowrap flex items-center gap-1.5 ${
                        selectedLanguage === lang.name
                          ? dataType === "areas"
                            ? "bg-indigo-600 text-white shadow-md"
                            : "bg-emerald-600 text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      <Image 
                        src={lang.icon} 
                        alt={lang.name} 
                        width={16} 
                        height={16} 
                        className="w-4 h-4"
                        unoptimized
                      />
                      {lang.name}
                    </button>
                  ))}
                </div>

                {/* Code Display */}
                <div className="bg-gray-900 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
                    <span className="text-xs text-gray-400">
                      {selectedLanguage} Example
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(getCodeSnippet());
                      }}
                      className="text-xs text-gray-400 hover:text-white transition flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                  <pre className="p-4 text-green-300 text-xs overflow-x-auto max-h-96 font-mono leading-relaxed">
                    {getCodeSnippet()}
                  </pre>
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  💡 Tip: Select different options above to see how the API calls change
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-100 py-6 px-4 text-center text-gray-600 text-xs">
        <div className="max-w-5xl mx-auto">
          <p>© {new Date().getFullYear()} Kenya Data API. Created by <a href="https://josephmuindi.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Joseph Muindi</a></p>
          <p className="mt-2 text-gray-500">
            Data includes {areaStats.counties} counties, {areaStats.constituencies.toLocaleString()} constituencies, {areaStats.wards.toLocaleString()} wards and {institutionStats.total} institutions • Free for everyone
          </p>
        </div>
      </footer>

      {/* WhatsApp Widget */}
      {showWhatsApp && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ 
            type: "spring",
            stiffness: 260,
            damping: 20,
            delay: 1 
          }}
          className="fixed bottom-6 right-6 z-50"
        >
          <div className="relative">
            {!isWhatsAppExpanded ? (
              <motion.button
                onClick={() => setIsWhatsAppExpanded(true)}
                className="bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 p-4 flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <MessageCircle className="w-6 h-6" />
              </motion.button>
            ) : (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-green-500 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden w-80"
              >
                <div className="flex items-center justify-between p-4 border-b border-green-400">
                  <div className="flex items-center gap-3">
                    <div className="bg-white rounded-full p-2">
                      <MessageCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">Joseph Muindi</h3>
                      <p className="text-xs text-green-100">Typically replies within minutes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsWhatsAppExpanded(false)}
                    className="hover:bg-green-600 rounded-lg p-1 transition-colors text-white"
                    aria-label="Collapse"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                
                <div className="p-4 bg-gray-50">
                  <div className="flex justify-start mb-4">
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 text-blue-600 font-medium text-sm">
                      Hello, How can I help you today?
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-white border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your message..."
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-700"
                      value={userMessage}
                      onChange={(e) => setUserMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && userMessage.trim()) {
                          const whatsappUrl = `https://wa.me/254115783375?text=${encodeURIComponent(userMessage)}`;
                          window.open(whatsappUrl, '_blank');
                          setUserMessage('');
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        if (userMessage.trim()) {
                          const whatsappUrl = `https://wa.me/254115783375?text=${encodeURIComponent(userMessage)}`;
                          window.open(whatsappUrl, '_blank');
                          setUserMessage('');
                        }
                      }}
                      className="bg-green-500 hover:bg-green-600 text-white rounded-lg px-4 py-2 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Your message will be sent via WhatsApp
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {!showWhatsApp && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => {
            setShowWhatsApp(true);
            setIsWhatsAppExpanded(false);
          }}
          className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 px-4 py-3 z-50 flex items-center gap-3"
          aria-label="Open support chat"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="font-medium">Need help?</span>
        </motion.button>
      )}

      <style jsx>{`
        .bg-grid-pattern {
          background-image: 
            linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px);
          background-size: 30px 30px;
        }
      `}</style>
    </main>
  );
}