import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useCallback } from 'react';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const load = useCallback(async () => {
    const data = await getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');
    return data.leaderboard ?? [];
  }, []);

  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      load={load}
      emptyText="No leaderboard rankings or scores found."
      renderItem={(entry) => `#${entry.rank} ${entry.teamName} - ${entry.totalPoints} points`}
    />
  );
}
