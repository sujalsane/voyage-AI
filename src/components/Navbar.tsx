import { Compass, User as UserIcon, LogOut, Plane, Hotel, Sparkles, FolderHeart } from "lucide-react";
import { User } from "../types";

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  onLoginClick: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Navbar({ user, onLogout, onLoginClick, activeTab, setActiveTab }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-200 bg-white/80 backdrop-blur-md" id="app-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-8">
        {/* Logo */}
        <div 
          onClick={() => setActiveTab("landing")}
          className="flex cursor-pointer items-center space-x-2 text-stone-900 transition-all hover:opacity-90"
          id="logo-container"
        >
          <Compass className="h-6 w-6 stroke-[2] text-teal-700" />
          <span className="font-serif text-xl font-bold tracking-tight text-stone-900">
            Voyage <span className="font-sans font-light text-teal-800">AI</span>
          </span>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center space-x-8" id="desktop-nav">
          <button
            onClick={() => setActiveTab("landing")}
            className={`flex items-center space-x-1.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "landing" ? "text-teal-800" : "text-stone-600 hover:text-stone-900"
            }`}
            id="nav-link-home"
          >
            <span>Explore</span>
          </button>
          
          <button
            onClick={() => setActiveTab("planner")}
            className={`flex items-center space-x-1.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === "planner" ? "text-teal-800 font-semibold" : "text-stone-600 hover:text-stone-900"
            }`}
            id="nav-link-planner"
          >
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            <span>AI Trip Planner</span>
          </button>

          <button
            onClick={() => setActiveTab("search-flights")}
            className={`flex items-center space-x-1.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab.startsWith("search-flights") ? "text-teal-800" : "text-stone-600 hover:text-stone-900"
            }`}
            id="nav-link-flights"
          >
            <Plane className="h-3.5 w-3.5" />
            <span>Flights</span>
          </button>

          <button
            onClick={() => setActiveTab("search-hotels")}
            className={`flex items-center space-x-1.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab.startsWith("search-hotels") ? "text-teal-800" : "text-stone-600 hover:text-stone-900"
            }`}
            id="nav-link-hotels"
          >
            <Hotel className="h-3.5 w-3.5" />
            <span>Hotels</span>
          </button>

          <button
            onClick={() => setActiveTab("search-packages")}
            className={`flex items-center space-x-1.5 text-sm font-medium transition-colors cursor-pointer ${
              activeTab.startsWith("search-packages") ? "text-teal-800" : "text-stone-600 hover:text-stone-900"
            }`}
            id="nav-link-packages"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Packages</span>
          </button>
        </nav>

        {/* User / Authentication Actions */}
        <div className="flex items-center space-x-4" id="nav-actions">
          {user ? (
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`flex items-center space-x-2 rounded-full border border-stone-200 px-4 py-1.5 text-sm font-medium transition-all cursor-pointer ${
                  activeTab === "dashboard"
                    ? "bg-teal-50 border-teal-200 text-teal-800"
                    : "bg-white text-stone-700 hover:bg-stone-50"
                }`}
                id="btn-nav-dashboard"
              >
                <FolderHeart className="h-4 w-4 text-teal-600" />
                <span className="hidden sm:inline">{user.name}</span>
              </button>

              <button
                onClick={onLogout}
                className="p-2 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-full transition-all cursor-pointer"
                title="Sign Out"
                id="btn-nav-logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="flex items-center space-x-2 rounded-full bg-stone-950 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-stone-800 shadow-sm cursor-pointer"
              id="btn-nav-login"
            >
              <UserIcon className="h-4 w-4" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
