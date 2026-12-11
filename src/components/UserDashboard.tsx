import React, { useState, useEffect } from "react";
import { User, Itinerary, Booking, DayPlan, Activity } from "../types";
import { Sparkles, Calendar, Compass, User as UserIcon, Loader, Save, Trash2, Edit2, ShieldCheck, Plane, Hotel, CheckCircle, HelpCircle } from "lucide-react";
import { motion } from "motion/react";

interface UserDashboardProps {
  user: User | null;
  onLoginClick: () => void;
  onEditItinerary: () => void;
}

export default function UserDashboard({ user, onLoginClick, onEditItinerary }: UserDashboardProps) {
  const [loading, setLoading] = useState(false);
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");

  // Editing state for active itinerary
  const [editingItinerary, setEditingItinerary] = useState<Itinerary | null>(null);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/dashboard?userId=${user.id}`);
      if (!response.ok) {
        throw new Error("Failed to load user portfolio data.");
      }
      const data = await response.json();
      setItineraries(data.itineraries || []);
      setBookings(data.bookings || []);
    } catch (err: any) {
      setError(err.message || "An error occurred fetching dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const handleDeleteItinerary = async (id: string) => {
    if (!confirm("Are you sure you want to delete this custom itinerary?")) return;

    try {
      const response = await fetch(`/api/itineraries/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete itinerary.");
      
      setItineraries(itineraries.filter((i) => i.id !== id));
      if (editingItinerary?.id === id) {
        setEditingItinerary(null);
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete itinerary.");
    }
  };

  const handleUpdateItinerary = async () => {
    if (!editingItinerary) return;
    setSavingEdit(true);

    try {
      const response = await fetch(`/api/itineraries/${editingItinerary.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          days: editingItinerary.days,
          totalEstimatedCost: editingItinerary.totalEstimatedCost,
        }),
      });

      if (!response.ok) throw new Error("Failed to update itinerary.");
      
      const data = await response.json();
      setItineraries(itineraries.map((i) => (i.id === data.itinerary.id ? data.itinerary : i)));
      setEditingItinerary(null);
      onEditItinerary();
      alert("Itinerary updated successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to update itinerary.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleActivityChange = (dayIdx: number, actIdx: number, field: keyof Activity, value: any) => {
    if (!editingItinerary) return;

    const updatedDays = [...editingItinerary.days];
    const updatedActivities = [...updatedDays[dayIdx].activities];
    
    updatedActivities[actIdx] = {
      ...updatedActivities[actIdx],
      [field]: field === "cost" ? parseFloat(value) || 0 : value,
    };

    updatedDays[dayIdx] = {
      ...updatedDays[dayIdx],
      activities: updatedActivities,
    };

    // Re-calculate total price
    let sum = 0;
    updatedDays.forEach((d) => d.activities.forEach((a) => (sum += a.cost)));

    setEditingItinerary({
      ...editingItinerary,
      days: updatedDays,
      totalEstimatedCost: sum,
    });
  };

  // 1. GUEST USER STATE
  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center" id="dashboard-guest-state">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 md:p-12 shadow-sm">
          <Compass className="mx-auto h-12 w-12 text-stone-300 stroke-[1.5] mb-6" />
          <h2 className="font-serif text-3xl font-extrabold text-stone-950">Your Voyage Portfolio</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-500 max-w-md mx-auto">
            Create custom plans, track active flight reservations, and customize AI itineraries on a secure, premium hub.
          </p>
          <button
            onClick={onLoginClick}
            className="mt-8 rounded-xl bg-stone-900 px-6 py-3 text-xs font-semibold text-white hover:bg-stone-800 transition-all cursor-pointer"
            id="dashboard-guest-signin"
          >
            Sign In & Open Portfolio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-8" id="dashboard-view">
      {/* Header Profile Summary */}
      <div className="mb-12 rounded-2xl bg-stone-900 text-white p-8 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center opacity-15" />
        <div className="relative z-10 flex items-center space-x-4">
          <div className="rounded-full bg-teal-500/10 p-3 ring-1 ring-teal-400/30 text-teal-300">
            <UserIcon className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300">VOYAGE PORTFOLIO MEMBER</span>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-50 mt-1">{user.name}</h1>
            <p className="text-xs text-stone-400 mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="relative z-10 flex items-center space-x-6 text-left sm:text-right">
          <div>
            <p className="text-xs text-stone-400">Custom Planners</p>
            <p className="font-serif text-2xl font-bold text-teal-300">{itineraries.length}</p>
          </div>
          <div className="border-l border-stone-800 h-8" />
          <div>
            <p className="text-xs text-stone-400">Total Bookings</p>
            <p className="font-serif text-2xl font-bold text-teal-300">{bookings.length}</p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white" id="dashboard-loading">
          <Loader className="h-8 w-8 animate-spin text-teal-700 mb-2" />
          <p className="text-sm text-stone-500">Retrieving secure portfolios...</p>
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12" id="dashboard-layout-grid">
          {/* LEFT: SAVED ITINERARIES (7 cols) */}
          <div className="lg:col-span-7 space-y-6" id="itineraries-section">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-2xl font-bold text-stone-900 flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-teal-700" />
                <span>Your Curated Itineraries</span>
              </h2>
            </div>

            {itineraries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-200 bg-white p-8 text-center" id="itineraries-empty">
                <Compass className="h-8 w-8 text-stone-300 mx-auto mb-2" />
                <h4 className="font-serif text-base font-bold text-stone-800">No custom plans saved yet</h4>
                <p className="text-xs text-stone-500 mt-1">Head to the AI Trip Planner tab to design your first premium blueprint.</p>
              </div>
            ) : (
              <div className="space-y-6" id="itineraries-list">
                {itineraries.map((iti) => (
                  <div key={iti.id} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm hover:border-stone-300 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-4 mb-4">
                      <div>
                        <h3 className="font-serif text-xl font-bold text-stone-990">{iti.destination}</h3>
                        <p className="text-[10px] text-stone-400 mt-0.5">{iti.startDate} to {iti.endDate} • {iti.travelStyle}</p>
                      </div>

                      <div className="flex items-center space-x-3 self-start sm:self-auto">
                        <span className="text-sm font-bold text-teal-800">₹{(iti.totalEstimatedCost * 83).toLocaleString('en-IN')}</span>
                        <button
                          onClick={() => {
                            setEditingItinerary(iti);
                            setActiveDayIdx(0);
                          }}
                          className="p-1.5 text-stone-500 hover:text-stone-800 hover:bg-stone-50 rounded transition-all cursor-pointer"
                          title="Edit Itinerary details"
                          id={`btn-edit-itinerary-${iti.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItinerary(iti.id)}
                          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer"
                          title="Delete itinerary"
                          id={`btn-delete-itinerary-${iti.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Compact View of Days/Activities */}
                    <div className="space-y-3">
                      {iti.days && iti.days.slice(0, 2).map((day) => (
                        <div key={day.dayNumber} className="text-xs">
                          <span className="font-bold text-stone-400 uppercase tracking-wider">Day {day.dayNumber}: </span>
                          <span className="text-stone-800 font-semibold">{day.theme}</span>
                        </div>
                      ))}
                      {iti.days && iti.days.length > 2 && (
                        <p className="text-[10px] text-stone-400 font-medium italic">+ {iti.days.length - 2} more curated days planned</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: RECENT BOOKINGS & EDIT MODAL PREVIEW (5 cols) */}
          <div className="lg:col-span-5 space-y-6" id="bookings-section">
            <h2 className="font-serif text-2xl font-bold text-stone-900 flex items-center space-x-2 mb-4">
              <CheckCircle className="h-5 w-5 text-teal-700" />
              <span>Confirmed Reservations</span>
            </h2>

            {bookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-200 bg-white p-8 text-center" id="bookings-empty">
                <Plane className="h-8 w-8 text-stone-300 mx-auto mb-2" />
                <h4 className="font-serif text-base font-bold text-stone-800">No active bookings</h4>
                <p className="text-xs text-stone-500 mt-1">Explore our Flights or Hotels tabs to coordinate luxury accommodations.</p>
              </div>
            ) : (
              <div className="space-y-4" id="bookings-list">
                {bookings.map((booking) => {
                  const isFlight = booking.type === "flight";
                  return (
                    <div key={booking.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs relative" id={`dashboard-booking-card-${booking.id}`}>
                      <div className="flex items-center space-x-3">
                        <span className="rounded-xl bg-stone-50 p-2.5 border border-stone-100 text-stone-600">
                          {isFlight ? <Plane className="h-4 w-4" /> : <Hotel className="h-4 w-4" />}
                        </span>
                        <div className="flex-1">
                          <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold">{booking.type}</p>
                          <h4 className="font-serif text-base font-bold text-stone-950 mt-0.5 leading-tight">{booking.title}</h4>
                          <p className="text-[10px] text-stone-500 mt-0.5">{booking.destination} • {booking.bookingDate}</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                        <div className="flex items-center space-x-1 text-teal-800 text-[10px] font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                          <ShieldCheck className="h-3 w-3" />
                          <span>CONFIRMED</span>
                        </div>
                        <span className="text-xs font-bold text-stone-900">₹{booking.price.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DYNAMIC INLINE ITINERARY EDITOR DIALOG */}
      {editingItinerary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="itinerary-editor-overlay">
          <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => setEditingItinerary(null)} />
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-stone-200 max-h-[85vh] flex flex-col" id="itinerary-editor-modal">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-stone-100 shrink-0">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Voyage Editor</span>
                <h3 className="font-serif text-2xl font-bold text-stone-950 mt-0.5">Customize {editingItinerary.destination}</h3>
              </div>
              <button onClick={() => setEditingItinerary(null)} className="p-1 text-stone-400 hover:text-stone-700 font-semibold text-sm cursor-pointer">
                Close
              </button>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto py-6 flex-1 space-y-6 scrollbar-none" id="editor-modal-body">
              {/* Day Selection Tabs */}
              <div className="flex space-x-1.5 overflow-x-auto pb-2 border-b border-stone-100" id="editor-day-selector">
                {editingItinerary.days?.map((day, idx) => (
                  <button
                    key={day.dayNumber}
                    onClick={() => setActiveDayIdx(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      activeDayIdx === idx ? "bg-stone-950 text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                    }`}
                  >
                    Day {day.dayNumber}
                  </button>
                ))}
              </div>

              {/* Day Theme edit */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Focus Theme</label>
                <input
                  type="text"
                  value={editingItinerary.days?.[activeDayIdx]?.theme || ""}
                  onChange={(e) => {
                    const updatedDays = [...(editingItinerary.days || [])];
                    if (updatedDays[activeDayIdx]) {
                      updatedDays[activeDayIdx].theme = e.target.value;
                      setEditingItinerary({ ...editingItinerary, days: updatedDays });
                    }
                  }}
                  className="w-full rounded-xl border border-stone-200 py-2.5 px-4 text-sm text-stone-950 focus:border-stone-400 focus:outline-none"
                />
              </div>

              {/* Day Activities editor */}
              <div className="space-y-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">Activities Timeline</h4>
                {editingItinerary.days?.[activeDayIdx]?.activities?.map((act, actIdx) => (
                  <div key={actIdx} className="rounded-xl border border-stone-100 p-4 bg-stone-50/50 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Time</label>
                        <input
                          type="text"
                          value={act.time}
                          onChange={(e) => handleActivityChange(activeDayIdx, actIdx, "time", e.target.value)}
                          className="w-full rounded bg-white border border-stone-200 p-2 text-xs text-stone-900"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Activity Name</label>
                        <input
                          type="text"
                          value={act.activityName}
                          onChange={(e) => handleActivityChange(activeDayIdx, actIdx, "activityName", e.target.value)}
                          className="w-full rounded bg-white border border-stone-200 p-2 text-xs text-stone-900 font-semibold"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Base Cost (USD)</label>
                        <input
                          type="number"
                          value={act.cost}
                          onChange={(e) => handleActivityChange(activeDayIdx, actIdx, "cost", e.target.value)}
                          className="w-full rounded bg-white border border-stone-200 p-2 text-xs text-stone-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Description</label>
                      <textarea
                        value={act.description}
                        onChange={(e) => handleActivityChange(activeDayIdx, actIdx, "description", e.target.value)}
                        className="w-full rounded bg-white border border-stone-200 p-2 text-xs text-stone-900 h-16 resize-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-stone-100 flex items-center justify-between shrink-0">
              <div className="text-left">
                <p className="text-[10px] text-stone-400">Recalculated Est. Cost</p>
                <p className="text-base font-bold text-teal-850">₹{(editingItinerary.totalEstimatedCost * 83).toLocaleString('en-IN')}</p>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setEditingItinerary(null)}
                  className="rounded-lg border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateItinerary}
                  disabled={savingEdit}
                  className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:bg-stone-300 transition-all cursor-pointer flex items-center space-x-1.5"
                  id="btn-save-itinerary-edits"
                >
                  {savingEdit ? (
                    <Loader className="h-3 w-3 animate-spin text-teal-300" />
                  ) : (
                    <Save className="h-3 w-3" />
                  )}
                  <span>Commit Edits</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
