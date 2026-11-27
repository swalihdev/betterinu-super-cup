import assert from 'node:assert/strict';
import test from 'node:test';
import { formatKickoffInput, parseKickoffInput } from '../../utils/fixtureKickoff.js';
import { groupScheduledFixtures, selectUpcomingFixtures } from './publicFixtures.js';

test('keeps past scheduled fixtures visible separately from upcoming fixtures and results', () => {
  const cutoff = Date.parse('2026-11-27T07:00:00Z');
  const matches = [
    { match_number: 4, status: 'scheduled', kickoff_time: '2026-11-27T10:10:00Z' },
    { match_number: 2, status: 'scheduled', kickoff_time: '2026-11-26T21:50:00Z' },
    { match_number: 6, status: 'scheduled', kickoff_time: null },
    { match_number: 1, status: 'scheduled', kickoff_time: '2026-11-26T21:30:00Z' },
    { match_number: 5, status: 'completed', kickoff_time: '2026-11-26T22:30:00Z' },
    { match_number: 3, status: 'scheduled', kickoff_time: '2026-11-27T07:00:00Z' },
    { match_number: 7, status: 'live', kickoff_time: '2026-11-27T07:00:00Z' },
    { match_number: 8, status: 'cancelled', kickoff_time: '2026-11-27T10:00:00Z' },
  ];

  const { upcoming, awaitingKickoff } = groupScheduledFixtures(matches, cutoff);
  assert.deepEqual(upcoming.map(({ match_number }) => match_number), [3, 4]);
  assert.deepEqual(awaitingKickoff.map(({ match_number }) => match_number), [1, 2, 6]);
  assert.deepEqual(selectUpcomingFixtures(matches, cutoff), upcoming);
});

test('converts the admin kickoff input between league time and UTC', () => {
  assert.equal(formatKickoffInput('2026-11-26T21:30:00Z'), '2026-11-27T03:00');
  assert.equal(parseKickoffInput('2026-11-27T15:00'), '2026-11-27T09:30:00.000Z');
  assert.equal(formatKickoffInput(parseKickoffInput('2026-11-27T00:00')), '2026-11-27T00:00');
  assert.equal(parseKickoffInput('2026-02-30T15:00'), null);
  assert.equal(parseKickoffInput(''), null);
});
