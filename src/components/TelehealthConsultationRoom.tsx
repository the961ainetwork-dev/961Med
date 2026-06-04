import React, { useState, useEffect } from "react";
import { Appointment } from "../types";
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  MessageSquare, 
  PhoneOff, 
  Heart, 
  FileText, 
  Check, 
  CheckSquare, 
  Stethoscope,
  Activity,
  PlusSquare
} from "lucide-react";

interface TelehealthConsultationRoomProps {
  appt: Appointment;
  onExit: () => void;
  onComplete: (apptId: string, prescriptionText: string) => void;
}

export default function TelehealthConsultationRoom({
  appt,
  onExit,
  onComplete,
}: TelehealthConsultationRoomProps) {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  
  // Simulated heart rate tracker
  const [heartRate, setHeartRate] = useState(72);
  useEffect(() => {
    const timer = setInterval(() => {
      setHeartRate(prev => {
        const offset = Math.floor(Math.random() * 5) - 2;
        const next = prev + offset;
        return next > 95 ? 90 : next < 60 ? 65 : next;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Chat Log State
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: "961Med Assistant", text: "Secure clinical line established. Waiting for doctor to approve session diagnostic tests.", time: "Connected" },
    { sender: "Doctor", text: "Hello! Welcome to the 961Med Telehealth room. Let me view your medical file context.", time: "Just Now" }
  ]);
  const [inputMsg, setInputMsg] = useState("");

  // Prescription builder state
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("daily");
  const [medInstructions, setMedInstructions] = useState("");
  const [diagnosedCondition, setDiagnosedCondition] = useState("");
  const [isPrescriptionSigned, setIsPrescriptionSigned] = useState(false);

  // Send local message simulation
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    
    const newMsg = {
      sender: "Patient",
      text: inputMsg,
      time: "Now"
    };

    setMessages(prev => [...prev, newMsg]);
    setInputMsg("");

    // Setup micro response timer from Doctor
    setTimeout(() => {
      setMessages(prev => [...prev, {
        sender: "Doctor",
        text: "Understood. I have charted those metrics. Let me write your official guidelines and sign the digital prescription now.",
        time: "Just Now"
      }]);
    }, 2500);
  };

  const handleSignPrescription = (e: React.FormEvent) => {
    e.preventDefault();
    setIsPrescriptionSigned(true);
  };

  const handleCheckOut = () => {
    const fullReceipt = `Diagnosed Condition: ${diagnosedCondition || "Acute Consultation"}. Prescription Details: ${medName ? `${medName} - ${medDosage} (${medInstructions})` : "Standard rest and fluids advised."}`;
    onComplete(appt.id, fullReceipt);
  };

  return (
    <div id="consultation-room" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl max-w-6xl mx-auto flex flex-col h-[650px] animate-fadeIn">
      {/* Top Controller Bar */}
      <div className="bg-slate-950 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-850">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
            <span className="text-[10px] font-bold text-red-500 tracking-wider uppercase font-mono">LIVE CONSULTATION</span>
          </div>
          <h2 className="font-heading font-extrabold text-white text-base">
            961Med Virtual Care: Room {appt.id.slice(-6).toUpperCase()}
          </h2>
        </div>

        {/* Vital Board metrics */}
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 text-slate-400 text-xs">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span>Resolution: <strong className="text-white">1080p FHD</strong></span>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-lg text-emerald-400 text-xs font-mono">
            <Heart className="w-3.5 h-3.5 fill-emerald-400 animate-pulse text-emerald-400" />
            <span>Pulse: <strong>{heartRate} BPM</strong></span>
          </div>
        </div>
      </div>

      {/* Main Room Layout: Left is Splitted Video Streams, Right is Controls & eRx */}
      <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3">
        {/* Left 2 Cols: Cameras Grid */}
        <div className="lg:col-span-2 p-6 bg-slate-925 flex flex-col justify-between space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Doctor's Video Camera (Simulated) */}
            <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 aspect-video flex flex-col justify-end">
              {isVideoOn ? (
                <div className="absolute inset-0 bg-cover bg-center transition brightness-95" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=650&q=80')` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-600 text-xs">
                  <VideoOff className="w-12 h-12 text-slate-700" />
                </div>
              )}
              {/* Doctor HUD overlay */}
              <div className="relative z-10 p-3 flex items-center justify-between text-white text-xs w-full">
                <span className="bg-slate-900/80 px-2 py-0.5 rounded font-bold font-heading">
                  {appt.doctorName} (On Call)
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 rounded-full border border-emerald-400/20">
                  Practitioner
                </span>
              </div>
            </div>

            {/* Patient Webcam (Simulated User Camera) */}
            <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 aspect-video flex flex-col justify-end">
              {isVideoOn ? (
                <div className="absolute inset-0 bg-cover bg-center brightness-95 filter select-none" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80')` }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-700">
                  <VideoOff className="w-12 h-12" />
                </div>
              )}
              {/* Patient HUD overlay */}
              <div className="relative z-10 p-3 flex items-center justify-between text-white text-xs w-full">
                <span className="bg-slate-900/80 px-2 py-0.5 rounded font-bold">
                  {appt.patientName} (You)
                </span>
                <span className="text-[10px] text-blue-400 bg-blue-500/10 px-2 rounded-full border border-blue-400/20">
                  Symptomatic User
                </span>
              </div>
            </div>
          </div>

          {/* Interactive hardware toggle buttons */}
          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-850">
            <div className="flex gap-2">
              <button
                onClick={() => setIsVideoOn(!isVideoOn)}
                className={`p-2.5 rounded-lg transition duration-150 cursor-pointer ${
                  isVideoOn ? "bg-slate-800 text-white hover:bg-slate-750" : "bg-red-900/45 text-red-500 hover:bg-red-900/70"
                }`}
                title={isVideoOn ? "Turn Camera Off" : "Turn Camera On"}
              >
                {isVideoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsAudioOn(!isAudioOn)}
                className={`p-2.5 rounded-lg transition duration-150 cursor-pointer ${
                  isAudioOn ? "bg-slate-800 text-white hover:bg-slate-755" : "bg-red-900/45 text-red-500 hover:bg-red-900/70"
                }`}
                title={isAudioOn ? "Mute Microphone" : "Unmute Microphone"}
              >
                {isAudioOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
            </div>

            <button
              onClick={onExit}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition duration-100 cursor-pointer"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              Disconnect Line
            </button>
          </div>
        </div>

        {/* Right 1 Col: Clinic Chats & Active ePrescriptions */}
        <div className="lg:col-span-1 border-l border-slate-800 bg-slate-900 flex flex-col justify-between overflow-hidden">
          {/* Tabs header for Right column */}
          <div className="bg-slate-950 border-b border-slate-850 p-4">
            <h3 className="text-white font-heading font-extrabold text-sm flex items-center gap-2">
              <FileText className="text-emerald-500" /> Electronic Health Chart (eRx)
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Approved clinic parameters and digital prescription output.</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Diagnostics parameters */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Patient General Concerns</h4>
              <div className="text-xs text-slate-300 space-y-1">
                <p><strong>Diagnosis target:</strong> {appt.specialty}</p>
                <p><strong>Clinical complaints:</strong> {appt.patientNotes || "N/A"}</p>
                <p className="text-[11px] text-slate-500">Scheduled time: {appt.timeSlot}</p>
              </div>
            </div>

            {/* Dynamic prescription editor/output form */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Write Electronic Prescription (eRx)</h4>
                {isPrescriptionSigned && <span className="text-[10px] bg-green-500/10 border border-green-500/30 text-green-400 px-2 rounded-full font-bold">SIGNED</span>}
              </div>

              {!isPrescriptionSigned ? (
                <form onSubmit={handleSignPrescription} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Diagnosed Condition</label>
                    <input
                      type="text"
                      placeholder="e.g. Acute Bronchitis, Eczema"
                      value={diagnosedCondition}
                      onChange={(e) => setDiagnosedCondition(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Medicine Name & Milligrams</label>
                    <input
                      type="text"
                      placeholder="e.g. Amoxicillin 500mg"
                      value={medName}
                      onChange={(e) => setMedName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Frequency</label>
                      <select
                        value={medDosage}
                        onChange={(e) => setMedDosage(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 px-2 py-1.5 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="once daily">Once Daily</option>
                        <option value="twice daily">Twice Daily (q12h)</option>
                        <option value="three times daily">Three Times (q8h)</option>
                        <option value="as needed">As Needed (PRN)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block">Duration</label>
                      <input
                        type="text"
                        placeholder="e.g. 7 Days"
                        value={medInstructions}
                        onChange={(e) => setMedInstructions(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 px-3 py-1.5 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 rounded text-xs transition cursor-pointer"
                  >
                    Lock & Sign e-Prescription
                  </button>
                </form>
              ) : (
                <div className="space-y-3 bg-slate-900 p-3 rounded-lg border border-slate-850">
                  <div className="space-y-2 text-xs text-slate-300 font-mono">
                    <p>💊 <strong className="text-white">Rx Issued:</strong> {medName}</p>
                    <p>🔄 <strong className="text-white">Dosage Schema:</strong> Recurrence {medDosage} ({medInstructions || "standard duration"})</p>
                    <p>🎯 <strong className="text-white">Condition Context:</strong> {diagnosedCondition}</p>
                    <p className="text-[10px] text-slate-500 border-t border-slate-800 pt-1">
                      Digitally Authorized Code: erx-961med-{appt.id.slice(-6).toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsPrescriptionSigned(false)}
                    className="text-[10px] text-emerald-400 hover:underline block"
                  >
                    Unlock to edit details
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action completion panel */}
          <div className="bg-slate-950 p-4 border-t border-slate-850 text-center space-y-2">
            <button
              onClick={handleCheckOut}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs py-2.5 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              Complete Consult & Checkout
            </button>
            <p className="text-[9px] text-slate-500">Closes visual line and logs patient history securely to database.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
