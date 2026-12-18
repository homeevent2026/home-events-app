import { useState } from "react";
import { User, Bell, Package, Save, CheckCircle2, ArrowLeft } from "lucide-react";

export default function Settings({
  user,
  orders,
  onUpdateUser,
  onOpenBookings,
  onOpenHelp,
  onBack,
}) {
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    email: user.email || "",
    defaultAddress: user.defaultAddress || "",
    smsUpdates: user.smsUpdates ?? true,
    emailUpdates: user.emailUpdates ?? true,
  });
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateUser({ ...user, ...form });
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-700 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
          <p className="text-sm text-slate-500">
            Manage your profile, notifications, and order history
          </p>
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={onOpenBookings}
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-orange-400 transition flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">Order History</p>
            <p className="text-xs text-slate-500">
              {orders.length} {orders.length === 1 ? "booking" : "bookings"} placed
            </p>
          </div>
        </button>

        <button
          onClick={onOpenHelp}
          className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-orange-400 transition flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm">Help Centre</p>
            <p className="text-xs text-slate-500">
              Call or email support for any issue
            </p>
          </div>
        </button>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <User className="w-5 h-5 text-orange-500" /> Profile Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Email Address
          </label>
          <input
            type="email"
            disabled
            value={form.email}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-500 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Default Home Address (Saved for faster booking)
          </label>
          <textarea
            rows={2}
            value={form.defaultAddress}
            onChange={(e) => setForm({ ...form, defaultAddress: e.target.value })}
            placeholder="Flat, Building, Area, Landmark..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* Notifications */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Bell className="w-4 h-4 text-orange-500" /> Notification Preferences
          </h3>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.smsUpdates}
              onChange={(e) => setForm({ ...form, smsUpdates: e.target.checked })}
              className="accent-orange-500 w-4 h-4"
            />
            SMS / WhatsApp updates for setup arrival & status
          </label>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.emailUpdates}
              onChange={(e) =>
                setForm({ ...form, emailUpdates: e.target.checked })
              }
              className="accent-orange-500 w-4 h-4"
            />
            Email invoices & booking confirmations
          </label>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-xl shadow flex items-center gap-2 text-sm cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Changes
          </button>
          {savedMsg && (
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Settings saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}