// Lucknow micro-market dataset used by the recommendation model.
//
// IMPORTANT: All rents and index scores below are INDICATIVE STARTING VALUES
// for demonstration. They are not survey data. The consultant should replace
// them with the firm's own on-ground numbers (recent deals, footfall counts,
// broker quotes) before using results with clients. Edit this file only —
// the model picks up the new values automatically.
//
// Index scores are on a 0–10 scale:
//   footfall            pedestrian + vehicle traffic past typical frontage
//   affluence           spending power of the surrounding catchment
//   residential         density of households within ~3 km (family catchment)
//   connectivity        metro / arterial road / highway access
//   commercialMaturity  how established the area is as a shopping/office hub
//   competition         saturation of similar businesses (higher = more crowded)
//   growth              expected appreciation / new development pipeline
//   parking             ease of parking and large-format access (trucks, cars)
//   largeFormat         availability of 15k+ sq ft plots / big-box spaces
//
// Rents are ₹ per sq ft per month (carpet/chargeable, approximate mid-points).

export type Locality = {
  id: string;
  name: string;
  zone: "Central" | "East" | "North" | "South" | "West" | "Outer";
  description: string;
  landmarks: string[];
  rent: { retail: number; office: number; warehouse: number };
  footfall: number;
  affluence: number;
  residential: number;
  connectivity: number;
  commercialMaturity: number;
  competition: number;
  growth: number;
  parking: number;
  largeFormat: number;
  tags: string[];
};

