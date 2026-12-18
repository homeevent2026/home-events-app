import { useState } from "react";
import { Phone, Mail, MessageCircle, ChevronDown, ChevronUp, ArrowLeft, HelpCircle } from "lucide-react";

const SUPPORT_PHONE = "+91 98545 46600"; // Replace with your real phone number
const SUPPORT_EMAIL = "homeevent2026@gmail.com"; // Replace with your real email

const FAQS = [
  {
    q: "How early does the setup team arrive at my home?",
    a: "Our crew typically arrives 45–60 minutes before your selected time slot to set up the projector, screen, seating, and lighting, and tests everything before handing it over.",
  },
  {
    q: "What do I need to provide for a Home Theatre setup?",
    a: "You only need a standard power socket within 10 ft, a Wi-Fi connection (for OTT streaming), and a clear wall, floor, or terrace space.",
  },
  {
    q: "Can I cancel or reschedule my booking?",
    a: "Yes. You can request a free reschedule or cancellation by calling or emailing our support team at least 12 hours before your event slot.",
  },
  {
    q: "Do I have to pay extra for setup and pickup?",
    a: "No. Standard setup and post-event teardown/pickup are included free of charge in the package price.",
  },
];

export default function HelpCentre({ onBack }) {
  const [openIdx, setOpenIdx] = useState(0);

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
          <h1 className="text-2xl font-bold text-slate-900">Help Centre</h1>
          <p className="text-sm text-slate-500">
            Having an issue with a booking? We are here to help.
          </p>
        </div>
      </div>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href={`tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-orange-400 transition flex items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Call Support</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Speak directly with our booking team (9 AM – 10 PM)
            </p>
            <p className="text-sm font-semibold text-orange-600 mt-2">
              {SUPPORT_PHONE}
            </p>
          </div>
        </a>

        <a
          href={`mailto:${SUPPORT_EMAIL}?subject=HomeEvents%20Support%20Request`}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-orange-400 transition flex items-start gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Email Us</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Send your Order ID and issue details for quick help
            </p>
            <p className="text-sm font-semibold text-emerald-700 mt-2">
              {SUPPORT_EMAIL}
            </p>
          </div>
        </a>
      </div>

      {/* Quick FAQs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-orange-500" />
          Frequently Asked Questions
        </h2>

        <div className="divide-y divide-slate-100">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="py-3">
                <button
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full flex items-center justify-between text-left font-medium text-sm text-slate-900 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}