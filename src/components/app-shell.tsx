
'use client';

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
  MessageSquare,
  BrainCircuit,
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
import { useUser } from '@/firebase/auth/use-user';
import { useUserProfile } from '@/firebase/auth/use-user-profile';
import { Skeleton } from './ui/skeleton';
import { useEffect } from 'react';
import Image from 'next/image';
import { FirebaseErrorListener } from './FirebaseErrorListener';
import { SetupWizard } from './setup/setup-wizard';
import { MainHeader } from './main-header';

const navItems: NavItem[] = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/copilot', icon: BrainCircuit, label: 'Co-pilot' },
  { href: '/chatbot', icon: MessageSquare, label: 'Chatbot' },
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


function SidebarTitle() {
  const { isOpen } = useSidebar();
  return (
    <Image src="/logo.svg" alt="Wingman AI Logo" width={28} height={28} />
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
          <MainHeader navItems={navItems} />
          <div className="flex-1 overflow-auto">
            <main className="p-4 md:p-6 lg:p-8">{children}</main>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
