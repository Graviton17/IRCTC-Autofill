// Station data for autocomplete functionality
// This contains a comprehensive list of Indian railway stations

export interface StationSearchResult {
  code: string
  name: string
  state: string
  zone: string
  matches: string[] // Array of matched terms for highlighting
}

// Popular stations for quick access
export const POPULAR_STATIONS = [
  { code: "NDLS", name: "New Delhi", state: "Delhi", zone: "NR" },
  { code: "BCT", name: "Mumbai Central", state: "Maharashtra", zone: "WR" },
  { code: "HWH", name: "Howrah Junction", state: "West Bengal", zone: "ER" },
  { code: "MAS", name: "Chennai Central", state: "Tamil Nadu", zone: "SR" },
  {
    code: "SBC",
    name: "Bangalore City Junction",
    state: "Karnataka",
    zone: "SWR"
  },
  { code: "HYB", name: "Hyderabad Deccan", state: "Telangana", zone: "SCR" },
  { code: "PUNE", name: "Pune Junction", state: "Maharashtra", zone: "CR" },
  { code: "JP", name: "Jaipur Junction", state: "Rajasthan", zone: "NWR" },
  {
    code: "LKO",
    name: "Lucknow Charbagh",
    state: "Uttar Pradesh",
    zone: "NER"
  },
  { code: "KOAA", name: "Kolkata", state: "West Bengal", zone: "ER" },
  { code: "BBS", name: "Bhubaneswar", state: "Odisha", zone: "ECoR" },
  {
    code: "TVC",
    name: "Thiruvananthapuram Central",
    state: "Kerala",
    zone: "SR"
  },
  { code: "GHY", name: "Guwahati", state: "Assam", zone: "NFR" },
  { code: "CSMT", name: "Mumbai CST", state: "Maharashtra", zone: "CR" },
  { code: "ADI", name: "Ahmedabad Junction", state: "Gujarat", zone: "WR" }
] as const

// Major railway zones
export const RAILWAY_ZONES = [
  { code: "CR", name: "Central Railway" },
  { code: "ER", name: "Eastern Railway" },
  { code: "ECoR", name: "East Coast Railway" },
  { code: "ECR", name: "East Central Railway" },
  { code: "NR", name: "Northern Railway" },
  { code: "NCR", name: "North Central Railway" },
  { code: "NER", name: "North Eastern Railway" },
  { code: "NFR", name: "Northeast Frontier Railway" },
  { code: "NWR", name: "North Western Railway" },
  { code: "SR", name: "Southern Railway" },
  { code: "SCR", name: "South Central Railway" },
  { code: "SECR", name: "South East Central Railway" },
  { code: "SER", name: "South Eastern Railway" },
  { code: "SWR", name: "South Western Railway" },
  { code: "WR", name: "Western Railway" },
  { code: "WCR", name: "West Central Railway" }
] as const

// Function to search stations
export interface StationSearchOptions {
  query: string
  maxResults?: number
  includeCode?: boolean
  includeName?: boolean
  includeState?: boolean
}

// Station search cache type
export interface StationCache {
  [query: string]: StationSearchResult[]
}
