import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useCallback } from 'react';

type WorkoutSuggestion = {
  title: string;
  reason: string;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  const load = useCallback(async () => {
    const data = await getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
    );
    return data.suggestions ?? [];
  }, []);

  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      load={load}
      emptyText="No workout suggestions found."
      renderItem={(suggestion) => `${suggestion.title} - ${suggestion.reason}`}
    />
  );
}
