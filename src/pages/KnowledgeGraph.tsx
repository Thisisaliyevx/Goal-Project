import { Network } from 'lucide-react';

export default function KnowledgeGraphPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
        <Network className="h-10 w-10 text-muted-foreground" />
      </div>
      <h2 className="mt-6 text-2xl font-bold">Knowledge Graph</h2>
      <p className="mt-2 text-center text-muted-foreground">
        Visualize connections between your goals and ideas.<br />
        Coming soon in the next update.
      </p>
    </div>
  );
}
