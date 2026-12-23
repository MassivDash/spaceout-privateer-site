import { getImage } from 'astro:assets';
/** In-game screenshots (capture/process.sh shot), in gallery order; ids are file names in src/assets/media/shots. */
const table = [
  { id: 'cockpit-pirate', caption: 'Hailed by a pirate corvette, from the cockpit', alt: 'Cockpit view over a Palan nebula: a pirate Lancer Corvette crosses the target brackets while its pilot demands the cargo on comms.', dogfight: true },
  { id: 'hive-under-fire', caption: 'A Vadim Hive under fire', alt: 'The player ship flies alongside a huge Vadim Hive capital ship as an explosion bursts at its flank, with green and orange nebula behind.', dogfight: true },
  { id: 'tabernacle-flak', caption: 'Close pass on the Zealot Tabernacle', alt: 'Chase view of the player ship skimming the hull of a Zealot Tabernacle, a fighter blowing apart in a bright explosion beside it.', dogfight: true },
  { id: 'sargasso-capitals', caption: 'Two capital ships off the Sargasso rings', alt: 'Behind the player ship a Vadim Hive and a Zealot Tabernacle hang over the ringed gas giant of the Sargasso Gulf.' },
  { id: 'gaia-descent', caption: 'Coming in over Gaia Prime', alt: 'Top-down flight view near Planet Gaia Prime, a United Planets frigate passing the player ship against a teal and red nebula.' },
  { id: 'gaia-pad', caption: 'Landed on Gaia Prime', alt: 'The player ship on a landing pad in a jungle cave on Gaia Prime, with buttons for the outfitter, trade exchange, bar, ship deck and launch.' },
  { id: 'sector-map', caption: 'The navigation computer', alt: 'The sector map of Troy, with stations, planets and nebulae, a course plotted to the next stop.' },
  { id: 'achilles-exchange', caption: 'Commodity exchange, Achilles Mining Station', alt: 'The trade screen at Achilles Mining Station: ore and alloy prices, buy and sell buttons and an empty cargo hold.' },
  { id: 'achilles-outfitter', caption: 'Outfitter and shipyard, Achilles Mining Station', alt: 'The outfitter at Achilles Mining Station listing laser, plasma and neutron guns, with a Mk I Laser Cannon selected.' },
  { id: 'guild-board', caption: 'The Mercenary Guild contract board', alt: 'A Mercenary Guild terminal in a station bar offering a contract to sweep the Troy asteroid belt for 2000 credits.' },
  { id: 'driftmarket-bar', caption: "The Gimbal, Driftmarket's bar", alt: 'A dim bar built from wrecks at Driftmarket, string lights overhead and mercenaries standing at the counter.' },
  { id: 'driftmarket-bartender', caption: 'Hettie Marsh behind the bar', alt: 'Hettie Marsh, the Gimbal bartender, holding a bottle and telling the player how the market was lashed together out of wrecks.' },
] as const;

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/media/shots/*.webp', { eager: true });

/** The captured ones, with the image and a full-size URL for the lightbox. */
export const shots = await Promise.all(
  table.flatMap((s) => {
    const src = files[`../assets/media/shots/${s.id}.webp`]?.default;
    return src ? [getImage({ src, width: Math.min(1920, src.width), format: 'webp' }).then((full) => ({ ...s, dogfight: 'dogfight' in s, src, full: full.src }))] : [];
  }),
);
