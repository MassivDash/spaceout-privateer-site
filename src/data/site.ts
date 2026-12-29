// Site copy and settings that don't come from the game. Game numbers live in game.json (npm run sync).
import game from './game.json';
import release from './version.json';
import { countWord } from './game';

export const site = {
  name: 'Spaceout Privateer',
  studio: 'Spaceout',
  studioUrl: 'https://spaceout.pl',
  version: `v${release.version}-alpha`,
  androidPackage: 'com.spaceout.privateer',
  pitch: `Trade, take jobs and dogfight pirates across ${game.sectors.length} sectors of open space. A 3D space game for your phone: one old ship, an empty hold, and a name to make.`,
  // Set these as the stores go live; the download page and CTA follow them.
  playStoreUrl: null as string | null,
  appStoreUrl: null as string | null,
  appStoreId: null as string | null,
  /** Where players, press and the stores reach a person. */
  supportEmail: 'privateer@spaceout.pl',
};

/** Cover bar colors (spaceout.pl palette): one per page, as solid fills only. */
export const bars = {
  orange: '#D07600',
  blue: '#0E559A',
  magenta: '#A42E6F',
  rust: '#743323',
  plum: '#742756',
  wine: '#74232F',
  green: '#21714C',
  darkGreen: '#18331C',
} as const;
/** Home hero skies (the ones that hold up in black and white), each with the bar colour closest to its own hue and bar text at AA or better. */
export const heroSkies = [
  { id: 'palan', name: 'Ondine System', bar: bars.orange, ink: '#000' },
  { id: 'hallowmere', name: 'Hallowmere', bar: bars.rust, ink: '#fff' },
  { id: 'umbral', name: 'The Umbral Verge', bar: bars.plum, ink: '#fff' },
  { id: 'meridian', name: 'Meridian', bar: bars.blue, ink: '#fff' },
] as const;

/** Skies that are mostly black: zoom in on the lit part (origin in % of the art), and lift it if it's dim. */
const skyZooms: Record<string, { zoom: number; at: string; light?: number }> = {
  troy: { zoom: 2, at: '18% 0%' },
  vesper: { zoom: 2.2, at: '45% 0%' },
  cinder: { zoom: 2, at: '10% 3%', light: 1.5 },
  lacuna: { zoom: 2, at: '55% 9%', light: 1.2 },
  meridian: { zoom: 1.5, at: '100% 0%' },
  umbral: { zoom: 1.8, at: '60% 0%', light: 1.35 },
};
export const skyZoom = (id: string) => skyZooms[id]?.zoom ?? 1;
export const skyStyle = (id: string) => {
  const z = skyZooms[id];
  return z && `object-position:50% 0;transform:scale(${z.zoom});transform-origin:${z.at};--light:${z.light ?? 1}`;
};

/** Neighbouring covers take different bars. */
export const barCycle = [bars.blue, bars.rust, bars.green, bars.plum, bars.orange, bars.wine, bars.magenta, bars.darkGreen];

export const nav = [
  { href: '/ships', label: 'Ships' },
  { href: '/world', label: 'World' },
  { href: '/story', label: 'Story' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/press', label: 'Press' },
] as const;

const shipClass = (id: string) => game.scale.classes.find((c) => c.id === id)!;
const dreadnought = shipClass('cruiser_heavy');
const interceptor = shipClass('fighter_light');

/** Home page sections and the press kit's feature list; `label` is the script line under the title. */
export const features = [
  {
    id: 'trade',
    label: "the trader's life",
    title: 'Buy low. Haul far. Get rich.',
    body: `Every port is short of something. Learn who pays for which of the ${game.commodities.length} goods, fill the hold, and reach the buyer before the pirates reach you.`,
  },
  {
    id: 'fight',
    label: 'dogfights in full 3D',
    title: "Lock on. Light 'em up.",
    body: 'Real-time battles made for two thumbs. Fly from the cockpit or the chase camera, push power from engines to shields to guns, and stay on their tail until something breaks. Fighters are the fastest things out there, and a giant asteroid stops any shot. Outgunned? Open a channel and bluff.',
  },
  {
    id: 'scale',
    label: 'mind the battleship',
    title: 'You are the small one.',
    body: `Warships ${Math.round(dreadnought.length)} metres long trade broadsides while fighters strafe them at ${countWord(Math.round(interceptor.speed / dreadnought.speed))} times their speed. Stations stretch for more than two kilometres. Asteroid fields run to ${countWord(Math.floor(game.scale.field / 1000))} kilometres across, with rocks you can shoot apart and giants you have to fly around.`,
  },
  {
    id: 'bars',
    label: 'jobs, rumours and trouble',
    title: 'Someone always needs a pilot.',
    body: 'Walk into a bar and walk out with work: cargo runs, bounties, and a hooded stranger who pays a little too well. Choose your friends with care. Every faction remembers whose ships you shot down.',
  },
  {
    id: 'story',
    label: 'the story',
    title: 'Something is coming through.',
    body: 'A survey ship went silent in Vesper Reach. What she dug up is gone, a cult is spreading along the lanes, and the Swarm is pushing in. You only came for the money. Good luck with that.',
  },
] as const;

/** Spoiler-light cast for the story page; portrait ids match src/assets/game/portraits. */
export const cast = [
  { portrait: 'okafor', name: 'Administrator Okafor', where: 'Planet Alma', role: 'Runs the colony and keeps the survey log. Pays for answers.' },
  { portrait: 'vessa_kade', name: 'Vessa Kade', where: 'Calder Refinery', role: 'Refinery engineer and signal analyst. She hears things in the static.' },
  { portrait: 'cmdr_halloran', name: 'Cmdr. Ines Halloran', where: 'New Calloway', role: 'United Planets commander holding the line in Vesper Reach.' },
  { portrait: 'sable_okonkwo', name: 'Sable Okonkwo', where: 'Cinder Prime', role: 'Guild salvager. Knows every wreck worth knowing, and a few she would rather not.' },
  { portrait: 'brother_tobit', name: 'Brother Tobit', where: "Pilgrims' Rest", role: 'A young Zealot who keeps to himself at the waystation. Drinks tea, says little, watches everyone.' },
  { portrait: 'rook_abara', name: 'Rook Abara', where: 'Corsair Cove', role: 'A pirate who got out. Mostly.' },
  { portrait: 'marrow', name: 'The hooded stranger', where: 'Deepcut Mining Station', role: 'Sits in the corner, pays well, and does not give his name.' },
] as const;
