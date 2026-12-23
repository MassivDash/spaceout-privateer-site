// Site copy and settings that don't come from the game. Game numbers live in game.json (npm run sync).
import game from './game.json';

export const site = {
  name: 'Spaceout Privateer',
  studio: 'Spaceout',
  studioUrl: 'https://spaceout.pl',
  version: 'v0.1.0-alpha',
  androidPackage: 'com.spaceout.privateer',
  pitch:
    'A space-trading and dogfighting game. Fly between stations and planets, trade cargo, pick up jobs in port, and fight pirates.',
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
/** Neighbouring covers take different bars. */
/** Home hero skies (the ones that hold up in black and white), each with the bar colour closest to its own hue and bar text at AA or better. */
export const heroSkies = [
  { id: 'palan', name: 'Palan System', bar: bars.orange, ink: '#000' },
  { id: 'hallowmere', name: 'Hallowmere', bar: bars.rust, ink: '#fff' },
  { id: 'umbral', name: 'The Umbral Verge', bar: bars.plum, ink: '#fff' },
  { id: 'meridian', name: 'Meridian', bar: bars.blue, ink: '#fff' },
] as const;

export const barCycle = [bars.blue, bars.rust, bars.green, bars.plum, bars.orange, bars.wine, bars.magenta, bars.darkGreen];

export const nav = [
  { href: '/ships', label: 'Ships' },
  { href: '/world', label: 'World' },
  { href: '/story', label: 'Story' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/press', label: 'Press' },
] as const;

export const features = [
  {
    id: 'trade',
    label: '01 · trade',
    title: 'Buy low. Haul far. Sell high.',
    body: `${game.commodities.length} goods, from iron ore to glacier water, priced by every market. Learn the lanes, fill the hold, and outrun whoever wants it.`,
  },
  {
    id: 'fight',
    label: '02 · dogfight',
    title: 'Real-time 3D battles, made for thumbs.',
    body: 'Pirates, navy patrols and worse fly their own hulls. Fit guns, shields and reactors, manage your power, and fly the fight yourself.',
  },
  {
    id: 'bars',
    label: '03 · jobs & contacts',
    title: 'Every port has its own crowd.',
    body: 'Locals trade rumours, patrons hand out cargo runs and bounties, and the Guild board always has work for a pilot with a ship.',
  },
  {
    id: 'story',
    label: '04 · story',
    title: 'Something is coming through.',
    body: 'A survey ship went silent in Vesper Reach. What she dug up is gone, a cult is spreading along the lanes, and the Swarm is pushing in.',
  },
] as const;

/** Spoiler-light cast for the story page; portrait ids match src/assets/game/portraits. */
export const cast = [
  { portrait: 'okafor', name: 'Administrator Okafor', where: 'Planet Helen', role: 'Runs the colony and keeps the survey log. Pays for answers.' },
  { portrait: 'vessa_kade', name: 'Vessa Kade', where: 'Orion Refinery', role: 'Refinery engineer and signal analyst. She hears things in the static.' },
  { portrait: 'cmdr_halloran', name: 'Cmdr. Ines Halloran', where: 'New Calloway', role: 'United Planets commander holding the line in Vesper Reach.' },
  { portrait: 'sable_okonkwo', name: 'Sable Okonkwo', where: 'Cinder Prime', role: 'Guild salvager. Knows every wreck worth knowing, and a few she would rather not.' },
  { portrait: 'brother_tobit', name: 'Brother Tobit', where: "Pilgrims' Rest", role: 'A young Zealot who keeps to himself at the waystation. Drinks tea, says little, watches everyone.' },
  { portrait: 'rook_abara', name: 'Rook Abara', where: 'Corsair Cove', role: 'A pirate who got out. Mostly.' },
  { portrait: 'marrow', name: 'The hooded stranger', where: 'Achilles Mining Station', role: 'Sits in the corner, pays well, and does not give his name.' },
] as const;
