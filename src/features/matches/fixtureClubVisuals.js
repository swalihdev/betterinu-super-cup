import { darkHorseClubId, getOfficialCrest, luckyStarClubId, offsideOraclesClubId } from '../teams/officialCrests';

// These are the existing club IDs returned by the teams and fixtures APIs.
const clubVisuals = {
  [offsideOraclesClubId]: {
    portrait: '/assets/offside-oracles-captain.webp', style: 'oracles',
  },
  [luckyStarClubId]: {
    portrait: '/assets/lucky-star-captain.webp', style: 'lucky',
  },
  [darkHorseClubId]: {
    portrait: '/assets/dark-horse-captain.webp', style: 'dark-horse',
  },
};

export function getFixtureClubVisuals(team, teamId) {
  const clubId = teamId || team?.id;
  const visuals = clubVisuals[clubId];
  return {
    club: { ...team, logo_url: getOfficialCrest(clubId) || team?.logo_url },
    portrait: visuals?.portrait,
    style: visuals?.style,
  };
}
