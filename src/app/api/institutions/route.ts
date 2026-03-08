import { NextResponse } from 'next/server';
import institutionsData from '../../../../public/data/institutions.json';

// Define types for the JSON structure
interface Institution {
  Name: string;
  Category: string;
  "Institution Type": string;
  Location: string;
}

// Public API key
const PUBLIC_API_KEY = 'keypubinsti1569ftyf555cfcfj88';

// GET handler for the API
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const apiKey = searchParams.get('apiKey');
  const county = searchParams.get('county');
  const type = searchParams.get('type');
  const category = searchParams.get('category');

  // Validate API key
  if (apiKey !== PUBLIC_API_KEY) {
    return NextResponse.json(
      { error: 'Invalid API key' },
      { status: 401 }
    );
  }

  const data: Institution[] = institutionsData;

  // If no parameters, return full data
  if (!county && !type && !category) {
    return NextResponse.json(data, { status: 200 });
  }

  // Get all counties (unique locations)
  if (searchParams.get('counties') === 'all') {
    const counties = [...new Set(data.map(item => item.Location))].sort();
    return NextResponse.json(counties, { status: 200 });
  }

  // Filter institutions
  let filteredData = [...data];

  // Filter by county
  if (county) {
    filteredData = filteredData.filter(item => 
      item.Location.toLowerCase() === county.toLowerCase() ||
      item.Location.toLowerCase().includes(county.toLowerCase().replace('county', '').trim())
    );
    
    if (filteredData.length === 0) {
      return NextResponse.json(
        { error: 'County not found or no institutions in this county' },
        { status: 404 }
      );
    }
  }

  // Filter by institution type (Public/Private)
  if (type) {
    const typeLower = type.toLowerCase();
    filteredData = filteredData.filter(item => 
      item["Institution Type"].toLowerCase() === typeLower
    );
    
    if (filteredData.length === 0) {
      return NextResponse.json(
        { error: 'No institutions found with the specified type' },
        { status: 404 }
      );
    }
  }

  // Filter by category (University/College)
  if (category) {
    const categoryLower = category.toLowerCase();
    filteredData = filteredData.filter(item => 
      item.Category.toLowerCase() === categoryLower ||
      item.Category.toLowerCase().includes(categoryLower)
    );
    
    if (filteredData.length === 0) {
      return NextResponse.json(
        { error: 'No institutions found with the specified category' },
        { status: 404 }
      );
    }
  }

  return NextResponse.json(filteredData, { status: 200 });
}

// OPTIONS handler for CORS preflight
export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
}