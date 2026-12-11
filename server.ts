import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

// Initialize Supabase Client (uses process.env values, falling back to user's provided credentials)
const supabaseUrl = process.env.SUPABASE_URL || "https://bbdxkbmknadcuzzzkkwo.supabase.co";
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "sb_publishable_zOUCsV5OGOjFfeEGGL3z5g_2u6klxU8";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper function to call Gemini API with retry and model fallback logic
async function generateContentWithRetry(parameters: {
  contents: any;
  config?: any;
}) {
  const modelsToTry = [
    "gemini-3.7-flash",
    "gemini-3.5-flash",
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite"
  ];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: parameters.contents,
          config: parameters.config,
        });
        return response;
      } catch (error: any) {
        lastError = error;
        
        // Quietly identify if error is transient
        const isTransient = 
          error.status === "UNAVAILABLE" || 
          error.code === 503 || 
          (error.status && String(error.status).includes("503")) ||
          (error.message && error.message.includes("503")) ||
          (error.message && error.message.includes("demand"));

        if (isTransient && attempt < 2) {
          const delay = 300 * attempt;
          await new Promise((resolve) => setTimeout(resolve, delay));
        } else {
          break;
        }
      }
    }
  }

  console.error("Gemini invocation completed with final failure:", lastError?.message || lastError);
  throw lastError || new Error("Gemini generation failed after retries and fallbacks");
}

// Setup File-Based Simple Database (db.json)
const DB_PATH = path.join(process.cwd(), "db.json");

interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string; // for simple mock authentication
}

interface Activity {
  time: string;
  activityName: string;
  description: string;
  cost: number;
  location?: string;
}

interface DayPlan {
  dayNumber: number;
  theme: string;
  activities: Activity[];
}

interface Itinerary {
  id: string;
  userId: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: string;
  interests: string[];
  travelStyle: string;
  days: DayPlan[];
  totalEstimatedCost: number;
  createdAt: string;
}

interface Booking {
  id: string;
  userId: string;
  type: "flight" | "hotel" | "package";
  title: string;
  destination: string;
  details: any;
  price: number;
  bookingDate: string;
  status: "confirmed" | "pending" | "cancelled";
}

interface DB {
  users: User[];
  itineraries: Itinerary[];
  bookings: Booking[];
}

function loadDB(): DB {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error loading DB, resetting:", error);
  }
  const defaultDB: DB = { users: [], itineraries: [], bookings: [] };
  saveDB(defaultDB);
  return defaultDB;
}

function saveDB(db: DB) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Error saving DB:", error);
  }
}

// Ensure DB is initialized
loadDB();

// --- API ROUTES ---

// 1. AUTHENTICATION ENDPOINTS
app.post("/api/auth/register", (req, res) => {
  const { email, name, password } = req.body;
  if (!email || !name || !password) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const db = loadDB();
  const exists = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const newUser: User = {
    id: "user_" + Math.random().toString(36).substr(2, 9),
    email,
    name,
    passwordHash: password, // simple storage for mock purposes
  };

  db.users.push(newUser);
  saveDB(db);

  const { passwordHash, ...userResponse } = newUser;
  res.json({ success: true, user: userResponse });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }

  const db = loadDB();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const { passwordHash, ...userResponse } = user;
  res.json({ success: true, user: userResponse });
});

