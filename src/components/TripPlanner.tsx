import React, { useState } from "react";
import { Sparkles, Calendar, DollarSign, Heart, Compass, Loader, Save, ChevronRight, MapPin, Eye, Clock, AlertCircle } from "lucide-react";
import { User, Itinerary, DayPlan, Activity } from "../types";
import { motion } from "motion/react";

interface TripPlannerProps {
  user: User | null;
  onLoginClick: () => void;
  onSaveItinerary: (itinerary: Itinerary) => void;
}

const STYLE_OPTIONS = [
  { id: "balanced", name: "Balanced", desc: "A curated mix of landmark sights and local leisure." },
  { id: "luxury", name: "Ultra-Luxury", desc: "5-star dining, private charters, and elite experiences." },
  { id: "adventure", name: "Active Adventure", desc: "Hiking, exploring hidden vistas, and dynamic sports." },
  { id: "cultural", name: "Cultural & Arts", desc: "Local history, museums, artisanal crafts, and history." },
];

const INTEREST_OPTIONS = [
  "Fine Dining",
  "Museums & Galleries",
  "Scenic Hiking",
  "Boutique Shopping",
  "Historic Sites",
  "Spa & Wellness",
  "Local Markets",
  "Beach Leisure",
];

const BUDGET_OPTIONS = [
  { level: "Premium (₹20,000-₹40,000/day)", value: "Premium" },
  { level: "Elite Luxury (₹40,000-₹80,000/day)", value: "Luxury" },
  { level: "Bespoke Royal (₹80,000+/day)", value: "Bespoke" },
];

