'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Eye,
  LayoutDashboard,
  Plane,
  AlertTriangle,
  Map,
  ListChecks,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarMenu,
  SidebarMenuItem,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/flight-tracker', icon: Map, label: 'Flight Tracker' },
  { href: '/checklists', icon: ListChecks, label: 'Checklists' },
  { href: '/what-if', icon: AlertTriangle, label: 'Scenario Planner' },
  { href: '/fatigue', icon: Eye, label: 'Fatigue Tracker' },
];

function MainNav() {
  const pathname = usePathname();
  const { isOpen } = useSidebar();

  return (
    <SidebarMenu>
      <nav className="flex flex-col gap-1 p-2">
        {navItems.map((item) => (
          <SidebarMenuItem
            key={item.href}
            href={item.href}
            isActive={pathname.startsWith(item.href)}
            tooltip={item.label}
          >
            <item.icon className="h-5 w-5" />
            <span className={cn('whitespace-nowrap', !isOpen && 'hidden')}>
              {item.label}
            </span>
          </SidebarMenuItem>
        ))}
      </nav>
    </SidebarMenu>
  );
}

function MainHeader() {
  const pathname = usePathname();
  const activeLabel = navItems.find((item) => pathname.startsWith(item.href))?.label || 'Dashboard';

  return (
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/90 px-4 backdrop-blur-sm md:h-16 md:px-6">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold md:text-xl">{activeLabel}</h1>
      </header>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar>
          <SidebarHeader>
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <Plane className="size-7 text-accent" />
              <span className="text-xl font-bold tracking-tight">C2P</span>
            </Link>
          </SidebarHeader>
          <MainNav />
        </Sidebar>
        <div className="flex flex-1 flex-col">
          <MainHeader />
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
