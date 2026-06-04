import React, { useEffect, useState, useRef } from "react";
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useMap, useMapsLibrary, useAdvancedMarkerRef } from "@vis.gl/react-google-maps";
import { Search, MapPin, Store, Navigation, ShieldCheck } from "lucide-react";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY";

// Dark retro theme for the medical style
const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#0f172a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0f172a" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#cbd5e1" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#38bdf8" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#1e293b" }],
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#64748b" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#1e293b" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#334155" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#94a3b8" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#0f172a" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1e293b" }],
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#e2e8f0" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#1e293b" }],
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#38bdf8" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#020617" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#475569" }],
  },
];

interface Pharmacy {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
}

// Inner search component that handles Google Maps SDK logic
function MapInnerSearch({ 
  searchQuery, 
  onPharmaciesFound, 
  onSelectedPharmacy,
  selectedPharmacy 
}: { 
  searchQuery: string; 
  onPharmaciesFound: (places: Pharmacy[]) => void;
  onSelectedPharmacy: (pharmacy: Pharmacy | null) => void;
  selectedPharmacy: Pharmacy | null;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const [markers, setMarkers] = useState<Pharmacy[]>([]);
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);

  useEffect(() => {
    if (!placesLib || !map || !searchQuery) return;

    placesLib.Place.searchByText({
      textQuery: searchQuery,
      fields: ["id", "displayName", "location", "formattedAddress"],
      locationBias: map.getCenter(),
      maxResultCount: 6,
    })
      .then(({ places }) => {
        if (places && places.length > 0) {
          const parsedPharmacies: Pharmacy[] = places.map((p) => ({
            id: p.id || Math.random().toString(),
            displayName: p.displayName || "Local Pharmacy",
            formattedAddress: p.formattedAddress || "Address Unavailable",
            location: p.location ? { lat: p.location.lat(), lng: p.location.lng() } : { lat: 0, lng: 0 },
          }));
          setMarkers(parsedPharmacies);
          onPharmaciesFound(parsedPharmacies);

          // Fit all bounds automatically
          const bounds = new google.maps.LatLngBounds();
          parsedPharmacies.forEach(p => bounds.extend(p.location));
          map.fitBounds(bounds);
        } else {
          setMarkers([]);
          onPharmaciesFound([]);
        }
      })
      .catch((err) => {
        console.error("Place search error", err);
      });
  }, [placesLib, map, searchQuery]);

  // Adjust center if selected external pharmacy card is clicked
  useEffect(() => {
    if (selectedPharmacy && map) {
      map.setCenter(selectedPharmacy.location);
      map.setZoom(14);
      setActiveMarkerId(selectedPharmacy.id);
    }
  }, [selectedPharmacy, map]);

  return (
    <>
      {markers.map((pharmacy) => (
        <React.Fragment key={pharmacy.id}>
          <AdvancedMarker 
            position={pharmacy.location} 
            title={pharmacy.displayName}
            onClick={() => {
              setActiveMarkerId(pharmacy.id);
              onSelectedPharmacy(pharmacy);
            }}
          >
            <Pin 
              background={activeMarkerId === pharmacy.id ? "#ef4444" : "#10b981"} 
              glyphColor="#fff" 
              borderColor="#000"
            />
          </AdvancedMarker>

          {activeMarkerId === pharmacy.id && (
            <InfoWindow
              position={pharmacy.location}
              onCloseClick={() => {
                setActiveMarkerId(null);
                onSelectedPharmacy(null);
              }}
            >
              <div className="text-slate-900 p-1.5 max-w-[180px] space-y-1">
                <h5 className="font-bold text-xs leading-tight">{pharmacy.displayName}</h5>
                <p className="text-[10px] text-slate-500 leading-normal">{pharmacy.formattedAddress}</p>
                <div className="text-[9px] font-mono text-emerald-600 font-bold">Approved for direct Rx transfer</div>
              </div>
            </InfoWindow>
          )}
        </React.Fragment>
      ))}
    </>
  );
}

