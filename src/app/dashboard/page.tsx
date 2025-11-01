
'use client';

import { NewsFeed } from '@/components/dashboard/news-feed';

export default function DashboardPage() {
  return (
    <div className="grid h-full w-full grid-cols-1 items-start gap-6">
      <NewsFeed />
    </div>
  );
}
