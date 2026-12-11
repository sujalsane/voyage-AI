export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Activity {
  time: string;
  activityName: string;
  description: string;
  cost: number;
  location?: string;
}

export interface DayPlan {
  dayNumber: number;
  theme: string;
  activities: Activity[];
}

export interface Itinerary {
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

export interface Flight {
  id: string;
  airline: string;
  logo: string;
  flightNumber: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  class: string;
  rating: number;
  stops: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviews: number;
  image: string;
  price: number;
  amenities: string[];
  description: string;
}

export interface Package {
  id: string;
  title: string;
  destination: string;
  duration: string;
  rating: number;
  reviews: number;
  image: string;
  price: number;
  includes: string[];
  description: string;
}

export interface Booking {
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
