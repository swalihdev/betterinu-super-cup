import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { matchesApi } from '../../services/api/matches.api';
import { standingsApi } from '../../services/api/standings.api';
import { countAssistsByPlayer } from '../../utils/tournamentRules';
import { PlayerCard } from './PlayerCard';

export function isSquadPlayer(player) {
  return !player.is_non_player && player.position !== 'SUP' && String(player.jersey_number) !== '0';
}

export function SquadGrid({ club, players = [], loading, onSelectPlayer }) {
  const stats = useQuery({
    queryKey: ['player_stats'],
    queryFn: () => standingsApi.getPlayerStats(),
    enabled: players.length > 0,
    refetchInterval: 5000,
  });
  const events = useQuery({
    queryKey: ['all_match_events'],
    queryFn: () => matchesApi.getAllMatchEvents(),
    enabled: players.length > 0,
    refetchInterval: 5000,
  });
  const statsById = useMemo(() => new Map(stats.data?.map((row) => [row.player_id, row])), [stats.data]);
  const assists = useMemo(() => events.data && countAssistsByPlayer(events.data), [events.data]);

  if (loading) {
    return (
      <div className="player-squad-grid" role="status">
        <span className="sr-only">Loading the squad…</span>
        {[0, 1, 2, 3].map((key) => <div key={key} className="player-card-skeleton" aria-hidden="true"><span /><span /></div>)}
      </div>
    );
  }

  return (
    <ul className="player-squad-grid" role="list">
      {players.map((player) => {
        const row = statsById.get(player.id);
        const totals = { ...row, assists: row?.assists ?? (assists ? assists.get(player.id.toLowerCase()) ?? 0 : undefined) };
        return <li key={player.id}><PlayerCard variant="squad" player={player} team={club}
          stats={totals} showTeam={false} onSelect={onSelectPlayer} /></li>;
      })}
    </ul>
  );
}
