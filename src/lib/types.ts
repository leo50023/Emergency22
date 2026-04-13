import type { Timestamp } from 'firebase/firestore';

export type Alert = {
  id: string;
  emergencyTypeId: "Fire" | "Crime" | "Medical";
  locationDescription: string;
  latitude: number;
  longitude: number;
  timestamp: Timestamp | string | null; // Can be a string from the server, but becomes a Timestamp
  status: "New" | "Dispatched" | "Resolved";
  description: string;
  reportedByUserId: string;
};

// Keeping this simple for now, but it could be expanded based on firestore entities
export type Incident = Alert & {
  outcome?: string;
  resolvedAt?: Timestamp | string;
};


export type Feedback = {
  id?: string;
  userId: string;
  submittedAt: Timestamp | string;
  feedbackType: 'usability' | 'effectiveness';
  rating: number;
  comments: string;
  researchInstrument: string;
  alertId?: string;
};

export type UserProfile = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "admin" | "communityMember" | "emergencyResponder" | "dispatcher" | "researcher";
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  organizationId?: string;
};

    
