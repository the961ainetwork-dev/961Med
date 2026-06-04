import React, { useState, useEffect } from "react";
import { Doctor, Story, Appointment, DatabaseState } from "./types";
import DoctorClinicWorkspace from "./components/DoctorClinicWorkspace";
import MedicalResourceHub from "./components/MedicalResourceHub";
import AdminConsole from "./components/AdminConsole";
import TelehealthConsultationRoom from "./components/TelehealthConsultationRoom";
import PatientDashboard from "./components/PatientDashboard";
import SpecialtiesSlider from "./components/SpecialtiesSlider";

import { 
  Stethoscope, 
  BookOpen, 
  Settings, 
  Search, 
  Clock, 
  DollarSign, 
  Video, 
  Calendar, 
  FileText, 
  ShieldAlert, 
  User, 
  Award, 
  ChevronRight,
  Sparkles,
  ClipboardList,
  Heart,
  PlusCircle,
  X,
  TrendingUp,
  MessageSquare,
  CheckCircle
} from "lucide-react";

export default function App() {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<"marketplace" | "library" | "doctor" | "admin" | "patient">("marketplace");

  // Core database state synchronized with Express server
  const [db, setDb] = useState<DatabaseState>({
    pages: {
      home: {
        heroTitle: "961Med: Quality care. Right now. Unbeatable flat rates.",
        heroSubtitle: "Book virtual doctor visits, prescription refills, therapy sessions, and urgent consults in minutes. No insurance needed, no hidden fees.",
        bannerAnnouncement: "🩺 Doctors: Set up your own 961Med Virtual Clinic in seconds and consult with patients on your terms! Host active waiting rooms and manage electronic prescriptions."
      }
    },
    stories: [],
    doctors: [],
    appointments: []
  });

  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Search & Filter state for Doctors Marketplace
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("all");

  // Appointment Booking modal states
  const [bookingDoc, setBookingDoc] = useState<Doctor | null>(null);
  const [patientName, setPatientName] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [symptomReason, setSymptomReason] = useState("");
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<any | null>(null);

  // Active Simulated Videocall state
  const [activeCallAppt, setActiveCallAppt] = useState<Appointment | null>(null);

  // Load backend database on mount
  useEffect(() => {
    fetchDbData();
  }, []);

  const fetchDbData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/data");
      if (res.ok) {
        const data = await res.json();
        setDb(data);
        setErrorStatus(null);
      } else {
        setErrorStatus("Failed to synchronize marketplace records.");
      }
    } catch (err) {
      setErrorStatus("Connection timeout connecting database server.");
    } finally {
      setLoading(false);
    }
  };

  // --- ACTIONS HANDLERS CALLING BACKEND API ENDPOINTS ---

  // Doctor Registration
  const handleAddDoctor = async (doctorPayload: Partial<Doctor>) => {
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doctorPayload),
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({
          ...prev,
          doctors: data.doctors
        }));
      }
    } catch (err) {
      console.error("Doctor onboarding error", err);
    }
  };

  // Dr deletion
  const handleRemoveDoctor = async (id: string) => {
    try {
      const res = await fetch(`/api/doctors/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, doctors: data.doctors }));
      }
    } catch (err) {
      console.error("Failed de-registering provider", err);
    }
  };

  // Site pages configurations edit (Admin)
  const handleUpdatePages = async (pageKey: string, updates: any) => {
    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageKey, updates }),
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, pages: data.pages }));
      }
    } catch (err) {
      console.error("Page design updates failed", err);
    }
  };

  // Publish/Update blog stories (Admin)
  const handleSaveStory = async (storyPayload: Partial<Story>) => {
    try {
      const res = await fetch("/api/admin/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storyPayload),
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, stories: data.stories }));
      }
    } catch (err) {
      console.error("Story publish failed", err);
    }
  };

  // Remove story (Admin)
  const handleDeleteStory = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/story/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, stories: data.stories }));
      }
    } catch (err) {
      console.error("Failed to delete story catalog", err);
    }
  };

  // Make fresh Appointment Booking
  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDoc || !patientName || !selectedSlot) return;

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: bookingDoc.id,
          patientName,
          timeSlot: selectedSlot,
          patientNotes: symptomReason
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, appointments: data.appointments }));
        setBookingSuccessMsg(data.appointment);
        
        // Reset local booking form variables
        setPatientName("");
        setSelectedSlot("");
        setSymptomReason("");
      }
    } catch (err) {
      console.error("Appointment reservation failure", err);
    }
  };

  // Cancel/Complete status update for appointments (Clinic Room check-out)
  const handleUpdateApptStatus = async (id: string, status: "Upcoming" | "Completed" | "Cancelled", prescription?: string) => {
    try {
      const res = await fetch("/api/appointments/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, prescription }),
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, appointments: data.appointments }));
      }
    } catch (err) {
      console.error("Status toggle failure", err);
    }
  };

  // Sync Scheduled Pharmacy Pickup Window with Server DB
  const handleSchedulePickup = async (apptId: string, pickupWindow: string) => {
    try {
      const res = await fetch("/api/appointments/pickup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: apptId, pickupWindow }),
      });
      if (res.ok) {
        const data = await res.json();
        setDb(prev => ({ ...prev, appointments: data.appointments }));
      }
    } catch (err) {
      console.error("Pickup scheduling failure", err);
    }
  };

  // Finish patient consult room session with e-Prescription output
  const handleCompleteWebConsult = async (apptId: string, rxText: string) => {
    // 1. Mark appointment complete back to DB
    await handleUpdateApptStatus(apptId, "Completed", rxText);
    // 2. Shut Call screen
    setActiveCallAppt(null);
    // 3. Inform user of success
    alert(`eRx Prescription Authorized: Clinical session records updated securely.`);
    // 4. Refresh listings
    fetchDbData();
  };

  // Specialty category choices mapping standard flat rates
  const specialtiesList = [
    { title: "All Services", key: "all", price: null, tagline: "Full medical marketplace roster" },
    { title: "Primary Care Medicine", key: "Primary Care", price: 29, tagline: "Expert general consults" },
    { title: "Prescription Refills", key: "Prescription Refills", price: 24, tagline: "Fast renewals of maintenance meds" },
    { title: "Dermatology Clinic", key: "Dermatology", price: 45, tagline: "Acne, rashes, & cosmetic checkups" },
    { title: "Therapy & Counseling", key: "Mental Health & Therapy", price: 49, tagline: "Dedicated CBT & talk therapy" }
  ];

  // Filtering doctors list by searchTerm and selectedCategory
  const filteredDoctors = db.doctors.filter((doc) => {
    const term = searchTerm.toLowerCase();
    const matchesKeyword = doc.name.toLowerCase().includes(term) || 
      doc.specialty.toLowerCase().includes(term) ||
      (doc.bio && doc.bio.toLowerCase().includes(term));
    const matchesCategory = selectedSpecialty === "all" || doc.specialty === selectedSpecialty;
    return matchesKeyword && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#fafbfc] flex flex-col text-slate-800 antialiased font-sans">
      
      {/* 1. Global Patient Banner alert configured dynamically from backend pages DB */}
      {db.pages?.home?.bannerAnnouncement && (
        <div className="bg-gradient-to-r from-emerald-600 to-brand-teal text-white px-4 py-2 text-center text-xs font-semibold shadow-inner relative flex items-center justify-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
          </span>
          <p>{db.pages.home.bannerAnnouncement}</p>
        </div>
      )}

      {/* 2. Brand & Navigation Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-150 backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="bg-brand-teal text-white p-2.5 rounded-xl shadow-md cursor-pointer flex items-center justify-center" onClick={() => setActiveTab("marketplace")}>
              <Stethoscope className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            </div>
            <div className="space-y-0.5 cursor-pointer" onClick={() => setActiveTab("marketplace")}>
              <div className="flex items-center gap-1">
                <span className="font-heading font-extrabold text-xl tracking-tight text-slate-950">961Med</span>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-sm uppercase tracking-wide">
                  Virtual Clinic
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">Empowering Doctor Independence</p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-1">
            <button
              id="nav-marketplace"
              onClick={() => setActiveTab("marketplace")}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "marketplace" ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-600" />
              Book a Visit
            </button>

            <button
              id="nav-patient"
              onClick={() => setActiveTab("patient")}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "patient" ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500/20" />
              My Health
            </button>

            <button
              id="nav-library"
              onClick={() => setActiveTab("library")}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "library" ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <BookOpen className="w-4 h-4 text-blue-600" />
              961Med Library
            </button>

            <button
              id="nav-doctor"
              onClick={() => setActiveTab("doctor")}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "doctor" ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Video className="w-4 h-4 text-rose-500 animate-pulse-slow" />
              Doctor Workspace
            </button>

            <button
              id="nav-admin"
              onClick={() => setActiveTab("admin")}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "admin" ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Settings className="w-4 h-4 text-slate-700" />
              Admin File Space
            </button>
          </nav>
        </div>
      </header>

      {/* 3. Main Sandbox Display Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* If Active Consult Room Call is Launched */}
        {activeCallAppt ? (
          <div className="space-y-6 animate-fadeIn">
            {/* Action Bar */}
            <div className="flex items-center justify-between bg-slate-100 p-3 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-600">You are currently inside active consult session ticket. Close call stream to return to marketplace.</span>
              <button onClick={() => setActiveCallAppt(null)} className="text-xs font-bold text-slate-800 hover:underline cursor-pointer">
                Minimize Frame
              </button>
            </div>
            
            <TelehealthConsultationRoom 
              appt={activeCallAppt} 
              onExit={() => {
                setActiveCallAppt(null);
                alert("Consultation streaming has been paused/minimized. You can join again via Doctor Workspace queue.");
              }}
              onComplete={handleCompleteWebConsult}
            />
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* Tab: Doctor Marketplace View */}
            {activeTab === "marketplace" && (
              <div id="marketplace-view" className="space-y-12 animate-fadeIn">
                
                {/* Hero Section Container */}
                <div className="relative text-center max-w-3xl mx-auto space-y-4 pt-4 pb-2">
                  <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-bold px-3 py-1 pb-1.5 rounded-full text-xs uppercase tracking-wide border border-emerald-100 mb-2">
                    <Sparkles className="w-3.5 h-3.5" /> No Insurance Required • Transparent Pricing
                  </div>
                  <h1 className="font-heading font-extrabold text-4xl sm:text-5xl tracking-tight text-slate-950 leading-tight">
                    {db.pages?.home?.heroTitle || "961Med: Quality care. Right now. Unbeatable flat rates."}
                  </h1>
                  <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
                    {db.pages?.home?.heroSubtitle || "Book virtual doctor visits, renewals, and therapy sessions in minutes."}
                  </p>
                </div>

                {/* Booking Category Cards Pills Slider */}
                <SpecialtiesSlider 
                  specialties={specialtiesList}
                  selectedSpecialty={selectedSpecialty}
                  onSelectSpecialty={setSelectedSpecialty}
                />

                {/* Marketplace live Search bar */}
                <div className="bg-white border rounded-2xl p-4 md:p-6 shadow-xs space-y-3">
                  <h4 className="text-xs font-bold font-mono uppercase text-[#0d5c75] tracking-wider">Search Verified Clinic Providers</h4>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search clinical doctors, specialty keywords, or medical philosophies..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-550 text-xs text-slate-800"
                    />
                  </div>
                </div>

                {/* Booking Success Output Notification Banner */}
                {bookingSuccessMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 shadow-sm space-y-4 max-w-3xl mx-auto text-left animate-fadeIn">
                    <div className="flex items-start gap-4">
                      <div className="bg-emerald-100 text-emerald-800 p-3 rounded-full shrink-0">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-heading font-extrabold text-emerald-950 text-base">Telehealth Booking Confirmed!</h4>
                        <p className="text-xs text-emerald-800">
                          Your virtual consult slot with <strong>{bookingSuccessMsg.doctorName}</strong> is reserved for <strong>{bookingSuccessMsg.timeSlot}</strong>.
                        </p>
                        <div className="text-xs text-slate-600 space-y-1.5 pt-2">
                          <p>🩺 Specialty Domain: <span className="font-semibold text-slate-800">{bookingSuccessMsg.specialty}</span></p>
                          <p>🔒 Flat Booking Cost charged: <span className="font-mono font-semibold text-slate-800">${bookingSuccessMsg.price} USD</span></p>
                          <p className="text-[10px] text-slate-500 bg-emerald-50/70 p-2 rounded border border-emerald-100/50">
                            <strong>Interactive Demo Telehealth Room:</strong> You can join patients queue as Doctor in "Doctor Workspace", or trigger call instantly using the key below.
                          </p>
                        </div>

                        <div className="flex gap-2 pt-3">
                          <button
                            onClick={() => {
                              setActiveCallAppt(bookingSuccessMsg);
                              setBookingSuccessMsg(null);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1 transition"
                          >
                            <Video className="w-3.5 h-3.5" /> Launch Video Consultation sandbox
                          </button>
                          <button
                            onClick={() => setBookingSuccessMsg(null)}
                            className="bg-slate-100 text-slate-700 text-xs font-bold px-3 py-2 rounded-lg"
                          >
                            Close Box
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Doctors Marketplace Grid */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div className="space-y-1">
                      <h3 className="font-heading font-extrabold text-slate-900 text-lg sm:text-xl">Available Telehealth Clinicians</h3>
                      <p className="text-xs text-[#52637a]">Upfront billing, zero premium surcharges.</p>
                    </div>
                    {selectedSpecialty !== "all" && (
                      <button
                        onClick={() => setSelectedSpecialty("all")}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                      >
                        Reset Categories
                      </button>
                    )}
                  </div>

                  {filteredDoctors.length === 0 ? (
                    <div className="bg-white border rounded-2xl p-12 text-center space-y-4">
                      <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
                      <div className="space-y-1">
                        <p className="text-slate-500 font-bold text-sm">No medical clinics currently match your criteria.</p>
                        <p className="text-xs text-slate-400 max-w-md mx-auto">Try broadening search parameters or browse the "Doctor Workspace" to launch a clinical practice yourself first!</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredDoctors.map((doc) => (
                        <div 
                          key={doc.id}
                          className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg transition duration-150 space-y-4 flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            {/* Doctor Avatar + specialty */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex gap-3">
                                <img
                                  src={doc.image}
                                  alt={doc.name}
                                  className="w-14 h-14 rounded-full object-cover border-2 border-slate-50"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1">
                                    <h4 className="font-heading font-extrabold text-slate-950 text-sm leading-tight">{doc.name}</h4>
                                    <Award className="w-3.5 h-3.5 text-blue-500 shrink-0" title="961Med Verified Credentials" />
                                  </div>
                                  <p className="text-xs font-bold text-emerald-600">{doc.specialty}</p>
                                  <p className="text-[10px] text-slate-400">{doc.clinicName || "Local Micro-Clinic"}</p>
                                </div>
                              </div>

                              <div className="text-right">
                                <span className="font-mono font-extrabold text-[#0d5c75] text-base leading-tight">
                                  ${doc.price}
                                </span>
                                <p className="text-[9px] text-[#52637a] uppercase font-bold tracking-wider">FLAT VISIT</p>
                              </div>
                            </div>

                            {/* Ratings & reviews */}
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-amber-500 font-bold">★ {doc.rating.toFixed(1)}</span>
                              <span className="text-slate-400 font-medium">({doc.reviews} verified patients)</span>
                            </div>

                            <p className="text-slate-600 text-xs leading-normal line-clamp-3">
                              {doc.bio}
                            </p>
                          </div>

                          {/* Action area: Select slots timeline */}
                          <div className="space-y-3 pt-3 border-t border-slate-100 mt-auto">
                            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono">
                              Available Consultation Blocks
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {doc.availability.map((slot, sIdx) => (
                                <button
                                  key={sIdx}
                                  onClick={() => {
                                    setBookingDoc(doc);
                                    setSelectedSlot(slot);
                                    setBookingSuccessMsg(null);
                                  }}
                                  className="border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 text-[10px] font-bold px-2 py-1 rounded transition cursor-pointer"
                                >
                                  {slot}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. Active Patient Clinic stories (Blog / insights control area) */}
                <section className="space-y-6 pt-6 border-t border-slate-150">
                  <div className="space-y-1">
                    <h3 className="font-heading font-extrabold text-slate-950 text-xl md:text-2xl">
                      961Med Clinical Directory & Patient Resource Guides
                    </h3>
                    <p className="text-sm text-slate-500">
                      Administrative guides, wellness indicators, and transparent medical marketplace insights published by practitioners.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {db.stories.map((story) => (
                      <div 
                        key={story.id} 
                        className="bg-white border border-slate-150 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <span className="text-[10px] font-bold text-[#0d5c75] bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                            {story.category}
                          </span>
                          <h4 className="font-heading font-bold text-slate-950 text-base">{story.title}</h4>
                          <p className="text-slate-600 text-xs leading-relaxed line-clamp-4">
                            {story.content}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-4 mt-4 border-t border-slate-50">
                          <span>By: {story.author.replace("Dr. ", "")}</span>
                          <span>{story.updatedAt}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* Tab: Patient Dashboard */}
            {activeTab === "patient" && (
              <div className="animate-fadeIn">
                <PatientDashboard 
                  appointments={db.appointments}
                  onStartConsult={(appt) => setActiveCallAppt(appt)}
                  onCancelAppt={(apptId) => handleUpdateApptStatus(apptId, "Cancelled")}
                  onSchedulePickup={handleSchedulePickup}
                />
              </div>
            )}

            {/* Tab: 961Med Library Sync */}
            {activeTab === "library" && (
              <div className="animate-fadeIn">
                <MedicalResourceHub onSearchSpecialty={(spec) => setSelectedSpecialty(spec)} />
              </div>
            )}

            {/* Tab: Doctor Workspace */}
            {activeTab === "doctor" && (
              <div className="animate-fadeIn">
                <DoctorClinicWorkspace 
                  doctors={db.doctors}
                  appointments={db.appointments}
                  onAddDoctor={handleAddDoctor}
                  onRemoveDoctor={handleRemoveDoctor}
                  onUpdateApptStatus={handleUpdateApptStatus}
                  onStartConsult={(appt) => setActiveCallAppt(appt)}
                />
              </div>
            )}

            {/* Tab: Admin Console */}
            {activeTab === "admin" && (
              <div className="animate-fadeIn">
                <AdminConsole 
                  pages={db.pages}
                  stories={db.stories}
                  onUpdatePages={handleUpdatePages}
                  onSaveStory={handleSaveStory}
                  onDeleteStory={handleDeleteStory}
                />
              </div>
            )}

          </div>
        )}
      </main>

      {/* 5. Book Appointment Modal Form overlay */}
      {bookingDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 animate-fadeIn relative border border-slate-100 shadow-2xl">
            {/* Close button */}
            <button
              onClick={() => setBookingDoc(null)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b pb-4">
              <span className="text-[9px] uppercase font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                Secure Patient Portal
              </span>
              <h3 className="font-heading font-extrabold text-xl text-slate-950 mt-1">
                Book Visit with {bookingDoc.name}
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">Specialist Specialty Domain: {bookingDoc.specialty}</p>
            </div>

            <form onSubmit={(e) => {
              handleBookAppointment(e);
              setBookingDoc(null);
            }} className="space-y-4">
              
              <div className="p-3 bg-slate-50 border rounded-xl flex items-center justify-between text-xs">
                <div>
                  <label className="text-slate-500 block">Assigned Timeslot Block</label>
                  <strong className="text-slate-800 text-sm font-semibold">{selectedSlot}</strong>
                </div>
                <div className="text-right">
                  <label className="text-slate-500 block">Market Flat Consultation Fee</label>
                  <strong className="text-emerald-700 text-sm font-mono font-bold">${bookingDoc.price} USD</strong>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Patient's Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jean Pierre"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Symptoms / Medical Reason for Visit</label>
                <textarea
                  placeholder="e.g. Need prescription refill for high blood pressure meds, or have rash on my forearms for 3 days."
                  rows={3}
                  value={symptomReason}
                  onChange={(e) => setSymptomReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 text-[11px] text-blue-700 flex gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
                <p>961Med does not charge mystery co-pays or use complex insurance codes. Your flat fee listed above is guaranteed and is the entire cost of the consultation.</p>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition select-none cursor-pointer"
              >
                Confirm Booking & Check Out
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. Medical footer disclaimer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12 mt-16 text-xs text-center border-t border-slate-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-emerald-400" />
              <strong className="text-white font-heading font-bold text-sm">961Med Telehealth Network Ltd.</strong>
            </div>
            <p className="text-[11px]">© 2026 961Med. Synchronized with our evidence-based Medical Library database. No insurance required.</p>
          </div>
          <p className="max-w-3xl mx-auto leading-relaxed text-[10px] text-slate-500">
            <strong>Medical Disclaimer:</strong> 961Med is an open-market virtual provider network. We do not provide direct emergency medical services. If you are experiencing high-risk symptoms, pain, severe blood loss, difficulty breathing, or psychological distress, please bypass our digital clinics and contact emergency facilities (911) immediately.
          </p>
        </div>
      </footer>
    </div>
  );
}
