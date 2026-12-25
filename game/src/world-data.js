// Solmere Vale: the static geography of the vale — regions, roads, landmarks,
// villagers, collectibles and the quest chain that pulls the player across it.

export const WORLD = { width: 2800, height: 2000 };

export const REGIONS = [
  { id: 'emberhill', name: 'Emberhill', x: 430, y: 860, radius: 430, tint: '#e8a15c' },
  { id: 'village', name: 'Lantern Village', x: 950, y: 1040, radius: 430, tint: '#ffd98a' },
  { id: 'wheatstep', name: 'Wheatstep Fields', x: 660, y: 400, radius: 460, tint: '#f2c14e' },
  { id: 'riverbend', name: 'Riverbend Crossing', x: 1760, y: 980, radius: 430, tint: '#7fd4c1' },
  { id: 'gullspire', name: 'Gullspire Coast', x: 2320, y: 640, radius: 470, tint: '#8ec9e8' },
  { id: 'mosswatch', name: 'Mosswatch Ruins', x: 2080, y: 290, radius: 400, tint: '#9db98a' },
  { id: 'miren', name: 'Lake Miren', x: 2180, y: 1540, radius: 480, tint: '#6fb7d9' },
  { id: 'beacon', name: 'Beacon Summit', x: 400, y: 1600, radius: 430, tint: '#e8836b' },
];

// Roads are waypoint polylines; the terrain painter strokes them as packed-earth
// tracks and the minimap reuses the same lines, so the map always matches the world.
export const ROADS = [
  [[430, 900], [620, 960], [800, 1010], [950, 1040]],
  [[950, 1040], [1180, 1010], [1420, 990], [1640, 985], [1880, 985], [2050, 900], [2210, 760], [2280, 660]],
  [[950, 1040], [900, 860], [820, 680], [720, 520], [650, 450]],
  [[950, 1040], [860, 1200], [780, 1310], [640, 1420], [500, 1520], [420, 1580]],
  [[1880, 985], [1960, 760], [2030, 520], [2070, 360]],
  [[1880, 985], [1980, 1160], [2060, 1340], [2110, 1470]],
  [[950, 1040], [975, 860], [985, 700]],
];

// The river runs north to south and widens into Lake Miren; the bridge road crosses it.
export const RIVER = [
  [1690, -60], [1740, 260], [1680, 560], [1760, 860], [1780, 1100],
  [1860, 1330], [1980, 1520], [2140, 1660], [2380, 1760], [2860, 1840],
];

export const LANDMARKS = [
  { id: 'bell-tower', name: 'Dusk Bell Tower', kind: 'tower', x: 985, y: 640 },
  { id: 'windmill', name: 'Wheatstep Windmill', kind: 'windmill', x: 640, y: 430 },
  { id: 'lighthouse', name: 'Gullspire Lighthouse', kind: 'lighthouse', x: 2310, y: 600 },
  { id: 'bridge', name: 'Riverbend Bridge', kind: 'bridge', x: 1765, y: 985 },
  { id: 'stones', name: 'Mosswatch Stones', kind: 'stones', x: 2080, y: 300 },
  { id: 'beacon', name: 'Solmere Beacon', kind: 'beacon', x: 400, y: 1580 },
  { id: 'stable', name: 'Emberhill Stable', kind: 'stable', x: 775, y: 1330 },
  { id: 'dock', name: 'Miren Dock', kind: 'dock', x: 2120, y: 1490 },
  { id: 'plaza', name: 'Lantern Plaza', kind: 'plaza', x: 950, y: 1040 },
];

// Village houses ring the plaza; roofs cycle through the vale's dyed-tile palette.
export const HOUSES = [
  { x: 820, y: 930, w: 118, h: 92, roof: '#b5502f', wall: '#f3dfC0' },
  { x: 1085, y: 920, w: 126, h: 96, roof: '#7a4a8c', wall: '#efe3cf' },
  { x: 800, y: 1130, w: 110, h: 88, roof: '#2f6f6a', wall: '#f6e7c8' },
  { x: 1105, y: 1140, w: 122, h: 94, roof: '#c47b2d', wall: '#f1dec2' },
  { x: 930, y: 1185, w: 104, h: 82, roof: '#93405e', wall: '#f7ead2' },
  { x: 1180, y: 1030, w: 96, h: 80, roof: '#54683c', wall: '#eee0c4' },
  { x: 700, y: 1045, w: 92, h: 76, roof: '#a85b32', wall: '#f4e4c6' },
  { x: 2050, y: 1420, w: 104, h: 82, roof: '#2f6f6a', wall: '#f3dfc0' },
  { x: 2220, y: 820, w: 98, h: 80, roof: '#b5502f', wall: '#f6e7c8' },
];

