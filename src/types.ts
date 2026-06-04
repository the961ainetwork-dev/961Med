export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  rating: number;
  reviews: number;
  price: number;
  image: string;
  bio: string;
  availability: string[];
  isVirtual: boolean;
  clinicName?: string;
}

export interface Story {
  id: string;
  title: string;
  content: string;
  category: string;
  author: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  price: number;
  patientName: string;
  timeSlot: string;
  patientNotes?: string;
  bookedAt: string;
  status: "Upcoming" | "Completed" | "Cancelled";
  roomLink: string;
  prescription?: string;
  pickupWindow?: string;
}

export interface SitePage {
  heroTitle: string;
  heroSubtitle: string;
  bannerAnnouncement: string;
}

export interface DatabaseState {
  pages: {
    home: SitePage;
  };
  stories: Story[];
  doctors: Doctor[];
  appointments: Appointment[];
}
