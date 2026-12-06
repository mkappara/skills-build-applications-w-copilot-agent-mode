import { CapabilityCard } from './CapabilityCard.js';
export default function Workouts() {
  const endpoint = `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`;
  return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." endpoint={endpoint} dataKey="suggestions" emptyMessage="No workout suggestions yet." />;
}
