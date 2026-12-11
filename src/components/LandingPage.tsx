import React, { useState } from "react";
import { Search, Compass, Calendar, Sparkles, MapPin, ShieldCheck, Award, HeartHandshake, Star, Building2, Hotel } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onSearch: (type: "flights" | "hotels" | "packages", query: string) => void;
  onNavigateToPlanner: () => void;
}

const FEATURED_DESTINATIONS = [
  {
    id: "dest-1",
    name: "Kyoto, Japan",
    tagline: "Serenity & Shrines",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    description: "Immerse yourself in bamboo forests, traditional wooden townhouses, and pristine zen temples.",
    startingPrice: "₹1,56,870",
  },
  {
    id: "dest-2",
    name: "Amalfi Coast, Italy",
    tagline: "Cliffs & Cobblestones",
    image: "https://images.unsplash.com/photo-1486016006115-74a41448aea2?auto=format&fit=crop&w=800&q=80",
    description: "Stroll along sun-drenched coastal roads and enjoy Michelin-starred lemon orchards overlooking the Mediterranean.",
    startingPrice: "₹2,03,350",
  },
  {
    id: "dest-3",
    name: "Agra, India",
    tagline: "The Icon of Eternal Love",
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
    description: "Witness the magnificent ivory-white marble Taj Mahal glowing at sunrise alongside rich Mughal architecture.",
    startingPrice: "₹99,600",
  },
  {
    id: "dest-4",
    name: "Udaipur, India",
    tagline: "The Venetian City of Lakes",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
    description: "Float down peaceful Pichola Lake reflecting magnificent white-stone palaces and scenic desert peaks.",
    startingPrice: "₹1,28,650",
  },
  {
    id: "dest-5",
    name: "Kerala Backwaters, India",
    tagline: "God's Own Country",
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80",
    description: "Glide on private palm-lined houseboats through pristine rivers, emerald tea estates, and wild spice gardens.",
    startingPrice: "₹1,12,050",
  }
];

