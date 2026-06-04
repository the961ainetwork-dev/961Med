import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE_PATH = path.join(process.cwd(), "data", "db.json");

app.use(express.json());

// Initialize GenAI safely with user-agent mapping
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key-for-static-onboarding",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Database utilities
async function readDb() {
  try {
    const raw = await fs.readFile(DB_FILE_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Database reading failed", error);
    // Fallback if file doesn't exist
    return { pages: {}, stories: [], doctors: [], appointments: [] };
  }
}

async function writeDb(data: any) {
  try {
    await fs.writeFile(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Database writing failed", error);
    return false;
  }
}

// Ensure the directory for the db exists on boot
async function ensureDbExists() {
  try {
    await fs.mkdir(path.join(process.cwd(), "data"), { recursive: true });
    try {
      await fs.access(DB_FILE_PATH);
    } catch {
      // Create empty db structures if totally missing
      await fs.writeFile(
        DB_FILE_PATH,
        JSON.stringify({ pages: {}, stories: [], doctors: [], appointments: [] }, null, 2)
      );
    }
  } catch (err) {
    console.error("Failed to assure directory structure", err);
  }
}
ensureDbExists();

// --- API ENDPOINTS ---

// Fetch full database
app.get("/api/data", async (req, res) => {
  const db = await readDb();
  res.json(db);
});

// Create/Update Stories or Pages from Admin
app.post("/api/admin/story", async (req, res) => {
  try {
    const { id, title, content, category, author } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Title and Content are required field parameters." });
    }

    const db = await readDb();
    const cleanId = id || `story-${Date.now()}`;
    const cleanDate = new Date().toISOString().split("T")[0];

    const idx = db.stories.findIndex((s: any) => s.id === cleanId);
    const newStory = {
      id: cleanId,
      title,
      content,
      category: category || "General Guide",
      author: author || "961Med Administrator",
      updatedAt: cleanDate,
    };

    if (idx >= 0) {
      db.stories[idx] = newStory;
    } else {
      db.stories.push(newStory);
    }

    await writeDb(db);
    res.json({ success: true, story: newStory, stories: db.stories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/story/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDb();
    db.stories = db.stories.filter((s: any) => s.id !== id);
    await writeDb(db);
    res.json({ success: true, stories: db.stories });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Site Pages Config (e.g., Home Hero Text)
app.post("/api/admin/pages", async (req, res) => {
  try {
    const { pageKey, updates } = req.body;
    if (!pageKey || !updates) {
      return res.status(400).json({ error: "pageKey and updates are required." });
    }

    const db = await readDb();
    if (!db.pages) db.pages = {};
    db.pages[pageKey] = {
      ...db.pages[pageKey],
      ...updates,
    };

    await writeDb(db);
    res.json({ success: true, pages: db.pages });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Onboard Doctor as Virtual Clinic
app.post("/api/doctors", async (req, res) => {
  try {
    const { name, specialty, price, bio, clinicName, availability, image } = req.body;
    if (!name || !specialty || !price) {
      return res.status(400).json({ error: "Name, Specialty, and Consult Fee are mandatory." });
    }

    const db = await readDb();
    const newDoc = {
      id: `doc-${Date.now()}`,
      name,
      specialty,
      hospital: "961Med Private Network",
      clinicName: clinicName || `${name.replace("Dr. ", "")} Online Practice`,
      rating: 5.0,
      reviews: 1,
      price: Number(price),
      image: image || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80",
      bio: bio || "Registered Virtual Clinician on the 961Med modern platform.",
      availability: availability || ["Instant Consult", "Today 3:00 PM", "Tomorrow 9:00 AM"],
      isVirtual: true,
    };

    db.doctors.unshift(newDoc); // Add to beginning
    await writeDb(db);
    res.json({ success: true, doctor: newDoc, doctors: db.doctors });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Remove / delete doctor from database
app.delete("/api/doctors/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const db = await readDb();
    db.doctors = db.doctors.filter((d: any) => d.id !== id);
    await writeDb(db);
    res.json({ success: true, doctors: db.doctors });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Book Appointment with Doctor
app.post("/api/appointments", async (req, res) => {
  try {
    const { doctorId, patientName, timeSlot, patientNotes } = req.body;
    if (!doctorId || !patientName || !timeSlot) {
      return res.status(400).json({ error: "doctorId, patientName, and timeSlot are mandatory." });
    }

    const db = await readDb();
    const doctor = db.doctors.find((d: any) => d.id === doctorId);
    if (!doctor) {
      return res.status(404).json({ error: "Physical or virtual clinician not found." });
    }

    const newAppointment = {
      id: `appt-${Date.now()}`,
      doctorId,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      price: doctor.price,
      patientName,
      timeSlot,
      patientNotes: patientNotes || "",
      bookedAt: new Date().toISOString(),
      status: "Upcoming",
      roomLink: `https://meet.961med.com/room-cl-${doctorId}-${Date.now().toString().slice(-6)}`,
    };

    if (!db.appointments) db.appointments = [];
    db.appointments.push(newAppointment);

    await writeDb(db);
    res.json({ success: true, appointment: newAppointment, appointments: db.appointments });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin toggle or change appointment status
app.post("/api/appointments/status", async (req, res) => {
  try {
    const { id, status, prescription } = req.body;
    const db = await readDb();
    const appt = db.appointments.find((a: any) => a.id === id);
    if (appt) {
      appt.status = status;
      if (prescription) {
        appt.prescription = prescription;
      }
      await writeDb(db);
    }
    res.json({ success: true, appointments: db.appointments });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Sync Scheduled Pharmacy Pickup Window for a patient prescription
app.post("/api/appointments/pickup", async (req, res) => {
  try {
    const { id, pickupWindow } = req.body;
    const db = await readDb();
    const appt = db.appointments.find((a: any) => a.id === id);
    if (appt) {
      appt.pickupWindow = pickupWindow;
      await writeDb(db);
    }
    res.json({ success: true, appointments: db.appointments });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// AI Clinical Knowledge Resource Assistant
app.post("/api/gemini/mayo", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: "Please input a medical term or symptom query." });
    }

    // Call server-side Gemini 3.5 Flash inside strict clinical guidelines
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Perform an evidence-based medical search and synthesize a response for: "${query}".

You must provide a credible, educational, and clinically rigorous output. Emulate a professional, patient-friendly medical guide.
Structure your output EXACTLY as follows using clean markdown headers:

### 📋 Overview & Definitions
[Provide a clear, simple description/nature of the term or condition in patient-friendly language.]

### ⚠️ Primary Symptoms & Alarm Signals
[Detailed common signs, and key indicators of this scenario.]

### 🩹 Standard Home Management & First Aid Protocols
[Clear evidence-based self-care, first aid recommendations, and home checks.]

### 🚨 Critical Warning Signs (When to Go to the Emergency Room)
[What markers represent red flags that cannot be resolved in a virtual clinic.]

### 🩺 Suggested Specialist Care on 961Med
[Recommend what doctor type (Primary Care, Refills, Derm, Mental Health, Specialist) the patient should book a flat-rate virtual consult with on 961Med.]

Maintain an empowering, reassuring, yet medically responsible tone. Include a tiny clinical disclaimer at the bottom.`,
    });

    res.json({
      query,
      content: response.text,
      clinicalSource: "961Med Evidence-Based Clinical Library Sync",
    });
  } catch (err: any) {
    console.error("Gemini Clinical Resource lookup failed:", err);
    res.status(500).json({
      error: "Medical librarian connection error.",
      details: err.message,
    });
  }
});

// --- VITE DEV OR STATIC SITE SERVING ---
async function startApp() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[961Med] Server actively listening at http://localhost:${PORT}`);
  });
}

startApp();