export default function PharmacyLocatorMap({ prescriptionName }: { prescriptionName: string }) {
  const [cityInput, setCityInput] = useState("San Francisco");
  const [searchTrigger, setSearchTrigger] = useState("pharmacies in San Francisco");
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);

  const handleCitySearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setSearchTrigger(`pharmacies near ${cityInput.trim()}`);
  };

  if (!hasValidKey) {
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-3.5 my-2">
        <div className="w-9 h-9 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto">
          <MapPin className="w-4 h-4 animate-bounce" />
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-200">Google Maps API Required</h4>
          <p className="text-[10px] text-slate-400 leading-normal max-w-xs mx-auto">
            To view real local pharmacy locations, geocode driving directions, and pick up <strong className="text-slate-200 font-bold">{prescriptionName || "medications"}</strong> locally, please enter your Google Maps API key in standard workspace configuration secrets.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-xl text-left text-[9px] text-slate-400 space-y-1 max-w-xs mx-auto">
          <p className="font-bold text-slate-300">Fast Credentials Setup:</p>
          <ol className="list-decimal list-inside space-y-0.5">
            <li>Click <strong>Settings</strong> (⚙️ Gear icon, top-right)</li>
            <li>Select <strong>Secrets</strong></li>
            <li>Add secret name: <code className="text-emerald-400 bg-slate-950 px-1 rounded">GOOGLE_MAPS_PLATFORM_KEY</code></li>
            <li>Paste your maps API key and press Enter!</li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-3 animate-fadeIn">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-850 pb-2">
        <div className="space-y-0.5">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1">
            <Store className="w-3.5 h-3.5 text-emerald-400" />
            Pharmacy Locator Map
          </h4>
          <p className="text-[9px] text-slate-400">Search where to pick up {prescriptionName}</p>
        </div>
        <span className="text-[8px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.2 rounded font-mono font-bold">GMP LIVE</span>
      </div>

      {/* Mini search input */}
      <form onSubmit={handleCitySearchSubmit} className="flex gap-1">
        <div className="relative flex-1">
          <MapPin className="absolute left-2.5 top-2.5 w-3 h-3 text-slate-500" />
          <input
            type="text"
            required
            placeholder="Enter city or ZIP code..."
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 pl-7 pr-2 py-1.5 rounded-lg text-[10px] text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg cursor-pointer flex items-center gap-0.5"
        >
          <Search className="w-3 h-3" /> Search
        </button>
      </form>

      {/* Embedded Map Section */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 h-[190px]">
        <APIProvider apiKey={API_KEY} version="weekly">
          <Map
            defaultCenter={{ lat: 37.7749, lng: -122.4194 }} // Default San Francisco coordinates
            defaultZoom={11}
            mapId="961MED_DARK_MAP"
            gestureHandling="cooperative"
            disableDefaultUI={true}
            styles={darkMapStyle}
            internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
            style={{ width: "100%", height: "100%" }}
          >
            <MapInnerSearch 
              searchQuery={searchTrigger} 
              onPharmaciesFound={setPharmacies}
              selectedPharmacy={selectedPharmacy}
              onSelectedPharmacy={setSelectedPharmacy}
            />
          </Map>
        </APIProvider>
      </div>

      {/* Found Pharmacies List Selection Panel */}
      <div className="space-y-1.5">
        <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
          Nearby Available Pickup Points
        </p>
        {pharmacies.length === 0 ? (
          <p className="text-[10px] text-slate-500 italic">No pharmacies parsed. Check connection or try another city name.</p>
        ) : (
          <div className="grid grid-cols-1 gap-1.5 max-h-[140px] overflow-y-auto pr-0.5">
            {pharmacies.map((pharm) => (
              <button
                key={pharm.id}
                onClick={() => setSelectedPharmacy(pharm)}
                className={`text-left p-2 rounded-lg border text-[10px] transition cursor-pointer flex justify-between items-start ${
                  selectedPharmacy?.id === pharm.id
                    ? "bg-slate-900 border-emerald-500 text-white" 
                    : "bg-slate-925 hover:bg-slate-900 border-slate-850 text-slate-300"
                }`}
              >
                <div className="space-y-0.5 flex-1 pr-1">
                  <h5 className="font-bold flex items-center gap-1">
                    <Store className={`w-3 h-3 ${selectedPharmacy?.id === pharm.id ? "text-emerald-400" : "text-slate-400"}`} />
                    {pharm.displayName}
                  </h5>
                  <p className="text-[9px] text-slate-400 line-clamp-1">{pharm.formattedAddress}</p>
                </div>
                {selectedPharmacy?.id === pharm.id && (
                  <span className="text-[8px] uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded font-extrabold flex items-center gap-0.5 mt-0.5 shrink-0">
                    <Navigation className="w-2.5 h-2.5 animate-pulse" /> Selected
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
