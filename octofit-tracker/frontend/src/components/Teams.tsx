import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
import { useCallback } from 'react';

type Team = {
  name: string;
  members: string[];
};

export default function Teams() {
  const load = useCallback(async () => {
    const data = await getJson<{ teams: Team[] }>('/api/teams');
    return data.teams ?? [];
  }, []);

  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      load={load}
      emptyText="No teams found."
      renderItem={(team) => `${team.name}${team.members?.length ? ` - ${team.members.join(', ')}` : ''}`}
    />
  );
}