const PREMIUM_INDIAN_HOTELS = [
  // Mumbai
  {
    city: "Mumbai",
    name: "The Taj Mahal Palace",
    rating: 4.9,
    reviews: 580,
    price: "₹37,350",
    image: "https://images.unsplash.com/photo-1598301257982-0cf014dabbcd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Gateway View", "9 Award Restaurants", "Royal Pool", "Butler Service"],
    description: "An architectural marvel overlooking the Arabian Sea, combining historic grandeur with peerless hospitality."
  },
  {
    city: "Mumbai",
    name: "The Oberoi, Mumbai",
    rating: 4.9,
    reviews: 425,
    price: "₹29,880",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    amenities: ["Marine Drive View", "Michelin Dining", "Outdoor Pool", "24h Personal Butler"],
    description: "A striking modern luxury sanctuary offering breathtaking views of the Queen's Necklace on Marine Drive."
  },
  {
    city: "Mumbai",
    name: "The St. Regis Mumbai",
    rating: 4.8,
    reviews: 395,
    price: "₹24,900",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Penthouse Bar", "Signature Butler", "Infinity Pool", "Iridium Spa"],
    description: "The city's tallest luxury hotel, located in the premium Lower Parel commercial and entertainment hub."
  },
  {
    city: "Mumbai",
    name: "JW Marriott Mumbai Juhu",
    rating: 4.8,
    reviews: 480,
    price: "₹21,580",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Juhu Beach Access", "Award-winning Spa", "Saltwater Pools", "Lotus Pond Lounge"],
    description: "Nestled along Mumbai's iconic Juhu Beach, a favorite destination for celebrities and elite global travelers."
  },
  {
    city: "Mumbai",
    name: "The Leela Mumbai",
    rating: 4.7,
    reviews: 310,
    price: "₹18,260",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    amenities: ["Tropical Gardens", "Lagoon Pool", "Fine Dining", "Airport Lounge"],
    description: "An elegant oasis of tranquility, set amidst 11 acres of lush tropical gardens near the international airport."
  },
  // Delhi
  {
    city: "Delhi",
    name: "The Leela Palace New Delhi",
    rating: 4.9,
    reviews: 512,
    price: "₹34,860",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Rooftop Infinity Pool", "ESPA Spa", "Megu & Le Cirque Dining", "Royal Butler"],
    description: "A spectacular palace reflecting majestic Lutyens architecture in Delhi's prestigious Diplomatic Enclave."
  },
  {
    city: "Delhi",
    name: "The Taj Mahal Hotel New Delhi",
    rating: 4.8,
    reviews: 445,
    price: "₹29,050",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    amenities: ["Heritage Gardens", "Varq Restaurant", "Taj Spa", "Art Gallery"],
    description: "An iconic landmark of luxury in the heart of the capital, blending Mughal style with legendary Taj service."
  },
  {
    city: "Delhi",
    name: "The Imperial New Delhi",
    rating: 4.9,
    reviews: 390,
    price: "₹26,560",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    amenities: ["Art Deco Interiors", "Princes Gardens", "Imperial Spa", "Heritage Walk Tours"],
    description: "A heritage masterpiece echoing British Raj grandeur, filled with fine art galleries and high-tea lawns."
  },
  {
    city: "Delhi",
    name: "The Oberoi, New Delhi",
    rating: 4.9,
    reviews: 320,
    price: "₹31,540",
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    amenities: ["Golf Course View", "Clean Air Filtration", "Outdoor Pools", "Baoshuan Dining"],
    description: "Overlooking Humayun's Tomb and golf greens, offering unmatched contemporary luxury and air-purification tech."
  },
  {
    city: "Delhi",
    name: "ITC Maurya New Delhi",
    rating: 4.8,
    reviews: 410,
    price: "₹22,410",
    image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80",
    amenities: ["Bukhara Restaurant", "Eco-luxury Spa", "Solar Pool", "Art Murals"],
    description: "The home of Delhi's famous Bukhara restaurant, representing royal Mauryan architecture and green eco-luxury."
  },
  // Chennai
  {
    city: "Chennai",
    name: "Taj Connemara, Chennai",
    rating: 4.8,
    reviews: 215,
    price: "₹14,940",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    amenities: ["Colonial Heritage", "Heritage High Tea", "Jiva Spa", "Verandah Cafe"],
    description: "Chennai's oldest and only colonial heritage hotel, combining old-world historical charm with ultra-modern comforts."
  },
  {
    city: "Chennai",
    name: "The Leela Palace Chennai",
    rating: 4.9,
    reviews: 330,
    price: "₹23,240",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Bay of Bengal View", "Royal Gardens", "Bespoke Spas", "Jamavar Dining"],
    description: "A sea-facing palace hotel of unrivaled scale, standing where the Adyar River meets the grand Bay of Bengal."
  },
  {
    city: "Chennai",
    name: "ITC Grand Chola, Chennai",
    rating: 4.9,
    reviews: 580,
    price: "₹21,580",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Chola Empire Architecture", "Rooftop Pools", "10 Dining Venues", "Kaya Kalp Spa"],
    description: "A colossal, majestic tribute to the Chola Dynasty, housing some of Southern India's grandest pillar halls."
  },
  {
    city: "Chennai",
    name: "Taj Coromandel, Chennai",
    rating: 4.8,
    reviews: 290,
    price: "₹19,920",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    amenities: ["Southern Cuisine", "Olympic Size Pool", "Butler Services", "Golden Dragon"],
    description: "An elite destination in Chennai, offering a perfect fusion of traditional South Indian warmth and classic elegance."
  },
  {
    city: "Chennai",
    name: "The Raintree, St. Mary's Road",
    rating: 4.6,
    reviews: 185,
    price: "₹11,620",
    image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80",
    amenities: ["Eco-friendly Lodging", "Rooftop Dining", "Cozy Bar", "Gym"],
    description: "A chic, contemporary eco-sensitive hotel located in the leafy, affluent residential avenues of Alwarpet."
  },
  // Vadodara
  {
    city: "Vadodara",
    name: "Laxmi Vilas Palace Heritage Club",
    rating: 4.8,
    reviews: 165,
    price: "₹13,280",
    image: "https://images.unsplash.com/photo-1598301257982-0cf014dabbcd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Royal Golf Access", "Palace Museum Tickets", "Vintage Chauffeur", "Durbar Hall Lounge"],
    description: "Reside adjacent to the magnificent Laxmi Vilas Palace, experiencing authentic Gaekwad dynasty royal style and heritage."
  },
  {
    city: "Vadodara",
    name: "The Gateway Hotel Akota",
    rating: 4.6,
    reviews: 142,
    price: "₹8,300",
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    amenities: ["Business Center", "Outdoor Pool", "Garden Cafe", "Fitness Hub"],
    description: "A reliable Taj-managed hotel located perfectly for visiting the Sayaji Gardens and Vadodara business centers."
  },
  {
    city: "Vadodara",
    name: "Welcomhotel by ITC Hotels, Vadodara",
    rating: 4.7,
    reviews: 210,
    price: "₹9,960",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Multi-cuisine Buffet", "Kaya Kalp Spa", "Luxury Lounges", "Poolside Deck"],
    description: "Located in the upscale Alkapuri area, showcasing local Gujarati design sensibilities with state-of-the-art facilities."
  },
  {
    city: "Vadodara",
    name: "Sayaji Hotel Vadodara",
    rating: 4.6,
    reviews: 198,
    price: "₹7,470",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    amenities: ["Gourmet Restaurants", "Personalized Butler", "Banquets", "Tech Rooms"],
    description: "Renowned for its matchless warm service, tech-enabled luxury rooms, and rich multi-cuisine dining options."
  },
  {
    city: "Vadodara",
    name: "Grand Mercure Vadodara Surya Palace",
    rating: 4.6,
    reviews: 175,
    price: "₹6,640",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Fine Dining", "Airport Shuttle", "Modern Fitness", "Art Galleries"],
    description: "A prominent business-luxury destination featuring premium art galleries, exquisite banquets, and legendary pastries."
  },
  // Bengaluru
  {
    city: "Bengaluru",
    name: "The Leela Palace Bengaluru",
    rating: 4.9,
    reviews: 490,
    price: "₹27,390",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    amenities: ["9 Acres Gardens", "Colonial High Tea", "Citrus Restaurant", "Royal Pools"],
    description: "Inspired by the Royal Palace of Mysore, set in nine acres of luxury gardens with copper domes and archways."
  },
  {
    city: "Bengaluru",
    name: "Taj West End, Bengaluru",
    rating: 4.9,
    reviews: 350,
    price: "₹24,900",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    amenities: ["Heritage Garden Walk", "Blue Ginger Dining", "Tented Spa", "Historic Lounge"],
    description: "Built in 1887, a 20-acre garden oasis containing centuries-old banyan trees and majestic Victorian brick arches."
  },
  {
    city: "Bengaluru",
    name: "The Ritz-Carlton, Bengaluru",
    rating: 4.8,
    reviews: 285,
    price: "₹22,410",
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    amenities: ["Rooftop Bar (BANG)", "Wellness Sanctuary", "Jaipur Pillars", "Elite Butler"],
    description: "A contemporary luxury landmark downtown, with red jaali lattices and an exquisite rooftop lounge looking over the garden city."
  },
  {
    city: "Bengaluru",
    name: "ITC Gardenia, Bengaluru",
    rating: 4.8,
    reviews: 395,
    price: "₹21,580",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Vertical Gardens", "Helipad Access", "Edo Japanese Dining", "Wind-cooled Lobby"],
    description: "An eco-conscious architectural marvel, featuring vertical gardens and a magnificent wind-cooled central atrium."
  },
  {
    city: "Bengaluru",
    name: "The Oberoi, Bengaluru",
    rating: 4.9,
    reviews: 410,
    price: "₹23,240",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    amenities: ["Private Balconies", "120-Year-Old Banyan View", "Rim Flow Pool", "Thai Restaurant"],
    description: "Centered around an ancient heritage banyan tree on Mahatma Gandhi Road, boasting private balconies for every single room."
  },
  // Hyderabad
  {
    city: "Hyderabad",
    name: "Taj Falaknuma Palace, Hyderabad",
    rating: 4.9,
    reviews: 480,
    price: "₹48,140",
    image: "https://images.unsplash.com/photo-1598301257982-0cf014dabbcd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Horse Carriage Entry", "101-Seater Dining Hall", "Royal Nizam Butler", "Jiva Spa"],
    description: "A majestic palace in the sky, 2000 feet above Hyderabad, historically belonging to the Seventh Nizam."
  },
  {
    city: "Hyderabad",
    name: "The Park, Hyderabad",
    rating: 4.7,
    reviews: 230,
    price: "₹12,450",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    amenities: ["Infinity Pool", "Jeweled Facade Nightclub", "Gourmet Bistro", "Sky Lounge"],
    description: "A stunning piece of modern design, featuring a glittering metal facade inspired by the Nizam's royal jewel collection."
  },
  {
    city: "Hyderabad",
    name: "Taj Krishna, Hyderabad",
    rating: 4.8,
    reviews: 320,
    price: "₹16,600",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    amenities: ["Lush Landscaped Lawns", "Golden Dragon Dining", "Falaknuma Style Suites", "Outdoor Pool"],
    description: "A grand landmark hotel in Banjara Hills, surrounded by waterfalls and beautifully manicured gardens."
  },
  {
    city: "Hyderabad",
    name: "ITC Kohenur, Hyderabad",
    rating: 4.9,
    reviews: 360,
    price: "₹21,580",
    image: "https://images.unsplash.com/photo-1503174971373-b1f69850bded?auto=format&fit=crop&w=800&q=80",
    amenities: ["Durgam Cheruvu Lake View", "Eco-Design Suites", "Dum Pukht Biryani", "Rooftop Lounge"],
    description: "Overlooking the peaceful Durgam Cheruvu Lake, a masterful blend of cutting-edge technology and heritage luxury."
  },
  {
    city: "Hyderabad",
    name: "The Westin Hyderabad Mindspace",
    rating: 4.7,
    reviews: 295,
    price: "₹18,260",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    amenities: ["Heavenly Bed & Spa", "24-Hour Business Club", "Cascading Pool", "Italian Fine Dining"],
    description: "A prime luxury destination for corporate leaders and leisure seekers in the heart of Hitec City."
  }
];