// 2. SEARCH & BROWSE DATA (Premium mock listings for Flights, Hotels, and Packages)
const FLIGHT_LISTINGS = [
  {
    id: "f1",
    airline: "Emirates",
    logo: "🇦🇪",
    flightNumber: "EK-201",
    from: "JFK",
    to: "DXB",
    departureTime: "11:20 PM",
    arrivalTime: "7:45 PM",
    duration: "12h 25m",
    price: 1250,
    class: "Business",
    rating: 4.9,
    stops: "Direct",
  },
  {
    id: "f2",
    airline: "Singapore Airlines",
    logo: "🇸🇬",
    flightNumber: "SQ-21",
    from: "LAX",
    to: "SIN",
    departureTime: "1:15 PM",
    arrivalTime: "8:30 PM",
    duration: "15h 15m",
    price: 1890,
    class: "Premium Economy",
    rating: 4.8,
    stops: "Direct",
  },
  {
    id: "f3",
    airline: "British Airways",
    logo: "🇬🇧",
    flightNumber: "BA-112",
    from: "JFK",
    to: "LHR",
    departureTime: "6:30 PM",
    arrivalTime: "6:20 AM",
    duration: "6h 50m",
    price: 680,
    class: "Economy",
    rating: 4.4,
    stops: "Direct",
  },
  {
    id: "f4",
    airline: "Air France",
    logo: "🇫🇷",
    flightNumber: "AF-015",
    from: "MIA",
    to: "CDG",
    departureTime: "8:10 PM",
    arrivalTime: "11:15 AM",
    duration: "8h 05m",
    price: 920,
    class: "Business",
    rating: 4.6,
    stops: "1 Stop",
  },
  {
    id: "f5",
    airline: "Japan Airlines",
    logo: "🇯🇵",
    flightNumber: "JL-005",
    from: "SFO",
    to: "HND",
    departureTime: "12:45 PM",
    arrivalTime: "3:55 PM",
    duration: "11h 10m",
    price: 1450,
    class: "Premium Economy",
    rating: 4.9,
    stops: "Direct",
  },
  {
    id: "f6",
    airline: "Air India",
    logo: "🇮🇳",
    flightNumber: "AI-101",
    from: "DEL",
    to: "JFK",
    departureTime: "02:20 AM",
    arrivalTime: "07:30 AM",
    duration: "15h 40m",
    price: 1100,
    class: "First Class",
    rating: 4.7,
    stops: "Direct",
  },
  {
    id: "f7",
    airline: "Vistara",
    logo: "🇮🇳",
    flightNumber: "UK-955",
    from: "AMD",
    to: "DEL",
    departureTime: "08:30 AM",
    arrivalTime: "10:15 AM",
    duration: "1h 45m",
    price: 85,
    class: "Business",
    rating: 4.8,
    stops: "Direct",
  },
  {
    id: "f8",
    airline: "IndiGo",
    logo: "🇮🇳",
    flightNumber: "6E-2034",
    from: "AMD",
    to: "BOM",
    departureTime: "06:10 PM",
    arrivalTime: "07:25 PM",
    duration: "1h 15m",
    price: 65,
    class: "Economy",
    rating: 4.5,
    stops: "Direct",
  },
  {
    id: "f9",
    airline: "Air India",
    logo: "🇮🇳",
    flightNumber: "AI-131",
    from: "BOM",
    to: "LHR",
    departureTime: "06:30 AM",
    arrivalTime: "11:30 AM",
    duration: "9h 30m",
    price: 950,
    class: "Business",
    rating: 4.6,
    stops: "Direct",
  },
  {
    id: "f10",
    airline: "Vistara",
    logo: "🇮🇳",
    flightNumber: "UK-812",
    from: "DEL",
    to: "BLR",
    departureTime: "10:45 AM",
    arrivalTime: "01:30 PM",
    duration: "2h 45m",
    price: 130,
    class: "Premium Economy",
    rating: 4.8,
    stops: "Direct",
  },
  {
    id: "f11",
    airline: "Emirates",
    logo: "🇦🇪",
    flightNumber: "EK-501",
    from: "BOM",
    to: "DXB",
    departureTime: "04:30 AM",
    arrivalTime: "06:15 AM",
    duration: "3h 15m",
    price: 320,
    class: "Economy",
    rating: 4.9,
    stops: "Direct",
  },
  {
    id: "f12",
    airline: "Singapore Airlines",
    logo: "🇸🇬",
    flightNumber: "SQ-421",
    from: "BOM",
    to: "SIN",
    departureTime: "11:45 AM",
    arrivalTime: "07:50 PM",
    duration: "5h 35m",
    price: 720,
    class: "Business",
    rating: 4.9,
    stops: "Direct",
  }
];

