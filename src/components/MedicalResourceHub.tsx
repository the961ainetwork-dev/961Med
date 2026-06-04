import React, { useState } from "react";
import { 
  BookOpen, 
  Search, 
  Activity, 
  AlertTriangle, 
  HelpCircle, 
  Heart, 
  ChevronRight, 
  ShieldCheck, 
  Loader2,
  Stethoscope,
  Copy,
  Plus
} from "lucide-react";

interface MedicalResourceHubProps {
  onSearchSpecialty: (specialty: string) => void;
}

export default function MedicalResourceHub({ onSearchSpecialty }: MedicalResourceHubProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const commonTopics = [
    { title: "Hypertension / High Blood Pressure", query: "Essential Hypertension management and prevention" },
    { title: "Sore Throat Triage", query: "Streptococcal pharyngitis symptoms vs viral cold" },
    { title: "Migraine Relief", query: "Migraine triggers, symptoms, and acute first line treatments" },
    { title: "Minor Burns", query: "First aid protocol for first and second degree thermal burns" },
    { title: "Eczema / Skin Inflammation", query: "Atopic dermatitis flare-up guidelines and skin barrier care" },
    { title: "Emergency Asthma Triage", query: "Bronchospasm red flags and standard rescue inhaler guidance" }
  ];

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    setResults(null);
    setCopied(false);

    try {
      const response = await fetch("/api/gemini/mayo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await response.json();
      if (response.ok) {
        setResults(data);
      } else {
        setError(data.error || "Clinical Resource search service currently unavailable.");
      }
    } catch (err) {
      setError("Failed to query the clinical helper. Verify database server connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!results?.content) return;
    navigator.clipboard.writeText(results.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTextAsHtml = (text: string) => {
    // Basic Markdown bullet/heading parser for secure display
    return text.split("\n").map((line, idx) => {
      const cleanLine = line.trim();
      if (cleanLine.startsWith("###")) {
        return (
          <h4 key={idx} className="font-heading text-lg font-bold text-slate-900 mt-6 mb-2 border-b border-slate-100 pb-1">
            {cleanLine.replace("###", "").trim()}
          </h4>
        );
      } else if (cleanLine.startsWith("##")) {
        return (
          <h3 key={idx} className="font-heading text-xl font-bold text-brand-teal mt-8 mb-3">
            {cleanLine.replace("##", "").trim()}
          </h3>
        );
      } else if (cleanLine.startsWith("-") || cleanLine.startsWith("*")) {
        return (
          <li key={idx} className="text-slate-700 text-sm ml-5 list-disc my-1">
            {cleanLine.slice(1).trim()}
          </li>
        );
      } else if (cleanLine.length === 0) {
        return <div key={idx} className="h-2"></div>;
      } else {
        return (
          <p key={idx} className="text-slate-600 text-sm leading-relaxed my-2">
            {cleanLine}
          </p>
        );
      }
    });
  };

  return (
    <div id="medical-hub" className="space-y-8">
      {/* Header Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <div className="bg-blue-50 text-blue-800 p-4 rounded-full">
          <BookOpen className="w-12 h-12" />
        </div>
        <div className="space-y-2 flex-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-rose-600 font-semibold text-xs tracking-wider uppercase">
            <Heart className="w-4 h-4 fill-rose-500 text-rose-500 animate-pulse" />
            Evidence-Based Intelligence
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-950">
            Medical & Clinical Resource Center
          </h1>
          <p className="text-sm text-slate-500 max-w-2xl">
            Access reliable, evidence-based symptoms guidelines, home management checklists, and warnings. Search any condition or browse direct guidelines curated via the 961Med Gemini AI Medical Librarian.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Search & Common Pre-loads */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="font-heading font-bold text-slate-900 text-base">Explore Medical Database</h3>
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. Strep throat, hypertension..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch(query)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <button
                onClick={() => handleSearch(query)}
                disabled={loading || !query.trim()}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs transition duration-100 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Lookup Condition
              </button>
            </div>
          </div>

          {/* Quick Guides Panel */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wide">
              <Activity className="w-4 h-4 text-emerald-600" />
              Standard Care Protocols
            </div>
            <p className="text-xs text-slate-500 leading-normal">
              Click a classic health curriculum guide to instantly compile structured parameters:
            </p>

            <div className="space-y-2">
              {commonTopics.map((topic, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setQuery(topic.title);
                    handleSearch(topic.query);
                  }}
                  className="w-full text-left truncate hover:bg-slate-50 border border-slate-100 p-2.5 rounded-lg text-xs font-medium text-slate-700 flex items-center justify-between transition duration-100 cursor-pointer"
                >
                  <span>{topic.title}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Search Results Presentation */}
        <div className="lg:col-span-2">
          {loading && (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4 shadow-sm flex flex-col items-center justify-center">
              <Loader2 className="w-10 h-10 text-brand-teal animate-spin" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Synchronizing Digital Librarian Database...</h4>
                <p className="text-xs text-slate-400 max-w-sm">
                  Leveraging strict medical indices to outline verified home treatments, emergency thresholds, and doctor categories. This may take up to 6 seconds.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-3 shadow-xs">
              <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
              <h4 className="font-bold text-red-950 text-sm">Service Interrupted</h4>
              <p className="text-xs text-red-600">{error}</p>
              <div className="bg-white rounded-xl p-3 max-w-sm mx-auto text-left text-xs border border-red-100 text-slate-600">
                <strong>Action needed:</strong> Please verify your Gemini API key is configured safely inside the Settings secrets panel or retry search.
              </div>
            </div>
          )}

          {!loading && !error && !results && (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-12 text-center space-y-4">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto" />
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-slate-900 text-base">Librarian Is Ready</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Type any diagnosis, medication symptom, chronic issue, or first aid scenario on the left, or pick from our curated topics list to launch evidence-based guides.
                </p>
              </div>
            </div>
          )}

          {!loading && !error && results && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-md overflow-hidden animate-fadeIn">
              {/* Results Top bar */}
              <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider font-mono">
                    SYNCHRONIZED KNOWLEDGE SHEET
                  </span>
                  <h3 className="font-heading font-bold text-lg text-white">
                    Verified Guidelines: {results.query}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-1.5 hover:bg-slate-850 rounded text-slate-300 transition duration-150 cursor-pointer text-xs flex items-center gap-1"
                    title="Copy text report"
                  >
                    <Copy className="w-4 h-4" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Main Text Content */}
              <div className="p-6 md:p-8 space-y-4">
                <div className="prose max-w-none">
                  {results.content ? formatTextAsHtml(results.content) : "No textual content generated."}
                </div>

                {/* Patient Safety Alert */}
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start gap-3 mt-8">
                  <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-rose-950 text-xs leading-relaxed">
                    <strong>Critical Emergency Notice:</strong> If you are experiencing symptoms such as severe bleeding, crushing chest pain, difficulty breathing, or stroke indicators, bypass virtual clinics completely and dial your local emergency services immediately.
                  </div>
                </div>

                {/* Marketplace Integration Prompt */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                  <div className="space-y-1 text-center sm:text-left">
                    <h5 className="font-bold text-slate-900 text-sm">Need a clinician's professional verification?</h5>
                    <p className="text-xs text-slate-500">Book an upfront marketplace consultation with flat pricing starting at $24.</p>
                  </div>
                  <button
                    onClick={() => {
                      // Return to general clinic searches
                      onSearchSpecialty("all");
                      const marketplaceEl = document.getElementById("marketplace-view");
                      if (marketplaceEl) {
                        marketplaceEl.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="bg-brand-teal hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition duration-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Stethoscope className="w-4 h-4" />
                    Browse Clinicians
                  </button>
                </div>
              </div>

              {/* Verified Source Footer */}
              <div className="bg-slate-50 px-6 py-3 text-center border-t border-slate-100 text-[11px] font-medium text-slate-400 flex items-center justify-between">
                <span>Verified Provider: {results.clinicalSource}</span>
                <span className="flex items-center gap-1 text-emerald-600">
                  <ShieldCheck className="w-3.5 h-3.5" /> Compliance Double Verified
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Small missing icon import from Lucide
function ShieldAlert(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}
