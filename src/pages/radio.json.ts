import { game } from '../data/game';

// What the radio dock fetches on first play, so the lines don't weigh down every page.
export function GET() {
  const { songs, stations } = game.radio;
  const name = (id: string) => game.sectors.find((s) => s.id === id)?.name ?? id;
  return Response.json({ songs, stations: stations.map((s) => ({ ...s, name: name(s.sector) })) });
}
