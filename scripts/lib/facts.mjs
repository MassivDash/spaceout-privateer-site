// Builds src/data/game.json from the game's catalogs and text tables. Every catalog entry is checked against the
// shape below: an unknown key, a missing key or a wrong type throws, so the parser gets updated with the game.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GdProject } from './gdscript.mjs';

class ShapeError extends Error {}

const T = {
  num: (v) => typeof v === 'number' && Number.isFinite(v),
  int: (v) => Number.isInteger(v),
  str: (v) => typeof v === 'string' && v.length > 0,
  bool: (v) => typeof v === 'boolean',
  color: (v) => v && ['r', 'g', 'b', 'a'].every((k) => T.num(v[k])),
  oneOf: (values) => Object.assign((v) => values.includes(v), { label: `one of ${values.join('|')}` }),
  list: (item) => Object.assign((v) => Array.isArray(v) && v.every(item), { label: 'list' }),
  dict: (item) => Object.assign((v) => v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(item), { label: 'dict' }),
  any: () => true,
};

function check(where, obj, required, optional = {}) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new ShapeError(`${where}: not a dictionary`);
  for (const key of Object.keys(obj)) {
    if (!(key in required) && !(key in optional)) throw new ShapeError(`${where}: unknown key "${key}"`);
  }
  for (const key of Object.keys(required)) {
    if (!(key in obj)) throw new ShapeError(`${where}: missing "${key}"`);
  }
  for (const [key, ok] of Object.entries({ ...required, ...optional })) {
    if (key in obj && !ok(obj[key])) throw new ShapeError(`${where}.${key}: bad value ${JSON.stringify(obj[key])}${ok.label ? ` (want ${ok.label})` : ''}`);
  }
  return obj;
}

function sameKeys(where, a, b) {
  const ka = Object.keys(a).sort().join();
  const kb = Object.keys(b).sort().join();
  if (ka !== kb) throw new ShapeError(`${where}: ids differ\n  code: ${ka}\n  text: ${kb}`);
}

