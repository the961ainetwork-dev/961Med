import React, { useState } from "react";
import { Appointment } from "../types";
import { 
  Calendar, 
  Clock, 
  FileText, 
  Video, 
  User, 
  Stethoscope, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Search, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  ClipboardList,
  Store
} from "lucide-react";
import PharmacyLocatorMap from "./PharmacyLocatorMap";

interface PatientDashboardProps {
  appointments: Appointment[];
  onStartConsult: (appt: Appointment) => void;
  onCancelAppt: (apptId: string) => void;
  onSchedulePickup: (apptId: string, pickupWindow: string) => void;
}

export default function PatientDashboard({
  appointments,
  onStartConsult,
  onCancelAppt,
  onSchedulePickup,
}: PatientDashboardProps) {
  // Profile selector state: detects all different patients registered in the clinic
  const distinctPatients = Array.from(new Set(appointments.map(a => a.patientName))).filter(Boolean);
  const [selectedPatient, setSelectedPatient] = useState<string>("All Profiles");
  const [rxSearch, setRxSearch] = useState("");

  // Filter records based on selected patient
  const patientAppointments = appointments.filter(appt => {
    if (selectedPatient === "All Profiles") return true;
    return appt.patientName.toLowerCase() === selectedPatient.toLowerCase();
  });

  // Separate listings
  const upcomingList = patientAppointments.filter(a => a.status === "Upcoming");
  const historyList = patientAppointments.filter(a => a.status === "Completed" || a.status === "Cancelled");
  
  // Collect all valid digital prescriptions
  const prescriptionsList = patientAppointments.filter(a => a.status === "Completed" && a.prescription);

  // Search filtered prescriptions
  const filteredPrescriptions = prescriptionsList.filter(rx => {
    const rxContent = (rx.prescription || "").toLowerCase();
    const docName = rx.doctorName.toLowerCase();
    const specialty = rx.specialty.toLowerCase();
    const query = rxSearch.toLowerCase();
    return rxContent.includes(query) || docName.includes(query) || specialty.includes(query);
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Header Hero Panel */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-150 px-3 py-0.5 rounded-full text-[10px] font-bold text-emerald-700 uppercase tracking-widest font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Patient Health Space
          </div>
          <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-slate-950 tracking-tight">Active Patient Chart & Dashboard</h1>
          <p className="text-xs text-slate-500 max-w-xl">
            Access secure medical appointments schedules, check into waitlists, browse prescription copies, and trace histories securely with medical records.
          </p>
        </div>

        {/* Dynamic Patient Account Switcher */}
        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex flex-col gap-1.5 md:w-80 shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <User className="w-3.5 h-3.5 text-[#0d5c75]" />
            <span>Active Record View:</span>
          </div>
          {distinctPatients.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic">No registered patient name context found.</p>
          ) : (
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="w-full bg-white border border-slate-250 rounded-lg px-2.5 py-1.5 text-xs text-slate-8 w-full font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="All Profiles">All Patient Profiles ({distinctPatients.length})</option>
              {distinctPatients.map((name, i) => (
                <option key={i} value={name}>My Chart: {name}</option>
              ))}
            </select>
          )}
          <p className="text-[9px] text-slate-400">All data persists locally matching clinician directives.</p>
        </div>
      </div>

      {/* 2. Stats Quick Counters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl text-white space-y-1">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total Consultations</p>
          <div className="flex items-baseline justify-between">
            <strong className="text-3xl font-extrabold font-mono tracking-tight">{patientAppointments.length}</strong>
            <span className="text-xs text-slate-400 bg-white/10 px-2.5 py-0.5 rounded-full">Secure Catalog</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono">Upcoming Appointments</p>
          <div className="flex items-baseline justify-between font-sans">
            <strong className="text-3xl font-extrabold text-blue-600 font-mono tracking-tight">{upcomingList.length}</strong>
            <span className="text-[10px] text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full font-bold">On Schedule</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-1">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono font-mono">Digital Prescriptions (eRx)</p>
          <div className="flex items-baseline justify-between">
            <strong className="text-3xl font-extrabold text-emerald-600 font-mono tracking-tight">{prescriptionsList.length}</strong>
            <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full font-bold">Verified Signatures</span>
          </div>
        </div>
      </div>

      {/* 3. Outer Split Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2 parts width): Appointments & Logs */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section: Upcoming Consultations */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading font-extrabold text-slate-900 text-base md:text-lg flex items-center gap-2">
                <Calendar className="text-blue-600 w-5 h-5" />
                Upcoming Consultations Waitlist ({upcomingList.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-mono font-semibold uppercase">Pending Connection</span>
            </div>

            {upcomingList.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-500 space-y-3">
                <p className="text-xs font-semibold">No pending upcoming consultations scheduled at this moment.</p>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">Book virtual appointments with certified medical practitioners inside the flat-rate marketplace to receive clinical care in seconds.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingList.map((appt) => (
                  <div key={appt.id} className="border border-slate-200 hover:border-slate-350 rounded-xl p-4 md:p-5 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-xs text-slate-500 uppercase tracking-wider font-mono bg-slate-100 px-2 py-0.5 rounded">
                          REF ID: {appt.id.slice(-6).toUpperCase()}
                        </strong>
                        <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Activity className="w-3 h-3 animate-pulse" /> Live Telehealth Waiting Room
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-heading font-bold text-slate-950 text-base">{appt.doctorName}</h4>
                        <p className="text-xs font-bold text-emerald-600">{appt.specialty} Specialist</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Time Slot: <strong className="text-slate-700">{appt.timeSlot}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          Patient name: <strong className="text-slate-700">{appt.patientName}</strong>
                        </span>
                      </div>

                      {appt.patientNotes && (
                        <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-[11px] text-slate-600">
                          <span className="font-bold text-slate-700 block">Symptom Note provided:</span>
                          "{appt.patientNotes}"
                        </div>
                      )}
                    </div>

                    <div className="flex md:flex-col items-stretch gap-2 shrink-0 md:w-44">
                      <button
                        onClick={() => onStartConsult(appt)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 transition duration-100 cursor-pointer shadow-sm shadow-emerald-600/10"
                      >
                        <Video className="w-4 h-4" />
                        Join Telehealth Room
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Are you sure you want to cancel this appointment session?")) {
                            onCancelAppt(appt.id);
                          }
                        }}
                        className="bg-white border hover:bg-red-50 text-slate-600 hover:text-red-600 font-semibold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer"
                      >
                        Cancel Session
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section: Consultation History Records */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading font-extrabold text-slate-900 text-base flex items-center gap-2">
                <ClipboardList className="text-[#0d5c75] w-5 h-5" />
                Discharge Summary & Consultation History ({historyList.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Past visits record</span>
            </div>

            {historyList.length === 0 ? (
              <p className="text-slate-400 text-xs italic text-center py-6">No historical clinical consult summaries logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {historyList.map((appt) => (
                  <div key={appt.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">Consult with {appt.doctorName}</h4>
                        <p className="text-xs text-slate-500 font-medium">Domain: {appt.specialty} • TimeSlot: {appt.timeSlot}</p>
                      </div>

                      <div>
                        {appt.status === "Completed" ? (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" /> Completed
                          </span>
                        ) : (
                          <span className="text-[10px] bg-red-100 text-red-850 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5 text-red-600 fill-red-100" /> Cancelled
                          </span>
                        )}
                      </div>
                    </div>

                    {appt.status === "Completed" && (
                      <div className="bg-slate-50/70 border border-slate-150 rounded-xl p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <FileText className="w-3.5 h-3.5 text-[#0d5c75]" />
                          <span>Official Medical Record Copy:</span>
                        </div>
                        {appt.prescription ? (
                          <p className="text-xs text-slate-705 leading-relaxed font-mono whitespace-pre-wrap bg-white border border-slate-150 p-2.5 rounded-lg select-all">
                            {appt.prescription}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic">No direct electronic medicine copy written or required (Standard recommendation rest and diagnostics). Check-out finalized.</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 part width): e-Prescription Locker */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 text-white space-y-6 shadow-xl">
            <div className="space-y-1.5">
              <h3 className="font-heading font-extrabold text-base flex items-center gap-1.5 text-white">
                <FileText className="text-emerald-400" /> Digital Prescription Locker (eRx)
              </h3>
              <p className="text-[11px] text-slate-400">Search and retrieve verified electronic copies signed securely by direct licensed providers.</p>
            </div>

            {/* Micro search filter */}
            <div className="relative pt-1">
              <Search className="absolute left-3 top-4 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Lookup medication or clinic..."
                value={rxSearch}
                onChange={(e) => setRxSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-850 pl-9 pr-3 py-2 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-400"
              />
            </div>

            {filteredPrescriptions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                {prescriptionsList.length === 0 
                  ? "No official e-Prescriptions saved on file yet." 
                  : "No prescriptions match active filter criteria."}
              </div>
            ) : (
              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
                {filteredPrescriptions.map((rx) => (
                  <div key={rx.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl relative space-y-3 shrink-0 animate-fadeIn hover:bg-slate-850 transition">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">
                        eRx SECURE REFILL
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">
                        Date: {rx.bookedAt ? rx.bookedAt.split("T")[0] : "Recent"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-xl text-[10px] font-bold">
                      <Store className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                      <span>Pharmacy-ready &bull; Ready for Pickup</span>
                    </div>

                    <PharmacyLocatorMap 
                      prescriptionName={
                        (() => {
                           const px = rx.prescription || "";
                           if (px.includes("Rx Issued:")) {
                             const match = px.split("Rx Issued:")[1]?.split("\n")[0]?.trim();
                             return match ? match.replace("💊", "").trim() : "Medication";
                           }
                           return px.split(" - ")[0] || "Medication";
                        })()
                      } 
                    />

                    {/* Interactive Pickup Scheduler Widget */}
                    <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl space-y-2.5 mt-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 flex items-center gap-1.5 font-mono">
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          Pickup Window Schedule
                        </label>
                        {rx.pickupWindow ? (
                          <span className="text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded font-mono font-bold">
                            SCHEDULED
                          </span>
                        ) : (
                          <span className="text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/10 px-2 py-0.5 rounded font-mono font-bold animate-pulse">
                            UNSCHEDULED
                          </span>
                        )}
                      </div>

                      {rx.pickupWindow && (
                        <div className="bg-emerald-500/5 border border-emerald-500/10 p-2.5 rounded-lg text-xs space-y-1 text-slate-200">
                          <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Confirmed Pickup Slot:</p>
                          <p className="font-mono text-emerald-400 text-[11px] font-bold">
                            {(() => {
                              try {
                                return new Date(rx.pickupWindow).toLocaleString(undefined, {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                });
                              } catch (e) {
                                return rx.pickupWindow;
                              }
                            })()}
                          </p>
                        </div>
                      )}

                      <div className="flex gap-2 items-center">
                        <input
                          type="datetime-local"
                          defaultValue={rx.pickupWindow || ""}
                          id={`input-pickup-${rx.id}`}
                          className="flex-1 bg-slate-900 border border-slate-800 text-[11px] text-zinc-200 px-2.5 py-1.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                        />
                        <button
                          onClick={() => {
                            const inputEl = document.getElementById(`input-pickup-${rx.id}`) as HTMLInputElement;
                            if (inputEl && inputEl.value) {
                              onSchedulePickup(rx.id, inputEl.value);
                            } else {
                              alert("Please select a valid date & time first.");
                            }
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg cursor-pointer transition shrink-0 active:scale-95"
                        >
                          Save Slot
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 border-b border-slate-800 pb-2.5">
                      <p className="text-xs text-slate-400 font-semibold">Authorized by:</p>
                      <h4 className="font-heading font-extrabold text-sm text-slate-100">{rx.doctorName}</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">{rx.specialty} Practice</p>
                    </div>

                    <div className="text-xs text-slate-300 font-mono leading-relaxed bg-slate-950 p-2.5 rounded border border-slate-850 select-all whitespace-pre-wrap">
                      {rx.prescription}
                    </div>

                    <p className="text-[8px] text-slate-500 select-none font-mono">
                      Validation Security Authorization Hash ID: <br />
                      <span className="text-slate-400">961MED-ERX-{rx.id.toUpperCase()}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
