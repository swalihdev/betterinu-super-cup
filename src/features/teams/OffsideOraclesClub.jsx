import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Expand, Shield, Shirt, Users, X } from 'lucide-react';
import { ArenaState, ClubCrest } from '../../components/shared/ArenaUI';
import { isLiveMatch, MatchSummary } from '../../components/shared/MatchSummary';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { TACTICAL_FORMATIONS } from '../../utils/tournamentRules';
import { getFixtureClubVisuals } from '../matches/fixtureClubVisuals';
import { compareKickoffs } from '../matches/publicFixtures';
import { isSquadPlayer, SquadGrid } from '../players/SquadGrid';
import { officialCrests } from './officialCrests';
import { TacticalPitchView } from './TacticalPitchView';
import './offside-oracles.css';

const tabs = [
  ['Overview', Shield],
  ['Squad', Users],
  ['Kits', Shirt],
  ['Matches', CalendarDays],
];

const values = ['Intelligence', 'Unity', 'Precision', 'Confidence', 'Ambition'];
const crestDetails = [
  ['Crown', 'Authority and heritage'],
  ['Shield', 'Identity and strength'],
  ['Football', 'The heart of the sport'],
  ['Lettering', 'Recognition'],
];
const gallery = [
  { name: 'Offside Oracles campaign portrait', src: '/assets/championship/offside-armband' },
  { name: 'Offside Oracles ball portrait', src: '/assets/championship/offside-ball' },
  { name: 'Offside Oracles crossed-hands portrait', src: '/assets/championship/offside-crossed-hands' },
];
const kits = [
  { label: 'Home', name: 'Royal Topography', description: 'Black performance fabric, gold contours and piping, and coordinated black shorts.', colors: ['#101010', '#C69A42'], src: '/assets/championship/offside-crest' },
  { label: 'Away', name: 'Heritage Ivory', description: 'Warm ivory with champagne-gold contours, burgundy trim and burgundy shorts.', colors: ['#F3EBDD', '#641B32', '#C69A42'] },
  { label: 'Goalkeeper', name: 'Goalkeeper Edition', description: 'Deep burgundy long sleeves with championship gold accents.', colors: ['#641B32', '#C69A42'], src: '/assets/championship/offside-keeper' },
];

const formations = {
  '1-2-1': {
    ...TACTICAL_FORMATIONS['1-2-1'],
    description: 'One defender, two midfielders and one forward in front of the goalkeeper.',
    slots: [
      TACTICAL_FORMATIONS['1-2-1'].slots[0],
      { id: 'back', role: 'CB', label: 'Central Defender', preferred: ['CB', 'MF', 'FW'], x: 50, y: 64 },
      { id: 'left', role: 'LM', label: 'Left Midfielder', preferred: ['MF', 'FW', 'CB'], x: 24, y: 43 },
      { id: 'right', role: 'RM', label: 'Right Midfielder', preferred: ['MF', 'FW', 'CB'], x: 76, y: 43 },
      TACTICAL_FORMATIONS['1-2-1'].slots[4],
    ],
  },
  '2-1-1': TACTICAL_FORMATIONS['2-1-1'],
  '1-1-2': TACTICAL_FORMATIONS['1-1-2'],
};

