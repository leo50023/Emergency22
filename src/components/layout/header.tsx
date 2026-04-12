"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useUser } from "@/firebase";
import { Avatar, AvatarFallback } from "../ui/avatar";

export default function Header() {
  const pathname = usePathname();
  const { user } = useUser();

  const getInitials = (email: string | null | undefined) => {
    if (!email) return "U";
    return email.substring(0, 2).toUpperCase();
  };

  const getPageTitle = () => {
    switch (pathname) {
      case "/":
        return "Real-time Dashboard";
      case "/incidents":
        return "Historical Incident Log";
      case "/feedback":
        return "Research Feedback Portal";
      case "/admin":
        return "Admin Console";
      default:
        return "VigiConnect";
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur-sm px-4 md:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1">
        <h1 className="text-lg font-semibold">{getPageTitle()}</h1>
      </div>
      {user && (
        <Avatar className="h-8 w-8">
            <AvatarFallback>{getInitials(user.email)}</AvatarFallback>
        </Avatar>
      )}
    </header>
  );
}
