
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Cloud,
  Scale,
  AlertTriangle,
  Globe,
  Eye,
  ListChecks,
  BookOpen,
  Library,
  Newspaper,
  Settings,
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
  type NavItem,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useAuth, useUser, useUserProfile } from '@/firebase';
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
import { useEffect } from 'react';
import Image from 'next/image';
import { FirebaseErrorListener } from './FirebaseErrorListener';
import { SetupWizard } from './setup/setup-wizard';

const navItems: NavItem[] = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/weather', icon: Cloud, label: 'Weather' },
  { href: '/weight-balance', icon: Scale, label: 'Weight & Balance' },
  { href: '/what-if', icon: AlertTriangle, label: 'What If' },
  { href: '/flight-tracker', icon: Globe, label: 'Flight Tracker' },
  { href: '/fatigue', icon: Eye, label: 'Fatigue Tracker' },
  { href: '/checklists', icon: ListChecks, label: 'Checklists' },
  { href: '/training', icon: BookOpen, label: 'Training' },
  { href: '/kb', icon: Library, label: 'Knowledge Base' },
  { href: '/news', icon: Newspaper, label: 'News' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

function MainNav() {
  const pathname = usePathname();
  const { isOpen, navItems } = useSidebar();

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
  const router = useRouter();

  const handleSignOut = async () => {
    if (!auth) return;
    await auth.signOut();
    router.push('/login');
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
  const activeLabel = navItems.find((item) => pathname.startsWith(item.href))?.label || 'Wingman AI';

  return (
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-4 border-b bg-background/90 px-4 backdrop-blur-sm md:h-16 md:px-6">
        <SidebarTrigger />
        <h1 className="text-lg font-semibold md:text-xl">{activeLabel}</h1>
        <div className="ml-auto">
          <UserMenu />
        </div>
      </header>
  )
}

function SidebarTitle() {
  const { isOpen } = useSidebar();
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
       <Image src="/logo.svg" alt="Wingman AI Logo" width={28} height={28} />
      <span className={cn("text-xl font-bold tracking-tight", !isOpen && "hidden")}>Wingman AI</span>
    </Link>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const { userProfile, isLoading: isProfileLoading } = useUserProfile();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isUserLoading) return; // Wait until user status is known

    if (!user && pathname !== '/login') {
      router.replace('/login');
    } else if (user && pathname === '/login') {
      router.replace('/dashboard');
    }
  }, [user, isUserLoading, pathname, router]);

  if ((isUserLoading || isProfileLoading) && pathname !== '/login') {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Image src="/logo.svg" alt="Wingman AI Logo" width={48} height={48} className="animate-pulse" />
      </div>
    );
  }

  // If we're on the login page or there's no user, just render the children
  // (which will be the login page content). The routing is handled by the useEffect.
  if (!user || pathname === '/login') {
    return <>{children}</>;
  }

  const showSetupWizard = userProfile && userProfile.hasCompletedSetup === false;

  return (
    <SidebarProvider navItems={navItems}>
       {showSetupWizard && <SetupWizard />}
      <div className="flex h-screen w-full bg-background">
        <FirebaseErrorListener />
        <Sidebar>
          <SidebarHeader>
            <SidebarTitle />
          </SidebarHeader>
          <MainNav />
        </Sidebar>
        <div className="flex flex-1 flex-col">
          <MainHeader />
          <div className="flex-1 overflow-auto">
            <main className="p-4 md:p-6 lg:p-8">{children}</main>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