const HOTEL_LISTINGS = [
  {
    id: "h1",
    name: "Aman Tokyo",
    location: "Tokyo, Japan",
    rating: 4.9,
    reviews: 184,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    price: 1100,
    amenities: ["Spa", "Infinity Pool", "Fine Dining", "Gym", "Butler Service"],
    description: "A sanctuary at the top of the Otemachi Tower, blending urban grandeur with traditional Japanese design.",
  },
  {
    id: "h2",
    name: "Villa d'Este",
    location: "Lake Como, Italy",
    rating: 4.9,
    reviews: 312,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    price: 950,
    amenities: ["Lake View", "Floating Pool", "Tennis Courts", "Botanical Gardens"],
    description: "A legendary 16th-century princely residence set among 25 acres of lush Renaissance gardens on Lake Como.",
  },
  {
    id: "h3",
    name: "The Ritz-Carlton, Kyoto",
    location: "Kyoto, Japan",
    rating: 4.8,
    reviews: 245,
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    price: 780,
    amenities: ["Riverfront View", "Michelin Dining", "Luxury Spa", "Zen Garden"],
    description: "Quiet luxury on the banks of the Kamogawa River, steps from Kyoto's historic geisha districts.",
  },
  {
    id: "h4",
    name: "Auberge du Soleil",
    location: "Napa Valley, California",
    rating: 4.7,
    reviews: 195,
    image: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80",
    price: 850,
    amenities: ["Vineyard View", "Private Terraces", "Outdoor Pool", "Wine Cellar"],
    description: "An adult-only hillside retreat inspired by the South of France, offering the ultimate wine country experience.",
  },
  {
    id: "h5",
    name: "La Mamounia",
    location: "Marrakech, Morocco",
    rating: 4.8,
    reviews: 420,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 620,
    amenities: ["Historic Riads", "Hammam Spa", "Gardens", "Cocktail Bar"],
    description: "A palace of unmatched Moroccan craftsmanship, historically beloved by royalty, statesmen, and artists.",
  },
  {
    id: "h6",
    name: "The Taj Mahal Palace",
    location: "Mumbai, India",
    rating: 4.9,
    reviews: 580,
    image: "https://images.unsplash.com/photo-1598301257982-0cf014dabbcd?auto=format&fit=crop&w=800&q=80",
    price: 450,
    amenities: ["Gateway of India View", "Luxury Spa", "9 Award-winning Restaurants", "Butler Service", "Royal Pool"],
    description: "An architectural marvel overlooking the Arabian Sea, combining historical grandeur with peerless Indian hospitality.",
  },
  {
    id: "h7",
    name: "The Oberoi Udaivilas",
    location: "Udaipur, India",
    rating: 4.9,
    reviews: 320,
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=800&q=80",
    price: 580,
    amenities: ["Lake Pichola View", "Semi-Private Pools", "Royal Boat Rides", "Spa Sanctuary", "Regal Gardens"],
    description: "Built on the hunting grounds of the Maharanas of Mewar, a lakeside palace representing majestic Rajasthan style.",
  },
  // MUMBAI HOTELS
  {
    id: "h-mum1",
    name: "The Oberoi, Mumbai",
    location: "Mumbai, India",
    rating: 4.9,
    reviews: 425,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    price: 360,
    amenities: ["Marine Drive View", "Michelin-starred Dining", "Outdoor Pool", "Concierge Service"],
    description: "A striking modern luxury sanctuary offering breathtaking views of the Queen's Necklace on Marine Drive.",
  },
  {
    id: "h-mum2",
    name: "The St. Regis Mumbai",
    location: "Mumbai, India",
    rating: 4.8,
    reviews: 395,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    price: 300,
    amenities: ["Penthouse Bar", "Signature Butler Service", "Infinity Pool", "Wellness Spa"],
    description: "The city's tallest luxury hotel, located in the premium Lower Parel commercial and entertainment hub.",
  },
  {
    id: "h-mum3",
    name: "JW Marriott Mumbai Juhu",
    location: "Mumbai, India",
    rating: 4.8,
    reviews: 480,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 260,
    amenities: ["Juhu Beach Access", "Award-winning Spa", "Saltwater Pools", "Lotus Pond Lounge"],
    description: "Nestled along Mumbai's iconic Juhu Beach, a favorite destination for celebrities and elite global travelers.",
  },
  {
    id: "h-mum4",
    name: "The Leela Mumbai",
    location: "Mumbai, India",
    rating: 4.7,
    reviews: 310,
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    price: 220,
    amenities: ["Tropical Gardens", "Outdoor Lagoon", "Fine Dining", "Luxury Lounges"],
    description: "An elegant oasis of tranquility, set amidst 11 acres of lush tropical gardens near the international airport.",
  },

  // DELHI HOTELS
  {
    id: "h-del1",
    name: "The Leela Palace New Delhi",
    location: "Delhi, India",
    rating: 4.9,
    reviews: 512,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 420,
    amenities: ["Rooftop Infinity Pool", "Palatial Dining", "ESPA Spa", "Royal Butler"],
    description: "A spectacular palace reflecting majestic Lutyens architecture in Delhi's prestigious Diplomatic Enclave.",
  },
  {
    id: "h-del2",
    name: "The Taj Mahal Hotel New Delhi",
    location: "Delhi, India",
    rating: 4.8,
    reviews: 445,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    price: 350,
    amenities: ["Heritage Gardens", "Signature Taj Dining", "Royal Spa", "Art Gallery"],
    description: "An iconic landmark of luxury in the heart of the capital, blending Mughal style with legendary Taj service.",
  },
  {
    id: "h-del3",
    name: "The Imperial New Delhi",
    location: "Delhi, India",
    rating: 4.9,
    reviews: 390,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    price: 320,
    amenities: ["Art Deco Interiors", "Award-winning Spa", "Lush Lawns", "Historical Walk Tour"],
    description: "A heritage masterpiece echoing British Raj grandeur, filled with fine art galleries and pristine high-tea gardens.",
  },
  {
    id: "h-del4",
    name: "The Oberoi, New Delhi",
    location: "Delhi, India",
    rating: 4.9,
    reviews: 320,
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    price: 380,
    amenities: ["Golf Course View", "Clean Air Filtration", "Outdoor/Indoor Pools", "Michelin Dining"],
    description: "Overlooking the lush Humayun's Tomb and golf greens, offering unmatched contemporary luxury and state-of-the-art clean-air technology.",
  },
  {
    id: "h-del5",
    name: "ITC Maurya New Delhi",
    location: "Delhi, India",
    rating: 4.8,
    reviews: 410,
    image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80",
    price: 270,
    amenities: ["Bukhara Restaurant", "Ecoe-luxury Spa", "Solar Heated Pool", "Art Murals"],
    description: "The home of Delhi's famous Bukhara restaurant, representing royal Mauryan architecture and green eco-luxury.",
  },

  // CHENNAI HOTELS
  {
    id: "h-che1",
    name: "Taj Connemara, Chennai",
    location: "Chennai, India",
    rating: 4.8,
    reviews: 215,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    price: 180,
    amenities: ["Century-old Library", "Outdoor Pool", "Heritage High Tea", "Spa"],
    description: "Chennai's oldest and only colonial heritage hotel, combining old-world historical charm with ultra-modern comforts.",
  },
  {
    id: "h-che2",
    name: "The Leela Palace Chennai",
    location: "Chennai, India",
    rating: 4.9,
    reviews: 330,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 280,
    amenities: ["Oceanfront views", "Royal Gardens", "State-of-the-art Gym", "Bespoke Spas"],
    description: "A sea-facing palace hotel of unrivaled scale, standing where the Adyar River meets the grand Bay of Bengal.",
  },
  {
    id: "h-che3",
    name: "ITC Grand Chola, Chennai",
    location: "Chennai, India",
    rating: 4.9,
    reviews: 580,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    price: 260,
    amenities: ["Chola Empire Architecture", "Rooftop Pools", "10 Dining Venues", "Kaya Kalp Spa"],
    description: "A colossal, majestic tribute to the Chola Dynasty, housing some of Southern India's grandest pillar halls and gourmet dining.",
  },
  {
    id: "h-che4",
    name: "Taj Coromandel, Chennai",
    location: "Chennai, India",
    rating: 4.8,
    reviews: 290,
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    price: 240,
    amenities: ["Southern Fine Dining", "Olympic Size Pool", "Butler Services", "Saffron Wellness"],
    description: "An elite destination in Chennai, offering a perfect fusion of traditional South Indian warmth and classic elegance.",
  },
  {
    id: "h-che5",
    name: "The Raintree, St. Mary's Road",
    location: "Chennai, India",
    rating: 4.6,
    reviews: 185,
    image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80",
    price: 140,
    amenities: ["Eco-friendly Lodging", "Rooftop Dining", "Cozy Bar", "Gym"],
    description: "A chic, contemporary eco-sensitive hotel located in the leafy, affluent residential avenues of Alwarpet.",
  },

  // VADODARA HOTELS
  {
    id: "h-vad1",
    name: "Laxmi Vilas Palace Heritage Club",
    location: "Vadodara, India",
    rating: 4.8,
    reviews: 165,
    image: "https://images.unsplash.com/photo-1598301257982-0cf014dabbcd?auto=format&fit=crop&w=800&q=80",
    price: 160,
    amenities: ["Royal Golf Access", "Palace Museum Tickets", "Vintage Chauffeur", "Durbar Hall Lounge"],
    description: "Reside adjacent to the magnificent Laxmi Vilas Palace, experiencing authentic Gaekwad dynasty royal style and heritage.",
  },
  {
    id: "h-vad2",
    name: "The Gateway Hotel Akota",
    location: "Vadodara, India",
    rating: 4.6,
    reviews: 142,
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    price: 100,
    amenities: ["Business Center", "Outdoor Pool", "Garden Cafe", "Fitness Hub"],
    description: "A reliable Taj-managed hotel located perfectly for visiting the Sayaji Gardens and Vadodara business centers.",
  },
  {
    id: "h-vad3",
    name: "Welcomhotel by ITC Hotels, Vadodara",
    location: "Vadodara, India",
    rating: 4.7,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 120,
    amenities: ["Multi-cuisine Buffet", "Signature Spa", "Luxury Lounges", "Poolside Deck"],
    description: "Located in the upscale Alkapuri area, showcasing local Gujarati design sensibilities with state-of-the-art facilities.",
  },
  {
    id: "h-vad4",
    name: "Sayaji Hotel Vadodara",
    location: "Vadodara, India",
    rating: 4.6,
    reviews: 198,
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    price: 90,
    amenities: ["Gourmet Restaurants", "Personalized Butler", "Banquets", "Tech-Enabled Rooms"],
    description: "Renowned for its matchless warm service, tech-enabled luxury rooms, and rich multi-cuisine dining options.",
  },
  {
    id: "h-vad5",
    name: "Grand Mercure Vadodara Surya Palace",
    location: "Vadodara, India",
    rating: 4.6,
    reviews: 175,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    price: 80,
    amenities: ["Fine Dining", "Airport Shuttle", "Modern Fitness", "Art Galleries"],
    description: "A prominent business-luxury destination featuring premium art galleries, exquisite banquets, and legendary pastries.",
  },

  // BENGALURU HOTELS
  {
    id: "h-ben1",
    name: "The Leela Palace Bengaluru",
    location: "Bengaluru, India",
    rating: 4.9,
    reviews: 490,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 330,
    amenities: ["9 Acres Gardens", "Colonial High Tea", "Citrus Restaurant", "Royal Pools"],
    description: "Inspired by the Royal Palace of Mysore, set in nine acres of lush gardens with copper domes and archways.",
  },
  {
    id: "h-ben2",
    name: "Taj West End, Bengaluru",
    location: "Bengaluru, India",
    rating: 4.9,
    reviews: 350,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    price: 300,
    amenities: ["Heritage Garden Walk", "Blue Ginger Dining", "Tented Spa", "Historic Lounge"],
    description: "Built in 1887, a 20-acre garden oasis containing centuries-old banyan trees and majestic Victorian brick arches.",
  },
  {
    id: "h-ben3",
    name: "The Ritz-Carlton, Bengaluru",
    location: "Bengaluru, India",
    rating: 4.8,
    reviews: 285,
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    price: 270,
    amenities: ["Rooftop Bar (BANG)", "Wellness Sanctuary", "Jaipur Pillars", "Elite Butler"],
    description: "A contemporary luxury landmark downtown, with red jaali lattices and an exquisite rooftop lounge looking over the garden city.",
  },
  {
    id: "h-ben4",
    name: "ITC Gardenia, Bengaluru",
    location: "Bengaluru, India",
    rating: 4.8,
    reviews: 395,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    price: 260,
    amenities: ["Vertical Gardens", "Helipad Access", "Edo Japanese Dining", "Wind-cooled Lobby"],
    description: "An eco-conscious architectural marvel, featuring beautiful vertical gardens and a magnificent wind-cooled central atrium.",
  },
  {
    id: "h-ben5",
    name: "The Oberoi, Bengaluru",
    location: "Bengaluru, India",
    rating: 4.9,
    reviews: 410,
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    price: 280,
    amenities: ["Private Balconies", "120-Year-Old Banyan View", "Rim Flow Pool", "Thai Restaurant"],
    description: "Centered around an ancient heritage banyan tree on Mahatma Gandhi Road, boasting private balconies for every single room.",
  },

  // HYDERABAD HOTELS
  {
    id: "h-hyd1",
    name: "Taj Falaknuma Palace, Hyderabad",
    location: "Hyderabad, India",
    rating: 4.9,
    reviews: 480,
    image: "https://images.unsplash.com/photo-1598301257982-0cf014dabbcd?auto=format&fit=crop&w=800&q=80",
    price: 580,
    amenities: ["Horse Carriage Entry", "101-Seater Dining Hall", "Royal Nizam Butler", "Jiva Spa"],
    description: "A majestic palace in the sky, 2000 feet above Hyderabad, historically belonging to the Seventh Nizam.",
  },
  {
    id: "h-hyd2",
    name: "The Park, Hyderabad",
    location: "Hyderabad, India",
    rating: 4.7,
    reviews: 230,
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    price: 150,
    amenities: ["Infinity Pool", "Jeweled Facade Nightclub", "Gourmet Bistro", "Sky Lounge"],
    description: "A stunning piece of modern design, featuring a glittering metal facade inspired by the Nizam's royal jewel collection.",
  },
  {
    id: "h-hyd3",
    name: "Taj Krishna, Hyderabad",
    location: "Hyderabad, India",
    rating: 4.8,
    reviews: 320,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    price: 200,
    amenities: ["Lush Landscaped Lawns", "Golden Dragon Dining", "Falaknuma Style Suites", "Outdoor Pool"],
    description: "A grand landmark hotel in Banjara Hills, surrounded by pristine waterfalls and beautifully manicured gardens.",
  },
  {
    id: "h-hyd4",
    name: "ITC Kohenur, Hyderabad",
    location: "Hyderabad, India",
    rating: 4.9,
    reviews: 360,
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    price: 260,
    amenities: ["Durgam Cheruvu Lake View", "Eco-Design Suites", "Dum Pukht Biryani", "Rooftop Lounge"],
    description: "Overlooking the peaceful Durgam Cheruvu Lake, a masterful blend of cutting-edge technology and heritage luxury.",
  },
  {
    id: "h-hyd5",
    name: "The Westin Hyderabad Mindspace",
    location: "Hyderabad, India",
    rating: 4.7,
    reviews: 295,
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    price: 220,
    amenities: ["Heavenly Bed & Spa", "24-Hour Business Club", "Cascading Pool", "Italian Fine Dining"],
    description: "A prime luxury destination for corporate leaders and leisure seekers in the heart of Hitec City."
  }
];

