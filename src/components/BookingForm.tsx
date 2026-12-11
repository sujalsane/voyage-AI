import React, { useState } from "react";
import { User, Booking } from "../types";
import { ShieldCheck, Calendar, CreditCard, User as UserIcon, Mail, Loader, CheckCircle, ArrowLeft, Landmark } from "lucide-react";
import { motion } from "motion/react";

interface BookingFormProps {
  user: User | null;
  bookingType: "flight" | "hotel" | "package";
  bookingItem: any;
  onBookingSuccess: () => void;
  onCancel: () => void;
}

export default function BookingForm({ user, bookingType, bookingItem, onBookingSuccess, onCancel }: BookingFormProps) {
  // Booking status state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bookingConfirmed, setBookingConfirmed] = useState<Booking | null>(null);

  // Form input fields
  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestEmail, setGuestEmail] = useState(user?.email || "");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVV, setCardCVV] = useState("");

  if (!bookingItem) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center" id="booking-empty-state">
        <h3 className="font-serif text-2xl font-bold text-stone-800">No Item Selected</h3>
        <p className="text-stone-500 mt-2">Please search and select an elite flight or luxury stay to book.</p>
        <button onClick={onCancel} className="mt-6 rounded-lg bg-stone-900 px-6 py-2.5 text-xs font-semibold text-white cursor-pointer">
          Return to Explore
        </button>
      </div>
    );
  }

  // Calculate pricing breakdown
  const basePrice = Math.round(bookingItem.price * 83);
  const taxesAndFees = Math.round(basePrice * 0.12);
  const totalCost = basePrice + taxesAndFees;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id || "guest",
          type: bookingType,
          title: bookingItem.title || bookingItem.name || `${bookingItem.airline} Flight`,
          destination: bookingItem.destination || bookingItem.location || bookingItem.to,
          price: totalCost,
          details: {
            ...bookingItem,
            guestName,
            guestEmail,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to process luxury booking transaction.");
      }

      setBookingConfirmed(data.booking);
    } catch (err: any) {
      setError(err.message || "An unexpected transaction error occurred.");
    } finally {
      setLoading(false);
    }
  };

  // Render Confirmation Screen
  if (bookingConfirmed) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16" id="booking-confirmation-view">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 md:p-10 text-center shadow-xl">
          <div className="inline-flex rounded-full bg-teal-50 p-4 text-teal-700 mb-6">
            <CheckCircle className="h-12 w-12" />
          </div>

          <h2 className="font-serif text-3xl font-extrabold text-stone-950">Voyage Confirmed</h2>
          <p className="text-sm text-stone-500 mt-2">
            Your premium transaction was processed securely. An elegant itinerary has been dispatched to{" "}
            <span className="font-semibold text-stone-950">{guestEmail}</span>.
          </p>

          {/* Details Ticket */}
          <div className="mt-8 rounded-xl border border-stone-100 bg-stone-50/50 p-6 text-left space-y-4">
            <div className="flex justify-between border-b border-stone-100 pb-3 text-xs font-semibold">
              <span className="text-stone-400">BOOKING REFERENCE</span>
              <span className="text-stone-900 tracking-wider font-mono">{bookingConfirmed.id.toUpperCase()}</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Reserved Experience</span>
              <h4 className="font-serif text-lg font-bold text-stone-900">{bookingConfirmed.title}</h4>
              <p className="text-xs text-stone-500">{bookingConfirmed.destination}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-stone-100 pt-3">
              <div>
                <p className="text-[9px] font-bold text-stone-400 uppercase">Primary Passenger</p>
                <p className="text-xs font-semibold text-stone-800 mt-0.5">{guestName}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold text-stone-400 uppercase">Confirmed Date</p>
                <p className="text-xs font-semibold text-stone-800 mt-0.5">{bookingConfirmed.bookingDate}</p>
              </div>
            </div>

            <div className="flex justify-between border-t border-stone-100 pt-3 text-xs font-bold text-stone-900">
              <span>Total Cost Paid</span>
              <span>₹{bookingConfirmed.price.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={onBookingSuccess}
              className="rounded-lg bg-teal-800 px-6 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 transition-all cursor-pointer"
              id="btn-goto-dashboard"
            >
              Go to Your Portfolio
            </button>
            <button
              onClick={onCancel}
              className="rounded-lg border border-stone-200 bg-white px-6 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-all cursor-pointer"
              id="btn-return-home"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-8" id="booking-checkout-view">
      <button
        onClick={onCancel}
        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 mb-8 cursor-pointer"
        id="btn-cancel-checkout"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to search feed</span>
      </button>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12" id="checkout-grid">
        {/* LEFT COLUMN: Input form (7 cols) */}
        <div className="lg:col-span-7" id="checkout-form-container">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="font-serif text-2xl font-bold text-stone-900 mb-6 flex items-center space-x-2">
              <ShieldCheck className="h-6 w-6 text-teal-700" />
              <span>Checkout Security</span>
            </h2>

            {error && (
              <div className="mb-6 rounded-xl bg-red-50 p-4 text-xs font-medium text-red-600" role="alert" id="checkout-error-box">
                {error}
              </div>
            )}

            <form onSubmit={handleCheckoutSubmit} className="space-y-6" id="checkout-form">
              {/* Contact Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">1. Contact & Passenger Details</h3>
                
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Passenger Name</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                        <UserIcon className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 pl-10 pr-4 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                        placeholder="John Doe"
                        id="checkout-input-name"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Email Address</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 pl-10 pr-4 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                        placeholder="john@voyageai.com"
                        id="checkout-input-email"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="space-y-4 border-t border-stone-100 pt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">2. Secure Payment Gateway</h3>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5">Credit Card Number</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 pl-10 pr-4 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                      placeholder="4111 •••• •••• ••••"
                      id="checkout-input-card"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Expiration Date</label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-4 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                      placeholder="MM/YY"
                      id="checkout-input-expiry"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">Security Code (CVV)</label>
                    <input
                      type="password"
                      required
                      value={cardCVV}
                      onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, "").slice(0, 3))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2.5 px-4 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
                      placeholder="•••"
                      id="checkout-input-cvv"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-stone-100 pt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center space-x-2 rounded-xl bg-stone-950 py-3.5 font-semibold text-white shadow-md hover:bg-stone-850 disabled:bg-stone-300 transition-all cursor-pointer"
                  id="btn-checkout-submit"
                >
                  {loading ? (
                    <Loader className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>Process Confirmed Booking — ₹{totalCost.toLocaleString('en-IN')}</span>
                  )}
                </button>
                <p className="text-center text-[10px] text-stone-400 mt-3 font-semibold flex items-center justify-center space-x-1">
                  <ShieldCheck className="h-3 w-3 text-teal-600" />
                  <span>256-bit Secure TLS Encryption. Verified Voyage Guarantee.</span>
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Ticket Breakdown Summary (5 cols) */}
        <div className="lg:col-span-5" id="checkout-summary-container">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8">
            <h3 className="font-serif text-lg font-bold text-stone-900 mb-4 pb-3 border-b border-stone-100">
              Fare Summary
            </h3>

            {/* Ticket item info */}
            <div className="space-y-3 mb-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded border border-teal-100">
                {bookingType}
              </span>
              <h4 className="font-serif text-xl font-bold text-stone-950 leading-snug">
                {bookingItem.title || bookingItem.name || `${bookingItem.airline} Flight`}
              </h4>
              <p className="text-xs text-stone-500 font-semibold">
                {bookingItem.destination || bookingItem.location || `${bookingItem.from} to ${bookingItem.to}`}
              </p>
            </div>

            {/* Price lines */}
            <div className="space-y-3 border-t border-stone-100 pt-4 text-sm" id="checkout-price-lines">
              <div className="flex justify-between text-stone-600">
                <span>Base Fare</span>
                <span>₹{basePrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Local Taxes & Luxury Fees</span>
                <span>₹{taxesAndFees.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between font-bold text-stone-900 border-t border-stone-100 pt-3 text-base">
                <span>Total Amount Due</span>
                <span className="text-teal-850">₹{totalCost.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Guarantees */}
            <div className="mt-8 rounded-xl bg-stone-50 border border-stone-100 p-4 space-y-3 text-xs text-stone-500">
              <div className="flex items-start space-x-2.5">
                <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                <p><strong>Voyage Guarantee:</strong> Flexible bookings allow 100% credit refunds up to 24 hours prior to travel dates.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
