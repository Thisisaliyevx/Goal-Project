import { Focus as FocusIcon } from 'lucide-react';

export default function FocusPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <FocusIcon className="h-10 w-10 text-muted-foreground" />
      </div>
      <h2 className="mt-6 text-2xl font-bold">Focus Mode</h2>
      <p className="mt-2 text-center text-muted-foreground">
        Deep work sessions with timer and distraction blocking.<br />
        Coming soon in the next update.
      </p>
    </div>
  );
}
