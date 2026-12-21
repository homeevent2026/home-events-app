import { useState } from "react";
import { ArrowLeft, Calendar, Clock, MapPin, Users, CheckCircle2 } from "lucide-react";

const TIME_SLOTS = [
  "2:00 PM – 6:00 PM",
  "6:00 PM – 10:00 PM",
  "10:00 PM – 2:00 AM",
];

const SPACE_TYPES = [
  "Indoor Living Room",
  "Terrace / Rooftop",
  "Backyard / Garden",
  "Bedroom",
];

export default function Checkout({ bookingDraft, onBack, onConfirmOrder }) {
  const { experience, addOns, total } = bookingDraft;

  const [form, setForm] = useState({
    date: "",
    timeSlot: TIME_SLOTS[1],
    spaceType: SPACE_TYPES[0],
    guests: 4,
    customerName: "",
    phone: "",
    address: "",
    landmark: "",
    liftAvailable: "Yes",
    notes: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const order = {
      id: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleString("en-IN"),
      experienceId: experience.id,
      experienceTitle: experience.title,
      category: experience.category,
      image: experience.image,
      included: experience.includes || experience.included || [],
      addOns,
      total,
      status: "Order Received",
      ...form,
    };
    onConfirmOrder(order);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <div className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-slate-900">Complete Your Booking</span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Form Fields */}
          <div className="lg:col-span-2 space-y-5">
            {/* Schedule & Setup */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-500" /> Event Date & Setup
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Event Date *
                  </label>
                  <input
                    required
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Setup Space Type *
                  </label>
                  <select
                    name="spaceType"
                    value={form.spaceType}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {SPACE_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-2 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Select Time Slot *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setForm((p) => ({ ...p, timeSlot: slot }))}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition cursor-pointer ${
                        form.timeSlot === slot
                          ? "bg-orange-500 text-white border-orange-500"
                          : "bg-white text-slate-700 border-slate-200 hover:border-orange-400"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Number of Guests
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, guests: Math.max(1, p.guests - 1) }))
                    }
                    className="w-9 h-9 rounded-lg border border-slate-300 font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-semibold text-slate-900 w-8 text-center">
                    {form.guests}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, guests: p.guests + 1 }))
                    }
                    className="w-9 h-9 rounded-lg border border-slate-300 font-bold hover:bg-slate-100 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Contact & Address */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-500" /> Contact & Home Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="e.g. Rohan Sharma"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Complete Home Address (Flat, Building, Area) *
                </label>
                <textarea
                  required
                  rows={2}
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Flat 402, Sunshine Residency, Baner..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nearby Landmark
                  </label>
                  <input
                    type="text"
                    name="landmark"
                    value={form.landmark}
                    onChange={handleChange}
                    placeholder="Near Metro Station / Park"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Lift Available?
                  </label>
                  <select
                    name="liftAvailable"
                    value={form.liftAvailable}
                    onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="Yes">Yes (Lift available)</option>
                    <option value="No">No (Stairs only)</option>
                    <option value="Ground Floor">Ground Floor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Special Notes / Movie Theme (Optional)
                </label>
                <textarea
                  rows={2}
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="e.g. Surprise birthday message on screen, please arrive 45 mins early..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-20 space-y-4">
              <h2 className="font-bold text-slate-900 text-base">Order Summary</h2>
              <div className="flex gap-3">
                <img
                  src={experience.image}
                  alt={experience.title}
                  className="w-16 h-16 rounded-lg object-cover shrink-0"
                />
                <div>
                  <p className="font-semibold text-sm text-slate-900 leading-snug">
                    {experience.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Base: ₹{experience.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {addOns.length > 0 && (
                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Selected Add-Ons
                  </p>
                  {addOns.map((a) => (
                    <div key={a.id} className="flex justify-between text-xs text-slate-700">
                      <span>{a.name}</span>
                      <span>+₹{a.price.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-slate-200 pt-3 flex justify-between items-center">
                <span className="font-bold text-slate-900">Total Payable</span>
                <span className="text-2xl font-bold text-slate-900">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl shadow flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" /> Confirm Booking
              </button>
              <p className="text-[11px] text-center text-slate-400">
                Free setup & pickup included. Pay on setup or online.
              </p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}