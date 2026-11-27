export const darkHorseClubId = '22222222-2222-2222-2222-222222222223';
export const offsideOraclesClubId = '22222222-2222-2222-2222-222222222221';
export const luckyStarClubId = '22222222-2222-2222-2222-222222222222';

export const officialCrests = {
  FCA: '/assets/crest-offside-oracles.png',
  FCB: '/assets/crest-lucky-star.png',
  FCC: '/assets/crest-dark-horse.png',
};

const crestsByClubId = new Map([
  [offsideOraclesClubId, officialCrests.FCA],
  [luckyStarClubId, officialCrests.FCB],
  [darkHorseClubId, officialCrests.FCC],
]);

export function getOfficialCrest(clubId) {
  return crestsByClubId.get(clubId);
}
