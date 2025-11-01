
'use client';

import { NewsFeed } from '@/components/dashboard/news-feed';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/firebase';
import { ArrowRight, BrainCircuit, BookOpen, Cloud, Globe, Scale, MessageSquare } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

interface DashboardCardProps {
    title: string;
    description: string;
    href: string;
    icon: React.ElementType;
}

function DashboardCard({ title, description, href, icon: Icon }: DashboardCardProps) {
    return (
        <Card className="flex flex-col transition-all duration-300 hover:bg-muted/50 hover:shadow-lg hover:-translate-y-1">
            <CardHeader className="flex-grow">
                <div className="flex items-start justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-xl">{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                     <div className="p-3 bg-primary/10 rounded-full">
                        <Icon className="w-6 h-6 text-primary" />
                    </div>
                </div>
            </CardHeader>
            <div className="p-6 pt-0">
                <Link href={href} className={cn(buttonVariants({ variant: 'outline' }), 'w-full justify-between')}>
                    Open Tool
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </Card>
    )
}


const dashboardShortcuts: DashboardCardProps[] = [
    {
        title: "AI Co-Pilot",
        description: "Go/No-Go, ATC cross-reference, and maintenance reporting tools.",
        href: "/copilot",
        icon: BrainCircuit,
    },
    {
        title: "AI Chatbot",
        description: "Ask any aviation question to your general-purpose AI assistant.",
        href: "/chatbot",
        icon: MessageSquare,
    },
    {
        title: "Flight Tracker",
        description: "Track any active commercial flight with a live map and data.",
        href: "/flight-tracker",
        icon: Globe,
    },
     {
        title: "Weather Center",
        description: "Get detailed METAR and TAF reports for multiple airports.",
        href: "/weather",
        icon: Cloud,
    },
    {
        title: "Weight & Balance",
        description: "Calculate W&B for a Cessna 172 with AI-powered recommendations.",
        href: "/weight-balance",
        icon: Scale,
    },
     {
        title: "Training Hub",
        description: "Access lessons, generate flashcards, and take interactive quizzes.",
        href: "/training",
        icon: BookOpen,
    },
]

export default function DashboardPage() {
    const { user } = useUser();
  return (
    <div className="space-y-8">
        <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.displayName?.split(' ')[0] || 'Pilot'}!</h1>
            <p className="text-muted-foreground">Here's a quick overview of your intelligent flight tools.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardShortcuts.map((shortcut) => (
                <DashboardCard key={shortcut.href} {...shortcut} />
            ))}
        </div>

        <NewsFeed />
    </div>
  );
}
