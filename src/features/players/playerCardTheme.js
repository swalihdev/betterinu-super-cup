import { darkHorseClubId, luckyStarClubId, offsideOraclesClubId } from '../teams/officialCrests';

const themes = new Map([
  [darkHorseClubId, 'dark-horse'],
  [offsideOraclesClubId, 'oracles'],
  [luckyStarClubId, 'lucky-star'],
]);

export function getPlayerCardTheme(clubId) {
  return themes.get(clubId);
}
