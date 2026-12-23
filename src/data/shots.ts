import { getImage } from 'astro:assets';
/** In-game screenshots (capture/process.sh shot), in gallery order; ids are file names in src/assets/media/shots. */
const table = [
  { id: 'cockpit-pirate', caption: 'Hailed by a pirate corvette, from the cockpit', alt: 'Cockpit view over a Palan nebula: a pirate Lancer Corvette crosses the target brackets while its pilot demands the cargo on comms.', dogfight: true },
  { id: 'hive-under-fire', caption: 'Under a Vadim Hive as its fighters lock on', alt: 'Chase view of the player ship flying beneath a huge Vadim Hive capital ship, Vadim fighters alongside and a laser bolt cutting past, with a lock-on warning on the HUD.', dogfight: true },
  { id: 'tabernacle-flak', caption: 'Close pass on the Zealot Tabernacle', alt: 'Chase view of the player ship skimming the hull of a Zealot Tabernacle, a fighter blowing apart in a bright explosion beside it.', dogfight: true },
  { id: 'sargasso-capitals', caption: 'Two capital ships off the Sargasso rings', alt: 'Behind the player ship a Vadim Hive and a Zealot Tabernacle hang over the ringed gas giant of the Sargasso Gulf.' },
  { id: 'gaia-approach', caption: 'Approaching Gaia Prime', alt: 'Chase view from behind the player ship as it heads for the whole green and blue globe of Planet Gaia Prime, Pelago Ocean Moon to the left, over a green nebula.' },
  { id: 'gaia-pad', caption: 'Landed on Gaia Prime', alt: 'The player ship on a landing pad in a jungle cave on Gaia Prime, with buttons for the outfitter, trade exchange, bar, ship deck and launch.' },
  { id: 'sector-map', caption: 'The navigation computer', alt: 'The sector map of Troy, with stations, planets and nebulae, a course plotted to the next stop.' },
  { id: 'achilles-exchange', caption: 'Commodity exchange, Achilles Mining Station', alt: 'The trade screen at Achilles Mining Station: ore and alloy prices, buy and sell buttons and an empty cargo hold.' },
  { id: 'achilles-outfitter', caption: 'Outfitter and shipyard, Achilles Mining Station', alt: 'The outfitter at Achilles Mining Station listing laser, plasma and neutron guns, with a Mk I Laser Cannon selected.' },
  { id: 'guild-board', caption: 'The Mercenary Guild contract board', alt: 'A Mercenary Guild terminal in the Achilles bar offering 2000 credits to fly past four perimeter beacons around the Troy asteroid belt and land to transmit the telemetry.' },
  { id: 'driftmarket-bar', caption: "The Gimbal, Driftmarket's bar", alt: 'A dim bar built from wrecks at Driftmarket, string lights overhead and mercenaries standing at the counter.' },
  { id: 'driftmarket-bartender', caption: 'Hettie Marsh behind the bar', alt: 'Hettie Marsh, the Gimbal bartender, holding a bottle and joking that the market is lashed together out of wrecks, with replies to pick below her line.' },
] as const;

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/media/shots/*.webp', { eager: true });

/** The captured ones, with the image and a full-size URL for the lightbox. */
export const shots = await Promise.all(
  table.flatMap((s) => {
    const src = files[`../assets/media/shots/${s.id}.webp`]?.default;
    return src ? [getImage({ src, width: Math.min(1920, src.width), format: 'webp' }).then((full) => ({ ...s, dogfight: 'dogfight' in s, src, full: full.src }))] : [];
  }),
);