const hex = ({ r, g, b }) => '#' + [r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('');

function text(gameDir, domain) {
  return JSON.parse(readFileSync(join(gameDir, 'assets/text/en', `${domain}.json`), 'utf8'));
}

function ships(gd, gameDir) {
  const file = 'src/core/ship/ship_catalog.gd';
  const roles = gd.constant(file, 'ROLES');
  const sizes = [
    gd.constant('src/core/ship/equipment_catalog.gd', 'SIZE_LIGHT'),
    gd.constant('src/core/ship/equipment_catalog.gd', 'SIZE_MEDIUM'),
    gd.constant('src/core/ship/equipment_catalog.gd', 'SIZE_HEAVY'),
  ];
  const catalog = gd.constant(file, 'SHIPS');
  const words = text(gameDir, 'ships').hulls;
  sameKeys('ships', catalog, words);
  return Object.entries(catalog)
    .map(([id, s]) => {
      check(`${file} SHIPS.${id}`, s, {
        role: T.oneOf(roles), order: T.int, price: T.num, hull: T.num, shields: T.num, cargo: T.num,
        hardpoints: T.list(T.oneOf(sizes)), generator: T.num, capacitor: T.num, drive_draw: T.num,
        shield_draw: T.num, speed: T.num, shield_class: T.int, reactor_bay: T.oneOf(sizes),
      }, { image: T.str });
      check(`ships.json hulls.${id}`, words[id], { name: T.str, class: T.str, desc: T.str });
      return {
        id, name: words[id].name, class: words[id].class, desc: words[id].desc, role: s.role, order: s.order,
        price: s.price, hull: s.hull, shields: s.shields, shieldClass: s.shield_class, cargo: s.cargo,
        speed: s.speed, hardpoints: s.hardpoints, generator: s.generator, capacitor: s.capacitor,
        driveDraw: s.drive_draw, shieldDraw: s.shield_draw, reactorBay: s.reactor_bay,
      };
    })
    .sort((a, b) => a.order - b.order);
}

// World units to a metre (GAME_DESIGN_AND_PLAN.md, Ship sizes).
const UNITS_PER_METRE = 10;

/** How big and fast things fly: NPC ship classes, stations and asteroid fields, in metres and the game's speed units. */
function scale(gd, gameDir) {
  const file = 'src/core/npc/ship_class_catalog.gd';
  const catalog = gd.constant(file, 'CLASSES');
  const words = text(gameDir, 'ships').npc_classes;
  const classes = Object.entries(catalog).filter(([, c]) => c.max_speed > 0).map(([id, c]) => {
    if (!T.num(c.length) || !T.num(c.max_speed) || !T.str(words?.[id]?.name)) throw new ShapeError(`${file} CLASSES.${id}: want length, max_speed and a name`);
    return { id, name: words[id].name, length: c.length / UNITS_PER_METRE, speed: c.max_speed };
  });
  const doc = readFileSync(join(gameDir, 'GAME_DESIGN_AND_PLAN.md'), 'utf8');
  const metre = doc.match(/Ship sizes \(.*?\b(\d+) u is a metre/);
  const station = doc.match(/a station is ~`([\d,]+)` u across/);
  if (Number(metre?.[1]) !== UNITS_PER_METRE || !station) throw new ShapeError('GAME_DESIGN_AND_PLAN.md: no "10 u is a metre" or station size under Ship sizes');
  const hazards = 'src/core/world/space_hazard_data.gd';
  const giants = gd.constant(hazards, 'GIANT_RADIUS_RANGE');
  const fields = Object.entries(gd.constant('src/core/world/sector_travel_state.gd', 'WIDENED_FIELDS'));
  if (!T.num(giants?.[1]) || !fields.length || !fields.every(([, f]) => T.num(f[1]))) throw new ShapeError(`${hazards}: want giant and field sizes`);
  return {
    classes,
    station: Number(station[1].replaceAll(',', '')) / UNITS_PER_METRE,
    giant: (giants[1] * 2) / UNITS_PER_METRE,
    field: (Math.max(...fields.map(([, f]) => f[1])) * 2) / UNITS_PER_METRE,
  };
}

function factions(gd, gameDir, placeIds, sectorIds, excludeHulls) {
  const file = 'src/core/npc/faction_catalog.gd';
  const ids = gd.constant(file, 'FACTION_IDS');
  const catalog = gd.constant(file, 'FACTIONS');
  const owners = gd.constant(file, 'BASE_OWNERSHIP');
  const words = text(gameDir, 'world').factions;
  sameKeys('factions', catalog, words);
  if (ids.join() !== Object.keys(catalog).join()) throw new ShapeError(`${file}: FACTION_IDS and FACTIONS differ`);
  const shipClasses = Object.keys(text(gameDir, 'ships').npc_classes);
  for (const [place, owner] of Object.entries(owners)) {
    if (!ids.includes(owner)) throw new ShapeError(`${file} BASE_OWNERSHIP.${place}: unknown faction ${owner}`);
  }
  return ids.map((id) => {
    const f = check(`${file} FACTIONS.${id}`, catalog[id], {
      color: T.color, livery_row: T.int, population: T.int, player_standing: T.int, fleet: T.dict(T.num),
    }, {
      hulls: T.dict(T.str), trusts_at: T.int, scans_cargo: T.bool, turns_away_hostile: T.bool,
      sectors: T.list(T.str), spread: T.list(T.any), rams: T.bool, sector_population: T.dict(T.int),
      sector_bounty: T.dict(T.dict(T.any)), story_guns: T.list(T.dict(T.any)), turned: T.dict(T.any),
    });
    for (const cls of [...Object.keys(f.fleet), ...Object.keys(f.hulls ?? {})]) {
      if (!shipClasses.includes(cls)) throw new ShapeError(`${file} FACTIONS.${id}: unknown ship class ${cls}`);
    }
    check(`world.json factions.${id}`, words[id], { name: T.str, short: T.str });
    for (const s of f.sectors ?? []) if (!(s in text(gameDir, 'world').sectors)) throw new ShapeError(`${file} FACTIONS.${id}: unknown sector ${s}`);
    return {
      id, name: words[id].name, short: words[id].short, color: hex(f.color),
      hulls: Object.fromEntries(Object.entries(f.hulls ?? {}).filter(([, h]) => !excludeHulls.includes(h))), sectors: f.sectors ? f.sectors.filter((s) => sectorIds.includes(s)) : null,
      bases: Object.keys(owners).filter((p) => owners[p] === id && placeIds.includes(p)),
    };
  });
}

function commodities(gd, gameDir) {
  const file = 'src/core/economy/space_economy_catalog.gd';
  const cats = ['FOOD', 'MINERALS', 'INDUSTRIAL', 'MEDICAL'];
  const declared = ['CAT_FOOD_ORGANICS', 'CAT_MINERALS_ORE', 'CAT_INDUSTRIAL_FUEL', 'CAT_MEDICAL_SPECIAL'].map((c) => gd.constant(file, c));
  if (declared.join() !== cats.join()) throw new ShapeError(`${file}: commodity categories changed: ${declared}`);
  const catalog = gd.constant(file, 'COMMODITY_META');
  const economy = text(gameDir, 'economy');
  sameKeys('commodities', catalog, economy.commodities);
  return Object.entries(catalog).map(([id, c]) => {
    check(`${file} COMMODITY_META.${id}`, c, { category: T.oneOf(cats), image: T.str }, { depth: T.num, contraband: T.bool });
    check(`economy.json commodities.${id}`, economy.commodities[id], { name: T.str });
    return {
      id, name: economy.commodities[id].name, category: c.category, categoryName: economy.categories[c.category],
      rare: 'depth' in c, contraband: c.contraband ?? false,
    };
  });
}

// The design doc's "Rooms per place" table gives each place's sector and kind; the rooms come from PLACE_ROOMS.
function roomsTable(gameDir) {
  const doc = readFileSync(join(gameDir, 'GAME_DESIGN_AND_PLAN.md'), 'utf8');
  const at = doc.indexOf('**Rooms per place');
  if (at < 0) throw new ShapeError('GAME_DESIGN_AND_PLAN.md: no "Rooms per place" section');
  const lines = doc.slice(at).split('\n');
  const head = lines.findIndex((l) => /^\s*\|\s*Place\s*\|/.test(l));
  if (head < 0) throw new ShapeError('GAME_DESIGN_AND_PLAN.md: no Rooms per place table');
  const cols = lines[head].split('|').slice(1, -1).map((c) => c.trim());
  if (cols.slice(0, 3).join() !== 'Place,Sector,Kind') throw new ShapeError(`Rooms per place table columns changed: ${cols}`);
  const rows = [];
  for (const line of lines.slice(head + 2)) {
    if (!/^\s*\|/.test(line)) break;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    rows.push({ place: cells[0], sector: cells[1], kind: cells[2] });
  }
  return rows;
}

function places(gd, gameDir, exclude, excludeSectors) {
  const file = 'src/core/world/base_interior_config.gd';
  const rooms = gd.constant(file, 'PLACE_ROOMS');
  const world = text(gameDir, 'world');
  sameKeys('places', rooms, world.places);
  const rows = roomsTable(gameDir);
  const sectorId = (name) => {
    const hits = Object.keys(world.sectors).filter((id) => world.sectors[id].name === name || world.sectors[id].name.startsWith(name + ' '));
    if (hits.length !== 1) throw new ShapeError(`Rooms per place: sector "${name}" matches ${hits.length} sectors`);
    return hits[0];
  };
  const special = gd.constant(file, 'FIRST_SPECIAL_BASE_ID');
  // Places that turn ships away until a story quest is done; their bar and shop open only then.
  const opensAfter = gd.constant(file, 'OPENS_AFTER');
  if (!T.dict(T.str)(opensAfter)) throw new ShapeError(`${file} OPENS_AFTER: want {place: quest}`);
  for (const id of Object.keys(opensAfter)) if (!(id in rooms)) throw new ShapeError(`${file} OPENS_AFTER: unknown place ${id}`);
  for (const id of exclude) if (!(id in rooms)) throw new ShapeError(`manifest facts.excludePlaces: unknown place ${id}`);
  for (const id of excludeSectors) if (!(id in world.sectors)) throw new ShapeError(`manifest facts.excludeSectors: unknown sector ${id}`);
  const out = Object.keys(rooms)
    .filter((id) => !exclude.includes(id))
    .map((id) => {
      const r = rooms[id];
      if (!T.list(T.oneOf(['BAR', 'SHOP']))(r)) throw new ShapeError(`${file} PLACE_ROOMS.${id}: bad rooms ${JSON.stringify(r)}`);
      const name = world.places[id].name;
      const row = rows.filter((x) => x.place === name);
      if (row.length !== 1) throw new ShapeError(`Rooms per place: "${name}" (${id}) has ${row.length} rows`);
      const kind = row[0].kind.replace(/\s*\(wild\)$/, '');
      const bar = r.includes('BAR');
      // The starting base's bar text is keyed "special" (FIRST_SPECIAL_BASE_ID).
      const barKey = id === special ? 'special' : id;
      let barInfo = { barName: null, bartender: null };
      if (bar) {
        const entry = world.bars[barKey];
        if (!entry) throw new ShapeError(`world.json bars: no entry for ${barKey} (${id} has a bar)`);
        const m = /^(.+?) \((.+)\)$/.exec(entry.bartender_name ?? '');
        if (!m) throw new ShapeError(`world.json bars.${barKey}.bartender_name: want "Name (Bar)", got ${JSON.stringify(entry.bartender_name)}`);
        barInfo = { barName: m[2], bartender: m[1] };
      }
      const sector = sectorId(row[0].sector);
      if (excludeSectors.includes(sector)) throw new ShapeError(`${id} is in left-out sector ${sector}: add it to facts.excludePlaces`);
      const later = id in opensAfter;
      if (later) barInfo = { barName: null, bartender: null };
      return { id, name, sector, kind, wild: kind !== row[0].kind, opensLater: later, bar: bar && !later, shop: r.includes('SHOP') && !later, ...barInfo };
    });
  const sectors = Object.entries(world.sectors).filter(([id]) => !excludeSectors.includes(id)).map(([id, s]) => ({ id, name: s.name }));
  return { places: out, sectors };
}

// The cockpit radio: its playlist (GameAudio.RADIO_PLAYLIST) and each sector host's spoken lines with their clips
// (VoiceLines: md5 of the text). Lines that name a left-out place or talk about drinking stay off the site.
const RADIO_KINDS = ['intro', 'banter', 'pirates'];
const OFF_AIR = /drink|booze|liquor|drunk|beer|whisk/i;

function radio(gd, gameDir, sectors, excludedNames, excludeSectors, offAirWords, excludeSongs) {
  const playlist = gd.constant('src/core/audio/game_audio.gd', 'RADIO_PLAYLIST');
  if (!T.list(T.str)(playlist) || !playlist.length) throw new ShapeError('GameAudio.RADIO_PLAYLIST: want a list of paths');
  const songs = playlist.map((res) => {
    const m = /^res:\/\/(assets\/audio\/music\/(\w+)\.ogg)$/.exec(res);
    if (!m) throw new ShapeError(`GameAudio.RADIO_PLAYLIST: unexpected path ${res}`);
    const words = m[2] === 'main_menu' ? 'main theme' : m[2].replace(/^(radio|bar)_/, '').replaceAll('_', ' ');
    return { id: m[2], src: m[1], title: words.replace(/\b\w/g, (c) => c.toUpperCase()) };
  }).filter((s) => !excludeSongs.includes(s.id));
  const lines = text(gameDir, 'radio').lines;
  // Channels the story hands a sector to later (RadioHost.TAKEN_OVER) and left-out sectors' hosts stay off the site.
  const takenOver = gd.constant('src/core/audio/radio_host.gd', 'TAKEN_OVER');
  const later = Object.values(takenOver).map((t) => check('RadioHost.TAKEN_OVER', t, { after: T.str, channel: T.str, voice: T.str }).channel);
  const ids = Object.fromEntries([...sectors.map((x) => x.id), ...excludeSectors, ...later].map((id) => [id, true]));
  sameKeys('radio stations', ids, lines);
  const offAir = (t) => OFF_AIR.test(t) || [...excludedNames, ...offAirWords].some((n) => t.includes(n));
  const stations = sectors.map(({ id }) => {
    check(`radio.json lines.${id}`, lines[id], { intro: T.list(T.str), banter: T.list(T.str), pirates: T.list(T.str), deeds: T.any });
    const voice = `radio_${id}`;
    const out = {};
    for (const kind of RADIO_KINDS) {
      out[kind] = lines[id][kind].filter((t) => !offAir(t)).map((t) => {
        const key = createHash('md5').update(t).digest('hex').slice(0, 16);
        const src = `assets/audio/voice/${voice}/${key}.mp3`;
        if (!existsSync(join(gameDir, src))) throw new ShapeError(`radio ${id} ${kind}: no clip ${src} for "${t.slice(0, 50)}…"`);
        return { text: t, key, src };
      });
      if (!out[kind].length) throw new ShapeError(`radio ${id}: no ${kind} lines left`);
    }
    const intro = lines[id].intro.join(' ');
    const host = (/\bI(?:'m| am) ([A-Z][a-z]+ [A-Z][a-z]+)/.exec(intro) ?? /\b([A-Z][a-z]+ [A-Z][a-z]+) here\b/.exec(intro))?.[1];
    if (!host) throw new ShapeError(`radio.json lines.${id}.intro: can't find the host's name`);
    return { sector: id, host, ...out };
  });
  return { songs, stations };
}

/** All facts, or throws. Nothing is written by this function. */
export function buildFacts(gameDir, { excludePlaces = [], excludeSectors = [], offAirWords = [], excludeHulls = [], excludeSongs = [] } = {}) {
  const gd = new GdProject(gameDir);
  try {
    const { places: placeList, sectors } = places(gd, gameDir, excludePlaces, excludeSectors);
    const world = text(gameDir, 'world');
    // A left-out place named like a sector (Hallowmere) would silence that sector's whole radio.
    const sectorNames = Object.values(world.sectors).map((s) => s.name);
    const excludedNames = [...excludePlaces.map((id) => world.places[id].name).filter((n) => !sectorNames.includes(n)),
      ...excludeSectors.map((id) => world.sectors[id].name)];
    return {
      ships: ships(gd, gameDir),
      scale: scale(gd, gameDir),
      factions: factions(gd, gameDir, placeList.map((p) => p.id), sectors.map((s) => s.id), excludeHulls),
      commodities: commodities(gd, gameDir),
      sectors,
      places: placeList,
      radio: radio(gd, gameDir, sectors, excludedNames, excludeSectors, offAirWords, excludeSongs),
    };
  } catch (err) {
    err.message = `game facts: ${err.message}`;
    throw err;
  }
}
