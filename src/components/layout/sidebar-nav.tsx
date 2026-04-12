"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  History,
  LayoutDashboard,
  MessageSquare,
  Shield,
  LogIn,
  LogOut,
} from "lucide-react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useUser } from "@/firebase";
import { signOut } from "@/firebase/auth";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/incidents", label: "Incident Log", icon: History },
  { href: "/feedback", label: "Feedback Portal", icon: MessageSquare },
];

export default function SidebarNav() {
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-accent" />
          <h1 className="text-xl font-semibold">VigiConnect</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {isUserLoading ? (
          <div className="flex flex-col gap-2 px-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : user ? (
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={item.label}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        ) : (
          <div className="p-4 text-center text-muted-foreground">
            <p>Please log in to access the dashboard.</p>
          </div>
        )}
      </SidebarContent>
      <SidebarFooter>
        <Separator className="my-2" />
        {isUserLoading ? (
          <div className="px-2">
            <Skeleton className="h-8 w-full" />
          </div>
        ) : user ? (
          <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
          </Button>
        ) : (
          <Button variant="ghost" className="w-full justify-start" asChild>
            <Link href="/login">
              <LogIn className="mr-2 h-4 w-4" />
              <span>Login</span>
            </Link>
          </Button>
        )}
        <p className="px-2 text-xs text-muted-foreground mt-2">
          CDI 09 - Intro to Cybercrime
        </p>
      </SidebarFooter>
    </>
  );
}
