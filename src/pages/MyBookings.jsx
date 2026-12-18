import { Calendar, Clock, MapPin, PackageCheck } from "lucide-react";

const STATUS_STEPS = [
  "Order Received",
  "Packing Equipment",
  "Out for Setup",
  "Live",
  "Completed",
];

export default function MyBookings({ orders, onExplore }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        <p className="text-sm text-slate-500">
          Track your upcoming home event orders in real time
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <PackageCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <h2 className="font-semibold text-slate-800">No bookings yet</h2>
          <p className="text-sm text-slate-500">
            Book a Home Theatre or Celebration setup to track it here.
          </p>
          <button
            onClick={onExplore}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-lg text-sm cursor-pointer"
          >
            Browse Experiences
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentIndex = STATUS_STEPS.indexOf(order.status);
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex gap-3">
                    <img
                      src={order.image}
                      alt={order.experienceTitle}
                      className="w-16 h-16 rounded-lg object-cover shrink-0"
                    />
                    <div>
                      <span className="text-xs font-bold text-orange-600">
                        Order #{order.id}
                      </span>
                      <h3 className="font-bold text-slate-900">
                        {order.experienceTitle}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Booked on {order.createdAt}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                      {order.status}
                    </span>
                    <p className="text-lg font-bold text-slate-900 mt-1">
                      ₹{order.total.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>{order.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{order.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{order.address}</span>
                  </div>
                </div>

                {/* Live Status Tracker */}
                <div className="pt-2">
                  <div className="flex justify-between gap-1">
                    {STATUS_STEPS.map((step, idx) => {
                      const done = idx <= currentIndex;
                      return (
                        <div key={step} className="flex-1 flex flex-col items-center">
                          <div
                            className={`w-full h-2 rounded-full mb-1.5 ${
                              done ? "bg-emerald-500" : "bg-slate-200"
                            }`}
                          />
                          <span
                            className={`text-[10px] text-center leading-tight ${
                              done ? "font-semibold text-emerald-700" : "text-slate-400"
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}