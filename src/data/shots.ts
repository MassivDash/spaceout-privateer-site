import { getImage } from 'astro:assets';
/** In-game screenshots (capture/process.sh shot), in gallery order; ids are file names in src/assets/media/shots. */
const table = [
  { id: 'cockpit-pirate', caption: 'Pirates closing in, from the cockpit', alt: 'Cockpit view over the green Ondine nebula: a pirate fighter in the target brackets under a dark pirate corvette many times its size, Planet Gaia Prime behind them.', dogfight: true },
  { id: 'hive-under-fire', caption: 'Under a Vadim Hive as its fighters lock on', alt: 'The player ship is tiny beneath a spined Vadim Hive capital ship as a fighter fires on it, with Meridian Prime behind them and the orange planet Corvane to the left.', dogfight: true },
  { id: 'tabernacle-flak', caption: 'Under the Zealot Tabernacle', alt: "The player ship in front of the Zealot Tabernacle, a dark cathedral of a warship with a glowing window, passing the Pilgrims' Rest station between two planets as a Zealot fighter opens fire.", dogfight: true },
  { id: 'navy-line', caption: 'A Navy dreadnought, and you', alt: 'The player ship and two Navy fighters look like specks beside a Navy dreadnought with four blue engines, crossing in front of the ice moon Lumen.' },
  { id: 'thorne-belt', caption: 'Inside the Thorne asteroid belt', alt: 'The player ship in the Thorne asteroid belt, facing a giant rock with Planet Alma rising behind it and smaller rocks all around.' },
  { id: 'sargasso-capitals', caption: 'Two capital ships over the Sargasso Gulf', alt: 'A Vadim Hive and a Zealot Tabernacle cross behind the player ship at Rig Nine, over the bands and the red storm of the Sargasso gas giant.' },
  { id: 'gaia-approach', caption: 'Approaching Gaia Prime', alt: 'Chase view from behind the player ship as it heads for the whole green and blue globe of Planet Gaia Prime, over a green and red nebula.' },
  { id: 'gaia-pad', caption: 'Landed on Gaia Prime', alt: 'The player ship on a landing pad in a jungle cave on Gaia Prime, with buttons for the outfitter, trade exchange, bar, ship deck and launch.' },
  { id: 'deepcut-approach', caption: 'Deepcut Mining Station', alt: 'The player ship approaching Deepcut Mining Station: a black hangar barrel glowing gold inside, bolted to an asteroid with cranes on top, the green planet Ida behind.' },
  { id: 'aegis-approach', caption: "Citadel Aegis, the Navy's fortress", alt: 'The player ship in front of Citadel Aegis, a black navy station inside tall curved claws with a line of cyan light, against the green Ondine nebula.' },
  { id: 'halley-approach', caption: 'Halley Yards, where the Navy builds its cruisers', alt: 'The player ship at the mouth of Halley Yards, an open shipyard of dark curved ribs with a slipway down the middle, the planet Corvane behind.' },
  { id: 'driftmarket-approach', caption: 'Driftmarket, a free port made of wrecks', alt: 'Driftmarket seen from the player ship: dark hull ribs over a long deck, a lit launch tunnel in its bow, the moon Brine and the Sargasso gas giant behind.' },
  { id: 'rig-nine-approach', caption: 'Rig Nine, the gas skimmer', alt: 'Rig Nine, black gas tanks on a round deck with its drill head below, over the bands of the Sargasso gas giant.' },
  { id: 'pilgrims-approach', caption: "Pilgrims' Rest, Hallowmere", alt: "Pilgrims' Rest, a station with four arms and a golden window, between the worlds Candlemoor and Hallowmere." },
  { id: 'sector-map', caption: 'The navigation computer', alt: 'The sector map of Thorne, with stations, planets, asteroid fields and nebulae, a course plotted from Deepcut to the Calder refinery.' },
  { id: 'deepcut-exchange', caption: 'Commodity exchange, Deepcut Mining Station', alt: 'The trade screen at Deepcut Mining Station: ore and alloy prices, buy and sell buttons and an empty cargo hold.' },
  { id: 'deepcut-outfitter', caption: 'Outfitter and shipyard, Deepcut Mining Station', alt: 'The outfitter at Deepcut Mining Station listing laser, plasma and neutron guns, with a Mk I Laser Cannon selected.' },
  { id: 'guild-board', caption: 'The Mercenary Guild contract board', alt: 'A Mercenary Guild terminal in the Deepcut bar offering 2000 credits to fly past four perimeter beacons around the Thorne asteroid belt and land to transmit the telemetry.' },
  { id: 'driftmarket-bar', caption: "The Gimbal, Driftmarket's bar", alt: 'A dim bar built from wrecks at Driftmarket, string lights overhead and mercenaries standing at the counter.' },
  { id: 'driftmarket-bartender', caption: 'Hettie Marsh behind the bar', alt: 'Hettie Marsh, the Gimbal bartender, holding a bottle and joking that the market is lashed together out of wrecks, with replies to pick below her line.' },
] as const;

/** The same game on tablets and unfolded foldables: a square and a 4:3 in turn, the order BigScreens lays them out in. */
const bigTable = [
  { id: 'unfolded-hangar', caption: 'Gaia Prime, on an unfolded foldable', alt: 'Square screenshot of the jungle hangar on Gaia Prime, the whole ship on its pad under a tall opening in the cave, with buttons for the bar, outfitter, trade exchange, ship deck and launch.' },
  { id: 'tablet-bar', caption: "The Gimbal, on a 4:3 tablet", alt: "The Gimbal, Driftmarket's bar, on a 4:3 screen: string lights under a high ceiling, four guests on the floor, the bartender on the right and the Guild terminal on the left." },
  { id: 'unfolded-first-person', caption: 'First person, unfolded', alt: 'Square first-person view over Gaia Prime: a pirate corvette fills the top of the screen and a pirate fighter in the target brackets crosses below it.' },
  { id: 'tablet-hive', caption: 'A Vadim Hive, on a 4:3 tablet', alt: 'The player ship below a spined Vadim Hive on a 4:3 screen, two fighters attacking in front of Meridian Prime, the flight controls in the corners.' },
] as const;

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/media/shots/*.webp', { eager: true });

/** The captured ones, with the image and a full-size URL for the lightbox. */
const load = (list: readonly { id: string; caption: string; alt: string }[]) =>
  Promise.all(
    list.flatMap((s) => {
      const src = files[`../assets/media/shots/${s.id}.webp`]?.default;
      return src ? [getImage({ src, width: Math.min(1920, src.width), format: 'webp' }).then((full) => ({ ...s, dogfight: 'dogfight' in s, src, full: full.src }))] : [];
    }),
  );
export const shots = await load(table);
export const bigShots = await load(bigTable);
