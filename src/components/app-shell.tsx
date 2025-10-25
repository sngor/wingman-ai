'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ClipboardCheck,
  Eye,
  LayoutDashboard,
  Plane,
  RadioTower,
  AlertTriangle,
  Wrench,
  Map,
  ListChecks,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarHeader,
  SidebarTrigger,
} from '@/components/ui/sidebar';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/flight-tracker', icon: Map, label: 'Flight Tracker' },
  { href: '/go-no-go', icon: ClipboardCheck, label: 'Go/No-Go Assistant' },
  { href: '/checklists', icon: ListChecks, label: 'Checklists' },
  { href: '/atc', icon: RadioTower, label: 'ATC Cross-Reference' },
  { href: '/maintenance', icon: Wrench, label: 'Maintenance Reporter' },
  { href: '/what-if', icon: AlertTriangle, label: 'Scenario Planner' },
  { href: '/fatigue', icon: Eye, label: 'Fatigue Tracker' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeLabel = navItems.find((item) => pathname.startsWith(item.href))?.label || 'Dashboard';

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Plane className="size-8 text-accent" />
            <h1 className="text-xl font-bold font-headline">C2P</h1>
          </Link>
        </SidebarHeader>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={{ children: item.label }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/90 px-4 backdrop-blur-sm md:h-16 md:px-6">
          <div className="md:hidden">
            <SidebarTrigger />
          </div>
          <h1 className="text-lg font-semibold md:text-xl">{activeLabel}</h1>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
