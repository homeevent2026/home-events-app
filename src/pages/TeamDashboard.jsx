import { useState } from "react";
import { Phone, MapPin, Users, CheckSquare } from "lucide-react";

const STATUS_OPTIONS = [
  "Order Received",
  "Packing Equipment",
  "Out for Setup",
  "Live",
  "Completed",
];

export default function TeamDashboard({ orders, onUpdateStatus }) {
  const [filter, setFilter] = useState("All");

  const filteredOrders =
    filter === "All" ? orders : orders.filter((o) => o.status === filter);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingCount = orders.filter(
    (o) => o.status !== "Completed" && o.status !== "Live"
  ).length;
  const liveCount = orders.filter((o) => o.status === "Live").length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Team Order Dashboard</h1>
        <p className="text-sm text-slate-500">
          Manage incoming home event orders, packing checklists, and live setup status
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total Orders</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{orders.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Pending Setup</p>
          <p className="text-2xl font-bold text-orange-600 mt-1">{pendingCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Live Events</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{liveCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["All", ...STATUS_OPTIONS].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              filter === tab
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-600 border border-slate-200 hover:border-orange-400"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No orders in "{filter}" status yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                      #{order.id}
                    </span>
                    <span className="text-xs text-slate-500">
                      {order.date} • {order.timeSlot}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg mt-1">
                    {order.experienceTitle}
                  </h3>
                  <p className="text-sm font-medium text-slate-700">
                    Customer: {order.customerName}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-1.5">
                  <select
                    value={order.status}
                    onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <span className="text-sm font-bold text-slate-900">
                    ₹{order.total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <b>{order.phone}</b>
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span>
                      {order.address}
                      {order.landmark ? ` (Near ${order.landmark})` : ""} • Lift:{" "}
                      <b>{order.liftAvailable}</b>
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Space: <b>{order.spaceType}</b> • Guests: <b>{order.guests}</b>
                  </p>
                  {order.notes && (
                    <p className="bg-amber-50 text-amber-800 border border-amber-200 rounded-lg p-2 mt-1">
                      <b>Note:</b> {order.notes}
                    </p>
                  )}
                </div>

                {/* Packing Checklist */}
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <p className="font-semibold text-slate-800 mb-1.5 flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                    Equipment Packing List
                  </p>
                  <ul className="space-y-1 list-disc list-inside text-slate-600">
                    {order.included?.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                    {order.addOns?.map((a) => (
                      <li key={a.id} className="font-medium text-orange-700">
                        Add-on: {a.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}