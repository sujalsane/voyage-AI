import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import TripPlanner from "./components/TripPlanner";
import SearchBrowse from "./components/SearchBrowse";
import BookingForm from "./components/BookingForm";
import UserDashboard from "./components/UserDashboard";
import AuthModal from "./components/AuthModal";
import { User } from "./types";
import VoiceAssistant from "./components/VoiceAssistant";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>("landing");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  
  // Search state passed to SearchBrowse
  const [searchType, setSearchType] = useState<"flights" | "hotels" | "packages">("packages");
  const [searchQuery, setSearchQuery] = useState("");

  // Booking flow state
  const [bookingType, setBookingType] = useState<"flight" | "hotel" | "package">("package");
  const [bookingItem, setBookingItem] = useState<any>(null);

  // Load session from localStorage on startup (Auth Persistence)
  useEffect(() => {
    const storedUser = localStorage.getItem("voyage_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored session:", e);
      }
    }
  }, []);

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    localStorage.setItem("voyage_user", JSON.stringify(authenticatedUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("voyage_user");
    setActiveTab("landing");
  };

  // Launch search from hero section
  const handleHeroSearch = (type: "flights" | "hotels" | "packages", query: string) => {
    setSearchType(type);
    setSearchQuery(query);
    setActiveTab(`search-${type}`);
  };

  // Launch checkout flow from an item card
  const handleBookItem = (type: "flight" | "hotel" | "package", item: any) => {
    setBookingType(type);
    setBookingItem(item);
    setActiveTab("booking");
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans text-stone-900 selection:bg-teal-100 selection:text-teal-900" id="app-root">
      {/* Global Navigation */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        onLoginClick={() => setIsAuthOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Context Router */}
      <main className="flex-1">
        {activeTab === "landing" && (
          <LandingPage
            onSearch={handleHeroSearch}
            onNavigateToPlanner={() => setActiveTab("planner")}
          />
        )}

        {activeTab === "planner" && (
          <TripPlanner
            user={user}
            onLoginClick={() => setIsAuthOpen(true)}
            onSaveItinerary={(iti) => {
              setActiveTab("dashboard");
            }}
          />
        )}

        {activeTab === "search-flights" && (
          <SearchBrowse
            key="flights"
            type="flights"
            initialQuery={searchType === "flights" ? searchQuery : ""}
            onBookItem={handleBookItem}
          />
        )}

        {activeTab === "search-hotels" && (
          <SearchBrowse
            key="hotels"
            type="hotels"
            initialQuery={searchType === "hotels" ? searchQuery : ""}
            onBookItem={handleBookItem}
          />
        )}

        {activeTab === "search-packages" && (
          <SearchBrowse
            key="packages"
            type="packages"
            initialQuery={searchType === "packages" ? searchQuery : ""}
            onBookItem={handleBookItem}
          />
        )}

        {activeTab === "booking" && (
          <BookingForm
            user={user}
            bookingType={bookingType}
            bookingItem={bookingItem}
            onBookingSuccess={() => setActiveTab("dashboard")}
            onCancel={() => setActiveTab("landing")}
          />
        )}

        {activeTab === "dashboard" && (
          <UserDashboard
            user={user}
            onLoginClick={() => setIsAuthOpen(true)}
            onEditItinerary={() => {
              // Trigger any reload necessary
            }}
          />
        )}
      </main>

      {/* Authentication Dialog */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* AI Voice Assistant Widget */}
      <VoiceAssistant
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setSearchType={setSearchType}
        setSearchQuery={setSearchQuery}
      />
    </div>
  );
}
