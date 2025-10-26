
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Manage your application settings and API keys.</CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground">This is where application-wide settings will be managed.</p>
        </CardContent>
      </Card>
    </div>
  );
}