function ClubTabs({ selected, onChange }) {
  function handleKeys(event) {
    const index = tabs.findIndex(([label]) => label === selected);
    const last = tabs.length - 1;
    const next = { ArrowLeft: (index + last) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(tabs[next][0]);
    event.currentTarget.children[next].focus();
  }

  return (
    <div className="oracles-tabs" role="tablist" aria-label="Offside Oracles club sections" onKeyDown={handleKeys}>
      {tabs.map(([label, Icon]) => (
        <button key={label} id={`oracles-tab-${label}`} type="button" role="tab" aria-selected={selected === label}
          aria-controls={`oracles-panel-${label}`} tabIndex={selected === label ? 0 : -1} onClick={() => onChange(label)}>
          <Icon size={17} aria-hidden="true" /> {label}
        </button>
      ))}
    </div>
  );
}

function Choices({ name, options, selected, onChange }) {
  return (
    <div className="oracles-choices" role="group" aria-label={name}>
      {options.map((option) => <button key={option} type="button" aria-pressed={selected === option}
        onClick={() => onChange(option)}>{option}</button>)}
    </div>
  );
}

function useSwipe(onMove) {
  const touchStart = useRef(null);

  return {
    onTouchStart: (event) => { touchStart.current = event.touches[0].clientX; },
    onTouchCancel: () => { touchStart.current = null; },
    onTouchEnd: (event) => {
      if (touchStart.current === null) return;
      const distance = event.changedTouches[0].clientX - touchStart.current;
      touchStart.current = null;
      if (Math.abs(distance) > 45) onMove(distance < 0 ? 1 : -1);
    },
  };
}

function ImageViewer({ image, onClose }) {
  return (
    <ModalDialog className="oracles-lightbox" labelledBy="oracles-image-title" onDismiss={onClose}>
      <figure>
        <button type="button" aria-label="Close photograph" onClick={onClose}><X size={22} aria-hidden="true" /></button>
        <img src={`${image.src}-large.webp`} alt="" />
        <figcaption id="oracles-image-title">{image.name}</figcaption>
      </figure>
    </ModalDialog>
  );
}

function ClubGallery() {
  const [imageIndex, setImageIndex] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const image = gallery[imageIndex];
  const swipe = useSwipe(move);

  function move(direction) {
    setImageIndex((current) => (current + direction + gallery.length) % gallery.length);
  }

  return (
    <section className="oracles-surface oracles-gallery" aria-labelledby="oracles-gallery-title">
      <h2 id="oracles-gallery-title">Club gallery</h2>
      <div className="oracles-gallery-frame" {...swipe}>
        <img key={image.src} src={`${image.src}-small.webp`} alt={image.name} loading="lazy" decoding="async" />
      </div>
      <div className="oracles-gallery-controls">
        <button type="button" aria-label="Previous photograph" onClick={() => move(-1)}><ChevronLeft size={19} /></button>
        <span aria-live="polite">Photo {imageIndex + 1} of {gallery.length}</span>
        <button type="button" aria-label="Next photograph" onClick={() => move(1)}><ChevronRight size={19} /></button>
        <button type="button" className="oracles-enlarge" aria-haspopup="dialog" onClick={() => setEnlarged(true)}>
          <Expand size={16} aria-hidden="true" /> View full image
        </button>
      </div>
      {enlarged && <ImageViewer image={image} onClose={() => setEnlarged(false)} />}
    </section>
  );
}

function ClubOverview({ club, standings, onChange }) {
  const standing = standings.data?.find((row) => row.team_id === club.id);

  return (
    <div className="oracles-overview">
      <section className="oracles-surface oracles-overview-copy">
        <h2>Club philosophy</h2>
        <p>We read the game, move as one and trust the decisive pass.</p>
        <ul className="oracles-values" role="list">{values.map((value) => <li key={value}>{value}</li>)}</ul>
        {standing && (
          <dl className="oracles-stats" aria-label="League statistics">
            {[['Played', standing.played], ['Wins', standing.won], ['Points', standing.points]].map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
        <div className="oracles-actions">
          <button type="button" className="oracles-primary" onClick={() => onChange('Squad')}>Meet the Squad <ArrowRight size={16} aria-hidden="true" /></button>
          <button type="button" onClick={() => onChange('Kits')}>View Official Kits</button>
        </div>
        <details className="oracles-identity">
          <summary>Club Identity <ChevronDown size={16} aria-hidden="true" /></summary>
          <div>
            <ClubCrest club={club} />
            <dl>{crestDetails.map(([part, meaning]) => <div key={part}><dt>{part}</dt><dd>{meaning}</dd></div>)}</dl>
          </div>
        </details>
      </section>
      <ClubGallery />
    </div>
  );
}

function ClubSquad({ club, roster, onSelectPlayer }) {
  const [view, setView] = useState('Player Cards');
  const squad = (roster.data || []).filter(isSquadPlayer);
  if (!roster.data && roster.isError) return <ArenaState error onRetry={roster.refetch}>The squad could not be loaded.</ArenaState>;
  if (roster.isPending) return <SquadGrid club={club} loading />;
  if (!squad.length) return <ArenaState>No players have been assigned to this club.</ArenaState>;

  return (
    <div className="oracles-stack">
      <Choices name="Squad view" options={['Player Cards', 'Tactical View']} selected={view} onChange={setView} />
      {view === 'Tactical View' ? (
        <>
          <p className="oracles-note">Illustrative five-a-side formations using the current roster. Official match lineups are unavailable.</p>
          <TacticalPitchView team={club} players={squad} formations={formations} onSelectPlayer={onSelectPlayer} />
        </>
      ) : (
        <SquadGrid club={club} players={squad} onSelectPlayer={onSelectPlayer} />
      )}
    </div>
  );
}

function ClubKits() {
  const [selected, setSelected] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const kit = kits[selected];
  const swipe = useSwipe(move);

  function move(direction) {
    setSelected((current) => (current + direction + kits.length) % kits.length);
  }

  return (
    <div className="oracles-stack">
      <Choices name="Official kits" options={kits.map(({ label }) => label)} selected={kit.label}
        onChange={(label) => setSelected(kits.findIndex((item) => item.label === label))} />
      <section className="oracles-surface oracles-kit">
        <button type="button" aria-label="Previous kit" onClick={() => move(-1)}><ChevronLeft size={21} /></button>
        <div aria-live="polite" {...swipe}>
          <div key={kit.label} className="oracles-kit-details">
            {kit.src && <img src={`${kit.src}-small.webp`} alt={`${kit.label} kit worn by an Offside Oracles player`} loading="lazy" decoding="async" />}
            <div>
              <h2>{kit.name}</h2>
              <p>{kit.description}</p>
              <ul className="oracles-swatches" aria-label="Kit colors" role="list">
                {kit.colors.map((color) => <li key={color} style={{ background: color }} aria-label={color} />)}
              </ul>
              {kit.src ? <button type="button" className="oracles-enlarge-kit" aria-haspopup="dialog" onClick={() => setEnlarged(true)}>
                <Expand size={16} aria-hidden="true" /> View full image
              </button> : <p className="oracles-note">Official kit image unavailable.</p>}
            </div>
          </div>
        </div>
        <button type="button" aria-label="Next kit" onClick={() => move(1)}><ChevronRight size={21} /></button>
      </section>
      {enlarged && <ImageViewer image={kit} onClose={() => setEnlarged(false)} />}
    </div>
  );
}

function ClubMatches({ club, matches }) {
  const [view, setView] = useState('Upcoming');
  const results = view === 'Results';
  const visible = (matches.data || [])
    .filter((match) => match.home_team_id === club.id || match.away_team_id === club.id)
    .filter((match) => results ? match.status === 'completed' : ['scheduled', 'postponed'].includes(match.status) || isLiveMatch(match))
    .sort(results ? (a, b) => compareKickoffs(b, a) : compareKickoffs);

  return (
    <div className="oracles-stack">
      <Choices name="Match view" options={['Upcoming', 'Results']} selected={view} onChange={setView} />
      {matches.isPending ? <ArenaState>Loading club matches…</ArenaState> : !matches.data && matches.isError ? (
        <ArenaState error onRetry={matches.refetch}>Club matches could not be loaded.</ArenaState>
      ) : visible.length ? (
        <ul className="oracles-matches" role="list">
          {visible.map((match) => (
            <li key={match.id}>
              <Link className="oracles-surface arena-match-card" to={`/public/live?match=${encodeURIComponent(match.id)}`}>
                <MatchSummary match={{
                  ...match,
                  home_team: getFixtureClubVisuals(match.home_team, match.home_team_id).club,
                  away_team: getFixtureClubVisuals(match.away_team, match.away_team_id).club,
                }} compact />
              </Link>
            </li>
          ))}
        </ul>
      ) : <ArenaState>{results ? 'No completed matches yet.' : 'No upcoming matches scheduled.'}</ArenaState>}
    </div>
  );
}

export default function OffsideOraclesClub({ club, roster, standings, matches, onSelectPlayer }) {
  const [selected, setSelected] = useState('Overview');
  const officialClub = { ...club, logo_url: officialCrests.FCA };

  function openTab(tab) {
    setSelected(tab);
    document.getElementById(`oracles-tab-${tab}`)?.focus();
  }

  return (
    <article className="offside-oracles">
      <header className="oracles-hero">
        <img className="oracles-hero-photo" src="/assets/offside-oracles-captain.webp" width="800" height="1600" alt=""
          fetchPriority="high" decoding="async" />
        <div className="oracles-hero-copy">
          <div className="oracles-brand"><ClubCrest club={officialClub} eager /><div><strong>Offside Oracles FC</strong><span>Season 2026</span></div></div>
          <h1>The Oracles.</h1>
          <p>We predict. We conquer.</p>
        </div>
      </header>
      <ClubTabs selected={selected} onChange={setSelected} />
      {tabs.map(([label]) => (
        <div key={label} id={`oracles-panel-${label}`} className="oracles-panel" role="tabpanel" tabIndex={0}
          aria-labelledby={`oracles-tab-${label}`} hidden={selected !== label}>
          {selected === label && {
            Overview: <ClubOverview club={officialClub} standings={standings} onChange={openTab} />,
            Squad: <ClubSquad club={officialClub} roster={roster} onSelectPlayer={onSelectPlayer} />,
            Kits: <ClubKits />,
            Matches: <ClubMatches club={officialClub} matches={matches} />,
          }[label]}
        </div>
      ))}
    </article>
  );
}
