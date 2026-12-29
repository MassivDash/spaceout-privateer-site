// Typed access to the facts and art synced from the game (npm run sync). Don't edit game.json by hand.
import type { ImageMetadata } from 'astro';
import data from './game.json';

export type Role = 'FIGHTER' | 'CARGO' | 'CRUISER';
export type Size = 'LIGHT' | 'MEDIUM' | 'HEAVY';
export type FactionId = 'PIRATES' | 'UNITED_PLANETS' | 'PRIVATEERS' | 'VADIMS' | 'ZEALOTS';
export type Category = 'FOOD' | 'MINERALS' | 'INDUSTRIAL' | 'MEDICAL';

export interface Ship {
  id: string;
  name: string;
  class: string;
  desc: string;
  role: Role;
  order: number;
  price: number;
  hull: number;
  shields: number;
  shieldClass: number;
  cargo: number;
  speed: number;
  hardpoints: Size[];
  generator: number;
  capacitor: number;
  driveDraw: number;
  shieldDraw: number;
  reactorBay: Size;
}

export interface Faction {
  id: FactionId;
  name: string;
  short: string;
  color: string;
  /** NPC ship class -> 3D hull id flown by this faction. */
  hulls: Partial<Record<string, string>>;
  /** Sectors it flies in; null for every sector. */
  sectors: string[] | null;
  /** Place ids it controls. */
  bases: string[];
}

export interface Commodity {
  id: string;
  name: string;
  category: Category;
  categoryName: string;
  rare: boolean;
  contraband: boolean;
}

export interface Sector {
  id: string;
  name: string;
}

export interface Place {
  id: string;
  name: string;
  sector: string;
  kind: string;
  wild: boolean;
  /** Turns ships away until a story quest is done; bar and shop open only then. */
  opensLater: boolean;
  bar: boolean;
  shop: boolean;
  barName: string | null;
  bartender: string | null;
}

export interface RadioLine {
  text: string;
  url: string;
}

export interface Radio {
  songs: { id: string; title: string; url: string }[];
  stations: { sector: string; host: string; intro: RadioLine[]; banter: RadioLine[]; pirates: RadioLine[] }[];
}

/** Sizes in metres, speeds in the game's units; giant and field are the biggest across. */
export interface Scale {
  classes: { id: string; name: string; length: number; speed: number }[];
  station: number;
  giant: number;
  field: number;
}

export interface GameData {
  ships: Ship[];
  scale: Scale;
  factions: Faction[];
  commodities: Commodity[];
  sectors: Sector[];
  places: Place[];
  radio: Radio;
}

// The sync script validates the shape; the cast only narrows its strings to the unions above.
export const game = data as GameData;
export const { ships, scale, factions, commodities, sectors, places, radio } = game;

const byId = <T extends { id: string }>(list: T[], kind: string) => (id: string): T => {
  const item = list.find((x) => x.id === id);
  if (!item) throw new Error(`game data: no ${kind} "${id}"`);
  return item;
};
export const getShip = byId(ships, 'ship');
export const getFaction = byId(factions, 'faction');
export const getPlace = byId(places, 'place');
export const getSector = byId(sectors, 'sector');

type Art = Record<string, { default: ImageMetadata }>;
const art = {
  ships: import.meta.glob<{ default: ImageMetadata }>('../assets/game/ships/*.webp', { eager: true }),
  hangars: import.meta.glob<{ default: ImageMetadata }>('../assets/game/hangars/*.webp', { eager: true }),
  bars: import.meta.glob<{ default: ImageMetadata }>('../assets/game/bars/*.webp', { eager: true }),
  portraits: import.meta.glob<{ default: ImageMetadata }>('../assets/game/portraits/*.webp', { eager: true }),
  commodities: import.meta.glob<{ default: ImageMetadata }>('../assets/game/commodities/*.webp', { eager: true }),
  equipment: import.meta.glob<{ default: ImageMetadata }>('../assets/game/equipment/*.webp', { eager: true }),
  skies: import.meta.glob<{ default: ImageMetadata }>('../assets/game/skies/*.webp', { eager: true }),
  planets: import.meta.glob<{ default: ImageMetadata }>('../assets/game/planets/*.webp', { eager: true }),
  stations: import.meta.glob<{ default: ImageMetadata }>('../assets/game/stations/*.webp', { eager: true }),
} satisfies Record<string, Art>;
export type ArtKind = keyof typeof art;

/** Synced art by kind and id (file name without extension); throws when it isn't in the manifest. */
export function gameArt(kind: ArtKind, id: string): ImageMetadata {
  const mod = art[kind][`../assets/game/${kind}/${id}.webp`];
  if (!mod) throw new Error(`game art: no ${kind}/${id}.webp (add it to sync.manifest.json and run npm run sync)`);
  return mod.default;
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** A small count as a word ("eight"), larger ones as digits. */
export const countWord = (n: number) => WORDS[n] ?? String(n);

export const hasArt = (kind: ArtKind, id: string) => `../assets/game/${kind}/${id}.webp` in art[kind];

// Bases without a look of their own share one per kind, as in the game (PlaceArt).
const STATION_BY_KIND: Record<string, string> = {
  'asteroid base': 'asteroid_mining_base',
  'faction base': 'faction_citadel',
  'pirate base': 'pirate_cove',
  station: 'outpost_base',
};
/** The station picture of a place in space, or null for a planet or moon. */
export function stationArt(place: { id: string; kind: string }): ImageMetadata | null {
  if (hasArt('stations', place.id)) return gameArt('stations', place.id);
  const shared = STATION_BY_KIND[place.kind];
  return shared ? gameArt('stations', shared) : null;
}

/** Public URLs of a hull's 3D model and its albedo texture. */
export const shipModel = (hullId: string) => ({
  glb: `/models/ships/${hullId}.glb`,
  albedo: `/models/ships/${hullId}_albedo.webp`,
});

// Fail the build if a ship or place lost its art in the manifest.
for (const ship of ships) gameArt('ships', ship.id);
for (const place of places) gameArt('hangars', place.id);
