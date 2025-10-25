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
  LogOut,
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
import { useAuth, useUser } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Skeleton } from './ui/skeleton';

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

function UserMenu() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  const handleSignOut = async () => {
    await auth.signOut();
  };

  if (isUserLoading) {
    return <Skeleton className="h-8 w-8 rounded-full" />;
  }

  if (!user) {
    return (
      <Button asChild variant="outline">
        <Link href="/login">Sign In</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Avatar className="h-9 w-9 cursor-pointer">
          <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
          <AvatarFallback>{user.displayName?.[0] || user.email?.[0]}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MainHeader() {
  const pathname = usePathname();
  const activeLabel = navItems.find((item) => pathname.startsWith(item.href))?.label || 'C2P';

  const { user, isUserLoading } = useUser();
  const showLogin = !isUserLoading && !user && pathname !== '/login';

  return (
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/90 px-4 backdrop-blur-sm md:h-16 md:px-6">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold md:text-xl">{activeLabel}</h1>
        <div className="ml-auto">
          {!showLogin && <UserMenu />}
        </div>
      </header>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const pathname = usePathname();
  
  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Plane className="animate-pulse text-accent h-12 w-12" />
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }

  if (user && pathname === '/login') {
    if (typeof window !== 'undefined') {
      window.location.href = '/dashboard';
    }
    return null;
  }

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