export const VILLAGERS = [
  { id: 'mira', name: 'Elder Mira', role: 'Keeper of the Lanterns', x: 950, y: 1015, cloak: '#7a4a8c', hat: 'hood',
    lines: ['The vale dims a little earlier every year, traveller.', 'Light the road lanterns for me, and the way home stays kind.'] },
  { id: 'tomas', name: 'Tomas the Miller', role: 'Wheatstep Windmill', x: 705, y: 500, cloak: '#a85b32', hat: 'cap',
    lines: ['Mind the sails, they gossip with the wind.', 'A parcel for the dock keeper, if your legs are willing.'] },
  { id: 'sella', name: 'Sella', role: 'Miren Dock Keeper', x: 2090, y: 1460, cloak: '#2f6f6a', hat: 'hood',
    lines: ['Lake Miren keeps every sunset it is given.', 'Star shards fell all over the vale last winter.'] },
  { id: 'brann', name: 'Brann', role: 'Stablehand', x: 820, y: 1290, cloak: '#54683c', hat: 'cap',
    lines: ['Cinder is fast and only slightly dramatic.', 'Press F beside her and she will carry you anywhere.'] },
  { id: 'wren', name: 'Wren', role: 'Bell Ringer', x: 1030, y: 700, cloak: '#93405e', hat: 'hood',
    lines: ['The dusk bell tells the whole vale it is safe.', 'Ring it at golden hour and watch the birds answer.'] },
  { id: 'odo', name: 'Odo', role: 'Stone Reader', x: 2020, y: 370, cloak: '#5c5a7a', hat: 'cap',
    lines: ['The Mosswatch stones remember a taller sky.', 'Lore stones glow where the old roads bent.'] },
];

// Road lanterns the first quest asks the player to light.
export const LANTERNS = [
  { x: 640, y: 955 }, { x: 1180, y: 1005 }, { x: 1640, y: 970 },
  { x: 860, y: 1205 }, { x: 1960, y: 760 }, { x: 720, y: 525 },
];

// Fallen star shards: optional collectibles scattered off the roads to reward detours.
export const SHARDS = [
  [300, 700], [560, 1180], [1050, 520], [1330, 760], [1500, 1250], [1900, 560],
  [2350, 420], [2480, 950], [2300, 1300], [1850, 1620], [1250, 1500], [700, 1620],
  [250, 1350], [420, 300], [1150, 300], [1550, 420], [2150, 1080], [900, 1450],
  [2600, 640], [520, 640], [1380, 1050], [1980, 180], [1080, 1320], [760, 240],
].map(([x, y], i) => ({ id: i, x, y }));

// Lore stones: discovery points that name the vale's history when approached.
export const LORE_STONES = [
  { x: 2080, y: 345, title: 'Mosswatch Stones', text: 'Seven stones, one for each road the first lantern-keeper walked.' },
  { x: 2310, y: 690, title: 'Gullspire', text: 'The lighthouse beam once guided sky-ferries, not ships.' },
  { x: 400, y: 1660, title: 'Beacon Summit', text: 'Lit only when the whole vale agrees the night is welcome.' },
  { x: 640, y: 520, title: 'Wheatstep', text: 'The mill grinds wheat by day and starlight, allegedly, by night.' },
  { x: 1765, y: 1060, title: 'Riverbend', text: 'Trolls were never the toll here. Tea was.' },
  { x: 985, y: 720, title: 'Dusk Bell', text: 'Cast from a fallen star and every lost house key in the vale.' },
  { x: 2120, y: 1570, title: 'Lake Miren', text: 'On still evenings the lake returns your reflection a year younger.' },
  { x: 430, y: 790, title: 'Emberhill', text: 'The hill glows at dusk because the grass remembers the sun.' },
];

// The quest chain: each stage points at a place, a person or a count, and the
// tracker, compass, minimap route and light pillar all read the same target.
export const QUESTS = [
  { id: 'lanterns', title: 'A Lantern for the Road', giver: 'Elder Mira',
    stages: [
      { kind: 'talk', npc: 'mira', text: 'Speak with Elder Mira in Lantern Plaza' },
      { kind: 'light', count: 3, text: 'Light the road lanterns' },
      { kind: 'talk', npc: 'mira', text: 'Return to Elder Mira' },
    ] },
  { id: 'parcel', title: "The Miller's Parcel", giver: 'Tomas the Miller',
    stages: [
      { kind: 'talk', npc: 'tomas', text: 'Collect a parcel at Wheatstep Windmill' },
      { kind: 'talk', npc: 'sella', text: 'Deliver the parcel to Sella at Miren Dock' },
    ] },
  { id: 'shards', title: 'Shards of the Fallen Star', giver: 'Sella',
    stages: [
      { kind: 'collect', count: 5, text: 'Gather fallen star shards' },
      { kind: 'talk', npc: 'sella', text: 'Bring the shards to Sella' },
    ] },
  { id: 'bell', title: 'Ring the Dusk Bell', giver: 'Wren',
    stages: [
      { kind: 'reach', x: 985, y: 665, label: 'Dusk Bell Tower', text: 'Climb to the Dusk Bell Tower and ring the bell' },
    ] },
  { id: 'beacon', title: 'Light the Solmere Beacon', giver: 'Elder Mira',
    stages: [
      { kind: 'reach', x: 400, y: 1580, label: 'Solmere Beacon', text: 'Cross the vale and light the Solmere Beacon' },
    ] },
];

export const PLAYER_START = { x: 470, y: 905 };
export const HORSE_START = { x: 800, y: 1360 };
