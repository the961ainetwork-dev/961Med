import React, { useState, useEffect, useRef } from "react";
import { 
  ChevronUp, 
  ChevronDown, 
  Sparkles, 
  DollarSign, 
  Check, 
  Activity, 
  Heart, 
  ClipboardList, 
  Stethoscope, 
  Brain,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Specialty {
  title: string;
  key: string;
  price: number | null;
  tagline: string;
}

interface SpecialtiesSliderProps {
  specialties: Specialty[];
  selectedSpecialty: string;
  onSelectSpecialty: (key: string) => void;
}

// Icon mapper helper
const getSpecialtyIcon = (key: string) => {
  switch (key) {
    case "all":
      return <Stethoscope className="w-5 h-5 text-emerald-500" />;
    case "Primary Care":
      return <Heart className="w-5 h-5 text-rose-500" />;
    case "Prescription Refills":
      return <ClipboardList className="w-5 h-5 text-amber-500" />;
    case "Dermatology":
      return <Sparkles className="w-5 h-5 text-indigo-500" />;
    case "Mental Health & Therapy":
      return <Brain className="w-5 h-5 text-blue-500" />;
    default:
      return <Activity className="w-5 h-5 text-emerald-500" />;
  }
};

// Rich descriptions to enrich the featured view of the selected specialty
const getSpecialtyDescription = (key: string) => {
  switch (key) {
    case "all":
      return "Direct access to our complete network of general practitioners, certified skin care specialists, clinical therapists, and family medicine experts. Best for exploring all available schedules.";
    case "Primary Care":
      return "General health issue consultation, chronic disease management, symptom assessment, referral letters, and lab review. Speak to an accredited physician within minutes.";
    case "Prescription Refills":
      return "Secure renewal of active medications. Our doctors review your medical profile to issue electronic prescriptions directly to local pharmacies. Safely skip the clinic waiting room.";
    case "Dermatology":
      return "Diagnosis and treatment for acne, eczema, rosacea, suspicious moles, skin tags, and cosmetic conditions. Upload clear photos during call for instant medical-grade remedies.";
    case "Mental Health & Therapy":
      return "Professional psychiatric consults, talk therapy, anxiety management support, and CBT sessions. Safe, confidential care designed to fit your healing schedule.";
    default:
      return "Acquire professional healthcare options instantly with transparent upfront flat fees.";
  }
};

export default function SpecialtiesSlider({
  specialties,
  selectedSpecialty,
  onSelectSpecialty
}: SpecialtiesSliderProps) {
  // Find current index
  const currentIndex = specialties.findIndex(s => s.key === selectedSpecialty);
  const activeIndex = currentIndex !== -1 ? currentIndex : 0;

  const listContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll/align the active item inside the track
  useEffect(() => {
    if (listContainerRef.current) {
      const activeElement = listContainerRef.current.children[activeIndex] as HTMLElement;
      if (activeElement) {
        listContainerRef.current.scrollTo({
          top: activeElement.offsetTop - listContainerRef.current.offsetHeight / 2 + activeElement.offsetHeight / 2,
          behavior: "smooth"
        });
      }
    }
  }, [activeIndex]);

  const handlePrev = () => {
    const prevIndex = (activeIndex - 1 + specialties.length) % specialties.length;
    onSelectSpecialty(specialties[prevIndex].key);
  };

  const handleNext = () => {
    const nextIndex = (activeIndex + 1) % specialties.length;
    onSelectSpecialty(specialties[nextIndex].key);
  };

  const currentSpecialty = specialties[activeIndex] || specialties[0];

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-xs space-y-6">
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 font-mono font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider border border-emerald-100">
            <Activity className="w-3.5 h-3.5 text-emerald-600 animate-pulse" /> Live Service Slider
          </div>
          <h3 className="font-heading font-extrabold text-slate-950 text-xl tracking-tight">
            Browse Upfront Telehealth Specialties
          </h3>
          <p className="text-xs text-slate-500">
            Select a specialty to filter available licensed physicians and explore guaranteed flat rates.
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-xs font-semibold text-slate-700 font-mono bg-slate-100 px-3 py-1 rounded-lg">
            {activeIndex + 1} / {specialties.length} Services
          </span>
        </div>
      </div>

      {/* Main split interactive slider */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Left column (7/12 cols): High fidelity featured box showing active specialty */}
        <div className="md:col-span-7 bg-slate-950 text-white rounded-2xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden shadow-lg border border-slate-900 group">
          {/* Accent light element */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/15 transition-all duration-300" />
          
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 shadow-md">
                {getSpecialtyIcon(currentSpecialty.key)}
              </div>
              <div>
                <span className="text-[10px] bg-emerald-400/10 text-emerald-400 font-bold px-2.5 py-0.5 rounded font-mono uppercase tracking-wider">
                  Guaranteed Rate
                </span>
                <h4 className="font-heading font-extrabold text-lg text-slate-100 mt-0.5">{currentSpecialty.title}</h4>
              </div>
            </div>

            {/* Animation showcase wrapper */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSpecialty.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <p className="text-[#38bdf8] text-xs font-semibold uppercase tracking-wider font-mono">
                  {currentSpecialty.tagline}
                </p>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
                  {getSpecialtyDescription(currentSpecialty.key)}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Included medical values checklist */}
            <div className="space-y-2 pt-2 border-t border-slate-900">
              <p className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Service Standards Included:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Licensed medical practitioner</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>e-Prescription (eRx) issued</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Clinical discharge summary</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Guaranteed HIPAA privacy</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing indicator */}
          <div className="mt-8 pt-4 border-t border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div>
              <p className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">Marketplace Pricing</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-white tracking-tight">
                  {currentSpecialty.price ? `$${currentSpecialty.price}` : "Free Index"}
                </span>
                {currentSpecialty.price && (
                  <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-bold">Flat Rate Visit Fee</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl font-mono">
              <span>ACTIVE CATEGORY APPLIED</span>
            </div>
          </div>
        </div>

        {/* Right column (5/12 cols): Slick vertical selector list with scrolling and custom buttons */}
        <div className="md:col-span-5 flex flex-col justify-between border border-slate-150 rounded-2xl p-4 bg-slate-50 space-y-4">
          
          {/* Top navigation arrow */}
          <button
            onClick={handlePrev}
            className="w-full flex items-center justify-center py-1 bg-white hover:bg-slate-100 hover:text-emerald-600 border border-slate-200 text-slate-500 rounded-lg transition duration-150 cursor-pointer text-xs font-bold"
            title="Slide Up Specialty"
          >
            <ChevronUp className="w-4 h-4 mr-0.5 animate-bounce-slow" /> Slide Up Specialty
          </button>

          {/* Scrollable vertical track */}
          <div 
            ref={listContainerRef}
            className="flex-1 overflow-y-auto space-y-2 max-h-[260px] no-scrollbar pr-1 scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {specialties.map((spec, idx) => {
              const isSelected = selectedSpecialty === spec.key;
              return (
                <button
                  key={spec.key}
                  id={`spec-slider-btn-${spec.key}`}
                  onClick={() => onSelectSpecialty(spec.key)}
                  className={`w-full text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between ${
                    isSelected 
                      ? "bg-slate-900 border-slate-900 text-white shadow-md scale-[1.01]" 
                      : "bg-white hover:bg-slate-100/85 border-slate-200 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-2 rounded-lg shrink-0 ${isSelected ? "bg-slate-800" : "bg-slate-100"}`}>
                      {getSpecialtyIcon(spec.key)}
                    </div>
                    <div className="space-y-0.5">
                      <h5 className="font-bold text-xs capitalize leading-none">{spec.title}</h5>
                      <p className={`text-[9px] line-clamp-1 ${isSelected ? "text-slate-300" : "text-slate-400"}`}>
                        {spec.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Pricing Badge */}
                  <div className="text-right shrink-0">
                    {spec.price ? (
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isSelected ? "bg-emerald-400/20 text-emerald-300" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      }`}>
                        ${spec.price}
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-400 italic">Free List</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom navigation arrow */}
          <button
            onClick={handleNext}
            className="w-full flex items-center justify-center py-1 bg-white hover:bg-slate-100 hover:text-emerald-600 border border-slate-200 text-slate-500 rounded-lg transition duration-150 cursor-pointer text-xs font-bold"
            title="Slide Down Specialty"
          >
            <ChevronDown className="w-4 h-4 mr-0.5 animate-bounce-slow" /> Slide Down Specialty
          </button>
        </div>

      </div>
    </div>
  );
}
