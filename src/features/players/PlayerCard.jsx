import React from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { ClubCrest } from '../../components/shared/ArenaUI';
import { getOfficialCrest } from '../teams/officialCrests';
import { getPlayerCardTheme } from './playerCardTheme';
import { PlayerPhoto } from './PlayerPhoto';
import './player-card.css';

const statistics = [
  ['goals', 'Goals', 'Goals'],
  ['assists', 'Assists', 'Ast'],
  ['yellow_cards', 'Yellow cards'],
  ['red_cards', 'Red cards'],
];

function PlayerStatistics({ stats }) {
  return (
    <span className="player-card-stats">
      {statistics.map(([key, label, shortLabel]) => (
        <span key={key} className="player-card-stat">
          <span className="sr-only">{label}: </span>
          {shortLabel
            ? <span aria-hidden="true">{shortLabel}</span>
            : <span className="player-card-booking" data-stat={key} title={label} aria-hidden="true" />}
          <strong>{stats?.[key] ?? <><span aria-hidden="true">—</span><span className="sr-only">Unavailable</span></>}</strong>
        </span>
      ))}
    </span>
  );
}

export function PlayerCard({
  player,
  team,
  variant = 'full',
  size = 'sm',
  stats,
  onSelect,
  className = '',
  actionSlot,
  imageLoading = 'lazy',
  showTeam = true,
}) {
  if (!player) return null;

  const supporter = Boolean(player.is_non_player || player.position === 'SUP' || String(player.jersey_number) === '0');
  const club = team || player.team;
  const clubId = club?.id || player.team_id;
  const theme = getPlayerCardTheme(clubId);
  const captain = !supporter && (player.is_captain === true || player.id === club?.captain_player_id || player.id === club?.captain_id);
  const position = supporter ? 'Supporter' : (player.is_goalkeeper || player.position === 'GK' ? 'Goalkeeper' : player.position);
  const number = !supporter && player.jersey_number != null ? `#${player.jersey_number}` : null;
  const identity = [number, position, captain && 'Captain', showTeam && club?.name].filter(Boolean).join(' · ');
  const Component = onSelect ? 'button' : 'div';
  const selectProps = onSelect ? { type: 'button', onClick: () => onSelect(player), 'aria-haspopup': 'dialog' } : {};
  const photo = { source: player.photo_url, loading: imageLoading, supporter };

  if (variant === 'row' || variant === 'portrait') {
    return (
      <Component {...selectProps} className={`arena-player-${variant} ${className}`}>
        <PlayerPhoto {...photo} small={variant === 'row'} className="arena-player-photo" />
        <span className="arena-player-identity"><strong>{player.name}</strong><small>{identity}</small></span>
        {onSelect && <ChevronRight className="arena-player-arrow" size={19} aria-hidden="true" />}
      </Component>
    );
  }

  if (variant === 'compact') {
    return (
      <Component {...selectProps} className={`player-card-marker ${className}`}>
        <PlayerPhoto {...photo} small />
        <strong>{player.name}</strong>
        <small>{[number, position].filter(Boolean).join(' · ')}</small>
      </Component>
    );
  }

  const squad = variant === 'squad';
  const media = (
    <PlayerPhoto {...photo} small={size === 'xs' && !squad} className="player-card-media">
      {squad && <span className="player-card-media-identity" aria-hidden="true">
        {(number || position) && <span className="player-card-media-role">{number}<small>{position}</small></span>}
        {getOfficialCrest(clubId) && <ClubCrest club={club || { id: clubId }} />}
      </span>}
    </PlayerPhoto>
  );

  if (variant === 'media') {
    return <div className={`player-card player-card-media-only ${className}`} data-club-theme={theme}>{media}</div>;
  }

  const card = (
    <Component {...selectProps} className={`player-card ${squad ? 'player-card-squad' : 'player-card-small'} ${className}`}
      data-club-theme={theme} data-card-size={size}>
      {media}
      <span className="player-card-info">
        <span className="player-card-heading">
          <strong>{player.name}</strong>
          {captain && squad && <span className="player-card-captain" title="Captain"><span aria-hidden="true">C</span><span className="sr-only">Captain</span></span>}
          {squad && onSelect && <ArrowUpRight size={16} aria-hidden="true" />}
        </span>
        {squad ? <small className="player-card-identity">
          <span className="player-card-role">{[number, position].filter(Boolean).join(' · ')}</span>
          <span className="player-card-team">{club?.name}</span>
        </small> : identity && <small className="player-card-identity">{identity}</small>}
        {squad && !supporter && <PlayerStatistics stats={stats} />}
      </span>
    </Component>
  );

  return actionSlot ? (
    <div className="player-card-with-actions" data-card-size={size}>
      {card}
      <div className="player-card-actions" onClick={(event) => event.stopPropagation()}>{actionSlot}</div>
    </div>
  ) : card;
}

export default PlayerCard;
