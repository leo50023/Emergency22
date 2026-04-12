"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function Header() {
  const pathname = usePathname();
  const getPageTitle = () => {
    switch (pathname) {
      case "/":
        return "Real-time Dashboard";
      case "/incidents":
        return "Historical Incident Log";
      case "/feedback":
        return "Research Feedback Portal";
      default:
        return "VigiConnect";
    }
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <SidebarTrigger />
      <h1 className="text-lg font-semibold">{getPageTitle()}</h1>
    </header>
  );
}
