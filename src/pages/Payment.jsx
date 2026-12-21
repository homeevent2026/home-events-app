import { useState } from "react";
import {
  ArrowLeft,
  Smartphone,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  Loader2,
} from "lucide-react";

const API_URL = "https://home-events-backend.onrender.com/api";

export default function Payment({ orderDraft, onBack, onPaymentComplete }) {
  const [method, setMethod] = useState("ONLINE"); // "ONLINE" | "COD"
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleRazorpayPayment = async () => {
    setProcessing(true);
    setError("");

    try {
      if (!window.Razorpay) {
        setError(
          "Razorpay script failed to load. Check your internet connection and index.html."
        );
        setProcessing(false);
        return;
      }

      // 1. Send only IDs — backend fetches real price from MongoDB Atlas
      const experienceId =
        orderDraft.experienceId || orderDraft.experience?.id;
      const addOnIds = Array.isArray(orderDraft.addOns)
        ? orderDraft.addOns.map((a) => a.id).filter(Boolean)
        : [];

      if (!experienceId) {
        setError("Missing experience ID. Please go back and select the event again.");
        setProcessing(false);
        return;
      }

      const res = await fetch(`${API_URL}/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experienceId, addOnIds }),
      });
      const rzpOrder = await res.json();

      if (!res.ok) {
        setError(rzpOrder.message || "Could not initialize payment.");
        setProcessing(false);
        return;
      }

      // 2. Open Razorpay Checkout (UPI apps, Cards, Netbanking)
      const options = {
        key: rzpOrder.keyId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: "HomeEvents",
        description: orderDraft.experienceTitle,
        order_id: rzpOrder.id,
        prefill: {
          name: orderDraft.customerName || "",
          contact: orderDraft.phone || "",
          email: orderDraft.userEmail || "",
        },
        theme: { color: "#f97316" },
        modal: {
          ondismiss: () => setProcessing(false),
        },
        handler: async function (response) {
          try {
            // 3. Verify payment signature on backend
            const verifyRes = await fetch(`${API_URL}/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.verified) {
              // 4. Save verified booking to MongoDB Atlas
              onPaymentComplete({
                ...orderDraft,
                paymentMethod: "UPI / Online (Razorpay)",
                paymentStatus: "Paid",
                transactionId: verifyData.transactionId,
              });
            } else {
              setError(verifyData.message || "Payment verification failed.");
              setProcessing(false);
            }
          } catch {
            setError("Could not verify payment with server.");
            setProcessing(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setError(
          resp.error?.description || "Payment failed. Please try again."
        );
        setProcessing(false);
      });
      rzp.open();
    } catch {
      setError(
        "Could not connect to payment server. Make sure backend is running."
      );
      setProcessing(false);
    }
  };

  const handlePayOnSetup = () => {
    setProcessing(true);
    setError("");
    onPaymentComplete({
      ...orderDraft,
      paymentMethod: "Pay on Setup",
      paymentStatus: "Pending",
      transactionId: "",
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (method === "ONLINE") {
      handleRazorpayPayment();
    } else {
      handlePayOnSetup();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
        <button
          onClick={onBack}
          disabled={processing}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-700 cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-slate-900">
            Select Payment Method
          </h1>
          <p className="text-xs text-slate-500">
            Secure checkout powered by Razorpay
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4">
          {/* Online Razorpay Option */}
          <label
            className={`block bg-white rounded-2xl border p-4 cursor-pointer transition shadow-sm ${
              method === "ONLINE"
                ? "border-orange-500 ring-2 ring-orange-100"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="paymentMethod"
                checked={method === "ONLINE"}
                onChange={() => {
                  setMethod("ONLINE");
                  setError("");
                }}
                className="accent-orange-500 w-4 h-4"
              />
              <Smartphone className="w-5 h-5 text-orange-500" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Pay Online (UPI, GPay, PhonePe, Paytm, Cards)
                </p>
                <p className="text-xs text-slate-500">
                  Instant verification & confirmed booking
                </p>
              </div>
            </div>
          </label>

          {/* Pay on Setup Option */}
          <label
            className={`block bg-white rounded-2xl border p-4 cursor-pointer transition shadow-sm ${
              method === "COD"
                ? "border-orange-500 ring-2 ring-orange-100"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="paymentMethod"
                checked={method === "COD"}
                onChange={() => {
                  setMethod("COD");
                  setError("");
                }}
                className="accent-orange-500 w-4 h-4"
              />
              <Banknote className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Pay on Setup (Cash / UPI)
                </p>
                <p className="text-xs text-slate-500">
                  Pay once our team arrives and completes installation
                </p>
              </div>
            </div>
          </label>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={processing}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-70 text-white font-bold py-3 rounded-xl shadow flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {processing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Processing...
              </>
            ) : method === "ONLINE" ? (
              <>
                <ShieldCheck className="w-5 h-5" /> Pay ₹
                {orderDraft.total.toLocaleString("en-IN")} with Razorpay
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" /> Place Booking (Pay on
                Setup)
              </>
            )}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit space-y-4">
          <h2 className="font-bold text-slate-900">Order Summary</h2>
          <div className="text-sm space-y-1">
            <p className="font-semibold text-slate-900">
              {orderDraft.experienceTitle}
            </p>
            <p className="text-xs text-slate-500">
              {orderDraft.date} • {orderDraft.timeSlot}
            </p>
            <p className="text-xs text-slate-500">
              {orderDraft.guests} guests • {orderDraft.spaceType}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Total Payable
            </span>
            <span className="text-xl font-bold text-slate-900">
              ₹{orderDraft.total.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 rounded-lg p-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Free setup, teardown & pickup included.</span>
          </div>
        </div>
      </main>
    </div>
  );
}