const PACKAGE_LISTINGS = [
  {
    id: "p1",
    title: "Amalfi Coast & Tuscan Hills",
    destination: "Italy",
    duration: "8 Days / 7 Nights",
    rating: 4.9,
    reviews: 88,
    image: "https://images.unsplash.com/photo-1486016006115-74a41448aea2?auto=format&fit=crop&w=800&q=80",
    price: 3400,
    includes: ["Luxury Boutique Hotels", "Daily Private Tours", "Wine Tastings", "Airport Transfers"],
    description: "An curated experience spanning the spectacular cliffs of Positano and the sun-drenched vineyards of Florence.",
  },
  {
    id: "p2",
    title: "Zen Gardens & Tokyo Lights",
    destination: "Japan",
    duration: "10 Days / 9 Nights",
    rating: 4.8,
    reviews: 142,
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    price: 4500,
    includes: ["5-Star Accommodation", "Bullet Train Tickets", "Private Kaiseki Dinner", "Guided Shrines Walk"],
    description: "Contrast the vibrant, neon-lit energy of metropolitan Tokyo with the historic temples and serene shrines of Kyoto.",
  },
  {
    id: "p3",
    title: "Ultimate Paris & French Riviera Escape",
    destination: "France",
    duration: "7 Days / 6 Nights",
    rating: 4.7,
    reviews: 65,
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    price: 2900,
    includes: ["Palace Hotel Stay", "Louvre Private Access", "First-Class TGV Tickets", "Yacht Charter Tour"],
    description: "Savor the elegance of Parisian bistros and the high-society glamour of Nice and Cannes on this elite escape.",
  },
  {
    id: "p4",
    title: "Imperial Golden Triangle (Delhi, Agra, Jaipur)",
    destination: "India",
    duration: "6 Days / 5 Nights",
    rating: 4.9,
    reviews: 210,
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
    price: 1200,
    includes: ["Palace Stay & Heritage Hotels", "Taj Mahal Sunrise Tour", "Jaipur Fort Chauffeur", "Traditional Royal Dining"],
    description: "Immerse yourself in India's majestic history, traversing Delhi's ancient architecture, Agra's Taj Mahal, and Jaipur's royal palaces.",
  },
  {
    id: "p5",
    title: "Royal Lakes & Palaces of Udaipur & Jodhpur",
    destination: "India",
    duration: "8 Days / 7 Nights",
    rating: 4.8,
    reviews: 145,
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
    price: 1850,
    includes: ["Lakefront Palace Lodging", "Mehrangarh Fort Tour", "Private Pichola Lake Cruise", "Desert Oasis High Tea"],
    description: "Journey into Rajasthan's heart, featuring Jodhpur's blue-hued fortress walls and the romantic, floating luxury palaces of Udaipur.",
  },
  {
    id: "p6",
    title: "Kerala Backwaters & Emerald Tea Hills",
    destination: "India",
    duration: "7 Days / 6 Nights",
    rating: 4.9,
    reviews: 168,
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80",
    price: 1400,
    includes: ["Private Luxury Houseboat", "Munnar Tea Estate Resort", "Traditional Kathakali Performance", "Ayurveda Wellness Session"],
    description: "Glide silently on private palm-lined backwater canals and unwind in Munnar's refreshing mountain tea hills."
  },
  {
    id: "p7",
    title: "The Majestic Mysore Palace & Royal Southern Heritage",
    destination: "India",
    duration: "5 Days / 4 Nights",
    rating: 4.8,
    reviews: 112,
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
    price: 950,
    includes: ["Grand Amba Vilas Palace Pass", "Royal Chamarajendra Guide", "Private Luxury Car Transfer", "Heritage Mansion Stay"],
    description: "Explore the golden majesty of Mysore's Amba Vilas Palace, illuminating with over 97,000 lights, alongside rich royal southern traditions."
  },
  {
    id: "p8",
    title: "Chowmahalla Palace & Nizam's Royal Legacy",
    destination: "India",
    duration: "4 Days / 3 Nights",
    rating: 4.7,
    reviews: 85,
    image: "https://images.unsplash.com/photo-1605001011156-cbf0b0f67a51?auto=format&fit=crop&w=800&q=80",
    price: 820,
    includes: ["Chowmahalla Palace Exclusive Access", "Taj Falaknuma Palace Dinner", "Golconda Fort Sound & Light", "Hyderabadi Royal Biryani Tasting"],
    description: "Unveil Hyderabad's royal golden era, witnessing the majestic Chowmahalla Palace and a scenic dinner in the sky at the grand Falaknuma Palace."
  },
  {
    id: "p9",
    title: "Umaid Bhawan Palace & Jodhpur Royal Citadel",
    destination: "India",
    duration: "6 Days / 5 Nights",
    rating: 4.9,
    reviews: 124,
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
    price: 1600,
    includes: ["Umaid Bhawan Palace Suite Lodging", "Chauffeur-Driven Royal Vintage Car", "Private Mehrangarh Fortress Tour", "Bishnoi Desert Safari"],
    description: "Stay in one of the world's largest palace residences, Umaid Bhawan, while discovering Jodhpur's blue streets and historical forts."
  },
  {
    id: "p10",
    title: "Hawa Mahal & Amber Palace Royal Chronicles",
    destination: "India",
    duration: "5 Days / 4 Nights",
    rating: 4.8,
    reviews: 176,
    image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80",
    price: 1100,
    includes: ["Amber Palace Elephant/Jeep Ascent", "Hawa Mahal Private Photography Walk", "City Palace Royal Gallery Pass", "Traditional Rajasthani Folk Show"],
    description: "Immerse in the iconic Pink City's grand palace culture, traversing Jaipur's crown jewel palaces and spectacular sandstone facades."
  },
  {
    id: "p11",
    title: "Lake Palace & Romantic Udaipur Stays",
    destination: "India",
    duration: "6 Days / 5 Nights",
    rating: 4.9,
    reviews: 198,
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=800&q=80",
    price: 1900,
    includes: ["Taj Lake Palace Floating Suite Stay", "Private Boat Cruise on Lake Pichola", "Mewar Royal Durbar Fine Dining", "Jag Mandir Island Sunset High Tea"],
    description: "Experience ultimate romantic grandeur staying in Udaipur's floating white marble palace on Lake Pichola."
  }
];

