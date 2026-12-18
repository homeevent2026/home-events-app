import { useState, useEffect } from "react";
import { Sparkles, ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    id: 1,
    badge: "Most Booked Experience",
    title: "Mini Theatre & Private Parties",
    subtitle:
      "Transform your living room or terrace into a cozy cinema or vibrant celebration lounge with complete setup & teardown.",
    cta: "Explore Private Experiences",
    category: "Private Experiences",
    image:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: 2,
    badge: "Traditional & Authentic",
    title: "Kelvan, Mehendi & Intimate Weddings",
    subtitle:
      "Elegant home setups for Pre-Wedding Feast (केळवण), Bridal Bangle Ceremony (बांगड्या भरणे), Engagement & Intimate Weddings.",
    cta: "Explore Weddings",
    category: "Pre-Wedding & Wedding",
    image:
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: 3,
    badge: "Festive & Auspicious",
    title: "Haldi-Kunku & Puja Decoration",
    subtitle:
      "Fresh marigold garlands, brass urli bowls, traditional torans, and serene mandir styling delivered to your doorstep.",
    cta: "Explore Traditional & Puja",
    category: "Traditional & Puja",
    image:
      "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: 4,
    badge: "Surprise Ready",
    title: "Birthdays, Anniversaries & Baby Showers",
    subtitle:
      "Custom balloon arches, warm fairy lights, floral backdrops, and cradle (Palna) decor set up before the surprise.",
    cta: "Explore Celebrations",
    category: "Celebrations",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80",
  },
];

export default function HeroSlider({ onSelectCategory }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  };

  const slide = SLIDES[current];

  return (
    <section className="relative rounded-2xl overflow-hidden bg-slate-900 text-white shadow-lg h-72 sm:h-80 md:h-96">
      {/* Background Image */}
      <img
        src={slide.image}
        alt={slide.title}
        className="w-full h-full object-cover transition-all duration-700"
      />

      {/* Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-900/30" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-center p-6 md:p-10 max-w-xl">
        <span className="inline-flex w-fit items-center gap-1.5 bg-orange-500/20 text-orange-300 border border-orange-500/40 text-xs font-semibold px-3 py-1 rounded-full mb-3">
          <Sparkles className="w-3.5 h-3.5" /> {slide.badge}
        </span>

        <h1 className="text-2xl md:text-4xl font-bold leading-tight mb-2">
          {slide.title}
        </h1>

        <p className="text-slate-200 text-xs sm:text-sm md:text-base mb-5 line-clamp-2 sm:line-clamp-none">
          {slide.subtitle}
        </p>

        <button
          onClick={() => onSelectCategory(slide.category)}
          className="w-fit bg-orange-500 hover:bg-orange-600 text-white font-semibold px-5 py-2.5 rounded-lg shadow transition cursor-pointer text-sm md:text-base"
        >
          {slide.cta}
        </button>
      </div>

      {/* Left / Right Arrows */}
      <button
        onClick={prevSlide}
        aria-label="Previous slide"
        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        aria-label="Next slide"
        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex gap-2">
        {SLIDES.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => setCurrent(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              current === idx
                ? "w-6 bg-orange-500"
                : "w-2 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </section>
  );
}