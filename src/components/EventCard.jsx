import { Star, ShieldCheck } from "lucide-react";

export default function EventCard({ experience, onSelect }) {
  return (
    <div
      onClick={() => onSelect(experience)}
      className="group cursor-pointer bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <img
          src={experience.image}
          alt={experience.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {experience.badge && (
          <span className="absolute top-2.5 left-2.5 bg-orange-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow">
            {experience.badge}
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">
          {experience.category}
        </p>
        <h3 className="font-semibold text-slate-900 text-base leading-snug line-clamp-2 mb-2">
          {experience.title}
        </h3>

        <div className="flex items-center gap-1.5 text-sm mb-3">
          <div className="flex items-center text-amber-500">
            <Star className="w-4 h-4 fill-amber-500" />
            <span className="ml-1 font-semibold text-slate-800">
              {experience.rating}
            </span>
          </div>
          <span className="text-slate-400">({experience.reviews})</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500 text-xs">{experience.duration}</span>
        </div>

        <div className="mt-auto pt-2 border-t border-slate-100 flex items-end justify-between">
          <div>
            <p className="text-xs text-slate-500">Starting at</p>
            <p className="text-xl font-bold text-slate-900">
              ₹{experience.price.toLocaleString("en-IN")}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md">
            <ShieldCheck className="w-3.5 h-3.5" />
            Free Setup
          </span>
        </div>
      </div>
    </div>
  );
}