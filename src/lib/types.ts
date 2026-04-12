export type Alert = {
  id: string;
  type: "Fire" | "Crime" | "Medical";
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  timestamp: string;
  status: "New" | "Dispatched" | "Resolved";
  details: string;
};

export type Incident = Alert;

export type Feedback = {
  name: string;
  role: "Community Member" | "Emergency Responder";
  usability: string;
  effectiveness: string;
  comments: string;
};
