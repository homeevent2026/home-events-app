import { useState } from "react";
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Plus,
  Check,
} from "lucide-react";

export default function EventDetails({ experience, onBack, onProceed }) {
  const [selectedAddOns, setSelectedAddOns] = useState([]);

  if (!experience) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-slate-600 mb-4">
          Event details could not be loaded.
        </p>
        <button
          onClick={onBack}
          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
        >
          Go Back
        </button>
      </div>
    );
  }

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((item) => item.id === addOn.id)
        ? prev.filter((item) => item.id !== addOn.id)
        : [...prev, addOn]
    );
  };

  const basePrice = experience.price || 0;
  const addOnsTotal = selectedAddOns.reduce(
    (sum, item) => sum + (item.price || 0),
    0
  );
  const grandTotal = basePrice + addOnsTotal;

  const includedList = experience?.included || [];
  const requirementsList = experience?.requirements || [];
  const addOnsList = experience?.addOns || [];

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Sticky Top Back Bar */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-slate-900 truncate">
            {experience.title}
          </span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-5 space-y-6">
        {/* Top Hero Image & Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="relative h-64 md:h-96 bg-slate-100">
            <img
              src={experience.image}
              alt={experience.title}
              className="w-full h-full object-cover"
            />
            {experience.badge && (
              <span className="absolute top-4 left-4 bg-orange-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow">
                {experience.badge}
              </span>
            )}
          </div>

          <div className="p-5 md:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="text-orange-600 bg-orange-50 px-2.5 py-1 rounded-md uppercase tracking-wide">
                {experience.category}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5" /> Free Setup & Pickup
              </span>
              <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                <Clock className="w-3.5 h-3.5" /> {experience.duration}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
              {experience.title}
            </h1>

            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center text-amber-500 font-semibold">
                <Star className="w-4 h-4 fill-amber-500 mr-1" />
                {experience.rating}
              </div>
              <span className="text-slate-400">
                ({experience.reviews} verified home bookings)
              </span>
            </div>

            <p className="text-slate-600 text-sm md:text-base leading-relaxed">
              {experience.description}
            </p>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-xs text-slate-500">Base Package Price</span>
              <p className="text-3xl font-bold text-slate-900">
                ₹{basePrice.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        {/* What's Included & Requirements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              What's Included
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {includedList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Customer Requirements
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {requirementsList.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Add-Ons */}
        {addOnsList.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="font-bold text-slate-900 text-lg">
                Customize with Add-Ons
              </h2>
              <p className="text-sm text-slate-500">
                Select extras to upgrade your experience at home
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {addOnsList.map((addOn) => {
                const isSelected = selectedAddOns.some(
                  (a) => a.id === addOn.id
                );
                return (
                  <button
                    key={addOn.id}
                    onClick={() => toggleAddOn(addOn)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition cursor-pointer ${
                      isSelected
                        ? "border-orange-500 bg-orange-50/60 ring-1 ring-orange-500"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">
                        {addOn.name}
                      </p>
                      <p className="text-xs font-medium text-slate-600 mt-0.5">
                        +₹{(addOn.price || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-orange-500 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Checkout Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-4 py-3 shadow-lg z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Total Price
              {selectedAddOns.length > 0 &&
                ` (${selectedAddOns.length} add-on${
                  selectedAddOns.length > 1 ? "s" : ""
                })`}
            </p>
            <p className="text-2xl font-bold text-slate-900">
              ₹{grandTotal.toLocaleString("en-IN")}
            </p>
          </div>
          <button
            onClick={() => onProceed(experience, selectedAddOns, grandTotal)}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 md:px-10 py-3 rounded-xl shadow transition cursor-pointer"
          >
            Proceed to Book
          </button>
        </div>
      </div>
    </div>
  );
}