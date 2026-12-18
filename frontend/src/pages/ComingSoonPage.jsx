import { Wrench } from 'lucide-react';
import { EmptyState, StatusBadge } from '../components';

/**
 * Temporary placeholder shown on sidebar routes that will be built in Phases 2–4.
 */
export default function ComingSoonPage({ title, phase }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-content">{title}</h1>
        <StatusBadge status="info" label={phase} size="xs" />
      </div>
      <div className="nexus-card p-8">
        <EmptyState
          icon={Wrench}
          title={`${title} is scheduled for ${phase}`}
          description="The layout shell, theme, navigation, mock data, and reusable components are all wired up and ready for this page."
        />
      </div>
    </div>
  );
}
