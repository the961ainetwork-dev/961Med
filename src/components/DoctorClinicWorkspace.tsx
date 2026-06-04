import React, { useState } from "react";
import { Doctor, Appointment } from "../types";
import { 
  Stethoscope, 
  Video, 
  CheckCircle, 
  Plus, 
  DollarSign, 
  Activity, 
  Sparkles, 
  Layers, 
  User, 
  Clock, 
  ShieldAlert,
  Trash2
} from "lucide-react";

interface DoctorClinicWorkspaceProps {
  doctors: Doctor[];
  appointments: Appointment[];
  onAddDoctor: (docData: Partial<Doctor>) => void;
  onRemoveDoctor: (id: string) => void;
  onUpdateApptStatus: (id: string, status: "Upcoming" | "Completed" | "Cancelled") => void;
  onStartConsult: (appt: Appointment) => void;
}

export default function DoctorClinicWorkspace({
  doctors,
  appointments,
  onAddDoctor,
  onRemoveDoctor,
  onUpdateApptStatus,
  onStartConsult,
}: DoctorClinicWorkspaceProps) {
  const [showRegForm, setShowRegForm] = useState(false);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("Primary Care");
  const [clinicName, setClinicName] = useState("");
  const [price, setPrice] = useState("29");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState("");
  
  const [currentDoctorFilter, setCurrentDoctorFilter] = useState<string>("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;
    
    // Choose sample doctor avatar if none provided
    const defaultAvatars = [
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1594824813573-246434e3b96f?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80",
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80"
    ];
    const chosenAvatar = image || defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];

    onAddDoctor({
      name: name.startsWith("Dr. ") ? name : `Dr. ${name}`,
      specialty,
      clinicName: clinicName || `${name} Telehealth Practice`,
      price: Number(price),
      bio: bio || `Dedicated ${specialty} clinical consultant utilizing 961Med technology.`,
      image: chosenAvatar,
      availability: ["Today 2:00 PM", "Today 4:30 PM", "Tomorrow 11:00 AM"],
    });

    // Reset Form
    setName("");
    setClinicName("");
    setPrice("29");
    setBio("");
    setImage("");
    setShowRegForm(false);
  };

  const filteredAppts = currentDoctorFilter === "all"
    ? appointments
    : appointments.filter(a => a.doctorId === currentDoctorFilter);

  return (
    <div id="doctor-workspace" className="space-y-8">
      {/* Clinic Header Card */}
      <div className="bg-gradient-to-r from-emerald-900 to-brand-teal text-white rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-8">
          <Stethoscope className="w-96 h-96" />
        </div>
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-semibold text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Private Clinician Network
          </div>
          <h1 className="font-heading text-3xl md:text-4xl font-extrabold tracking-tight">
            Virtual Clinic for Medical Doctors & Specialists
          </h1>
          <p className="text-emerald-100 text-base md:text-lg leading-relaxed">
            Eliminate administrative overhead. Host your private micro-clinic, schedule customized slots, set completely transparent flat consultation fees, and start seeing patients instantly.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              id="cta-reg-doctor"
              onClick={() => setShowRegForm(!showRegForm)}
              className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-6 py-2.5 rounded-xl transition duration-150 flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Plus className="w-5 h-5" />
              {showRegForm ? "Collapse Form" : "Open My Micro-Clinic"}
            </button>
          </div>
        </div>
      </div>

      {/* Doctor Registration Form */}
      {showRegForm && (
        <form 
          id="doctor-registration-form"
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md max-w-2xl mx-auto space-y-6 animate-fadeIn"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-heading text-xl font-bold text-slate-950 flex items-center gap-2">
              <Stethoscope className="text-emerald-500" />
              Onboard Your Practice
            </h2>
            <p className="text-xs text-slate-500">Provide medical details to instantly populate the patient booking directory.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Jean Rahme, MD"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Clinic/Practice Display Name</label>
              <input
                type="text"
                placeholder="e.g. Cedar Health Pediatrics"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Specialty Domain</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="Primary Care">Primary Care ($29 standard)</option>
                <option value="Prescription Refills">Prescription Refills ($24 standard)</option>
                <option value="Dermatology">Dermatology ($45 standard)</option>
                <option value="Mental Health & Therapy">Mental Health & Therapy ($49 standard)</option>
                <option value="Urgent Care">Urgent Care Specialist</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 block">Flat Rate Consultation Fee ($ USD)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  min="5"
                  max="500"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-slate-600 block">Professional Avatar Image URL (Optional)</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/... or blank for randomized"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-slate-600 block">Brief Clinical Bio & Credentials</label>
              <textarea
                placeholder="Describe your medical approach, certificates, and patient philosophy..."
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl transition duration-150 text-sm cursor-pointer shadow-sm"
          >
            Launch My Micro-Clinic
          </button>
        </form>
      )}

      {/* Main Grid: My Practices & Patients Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Clinicians List Column */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-slate-900 flex items-center gap-2">
              <Layers className="text-brand-teal w-5 h-5" />
              Active Doctors ({doctors.length})
            </h2>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {doctors.map((doc) => (
              <div 
                key={doc.id} 
                className={`bg-white border rounded-xl p-4 transition duration-150 space-y-3 relative shadow-xs ${
                  currentDoctorFilter === doc.id ? "ring-2 ring-emerald-500 border-emerald-500" : "border-slate-200"
                }`}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    className="w-12 h-12 rounded-full object-cover border border-slate-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-0.5">
                    <h3 className="font-semibold text-slate-900 text-sm">{doc.name}</h3>
                    <p className="text-xs font-semibold text-emerald-600">{doc.specialty}</p>
                    <p className="text-[11px] text-slate-400">{doc.clinicName || "Private Clinic"}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-50">
                  <span className="font-mono text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded-sm">
                    ${doc.price} / Visit
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setCurrentDoctorFilter(currentDoctorFilter === doc.id ? "all" : doc.id)}
                      className={`px-2 py-1 rounded text-[11px] font-bold transition duration-100 cursor-pointer ${
                        currentDoctorFilter === doc.id 
                          ? "bg-slate-900 text-white hover:bg-slate-800"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {currentDoctorFilter === doc.id ? "Showing All" : "Filter Queue"}
                    </button>
                    
                    <button
                      onClick={() => onRemoveDoctor(doc.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 transition duration-100 cursor-pointer"
                      title="De-register Doctor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Consultation Queue Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="text-brand-teal w-5 h-5" />
              Patient Consultation Queue ({filteredAppts.length})
            </h2>
            {currentDoctorFilter !== "all" && (
              <button
                onClick={() => setCurrentDoctorFilter("all")}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
              >
                Clear Doctor Filter
              </button>
            )}
          </div>

          {filteredAppts.length === 0 ? (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-3">
              <Activity className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-slate-500 text-sm font-medium">No telemedicine appointments are currently booked in this queue.</p>
              <p className="text-xs text-slate-400">Head to the "Book a Visit" Marketplace tab to schedule a simulated consult!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppts.map((appt) => (
                <div 
                  key={appt.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition duration-150 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Appointment</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          appt.status === "Upcoming" 
                            ? "bg-amber-100 text-amber-800" 
                            : appt.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {appt.status}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                        <User className="w-4 h-4 text-slate-400" />
                        {appt.patientName}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Consulting Clinician: <span className="font-bold text-slate-700">{appt.doctorName}</span> ({appt.specialty})
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 font-mono text-xs font-bold px-2 py-1 rounded-sm border border-emerald-100">
                        <Clock className="w-3 h-3" />
                        {appt.timeSlot}
                      </div>
                      <p className="text-xs text-slate-400">Fee: ${appt.price} USD</p>
                    </div>
                  </div>

                  {appt.patientNotes && (
                    <div className="bg-slate-50 rounded-lg p-2.5 text-xs text-slate-600 border-l-2 border-slate-300">
                      <strong>Patient Symptoms / Reason: </strong> {appt.patientNotes}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onUpdateApptStatus(appt.id, "Completed")}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg transition duration-100 cursor-pointer"
                      >
                        Mark Completed
                      </button>
                      <button
                        onClick={() => onUpdateApptStatus(appt.id, "Cancelled")}
                        className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1.5 rounded-lg transition duration-100 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    {appt.status === "Upcoming" && (
                      <button
                        onClick={() => onStartConsult(appt)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition duration-100 animate-pulse-slow cursor-pointer shadow-sm"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Join Video Room
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