const TESTIMONIALS = [
  {
    quote: "Voyage AI redefined our honeymoon. The customized day-by-day itinerary was flawless, steering us into authentic, crowd-free local gems we would have never discovered.",
    author: "Elena R.",
    role: "Travel Journalist, Conde Nast",
    location: "New York, NY",
  },
  {
    quote: "I am extremely selective with travel curators. The precision of the flight connections, hotel recommendations, and the sheer elegance of the booking portal exceeded every expectation.",
    author: "Maximilian K.",
    role: "Founding Partner, Venter Capital",
    location: "Zurich, Switzerland",
  },
];

export default function LandingPage({ onSearch, onNavigateToPlanner }: LandingPageProps) {
  const [activeTab, setActiveTab] = useState<"flights" | "hotels" | "packages">("packages");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchDate, setSearchDate] = useState("");
  const [activeCity, setActiveCity] = useState("Mumbai");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(activeTab, searchQuery);
  };

  return (
    <div className="bg-stone-50 text-stone-900" id="landing-page">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-stone-900 py-20 text-white md:py-32" id="hero-section">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-stone-950/20" />

        <div className="relative mx-auto max-w-5xl px-6 text-center md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-flex items-center space-x-2 rounded-full bg-teal-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300 ring-1 ring-teal-500/30">
              <Sparkles className="h-3 w-3 text-teal-300 mr-1" />
              The Future of Elite Travel
            </span>

            <h1 className="mt-6 font-serif text-4xl font-extrabold tracking-tight md:text-6xl text-stone-50">
              Curate Your Absolute <br />
              <span className="font-sans font-light italic text-teal-300">Dream Odyssey</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base text-stone-300 md:text-lg">
              Unlock highly customized, AI-tailored luxury itineraries and flawless bookings. Your style, your budget, designed in seconds.
            </p>
          </motion.div>

          {/* Search Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-12 max-w-4xl rounded-2xl bg-white p-4 shadow-xl ring-1 ring-stone-200 text-stone-900 md:p-6"
            id="hero-search-card"
          >
            {/* Search Tab Toggles */}
            <div className="flex border-b border-stone-100 pb-4" id="search-tab-toggles">
              {(["packages", "flights", "hotels"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-4 py-2 text-sm font-semibold capitalize transition-all cursor-pointer ${
                    activeTab === tab ? "text-teal-800" : "text-stone-500 hover:text-stone-800"
                  }`}
                  id={`tab-toggle-${tab}`}
                >
                  {tab}
                  {activeTab === tab && (
                    <motion.div
                      layoutId="activeHeroTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-800"
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Search Input Form */}
            <form onSubmit={handleSearchSubmit} className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12" id="hero-search-form">
              <div className="md:col-span-5">
                <label className="block text-left text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Where to?
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50/50 py-3 pl-10 pr-4 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                    placeholder="e.g. Kyoto, Amalfi Coast, Paris..."
                    id="input-hero-destination"
                  />
                </div>
              </div>

              <div className="md:col-span-4">
                <label className="block text-left text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Preferred Date
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <input
                    type="date"
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    className="w-full rounded-lg border border-stone-200 bg-stone-50/50 py-3 pl-10 pr-4 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                    id="input-hero-date"
                  />
                </div>
              </div>

              <div className="md:col-span-3 flex items-end">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center space-x-2 rounded-lg bg-teal-800 py-3 text-sm font-semibold text-white hover:bg-teal-700 transition-all shadow-sm cursor-pointer"
                  id="btn-hero-search-submit"
                >
                  <Search className="h-4 w-4" />
                  <span>Search {activeTab}</span>
                </button>
              </div>
            </form>

            {/* Quick Trigger for AI Planner */}
            <div className="mt-4 flex items-center justify-center space-x-1.5 text-xs text-stone-500">
              <span>Or let the AI plan everything:</span>
              <button
                onClick={onNavigateToPlanner}
                className="font-semibold text-teal-800 hover:text-teal-600 underline underline-offset-2 transition-colors cursor-pointer"
                id="hero-planner-shortcut"
              >
                Create Personal Trip Planner →
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITION */}
      <section className="py-20 md:py-28" id="value-proposition">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700">The Voyage Distinction</span>
            <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight md:text-4xl text-stone-950">
              Bespoke travel, masterfully engineered.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-stone-600">
              We eliminate hours of scattered travel research by fusing elite bespoke trip planning with live, high-end booking options.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3" id="value-props-grid">
            <div className="rounded-xl border border-stone-200 bg-white p-8 hover:border-stone-300 transition-all shadow-sm" id="prop-1">
              <div className="inline-flex rounded-lg bg-teal-50 p-3 text-teal-800 mb-6">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-stone-900">Custom AI Trip Generator</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Our Gemini-backed curation engine studies your dates, budget, style, and niche interests to design a completely unique day-by-day blueprint.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-8 hover:border-stone-300 transition-all shadow-sm" id="prop-2">
              <div className="inline-flex rounded-lg bg-teal-50 p-3 text-teal-800 mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-stone-900">Seamless Curated Bookings</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                Immediately secure elite flights and five-star hotels mapped precisely to your customized itinerary with clear, total pricing.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-8 hover:border-stone-300 transition-all shadow-sm" id="prop-3">
              <div className="inline-flex rounded-lg bg-teal-50 p-3 text-teal-800 mb-6">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-stone-900">Elite Standards Only</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                No filler. We coordinate exclusively with world-renowned airlines, luxury boutique hotels, and authentic Michelin-caliber recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED DESTINATIONS */}
      <section className="bg-stone-100 py-20 md:py-28" id="featured-destinations">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Curated Escapes</span>
              <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight md:text-4xl text-stone-950">
                Featured Destinations
              </h2>
            </div>
            <p className="mt-4 md:mt-0 max-w-md text-sm text-stone-600">
              Discover handpicked locations crafted with ultimate luxury, local flavor, and gorgeous accommodations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3" id="destinations-grid">
            {FEATURED_DESTINATIONS.map((dest) => (
              <div
                key={dest.id}
                className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer"
                onClick={() => onSearch("packages", dest.name.split(",")[0])}
                id={`featured-card-${dest.id}`}
              >
                <div className="relative h-64 w-full overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute bottom-4 left-4 rounded-full bg-stone-900/80 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-white">
                    {dest.tagline}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-bold text-stone-900">{dest.name}</h3>
                    <div className="text-right">
                      <p className="text-xs text-stone-500">Starts at</p>
                      <p className="text-sm font-bold text-teal-800">{dest.startingPrice}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-stone-600 leading-relaxed">
                    {dest.description}
                  </p>
                  <div className="mt-6 flex items-center text-xs font-semibold text-teal-800">
                    <span>Explore Packages</span>
                    <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PREMIUM INDIAN HOTELS BY CITY */}
      <section className="bg-white py-20 md:py-28 border-t border-stone-200" id="premium-indian-hotels">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700">The Signature Collection</span>
              <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight md:text-4xl text-stone-950">
                Five-Star Indian Icons
              </h2>
            </div>
            <p className="mt-4 md:mt-0 max-w-md text-sm text-stone-600">
              Select a city to explore its top five-star hotel sanctuaries, each representing peerless Indian hospitality, spectacular architecture, and unmatched luxury.
            </p>
          </div>

          {/* City Selection Tabs */}
          <div className="flex flex-wrap gap-2 md:gap-3 mb-10 pb-4 border-b border-stone-100" id="city-hotel-tabs">
            {["Mumbai", "Delhi", "Chennai", "Vadodara", "Bengaluru", "Hyderabad"].map((city) => (
              <button
                key={city}
                onClick={() => setActiveCity(city)}
                className={`relative px-5 py-2.5 text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer border ${
                  activeCity === city
                    ? "bg-stone-950 text-white border-stone-950 shadow-md"
                    : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100 hover:text-stone-900"
                }`}
                id={`city-tab-${city.toLowerCase()}`}
              >
                {city}
              </button>
            ))}
          </div>

          {/* Active City Hotels Grid */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3" id="city-hotels-grid">
            {PREMIUM_INDIAN_HOTELS.filter((hotel) => hotel.city === activeCity).map((hotel, idx) => (
              <div
                key={idx}
                className="group flex flex-col h-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-50/40 shadow-xs transition-all hover:shadow-md hover:border-stone-300"
                id={`premium-hotel-card-${activeCity.toLowerCase()}-${idx}`}
              >
                {/* Image Section */}
                <div className="relative h-56 w-full overflow-hidden shrink-0 bg-stone-100">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 rounded-lg bg-white/90 backdrop-blur-xs px-2.5 py-1 text-xs font-bold text-stone-900 shadow-sm flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                    <span>{hotel.rating}</span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg font-bold text-stone-900 line-clamp-1">
                        {hotel.name}
                      </h3>
                      <span className="text-[10px] font-semibold text-stone-400 shrink-0">
                        ({hotel.reviews} reviews)
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-stone-500 leading-relaxed line-clamp-2">
                      {hotel.description}
                    </p>

                    {/* Amenities list */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {hotel.amenities.map((amenity, aIdx) => (
                        <span
                          key={aIdx}
                          className="bg-white border border-stone-200/80 px-2 py-0.5 rounded text-[9px] font-semibold tracking-wider text-stone-600 uppercase"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-200/80 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">Starting price</p>
                      <p className="font-serif text-lg font-bold text-teal-850">{hotel.price}<span className="text-[10px] font-sans text-stone-500 font-normal"> / night</span></p>
                    </div>
                    <button
                      onClick={() => onSearch("hotels", hotel.name)}
                      className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-bold text-white hover:bg-stone-850 hover:scale-102 transition-all cursor-pointer shadow-xs"
                    >
                      Book Stay
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TESTIMONIALS */}
      <section className="py-20 md:py-28 bg-white" id="testimonials">
        <div className="mx-auto max-w-5xl px-6 md:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700">True Accounts</span>
            <h2 className="mt-3 font-serif text-3xl font-extrabold tracking-tight md:text-4xl text-stone-950">
              Trusted by Discerning Voyagers
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2" id="testimonials-grid">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="rounded-2xl bg-stone-50 p-8 border border-stone-100 shadow-xs relative" id={`testimonial-${idx}`}>
                <p className="font-serif text-lg italic text-stone-800 leading-relaxed">
                  "{t.quote}"
                </p>
                <div className="mt-8 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-stone-900">{t.author}</p>
                    <p className="text-xs text-stone-500">{t.role}</p>
                  </div>
                  <span className="text-xs font-bold tracking-widest uppercase text-stone-400">
                    {t.location}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ELITE FOOTER */}
      <footer className="bg-stone-900 border-t border-stone-800 text-stone-400 py-16" id="app-footer">
        <div className="mx-auto max-w-7xl px-6 md:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 pb-12">
          <div className="md:col-span-4">
            <div className="flex items-center space-x-2 text-white mb-4">
              <Compass className="h-6 w-6 stroke-[2] text-teal-400" />
              <span className="font-serif text-xl font-bold tracking-tight">
                Voyage <span className="font-sans font-light text-teal-400">AI</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs text-stone-400">
              Modern full-stack luxury travel trip architecting, coordinating elite destinations with the predictive accuracy of generative intelligence.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-200 mb-4">Voyages</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={onNavigateToPlanner} className="hover:text-white transition-colors cursor-pointer">AI Trip Planner</button></li>
              <li><button onClick={() => onSearch("packages", "")} className="hover:text-white transition-colors cursor-pointer">Browse Packages</button></li>
              <li><button onClick={() => onSearch("flights", "")} className="hover:text-white transition-colors cursor-pointer">Flights Search</button></li>
              <li><button onClick={() => onSearch("hotels", "")} className="hover:text-white transition-colors cursor-pointer">Hotel Bookings</button></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-200 mb-4">The Standard</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center space-x-2">
                <HeartHandshake className="h-3.5 w-3.5 text-teal-400" />
                <span>Bespoke Concierge</span>
              </li>
              <li className="flex items-center space-x-2">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                <span>Encrypted Transactions</span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-200 mb-4">Contact concierge</h4>
            <p className="text-sm text-stone-400 mb-2">Exclusive support for high-end curation:</p>
            <p className="text-sm font-semibold text-teal-400 font-serif">concierge@voyageai.com</p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 md:px-8 pt-8 border-t border-stone-800 text-xs text-stone-500 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p>© 2026 Voyage AI Curation Inc. All rights reserved.</p>
          <p className="font-serif">Engineered with Gemini 3.7 Flash</p>
        </div>
      </footer>
    </div>
  );
}
