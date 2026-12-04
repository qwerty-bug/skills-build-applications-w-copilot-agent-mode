import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useCallback } from 'react';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const load = useCallback(async () => {
    const data = await getJson<{ activities: Activity[] }>('/api/activities');
    return data.activities ?? [];
  }, []);

  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      load={load}
      emptyText="No activities found."
      renderItem={(activity) => `${activity.type} - ${activity.minutes} minutes - ${activity.points} points`}
    />
  );
}
