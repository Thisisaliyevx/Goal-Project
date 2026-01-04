import { Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <SettingsIcon className="h-10 w-10 text-muted-foreground" />
      </div>
      <h2 className="mt-6 text-2xl font-bold">Settings</h2>
      <p className="mt-2 text-center text-muted-foreground">
        Configure your preferences and account settings.<br />
        Coming soon in the next update.
      </p>
    </div>
  );
}