export const LOCALITIES: Locality[] = [
  {
    id: "hazratganj",
    name: "Hazratganj",
    zone: "Central",
    description:
      "Lucknow's heritage high street and premium retail core with strong brand presence and evening footfall.",
    landmarks: ["Sahu Cinema", "GPO", "Hazratganj Metro"],
    rent: { retail: 220, office: 95, warehouse: 0 },
    footfall: 9.5, affluence: 8.5, residential: 5, connectivity: 9, commercialMaturity: 10,
    competition: 9, growth: 5, parking: 3, largeFormat: 1,
    tags: ["premium", "high street", "brand", "metro", "heritage", "tourist", "showroom", "flagship"],
  },
  {
    id: "gomti-nagar",
    name: "Gomti Nagar (Vipin / Vibhuti / Vineet Khand)",
    zone: "East",
    description:
      "Affluent planned township with malls, corporate offices and dense upper-middle-class housing.",
    landmarks: ["Phoenix Palassio (nearby)", "Riverside Mall", "Vibhuti Khand offices"],
    rent: { retail: 150, office: 80, warehouse: 0 },
    footfall: 8.5, affluence: 9, residential: 8, connectivity: 8, commercialMaturity: 9,
    competition: 8, growth: 7, parking: 6, largeFormat: 4,
    tags: ["affluent", "corporate", "mall", "office", "cafe", "restaurant", "premium", "family", "it"],
  },
  {
    id: "gomti-nagar-ext",
    name: "Gomti Nagar Extension",
    zone: "East",
    description:
      "Fast-growing residential belt with new group housing, wide roads and large available land parcels.",
    landmarks: ["Ekana Stadium", "Shaheed Path", "Lulu Mall (nearby)"],
    rent: { retail: 85, office: 55, warehouse: 25 },
    footfall: 6.5, affluence: 8, residential: 8, connectivity: 7.5, commercialMaturity: 6,
    competition: 5, growth: 9.5, parking: 8.5, largeFormat: 8,
    tags: ["growth", "new", "family", "apartments", "large format", "supermarket", "hypermarket", "parking"],
  },
  {
    id: "shaheed-path",
    name: "Shaheed Path / Sushant Golf City",
    zone: "South",
    description:
      "Expressway-style arterial corridor linking Kanpur Road to Faizabad Road with mega-malls and townships.",
    landmarks: ["Lulu Mall", "Sushant Golf City", "Amar Shaheed Path"],
    rent: { retail: 95, office: 60, warehouse: 30 },
    footfall: 7, affluence: 7.5, residential: 6.5, connectivity: 9, commercialMaturity: 6.5,
    competition: 5, growth: 9, parking: 9, largeFormat: 9,
    tags: ["highway", "mall", "large format", "hypermarket", "showroom", "auto", "parking", "growth"],
  },
  {
    id: "indira-nagar",
    name: "Indira Nagar",
    zone: "East",
    description:
      "Large, dense middle-class residential area with busy neighbourhood markets and Munshi Pulia metro.",
    landmarks: ["Munshi Pulia", "Bhoothnath Market", "Indira Nagar Metro"],
    rent: { retail: 100, office: 50, warehouse: 0 },
    footfall: 8, affluence: 6.5, residential: 9.5, connectivity: 8, commercialMaturity: 7.5,
    competition: 7, growth: 6, parking: 4.5, largeFormat: 4,
    tags: ["family", "residential", "middle class", "metro", "supermarket", "grocery", "pharmacy", "coaching"],
  },
  {
    id: "aliganj",
    name: "Aliganj",
    zone: "North",
    description:
      "Established residential & education hub in north Lucknow with steady family footfall.",
    landmarks: ["Kapoorthala crossing", "Puraniya", "Aliganj market"],
    rent: { retail: 95, office: 50, warehouse: 0 },
    footfall: 7.5, affluence: 6.5, residential: 9, connectivity: 7, commercialMaturity: 7,
    competition: 6.5, growth: 5.5, parking: 5, largeFormat: 3.5,
    tags: ["family", "residential", "education", "coaching", "clinic", "supermarket", "grocery"],
  },
  {
    id: "kapoorthala",
    name: "Kapoorthala",
    zone: "North",
    description:
      "North Lucknow's commercial node with banks, showrooms and offices around the main crossing.",
    landmarks: ["Kapoorthala Complex", "Kapoorthala Metro (nearby)"],
    rent: { retail: 120, office: 60, warehouse: 0 },
    footfall: 8, affluence: 7, residential: 7.5, connectivity: 8, commercialMaturity: 8,
    competition: 7.5, growth: 5, parking: 4, largeFormat: 2.5,
    tags: ["commercial", "bank", "showroom", "office", "metro", "electronics"],
  },
  {
    id: "mahanagar",
    name: "Mahanagar",
    zone: "North",
    description:
      "Upscale older residential colony with hospitals, boutiques and a loyal affluent catchment.",
    landmarks: ["Mahanagar Market", "Badshah Nagar Metro (nearby)", "Hospitals cluster"],
    rent: { retail: 105, office: 55, warehouse: 0 },
    footfall: 7, affluence: 7.5, residential: 8, connectivity: 7.5, commercialMaturity: 7.5,
    competition: 6, growth: 5, parking: 5, largeFormat: 2.5,
    tags: ["affluent", "clinic", "hospital", "pharmacy", "boutique", "salon", "family"],
  },
  {
    id: "aminabad",
    name: "Aminabad",
    zone: "Central",
    description:
      "Dense traditional wholesale & retail bazaar — very high footfall, congested access, value-driven shoppers.",
    landmarks: ["Aminabad Market", "Naya Gaon"],
    rent: { retail: 160, office: 45, warehouse: 0 },
    footfall: 10, affluence: 5, residential: 7, connectivity: 6, commercialMaturity: 9,
    competition: 9.5, growth: 3, parking: 1.5, largeFormat: 0.5,
    tags: ["wholesale", "bazaar", "value", "apparel", "jewellery", "traditional", "high footfall"],
  },
  {
    id: "alambagh",
    name: "Alambagh",
    zone: "South",
    description:
      "South Lucknow commercial hub on Kanpur Road with bus terminal, metro and dense mixed catchment.",
    landmarks: ["Alambagh Bus Terminal", "Alambagh Metro", "Kanpur Road"],
    rent: { retail: 95, office: 45, warehouse: 20 },
    footfall: 8.5, affluence: 6, residential: 8.5, connectivity: 9, commercialMaturity: 7.5,
    competition: 7, growth: 6, parking: 4.5, largeFormat: 4,
    tags: ["metro", "transit", "middle class", "supermarket", "apparel", "family", "value"],
  },
  {
    id: "ashiyana",
    name: "Ashiyana / LDA Colony",
    zone: "South",
    description:
      "Large planned residential colonies off Kanpur Road with growing neighbourhood retail.",
    landmarks: ["Ashiyana crossing", "LDA Colony Kanpur Road"],
    rent: { retail: 75, office: 40, warehouse: 0 },
    footfall: 6.5, affluence: 6.5, residential: 9, connectivity: 7, commercialMaturity: 6,
    competition: 5, growth: 6.5, parking: 6, largeFormat: 5,
    tags: ["family", "residential", "supermarket", "grocery", "gym", "school", "value"],
  },
  {
    id: "charbagh",
    name: "Charbagh",
    zone: "Central",
    description:
      "Railway station precinct with heavy transit footfall, hotels and quick-service food demand.",
    landmarks: ["Charbagh Railway Station", "Charbagh Metro"],
    rent: { retail: 110, office: 45, warehouse: 0 },
    footfall: 9, affluence: 5, residential: 5.5, connectivity: 10, commercialMaturity: 7,
    competition: 7.5, growth: 4.5, parking: 2.5, largeFormat: 1.5,
    tags: ["transit", "railway", "hotel", "qsr", "restaurant", "travel", "metro"],
  },
  {
    id: "jankipuram",
    name: "Jankipuram",
    zone: "North",
    description:
      "Large, still-expanding residential township in north Lucknow; good value with improving retail.",
    landmarks: ["Jankipuram Extension", "Engineering College crossing (nearby)"],
    rent: { retail: 65, office: 35, warehouse: 20 },
    footfall: 6.5, affluence: 5.5, residential: 9, connectivity: 6.5, commercialMaturity: 5.5,
    competition: 4.5, growth: 7.5, parking: 6.5, largeFormat: 6,
    tags: ["family", "residential", "value", "growth", "supermarket", "grocery", "coaching"],
  },
  {
    id: "rajajipuram",
    name: "Rajajipuram",
    zone: "West",
    description:
      "Dense west-Lucknow residential area with strong local markets and price-conscious families.",
    landmarks: ["Rajajipuram market", "Talkatora Road"],
    rent: { retail: 70, office: 35, warehouse: 0 },
    footfall: 7, affluence: 5, residential: 9, connectivity: 6.5, commercialMaturity: 6.5,
    competition: 6, growth: 5, parking: 4, largeFormat: 3,
    tags: ["family", "residential", "value", "grocery", "supermarket", "pharmacy"],
  },
  {
    id: "faizabad-road",
    name: "Faizabad Road / Chinhat",
    zone: "East",
    description:
      "Eastern arterial towards Ayodhya highway with institutional campuses, new housing and big land parcels.",
    landmarks: ["Chinhat", "Matiyari", "Faizabad Road"],
    rent: { retail: 60, office: 40, warehouse: 22 },
    footfall: 6, affluence: 6, residential: 7, connectivity: 8, commercialMaturity: 5,
    competition: 4, growth: 8.5, parking: 8.5, largeFormat: 8.5,
    tags: ["highway", "large format", "hypermarket", "showroom", "auto", "warehouse", "growth", "students"],
  },
  {
    id: "raebareli-road",
    name: "Raebareli Road / Telibagh",
    zone: "South",
    description:
      "Southern growth corridor near SGPGI with hospitals, new colonies and affordable land.",
    landmarks: ["SGPGI", "Telibagh", "Vrindavan Yojna"],
    rent: { retail: 55, office: 35, warehouse: 18 },
    footfall: 5.5, affluence: 5.5, residential: 7, connectivity: 7, commercialMaturity: 4.5,
    competition: 3.5, growth: 8, parking: 8, largeFormat: 7.5,
    tags: ["growth", "hospital", "pharmacy", "clinic", "large format", "value", "warehouse"],
  },
  {
    id: "sitapur-road",
    name: "Sitapur Road / Kursi Road",
    zone: "Outer",
    description:
      "Northern highway belt with logistics, wholesale mandis and emerging residential projects.",
    landmarks: ["Sitapur Road mandi", "IIM Road (nearby)", "Kursi Road"],
    rent: { retail: 45, office: 30, warehouse: 16 },
    footfall: 5, affluence: 4.5, residential: 6, connectivity: 7.5, commercialMaturity: 4,
    competition: 3, growth: 7.5, parking: 8.5, largeFormat: 9,
    tags: ["highway", "warehouse", "logistics", "wholesale", "value", "large format"],
  },
  {
    id: "transport-nagar",
    name: "Transport Nagar / Amausi (Kanpur Road)",
    zone: "Outer",
    description:
      "Logistics & warehousing belt near the airport and Kanpur highway — built for trucks, not shoppers.",
    landmarks: ["Transport Nagar", "Amausi Airport", "Kanpur Highway"],
    rent: { retail: 40, office: 30, warehouse: 20 },
    footfall: 4, affluence: 4, residential: 4, connectivity: 9, commercialMaturity: 5,
    competition: 4, growth: 6.5, parking: 9.5, largeFormat: 9.5,
    tags: ["warehouse", "logistics", "airport", "highway", "industrial", "distribution"],
  },
  {
    id: "nishatganj",
    name: "Nishatganj / Paper Mill Colony",
    zone: "Central",
    description:
      "Central mixed-use belt between Hazratganj and Mahanagar with offices, showrooms and older housing.",
    landmarks: ["Nishatganj bridge", "Paper Mill Colony"],
    rent: { retail: 100, office: 55, warehouse: 0 },
    footfall: 7, affluence: 6.5, residential: 7, connectivity: 7.5, commercialMaturity: 7,
    competition: 6, growth: 5, parking: 4, largeFormat: 2.5,
    tags: ["central", "office", "showroom", "clinic", "mixed use"],
  },
  {
    id: "vrindavan-yojna",
    name: "Vrindavan Yojna",
    zone: "South",
    description:
      "Large LDA township near Shaheed Path with new housing societies and planned commercial plots.",
    landmarks: ["Vrindavan Yojna Sector 6/9", "Shaheed Path"],
    rent: { retail: 60, office: 38, warehouse: 18 },
    footfall: 5.5, affluence: 6.5, residential: 7.5, connectivity: 7.5, commercialMaturity: 4.5,
    competition: 3.5, growth: 8.5, parking: 8, largeFormat: 7.5,
    tags: ["growth", "family", "township", "supermarket", "large format", "parking"],
  },
];
