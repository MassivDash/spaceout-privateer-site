import type { Role } from './game';

export const roleLabel: Record<Role, string> = { FIGHTER: 'Fighter', CARGO: 'Hauler', CRUISER: 'Cruiser' };
export const credits = (n: number) => `${n.toLocaleString('en-US')} CR`;
/** "pirate_cutlass" -> "Cutlass", "upf_lancer" -> "Lancer". */
export const hullName = (hullId: string) =>
  hullId
    .split('_')
    .slice(1)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(' ');
