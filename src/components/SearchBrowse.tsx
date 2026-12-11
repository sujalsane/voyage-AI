import React, { useState, useEffect } from "react";
import { Search, SlidersHorizontal, Star, Plane, Hotel as HotelIcon, Compass, Loader, ArrowUpDown, Tag, Landmark, ShieldCheck } from "lucide-react";
import { Flight, Hotel, Package } from "../types";

interface SearchBrowseProps {
  key?: string;
  type: "flights" | "hotels" | "packages";
  initialQuery?: string;
  onBookItem: (type: "flight" | "hotel" | "package", item: any) => void;
}

export default function SearchBrowse({ type, initialQuery = "", onBookItem }: SearchBrowseProps) {
  const [activeTab, setActiveTab] = useState<"flights" | "hotels" | "packages">(type);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("rating");
  const [maxBudget, setMaxBudget] = useState<number>(5000);
  const [minRating, setMinRating] = useState<number>(4.0);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState("");

  const fetchResults = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        type: activeTab,
        query,
        sort,
        budget: maxBudget.toString(),
        rating: minRating.toString(),
      });

      const response = await fetch(`/api/search?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch listings from Voyage AI API");
      }
      const data = await response.json();
      setResults(data.results || []);
    } catch (err: any) {
      setError(err.message || "An error occurred fetching listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [activeTab, sort, maxBudget, minRating]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResults();
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-8" id="search-browse-view">
      {/* Category Nav Tabs */}
      <div className="flex border-b border-stone-200 justify-center md:justify-start gap-8 mb-8" id="browse-nav-tabs">
        {[
          { id: "packages", name: "Luxury Packages", icon: Compass },
          { id: "flights", name: "Elite Flights", icon: Plane },
          { id: "hotels", name: "Premium Stays", icon: HotelIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setQuery("");
              }}
              className={`flex items-center space-x-2 pb-4 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                active
                  ? "border-teal-800 text-teal-900"
                  : "border-transparent text-stone-500 hover:text-stone-800 hover:border-stone-200"
              }`}
              id={`browse-tab-${tab.id}`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" id="search-grid">
        {/* Left Column: Refined Filters & Text search (4 cols) */}
        <div className="lg:col-span-4" id="filters-sidebar">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            {/* Text Search Form */}
            <form onSubmit={handleSearchSubmit} className="mb-6" id="filters-search-form">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                Keyword or Destination
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-4 pr-10 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                  id="filter-input-query"
                />
                <button
                  type="submit"
                  className="absolute right-2.5 top-2.5 p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                  aria-label="Search Submit"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="border-t border-stone-100 pt-6 space-y-6" id="sliders-container">
              <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center space-x-2">
                <SlidersHorizontal className="h-4 w-4 text-teal-700" />
                <span>Filters</span>
              </h3>

              {/* Price filter */}
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  <span>Max Budget</span>
                  <span className="text-teal-800">₹{(maxBudget * 83).toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={5000}
                  step={100}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(parseInt(e.target.value))}
                  className="w-full accent-teal-800 cursor-pointer"
                  id="filter-price-slider"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1 font-semibold">
                  <span>₹{(200 * 83).toLocaleString('en-IN')}</span>
                  <span>₹{(5000 * 83).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Star Rating filter */}
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  <span>Minimum Rating</span>
                  <span className="text-teal-800 flex items-center">
                    {minRating} <Star className="h-3 w-3 text-amber-400 fill-amber-400 ml-0.5" />
                  </span>
                </div>
                <input
                  type="range"
                  min={4.0}
                  max={5.0}
                  step={0.1}
                  value={minRating}
                  onChange={(e) => setMinRating(parseFloat(e.target.value))}
                  className="w-full accent-teal-800 cursor-pointer"
                  id="filter-rating-slider"
                />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1 font-semibold">
                  <span>4.0</span>
                  <span>5.5 Stars</span>
                </div>
              </div>

              {/* Sorting option */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Sort Results
                </label>
                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 p-3 text-xs text-stone-800 focus:border-stone-400 focus:bg-white focus:outline-none transition-all cursor-pointer"
                    id="filter-select-sort"
                  >
                    <option value="rating">Top Rated</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Results List (8 cols) */}
        <div className="lg:col-span-8" id="results-feed">
          {loading && (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white" id="browse-loading">
              <Loader className="h-8 w-8 animate-spin text-teal-700 mb-2" />
              <p className="text-sm text-stone-500">Querying Voyage database...</p>
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-white p-6 text-center" id="browse-empty">
              <Tag className="h-8 w-8 text-stone-300 mb-2" />
              <h4 className="font-serif text-lg font-bold text-stone-800">No Listings Match Filters</h4>
              <p className="text-xs text-stone-500 mt-1">Try broadening your destination queries or raising the budget constraints.</p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="space-y-6" id="results-cards-list">
              {activeTab === "flights" &&
                results?.map((flight: Flight) => (
                  <div
                    key={flight.id}
                    className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm hover:border-stone-300 transition-all"
                    id={`flight-card-${flight.id}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      {/* Left: Airline Logo & flight times */}
                      <div className="flex items-center space-x-4">
                        <span className="text-3xl rounded-xl bg-stone-50 p-3 ring-1 ring-stone-100">{flight.logo}</span>
                        <div>
                          <p className="text-sm font-bold text-stone-900">{flight.airline}</p>
                          <p className="text-xs text-stone-500">{flight.flightNumber} • {flight.class}</p>
                        </div>
                      </div>

                      {/* Center: Timing Timeline */}
                      <div className="flex-1 grid grid-cols-3 items-center text-center max-w-xs">
                        <div className="text-left">
                          <p className="text-sm font-bold text-stone-900">{flight.departureTime}</p>
                          <p className="text-xs text-stone-400 font-semibold">{flight.from}</p>
                        </div>
                        <div className="relative flex flex-col items-center">
                          <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{flight.duration}</span>
                          <span className="h-0.5 w-full bg-stone-200 mt-1 relative">
                            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-teal-600" />
                          </span>
                          <span className="text-[9px] text-stone-500 font-semibold mt-1">{flight.stops}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-stone-900">{flight.arrivalTime}</p>
                          <p className="text-xs text-stone-400 font-semibold">{flight.to}</p>
                        </div>
                      </div>

                      {/* Right: Booking Actions */}
                      <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-4 sm:pt-0 border-stone-100">
                        <div>
                          <p className="text-xs text-stone-400">Total Flight Price</p>
                          <p className="font-serif text-xl font-bold text-stone-950">₹{(flight.price * 83).toLocaleString('en-IN')}</p>
                        </div>
                        <button
                          onClick={() => onBookItem("flight", flight)}
                          className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-all cursor-pointer"
                          id={`btn-book-flight-${flight.id}`}
                        >
                          Book Flight
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {activeTab === "hotels" &&
                results?.map((hotel: Hotel) => (
                  <div
                    key={hotel.id}
                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm hover:border-stone-300 transition-all flex flex-col sm:flex-row"
                    id={`hotel-card-${hotel.id}`}
                  >
                    <img
                      src={hotel.image}
                      alt={hotel.name}
                      className="h-48 sm:h-auto sm:w-64 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-serif text-lg font-bold text-stone-950">{hotel.name}</h4>
                          <span className="flex items-center space-x-1 text-xs font-bold text-amber-500 bg-amber-50 rounded px-2 py-0.5">
                            <Star className="h-3 w-3 fill-amber-500" />
                            <span>{hotel.rating}</span>
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1 font-medium">{hotel.location}</p>
                        <p className="text-xs text-stone-600 mt-3 leading-relaxed">{hotel.description}</p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {hotel.amenities?.map((amenity) => (
                            <span
                              key={amenity}
                              className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600"
                            >
                              {amenity}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-stone-400">Price per night</p>
                          <p className="font-serif text-lg font-bold text-stone-950">₹{(hotel.price * 83).toLocaleString('en-IN')}</p>
                        </div>
                        <button
                          onClick={() => onBookItem("hotel", hotel)}
                          className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-all cursor-pointer"
                          id={`btn-book-hotel-${hotel.id}`}
                        >
                          Book Stay
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {activeTab === "packages" &&
                results?.map((pkg: Package) => (
                  <div
                    key={pkg.id}
                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm hover:border-stone-300 transition-all flex flex-col sm:flex-row"
                    id={`package-card-${pkg.id}`}
                  >
                    <img
                      src={pkg.image}
                      alt={pkg.title}
                      className="h-48 sm:h-auto sm:w-64 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-serif text-lg font-bold text-stone-950">{pkg.title}</h4>
                          <span className="flex items-center space-x-1 text-xs font-bold text-amber-500 bg-amber-50 rounded px-2 py-0.5">
                            <Star className="h-3 w-3 fill-amber-500" />
                            <span>{pkg.rating}</span>
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-1 font-semibold">{pkg.destination} • {pkg.duration}</p>
                        <p className="text-xs text-stone-600 mt-3 leading-relaxed">{pkg.description}</p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {pkg.includes?.map((incl) => (
                            <span
                              key={incl}
                              className="rounded bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 border border-teal-100"
                            >
                              {incl}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-stone-400">Curated Package Price</p>
                          <p className="font-serif text-lg font-bold text-stone-950">₹{(pkg.price * 83).toLocaleString('en-IN')}</p>
                        </div>
                        <button
                          onClick={() => onBookItem("package", pkg)}
                          className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 transition-all cursor-pointer"
                          id={`btn-book-package-${pkg.id}`}
                        >
                          Book Package
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