export default function TripPlanner({ user, onLoginClick, onSaveItinerary }: TripPlannerProps) {
  // Input states
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("Premium");
  const [travelStyle, setTravelStyle] = useState("balanced");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  
  // Loading and result states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [generatedItinerary, setGeneratedItinerary] = useState<Itinerary | null>(null);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination || !startDate || !endDate) {
      setError("Please specify your target destination and travel dates.");
      return;
    }

    setLoading(true);
    setError("");
    setGeneratedItinerary(null);
    setSaveStatus("idle");

    try {
      const response = await fetch("/api/planner/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination,
          startDate,
          endDate,
          budget,
          interests: selectedInterests,
          travelStyle,
          userId: user?.id || "guest",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "The AI curator encountered an issue. Please try again.");
      }

      setGeneratedItinerary(data.itinerary);
      setActiveDayIdx(0);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during trip planning.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToPortfolio = async () => {
    if (!user) {
      onLoginClick();
      return;
    }
    if (!generatedItinerary) return;

    setSaveStatus("saving");
    try {
      // Re-save/commit the current itinerary into user's DB.json
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          type: "package",
          title: `AI Trip to ${generatedItinerary.destination}`,
          destination: generatedItinerary.destination,
          price: generatedItinerary.totalEstimatedCost,
          details: {
            itineraryId: generatedItinerary.id,
            startDate: generatedItinerary.startDate,
            endDate: generatedItinerary.endDate,
            daysCount: generatedItinerary.days.length,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to register itinerary.");
      setSaveStatus("saved");
      setTimeout(() => {
        onSaveItinerary(generatedItinerary);
      }, 1200);
    } catch (err) {
      console.error(err);
      setSaveStatus("idle");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-8" id="trip-planner-view">
      <div className="mb-12 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Voyage Signature Curator</span>
        <h1 className="mt-3 font-serif text-4xl font-extrabold tracking-tight text-stone-950 md:text-5xl" id="planner-title">
          Plan Your Custom AI Voyage
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-stone-600">
          State your destination, style, and timeline. Our luxury-curator intelligence will instantly design an elite, day-by-day experience.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12" id="planner-layout-grid">
        {/* LEFT COLUMN: Input form (4 cols on lg, 12 on sm/md) */}
        <div className="lg:col-span-5" id="planner-inputs-container">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-serif text-2xl font-bold text-stone-900 mb-6 flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-teal-700" />
              <span>Trip Profile</span>
            </h2>

            {error && (
              <div className="mb-6 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-600 flex items-start space-x-2" role="alert" id="planner-error-box">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-6" id="planner-form">
              {/* Destination */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Destination
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-11 pr-4 text-sm text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                    placeholder="e.g., Tokyo, Japan"
                    id="input-destination"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                    Depart
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-11 pr-4 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                      id="input-start-date"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                    Return
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-11 pr-4 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                      id="input-end-date"
                    />
                  </div>
                </div>
              </div>

              {/* Budget Option */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
                  Budget Level
                </label>
                <div className="grid grid-cols-1 gap-2" id="budget-options">
                  {BUDGET_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.value}
                      onClick={() => setBudget(opt.value)}
                      className={`flex items-center justify-between rounded-xl border p-3 text-left text-sm transition-all cursor-pointer ${
                        budget === opt.value
                          ? "border-teal-600 bg-teal-50/40 font-semibold text-teal-900"
                          : "border-stone-200 text-stone-700 hover:border-stone-300 hover:bg-stone-50"
                      }`}
                      id={`opt-budget-${opt.value}`}
                    >
                      <span>{opt.level}</span>
                      <DollarSign className={`h-4 w-4 ${budget === opt.value ? "text-teal-700" : "text-stone-400"}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Travel Style */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
                  Travel Style
                </label>
                <div className="grid grid-cols-2 gap-2" id="style-options">
                  {STYLE_OPTIONS.map((style) => (
                    <button
                      type="button"
                      key={style.id}
                      onClick={() => setTravelStyle(style.id)}
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        travelStyle === style.id
                          ? "border-teal-600 bg-teal-50/40 text-teal-950"
                          : "border-stone-200 text-stone-700 hover:border-stone-300 hover:bg-stone-50"
                      }`}
                      id={`opt-style-${style.id}`}
                    >
                      <p className="text-xs font-bold">{style.name}</p>
                      <p className="mt-1 text-[10px] leading-tight text-stone-500">{style.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interests Checklist */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
                  Interests & Vibes
                </label>
                <div className="flex flex-wrap gap-1.5" id="interests-grid">
                  {INTEREST_OPTIONS.map((interest) => {
                    const selected = selectedInterests.includes(interest);
                    return (
                      <button
                        type="button"
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                          selected
                            ? "bg-stone-900 text-white ring-1 ring-stone-900"
                            : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                        id={`interest-btn-${interest.replace(/\s+/g, "-")}`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center space-x-2.5 rounded-xl bg-teal-800 py-3.5 font-semibold text-white shadow-md hover:bg-teal-700 disabled:bg-stone-300 transition-all cursor-pointer"
                id="btn-planner-generate-submit"
              >
                {loading ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin text-teal-300" />
                    <span>Curating your Voyage...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Custom Itinerary</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Results or loading state (7 cols on lg) */}
        <div className="lg:col-span-7" id="planner-results-container">
          {loading && (
            <div className="flex h-[500px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm" id="planner-loading-state">
              <Loader className="h-8 w-8 animate-spin text-teal-700 mb-4" />
              <h3 className="font-serif text-xl font-bold text-stone-900">Designing Your Immersive Itinerary</h3>
              <p className="mt-2 max-w-md text-sm text-stone-500">
                Our AI curator is aligning local hotspots, premier sights, Michelin-caliber restaurants, and daily themes...
              </p>
              <div className="mt-8 rounded-xl bg-stone-50 p-4 text-xs text-stone-500 border border-stone-100 max-w-sm">
                <span className="font-bold text-stone-700">Voyager Tip:</span> Selecting "Ultra-Luxury" travel style guides the curation towards private tours and historic 5-star establishments.
              </div>
            </div>
          )}

          {!loading && !generatedItinerary && (
            <div className="flex h-full min-h-[450px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50/50 p-8 text-center" id="planner-empty-state">
              <Compass className="h-10 w-10 text-stone-300 mb-4 stroke-[1.5]" />
              <h3 className="font-serif text-xl font-bold text-stone-800">Your custom itinerary awaits</h3>
              <p className="mt-2 max-w-md text-sm text-stone-500">
                Complete the profile on the left and experience Voyage AI's custom, day-by-day predictive curation.
              </p>
            </div>
          )}

          {!loading && generatedItinerary && (
            <div className="space-y-6" id="planner-itinerary-display">
              {/* Result Header */}
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">AI Blueprint Ready</span>
                    <h2 className="font-serif text-3xl font-extrabold text-stone-950 mt-1">
                      {generatedItinerary.destination}
                    </h2>
                    <p className="text-xs text-stone-500 mt-1 flex items-center space-x-1.5">
                      <Calendar className="h-3 w-3" />
                      <span>{generatedItinerary.startDate} to {generatedItinerary.endDate}</span>
                      <span className="px-1.5 py-0.5 rounded bg-stone-100 text-[10px] font-bold uppercase tracking-wider text-stone-600">
                        {generatedItinerary.travelStyle}
                      </span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-stone-400">Total Est. Cost</p>
                    <p className="font-serif text-2xl font-bold text-teal-850">
                      ₹{generatedItinerary.totalEstimatedCost.toLocaleString()}
                    </p>
                    <p className="text-[9px] text-stone-400 mt-0.5">Activities & Dining included</p>
                  </div>
                </div>

                {/* Day Selectors */}
                <div className="mt-8 flex space-x-2 overflow-x-auto pb-2 scrollbar-none" id="day-selector-pills">
                  {generatedItinerary?.days?.map((day, idx) => (
                    <button
                      key={day.dayNumber}
                      onClick={() => setActiveDayIdx(idx)}
                      className={`rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        activeDayIdx === idx
                          ? "bg-teal-800 text-white"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                      id={`day-pill-${day.dayNumber}`}
                    >
                      Day {day.dayNumber}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Day Detail */}
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8" id="active-day-detail-panel">
                <div className="border-b border-stone-100 pb-4 mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Focus of the Day</span>
                  <h3 className="font-serif text-xl font-bold text-stone-900 mt-0.5">
                    {generatedItinerary?.days?.[activeDayIdx]?.theme}
                  </h3>
                </div>

                {/* Timeline Activities */}
                <div className="relative border-l border-stone-200 ml-4 pl-6 space-y-8" id="activities-timeline">
                  {generatedItinerary?.days?.[activeDayIdx]?.activities?.map((act, actIdx) => (
                    <div key={actIdx} className="relative" id={`activity-node-${actIdx}`}>
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-teal-600 bg-white">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                      </span>

                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center space-x-2 text-xs font-semibold text-teal-800">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{act.time}</span>
                            {act.location && (
                              <span className="text-stone-400 font-normal">| {act.location}</span>
                            )}
                          </div>
                          <h4 className="font-serif text-base font-bold text-stone-950 mt-1">
                            {act.activityName}
                          </h4>
                          <p className="text-sm text-stone-600 mt-1 leading-relaxed max-w-xl">
                            {act.description}
                          </p>
                        </div>

                        <div className="rounded bg-stone-50 border border-stone-100 px-2.5 py-1 text-right self-start sm:self-auto shrink-0">
                          <p className="text-[9px] font-semibold uppercase text-stone-400">Est. Price</p>
                          <p className="text-xs font-bold text-stone-950">₹{act.cost.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action Footer: Save or Login to Save */}
                <div className="mt-12 pt-6 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    {!user ? (
                      <p className="text-xs text-stone-500">
                        <button onClick={onLoginClick} className="font-semibold text-teal-800 underline">Sign In</button> to preserve this custom itinerary in your profile.
                      </p>
                    ) : (
                      <p className="text-xs text-stone-500 flex items-center space-x-1">
                        <span>Voyage Account active: {user.name}</span>
                      </p>
                    )}
                  </div>

                  <button
                    onClick={handleSaveToPortfolio}
                    disabled={saveStatus === "saving" || saveStatus === "saved"}
                    className="flex items-center justify-center space-x-2 rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-stone-800 transition-all cursor-pointer"
                    id="btn-planner-save"
                  >
                    {saveStatus === "saving" ? (
                      <>
                        <Loader className="h-3.5 w-3.5 animate-spin" />
                        <span>Saving Portfolio...</span>
                      </>
                    ) : saveStatus === "saved" ? (
                      <>
                        <span>Saved Successfully!</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        <span>{user ? "Save Trip to Portfolio" : "Sign In & Save Itinerary"}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