app.get("/api/search", (req, res) => {
  const { type, query, sort, budget, rating } = req.query;

  let results: any[] = [];
  if (type === "flights") {
    results = [...FLIGHT_LISTINGS];
    if (query) {
      const q = (query as string).toLowerCase();
      results = results.filter((f) => f.to.toLowerCase().includes(q) || f.from.toLowerCase().includes(q) || f.airline.toLowerCase().includes(q));
    }
  } else if (type === "hotels") {
    results = [...HOTEL_LISTINGS];
    if (query) {
      const q = (query as string).toLowerCase();
      results = results.filter((h) => h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q));
    }
  } else if (type === "packages") {
    results = [...PACKAGE_LISTINGS];
    if (query) {
      const q = (query as string).toLowerCase();
      results = results.filter((p) => p.title.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q));
    }
  } else {
    // default to showing packages + hotels
    results = [...PACKAGE_LISTINGS, ...HOTEL_LISTINGS];
  }

  // Filter by budget
  if (budget) {
    const maxBudget = parseFloat(budget as string);
    if (!isNaN(maxBudget)) {
      results = results.filter((item) => item.price <= maxBudget);
    }
  }

  // Filter by rating
  if (rating) {
    const minRating = parseFloat(rating as string);
    if (!isNaN(minRating)) {
      results = results.filter((item) => item.rating >= minRating);
    }
  }

  // Sorting
  if (sort === "price-low") {
    results.sort((a, b) => a.price - b.price);
  } else if (sort === "price-high") {
    results.sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    results.sort((a, b) => b.rating - a.rating);
  }

  res.json({ success: true, results });
});

