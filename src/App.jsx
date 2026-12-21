import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Film,
  Home,
  ClipboardList,
  Lock,
  LogOut,
  ArrowLeft,
  User,
  HelpCircle,
  Settings as SettingsIcon,
} from "lucide-react";
import EventCard from "./components/EventCard";
import HeroSlider from "./components/HeroSlider";
import EventDetails from "./pages/EventDetails";
import Checkout from "./pages/Checkout";
import MyBookings from "./pages/MyBookings";
import TeamDashboard from "./pages/TeamDashboard";
import AuthModal from "./pages/AuthModal";
import HelpCentre from "./pages/HelpCentre";
import Settings from "./pages/Settings";
import Payment from "./pages/Payment";

const API_URL = "https://home-events-backend.onrender.com/api";
const SESSION_KEY = "home_events_current_user_v1";
const STAFF_PIN = "2026";

export default function App() {
  const [activeTab, setActiveTab] = useState("home"); // "home" | "bookings" | "help" | "settings"
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.hash === "#admin"
  );
  const [isStaffAuthenticated, setIsStaffAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Customer Auth State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  // Catalog State (fetched from MongoDB Atlas)
  const [categories, setCategories] = useState(["All"]);
  const [experiences, setExperiences] = useState([]);
  const [loadingExperiences, setLoadingExperiences] = useState(true);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedExp, setSelectedExp] = useState(null);
  const [bookingDraft, setBookingDraft] = useState(null);
  const [paymentDraft, setPaymentDraft] = useState(null);
  const [orders, setOrders] = useState([]);

  // Fetch experiences from MongoDB Atlas via backend
  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        setLoadingExperiences(true);
        const res = await fetch(`${API_URL}/experiences`);
        if (!res.ok) throw new Error("Failed to load experiences");
        const data = await res.json();
        setCategories(data.categories || ["All"]);
        setExperiences(data.experiences || []);
      } catch (err) {
        console.error("Failed to fetch experiences:", err);
      } finally {
        setLoadingExperiences(false);
      }
    };
    fetchExperiences();
  }, []);

  // Fetch orders from MongoDB Atlas
  const fetchOrders = useCallback(async () => {
    try {
      const url =
        isAdminRoute && isStaffAuthenticated
          ? `${API_URL}/orders`
          : currentUser
          ? `${API_URL}/orders?userId=${currentUser.id}`
          : null;

      if (!url) {
        setOrders([]);
        return;
      }

      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    }
  }, [isAdminRoute, isStaffAuthenticated, currentUser]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [currentUser]);

  useEffect(() => {
    const handleHashChange = () => {
      setIsAdminRoute(window.location.hash === "#admin");
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    if (pendingAction === "bookings") {
      setActiveTab("bookings");
    } else if (pendingAction === "settings") {
      setActiveTab("settings");
    }
    setPendingAction(null);
  };

  const handleUpdateUser = async (updatedUser) => {
    try {
      const res = await fetch(`${API_URL}/users/${updatedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedUser),
      });
      if (!res.ok) return;
      const data = await res.json();
      setCurrentUser(data);
    } catch (err) {
      console.error("Failed to update user:", err);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOrders([]);
    setActiveTab("home");
    setPaymentDraft(null);
    setBookingDraft(null);
  };

  const openBookingsTab = () => {
    if (!currentUser) {
      setPendingAction("bookings");
      setShowAuthModal(true);
      return;
    }
    setActiveTab("bookings");
  };

  const openSettingsTab = () => {
    if (!currentUser) {
      setPendingAction("settings");
      setShowAuthModal(true);
      return;
    }
    setActiveTab("settings");
  };

  const handleStaffLogin = (e) => {
    e.preventDefault();
    if (pinInput === STAFF_PIN) {
      setIsStaffAuthenticated(true);
      setPinError("");
      setPinInput("");
    } else {
      setPinError("Incorrect PIN. Please try again.");
    }
  };

  const exitAdmin = () => {
    window.location.hash = "";
    setIsAdminRoute(false);
  };

  const handleConfirmOrder = async (newOrder) => {
    const orderWithUser = {
      ...newOrder,
      userId: currentUser?.id,
      userEmail: currentUser?.email,
    };

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderWithUser),
      });
      if (!res.ok) {
        alert("Could not save booking. Please try again.");
        return;
      }
      const savedOrder = await res.json();
      setOrders((prev) => [savedOrder, ...prev]);
      setPaymentDraft(null);
      setBookingDraft(null);
      setSelectedExp(null);
      setActiveTab("bookings");
    } catch (err) {
      console.error("Failed to create order:", err);
      alert("Server error while saving booking.");
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) return;
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // --- HIDDEN MANAGEMENT PORTAL (#admin) ---
  if (isAdminRoute) {
    if (!isStaffAuthenticated) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl p-6 md:p-8 w-full max-w-sm shadow-2xl space-y-5">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">
                Management Login
              </h1>
              <p className="text-xs text-slate-500">
                Authorized HomeEvents team members only
              </p>
            </div>

            <form onSubmit={handleStaffLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Enter Team PIN
                </label>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••"
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-center tracking-widest text-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  autoFocus
                />
                {pinError && (
                  <p className="text-xs text-red-600 mt-1.5 text-center">
                    {pinError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg shadow transition cursor-pointer"
              >
                Unlock Dashboard
              </button>
            </form>

            <button
              onClick={exitAdmin}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 cursor-pointer pt-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Customer Site
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50">
        <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-orange-500 p-1.5 rounded-lg">
                <Film className="w-5 h-5 text-white" />
              </div>
              <span className="text-base font-bold">
                Home<span className="text-orange-400">Events</span>{" "}
                <span className="text-xs font-normal text-slate-300">
                  | Staff Portal
                </span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={exitAdmin}
                className="text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                View Store
              </button>
              <button
                onClick={() => {
                  setIsStaffAuthenticated(false);
                  exitAdmin();
                }}
                className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Lock
              </button>
            </div>
          </div>
        </header>

        <TeamDashboard orders={orders} onUpdateStatus={handleUpdateStatus} />
      </div>
    );
  }

  // --- CUSTOMER FLOW ---
  const filtered = experiences.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (paymentDraft) {
    return (
      <Payment
        orderDraft={paymentDraft}
        onBack={() => setPaymentDraft(null)}
        onPaymentComplete={handleConfirmOrder}
      />
    );
  }

  if (bookingDraft) {
    return (
      <>
        <Checkout
          bookingDraft={bookingDraft}
          onBack={() => setBookingDraft(null)}
          onConfirmOrder={(orderData) => setPaymentDraft(orderData)}
        />
        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </>
    );
  }

  if (selectedExp) {
    return (
      <>
        <EventDetails
          experience={selectedExp}
          onBack={() => setSelectedExp(null)}
          onProceed={(experience, addOns, total) => {
            if (!currentUser) {
              setShowAuthModal(true);
              return;
            }
            setBookingDraft({ experience, addOns, total });
          }}
        />
        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-10">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveTab("home")}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="bg-orange-500 p-1.5 rounded-lg">
                <Film className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Home<span className="text-orange-400">Events</span>
              </span>
            </button>

            {/* Mobile Auth Button */}
            <div className="flex items-center gap-2 md:hidden">
              {currentUser ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-xs bg-slate-800 px-2.5 py-1.5 rounded-lg text-slate-200 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {currentUser.name.split(" ")[0]}
                </button>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center gap-1 text-xs bg-orange-500 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" /> Login
                </button>
              )}
            </div>
          </div>

          {activeTab === "home" && (
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Home Theatre, Birthday Setup, Terrace Dinner..."
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-white text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          )}

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1.5 text-sm ml-auto">
            <button
              onClick={() => setActiveTab("home")}
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                activeTab === "home"
                  ? "bg-orange-500 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              Home
            </button>
            <button
              onClick={openBookingsTab}
              className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                activeTab === "bookings"
                  ? "bg-orange-500 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              My Bookings
            </button>
            <button
              onClick={() => setActiveTab("help")}
              className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 cursor-pointer ${
                activeTab === "help"
                  ? "bg-orange-500 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <HelpCircle className="w-4 h-4" /> Help
            </button>
            <button
              onClick={openSettingsTab}
              className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 cursor-pointer ${
                activeTab === "settings"
                  ? "bg-orange-500 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <SettingsIcon className="w-4 h-4" /> Settings
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2 pl-2 ml-1 border-l border-slate-700">
                <span className="text-xs text-slate-300 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-orange-400" />
                  {currentUser.name.split(" ")[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 rounded-lg text-slate-200 cursor-pointer flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="ml-1 px-4 py-1.5 rounded-lg bg-white text-slate-900 font-semibold hover:bg-slate-100 cursor-pointer"
              >
                Login / Register
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === "home" && (
        <main className="max-w-6xl mx-auto px-4 py-5 space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                  activeCategory === cat
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:border-orange-400"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <HeroSlider onSelectCategory={(cat) => setActiveCategory(cat)} />

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg md:text-xl font-bold text-slate-900">
                {activeCategory === "All"
                  ? "Popular Experiences at Home"
                  : activeCategory}
              </h2>
              <span className="text-sm text-slate-500">
                {loadingExperiences
                  ? "Loading..."
                  : `${filtered.length} ${
                      filtered.length === 1 ? "option" : "options"
                    }`}
              </span>
            </div>

            {loadingExperiences ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
                Loading experiences from server...
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500">
                No experiences found for "{search}". Try searching "Home Theatre" or "Birthday".
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((exp) => (
                  <EventCard
                    key={exp.id}
                    experience={exp}
                    onSelect={(item) => setSelectedExp(item)}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {activeTab === "bookings" && (
        <MyBookings orders={orders} onExplore={() => setActiveTab("home")} />
      )}

      {activeTab === "help" && (
        <HelpCentre onBack={() => setActiveTab("home")} />
      )}

      {activeTab === "settings" && currentUser && (
        <Settings
          user={currentUser}
          orders={orders}
          onUpdateUser={handleUpdateUser}
          onOpenBookings={() => setActiveTab("bookings")}
          onOpenHelp={() => setActiveTab("help")}
          onBack={() => setActiveTab("home")}
        />
      )}

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-2 md:hidden z-30">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center text-xs font-medium cursor-pointer ${
            activeTab === "home" ? "text-orange-600" : "text-slate-500"
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          Home
        </button>
        <button
          onClick={openBookingsTab}
          className={`flex flex-col items-center text-xs font-medium cursor-pointer ${
            activeTab === "bookings" ? "text-orange-600" : "text-slate-500"
          }`}
        >
          <ClipboardList className="w-5 h-5 mb-0.5" />
          Bookings
        </button>
        <button
          onClick={() => setActiveTab("help")}
          className={`flex flex-col items-center text-xs font-medium cursor-pointer ${
            activeTab === "help" ? "text-orange-600" : "text-slate-500"
          }`}
        >
          <HelpCircle className="w-5 h-5 mb-0.5" />
          Help
        </button>
        <button
          onClick={openSettingsTab}
          className={`flex flex-col items-center text-xs font-medium cursor-pointer ${
            activeTab === "settings" ? "text-orange-600" : "text-slate-500"
          }`}
        >
          <SettingsIcon className="w-5 h-5 mb-0.5" />
          Settings
        </button>
      </nav>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => {
            setShowAuthModal(false);
            setPendingAction(null);
          }}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}