'use client';

import { Flame, HeartPulse, Siren } from "lucide-react";

export const alertTypeDisplay = {
  Medical: { label: 'Medical', icon: HeartPulse, color: "text-red-400", bgColor: "bg-red-500", borderColor: "border-red-500" },
  Crime: { label: 'PNP', icon: Siren, color: "text-blue-400", bgColor: "bg-blue-500", borderColor: "border-blue-500" },
  Fire: { label: 'BFP', icon: Flame, color: "text-orange-400", bgColor: "bg-orange-500", borderColor: "border-orange-500" },
};

export type EmergencyType = keyof typeof alertTypeDisplay;