// 3. AI TRIP PLANNER ENDPOINT (using gemini-3.7-flash)
app.post("/api/planner/generate", async (req, res) => {
  const { destination, startDate, endDate, budget, interests, travelStyle, userId } = req.body;

  if (!destination || !startDate || !endDate || !budget) {
    return res.status(400).json({ error: "Missing required parameters (destination, dates, budget)" });
  }

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    // Build rich, modern prompt for Voyage AI
    const interestsStr = interests && interests.length > 0 ? interests.join(", ") : "general sightseeing and exploration";
    const prompt = `You are a premium luxury travel trip planner for Voyage AI. Create a highly customized, day-by-day, immersive travel itinerary for a ${totalDays}-day trip to ${destination}.
Travel Details:
- Duration: ${totalDays} days (${startDate} to ${endDate})
- Travel Style: ${travelStyle || "Balanced Luxury"}
- Budget Level: ${budget}
- Key Interests: ${interestsStr}

Your goal is to supply a realistic, high-end, hour-by-hour itinerary focusing on high-quality restaurants, elite landmarks, scenic viewpoints, and authentic cultural experiences, without standard placeholder text. Give concrete names for establishments and specific estimated costs in Indian Rupees (INR).
`;

    // Calling Gemini API
    const response = await generateContentWithRetry({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are Voyage AI's signature travel curator. You only return responses in pristine JSON format that strictly match the schema provided. Make all activity descriptions engaging, informative, and tailored to the requested style.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            destination: { type: Type.STRING },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.INTEGER },
                  theme: { type: Type.STRING, description: "A high-level theme or core focus of this day" },
                  activities: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        time: { type: Type.STRING, description: "e.g., '09:00 AM' or 'Evening'" },
                        activityName: { type: Type.STRING, description: "Elegant name of the activity or site" },
                        description: { type: Type.STRING, description: "A descriptive note about the experience" },
                        cost: { type: Type.NUMBER, description: "Estimated cost in Indian Rupees (INR)" },
                        location: { type: Type.STRING, description: "Specific neighborhood or landmark name" },
                      },
                      required: ["time", "activityName", "description", "cost"],
                    },
                  },
                },
                required: ["dayNumber", "theme", "activities"],
              },
            },
            totalEstimatedCost: { type: Type.NUMBER, description: "Total budget for activities and dining" },
          },
          required: ["destination", "days", "totalEstimatedCost"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response text received from Gemini API");
    }

    const itineraryData = JSON.parse(resultText.trim());

    // Generate a unique ID for the itinerary
    const id = "iti_" + Math.random().toString(36).substr(2, 9);
    const newItinerary: Itinerary = {
      id,
      userId: userId || "guest",
      destination,
      startDate,
      endDate,
      budget,
      interests: interests || [],
      travelStyle: travelStyle || "Balanced",
      days: itineraryData.days,
      totalEstimatedCost: itineraryData.totalEstimatedCost,
      createdAt: new Date().toISOString(),
    };

    // If a user is logged in, save it to db.json
    if (userId && userId !== "guest") {
      const db = loadDB();
      db.itineraries.push(newItinerary);
      saveDB(db);
    }

    res.json({ success: true, itinerary: newItinerary });
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({
      error: "Failed to generate AI trip. Please verify your API key or try again shortly.",
      details: error.message,
    });
  }
});

// 4. BOOKING TRANSACTIONS
app.post("/api/bookings", async (req, res) => {
  const { userId, type, title, destination, details, price } = req.body;

  if (!type || !title || !price || !destination) {
    return res.status(400).json({ error: "Missing booking parameters" });
  }

  const db = loadDB();
  const newBooking: Booking = {
    id: "bk_" + Math.random().toString(36).substr(2, 9),
    userId: userId || "guest",
    type,
    title,
    destination,
    details: details || {},
    price: parseFloat(price),
    bookingDate: new Date().toISOString().split("T")[0],
    status: "confirmed",
  };

  // 1. Core Data Persistence in local db.json first
  db.bookings.push(newBooking);
  saveDB(db);

  // 2. Synchronize to Supabase Backend
  try {
    console.log(`Synchronizing booking ${newBooking.id} to Supabase...`);
    const { error: sbError } = await supabase
      .from("bookings")
      .insert([
        {
          id: newBooking.id,
          user_id: newBooking.userId,
          type: newBooking.type,
          title: newBooking.title,
          destination: newBooking.destination,
          details: newBooking.details,
          price: newBooking.price,
          booking_date: newBooking.bookingDate,
          status: newBooking.status,
        }
      ]);

    if (sbError) {
      console.warn(`Supabase insert warning (snake_case columns failed: ${sbError.message}). Retrying with direct object properties...`);
      const { error: sbError2 } = await supabase
        .from("bookings")
        .insert([
          {
            id: newBooking.id,
            userId: newBooking.userId,
            type: newBooking.type,
            title: newBooking.title,
            destination: newBooking.destination,
            details: newBooking.details,
            price: newBooking.price,
            bookingDate: newBooking.bookingDate,
            status: newBooking.status,
          }
        ]);
      if (sbError2) {
        console.error("Supabase direct insert also failed:", sbError2.message);
      } else {
        console.log("Booking synchronized to Supabase using direct camelCase keys successfully!");
      }
    } else {
      console.log("Booking synchronized to Supabase with snake_case schema successfully!");
    }
  } catch (supabaseErr: any) {
    console.error("Supabase integration unexpected error:", supabaseErr.message || supabaseErr);
  }

  res.json({ success: true, booking: newBooking });
});

// Get user specific data (itineraries & bookings)
app.get("/api/dashboard", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId parameter" });
  }

  const db = loadDB();
  const userItineraries = db.itineraries.filter((i) => i.userId === userId);
  const userBookings = db.bookings.filter((b) => b.userId === userId);

  res.json({
    success: true,
    itineraries: userItineraries,
    bookings: userBookings,
  });
});

// Edit or update an itinerary
app.put("/api/itineraries/:id", (req, res) => {
  const { id } = req.params;
  const { days, totalEstimatedCost } = req.body;

  const db = loadDB();
  const index = db.itineraries.findIndex((i) => i.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Itinerary not found" });
  }

  db.itineraries[index].days = days;
  db.itineraries[index].totalEstimatedCost = totalEstimatedCost;
  saveDB(db);

  res.json({ success: true, itinerary: db.itineraries[index] });
});

// Delete an itinerary
app.delete("/api/itineraries/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.itineraries.findIndex((i) => i.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Itinerary not found" });
  }

  db.itineraries.splice(index, 1);
  saveDB(db);

  res.json({ success: true, message: "Itinerary deleted successfully" });
});

// AI Voice Assistant Endpoint
app.post("/api/voice-assistant/chat", async (req, res) => {
  const { message, history, currentTab, userProfile } = req.body;

  if (!message) {
    return res.status(400).json({ error: "No voice message received." });
  }

  try {
    const prompt = `
User message: "${message}"

Current Page/Tab of the website user is viewing: "${currentTab || "home"}"
User details (if logged in): ${userProfile ? JSON.stringify(userProfile) : "Guest User (Not Logged In)"}
Session History (for conversation continuity):
${history ? JSON.stringify(history) : "None"}

You are the signature AI Voice Assistant for Voyage AI (premium luxury travel site).
Your goal is to parse user intent, provide a human-like, warm, professional, helpful response, and if appropriate, trigger an app action (such as navigation or triggering a search).

Support Hindi, Gujarati, English and any other languages. Respond in the exact language the user used (or translated if they requested).
Keep your spoken "response" clean from markdown asterisks (*), hashtags, or bullet points, as this text will be read aloud by browser Speech Synthesis (TTS). Ensure it's clear and conversational.

Return a JSON object matching this schema:
{
  "response": "Conversational reply to display and read aloud to the user.",
  "action": {
    "type": "navigate" | "search" | "none",
    "target": "flights" | "hotels" | "packages" | "planner" | "dashboard" | "home",
    "query": "search query text if search is triggered"
  }
}

Examples:
- User: "Go to flights tab" -> action: { "type": "navigate", "target": "flights" }
- User: "Search for hotels in Paris" -> action: { "type": "search", "target": "hotels", "query": "Paris" }
- User: "Book a cheap flight to Delhi" -> action: { "type": "search", "target": "flights", "query": "Delhi" }
`;

    const response = await generateContentWithRetry({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are Voyage AI's signature round voice assistant. You are warm, elite, helpful, multilingual (fluent in English, Hindi, Gujarati, etc.). You always output valid JSON format.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            response: { type: Type.STRING },
            action: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "Action type: navigate, search, or none" },
                target: { type: Type.STRING, description: "Target tab: flights, hotels, packages, planner, dashboard, home" },
                query: { type: Type.STRING, description: "Search query text if search is triggered" }
              },
              required: ["type"]
            }
          },
          required: ["response", "action"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json({ success: true, ...data });

  } catch (error: any) {
    console.error("Voice Assistant error:", error);
    res.status(500).json({ error: "Failed to process voice transaction.", response: "I am sorry, I am experiencing some trouble with my vocal coordinates right now. Please try again." });
  }
});

// --- VITE DEV SERVER OR STATIC SERVING MIDDLEWARE ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Voyage AI Server is active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
