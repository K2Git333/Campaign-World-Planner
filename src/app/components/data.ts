// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

export type ExplorationState = "not_viewed" | "viewed" | "in_progress" | "completed";
export type CoverType = "none" | "half" | "three_quarters";

export interface MapEntry {
  id: string;
  region: string;
  name: string;
  type: string;
  description: string;
  notes: string;
  clues: string;
  // Exploration tracking
  explorationState: ExplorationState;
  // Resting location
  isRestingLocation: boolean;
  coverType: CoverType;
  restType: "none" | "short" | "long";
  // Visual theme override
  theme: string;
}

export type MapStore = Record<string, MapEntry>;

// ─────────────────────────────────────────────────────────────────────────────
// THEME SYSTEM  — unique palette per theme; "" = use region palette
// ─────────────────────────────────────────────────────────────────────────────

export interface ThemeDef {
  label: string;
  borderColor: string;
  glowColor: string;
  stripColor: string; // chain-style top stripe
  headerBg: string;
  headerText: string;
  accentColor: string;
}

export const THEMES: Record<string, ThemeDef> = {
  "":           { label: "Default (Region)",   borderColor: "",        glowColor: "",          stripColor: "",        headerBg: "",        headerText: "",        accentColor: ""        },
  dragon:       { label: "Dragon Chain",        borderColor: "#22c55e", glowColor: "#22c55e44", stripColor: "#22c55e", headerBg: "#052e16", headerText: "#86efac", accentColor: "#16a34a" },
  galeb:        { label: "Galeb Duhr",          borderColor: "#a78bfa", glowColor: "#a78bfa44", stripColor: "#a78bfa", headerBg: "#2e1065", headerText: "#c4b5fd", accentColor: "#7c3aed" },
  sacred_grove: { label: "Sacred Grove",        borderColor: "#34d399", glowColor: "#34d39944", stripColor: "#34d399", headerBg: "#022c22", headerText: "#6ee7b7", accentColor: "#059669" },
  john:         { label: "John's Chain",        borderColor: "#60a5fa", glowColor: "#60a5fa44", stripColor: "#60a5fa", headerBg: "#1e3a8a", headerText: "#93c5fd", accentColor: "#2563eb" },
  mark:         { label: "Mark's Chain",        borderColor: "#fb923c", glowColor: "#fb923c44", stripColor: "#fb923c", headerBg: "#431407", headerText: "#fdba74", accentColor: "#ea580c" },
  boss:         { label: "Boss Encounter",      borderColor: "#f87171", glowColor: "#f8717144", stripColor: "#f87171", headerBg: "#450a0a", headerText: "#fca5a5", accentColor: "#dc2626" },
  encounter:    { label: "Encounter",           borderColor: "#fbbf24", glowColor: "#fbbf2444", stripColor: "#fbbf24", headerBg: "#451a03", headerText: "#fde68a", accentColor: "#d97706" },
  resting:      { label: "Resting Location",    borderColor: "#a3e635", glowColor: "#a3e63544", stripColor: "#a3e635", headerBg: "#1a2e05", headerText: "#d9f99d", accentColor: "#65a30d" },
  village:      { label: "Village / Town",      borderColor: "#f59e0b", glowColor: "#f59e0b44", stripColor: "#f59e0b", headerBg: "#292524", headerText: "#fcd34d", accentColor: "#b45309" },
  dungeon:      { label: "Dungeon",             borderColor: "#818cf8", glowColor: "#818cf844", stripColor: "#818cf8", headerBg: "#1e1b4b", headerText: "#a5b4fc", accentColor: "#4f46e5" },
  wilderness:   { label: "Wilderness",          borderColor: "#84cc16", glowColor: "#84cc1644", stripColor: "#84cc16", headerBg: "#1a2e05", headerText: "#bef264", accentColor: "#4d7c0f" },
  mystery:      { label: "Mystery",             borderColor: "#e879f9", glowColor: "#e879f944", stripColor: "#e879f9", headerBg: "#4a044e", headerText: "#f0abfc", accentColor: "#a21caf" },
  trap:         { label: "Trap / Hazard",       borderColor: "#fb7185", glowColor: "#fb718544", stripColor: "#fb7185", headerBg: "#4c0519", headerText: "#fda4af", accentColor: "#e11d48" },
  treasure:     { label: "Treasure",            borderColor: "#fcd34d", glowColor: "#fcd34d44", stripColor: "#fcd34d", headerBg: "#422006", headerText: "#fef08a", accentColor: "#ca8a04" },
  pirate:       { label: "Pirate / Nautical",   borderColor: "#22d3ee", glowColor: "#22d3ee44", stripColor: "#22d3ee", headerBg: "#082f49", headerText: "#67e8f9", accentColor: "#0891b2" },
};

export function themeFor(key: string): ThemeDef | undefined {
  return key ? THEMES[key] : undefined;
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPLORATION STATE CONFIG
// ─────────────────────────────────────────────────────────────────────────────

export const EXPLORATION_DEFS: Record<ExplorationState, {
  label: string; icon: string; borderColor: string; glowColor: string;
}> = {
  not_viewed:  { label: "Not Viewed",  icon: "●",  borderColor: "#000000",  glowColor: "none"        },
  viewed:      { label: "Viewed",      icon: "👁",  borderColor: "#60a5fa",  glowColor: "#60a5fa33"   },
  in_progress: { label: "In Progress", icon: "👁",  borderColor: "#fbbf24",  glowColor: "#fbbf2455"   },
  completed:   { label: "Completed",   icon: "✗",  borderColor: "#ef4444",  glowColor: "#ef444455"   },
};

// ─────────────────────────────────────────────────────────────────────────────
// CHAIN DEFINITIONS
// ─────────────────────────────────────────────────────────────────────────────

export interface Chain {
  label: string;
  color: string;
  ids: string[];
}

export const CHAINS_STORAGE_KEY = "cwp_chains";

const defaultChains: Chain[] = [
  { label: "Dragon",       color: "#22c55e", ids: ["GP18","GP19","GP20","GP21"]        },
  { label: "Galeb Duhr",   color: "#a78bfa", ids: ["GP24","GP23","GP22"]               },
  { label: "Sacred Grove", color: "#34d399", ids: ["GP11","GP12","GP13"]               },
  { label: "John",         color: "#60a5fa", ids: ["GP1","GP2","GP7","GP8","GP14"]     },
  { label: "Mark",         color: "#fb923c", ids: ["GP5","GP9","GP10","GP15"]          },
];

let _chains: Chain[] = [];

export function loadChains(): Chain[] {
  try {
    const raw = localStorage.getItem(CHAINS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (_) {}
  return defaultChains;
}

export function saveChains(chains: Chain[]): void {
  localStorage.setItem(CHAINS_STORAGE_KEY, JSON.stringify(chains));
}

export function initializeChains() {
  _chains = loadChains();
}

export function getChains(): Chain[] {
  return _chains;
}

export function setChains(chains: Chain[]): void {
  _chains = chains;
  saveChains(chains);
}

export function chainFor(id: string): Chain | undefined {
  return _chains.find((c) => c.ids.includes(id));
}

// ─────────────────────────────────────────────────────────────────────────────
// ENCOUNTER SEED DATA
// ─────────────────────────────────────────────────────────────────────────────

export const ENCOUNTERS: Record<string, Partial<MapEntry>> = {
  GP1:  { name: "Ancient Claw Marks",          type: "Wilderness Trail",                theme: "john",
    description: "Deep claw gouges in the bark of several ancient oaks — each slash a foot wide and three inches deep. The wood is long since dried and splintered. Smaller marks run parallel, as if something enormous dragged its wingtips through the forest.",
    notes: "John's Character chain — step 1 of 5. A DC 13 Nature check identifies them as draconic in origin, though very old.",
    clues: "Leads to GP2 (Torn Journal). Claw pattern matches a large draconic predator moving north-east." },
  GP2:  { name: "Torn Journal",                type: "Wilderness",                       theme: "john",
    description: "A waterlogged traveller's journal wedged beneath a mossy boulder. Most pages are destroyed by rain and rot; a handful of fragments survive. The handwriting is small and hurried.",
    notes: "John's Character chain — step 2 of 5. Journal belongs to John's character's mentor, last seen three years ago.",
    clues: "Fragments mention 'warm light through the trees to the east' and 'a circle of stones'. Leads to GP7 (Warm Campfire)." },
  GP7:  { name: "Warm Campfire",               type: "Campsite",                         theme: "john",
    description: "A freshly extinguished campfire, still warm to the touch. Bedrolls are laid neatly around it; a half-eaten meal sits on a flat stone. Someone left in a hurry but planned to return.",
    notes: "John's Character chain — step 3 of 5. A DC 10 Survival check confirms camp was abandoned within the last two hours.",
    clues: "Boot prints and barefoot prints lead east toward a gathering of people. Leads to GP8 (Druid Party)." },
  GP8:  { name: "Druid Party",                 type: "Encounter",                        theme: "john",
    description: "A circle of six druids performing a low-chanted ritual around a standing stone veined with luminescent moss. They pause when the party arrives — wary, not hostile — and form a loose half-circle.",
    notes: "John's Character chain — step 4 of 5. The druids are Neutral. DC 14 Persuasion or a food gift earns their cooperation.",
    clues: "One elder druid whispers: 'Our guardian waits deeper in the grove.' Leads to GP14 (John's Character)." },
  GP14: { name: "John's Character",            type: "Encounter — PC Tie-in",            theme: "john",
    description: "Deep within druid territory stands a weathered waystone covered in hand-carved names. A familiar figure sits in meditation beside it, eyes closed, palms open on their knees.",
    notes: "John's Character chain — final step. Tailor backstory NPC or quest hook to John's character before session.",
    clues: "" },
  GP5:  { name: "Trail Markers",               type: "Forest Path",                      theme: "mark",
    description: "Carved wooden stakes pressed into the turf at irregular intervals, each bearing a small rune resembling a compass needle with a notch cut on the north-facing side. Professional ranger craft.",
    notes: "Mark's Character chain — step 1 of 4. DC 11 Survival identifies them as standard wilderness ranger markers.",
    clues: "Runes point east-south-east. Spacing suggests a base camp roughly two leagues away. Leads to GP9 (Ranger Camp)." },
  GP9:  { name: "Ranger Camp",                 type: "Camp",                             theme: "mark",
    description: "A well-organised camp with tripwire alarms, a hidden food cache beneath an overturned log, and urgent orders nailed to a message board carved into a dead larch.",
    notes: "Mark's Character chain — step 2 of 4. DC 13 Perception spots a second note tucked behind the main board.",
    clues: "Main board: 'All rangers rally at the eastern ridge — hostile contact imminent.' Leads to GP10 (Ranger Party)." },
  GP10: { name: "Ranger Party",                type: "Encounter",                        theme: "mark",
    description: "A patrol of four rangers moving in single file, hand signals only. They stop dead when they notice the party — after a tense moment their leader raises a closed fist: stand down.",
    notes: "Mark's Character chain — step 3 of 4. Rangers tracking a large humanoid. One carries a sealed letter for Mark's character.",
    clues: "Their quarry has circled back toward the southern plains. Leads to GP15 (Mark's Character)." },
  GP15: { name: "Mark's Character",            type: "Encounter — PC Tie-in",            theme: "mark",
    description: "At the edge of the plains where grassland meets an old hunting trail, a lone figure sits on a fencepost sharpening a blade with long, deliberate strokes. They look up without surprise.",
    notes: "Mark's Character chain — final step. Tailor backstory NPC or quest hook to Mark's character before session.",
    clues: "" },
  GP11: { name: "Copper Scales",               type: "Trail Sign",                       theme: "sacred_grove",
    description: "A scattering of warm copper-coloured dragon scales half-buried in wildflowers. Each scale is the size of a dinner plate, iridescent in direct sunlight, still faintly warm.",
    notes: "Sacred Grove chain — step 1 of 3. DC 12 Arcana confirms Copper Dragon, young adult or older. Shed voluntarily — no damage.",
    clues: "Strange whispering heard in the nearby wood when the wind drops. Leads to GP12 (Whispering Trees)." },
  GP12: { name: "Whispering Trees",            type: "Enchanted Forest",                 theme: "sacred_grove",
    description: "A stand of silver-barked aspens whose leaves rustle in a completely windless afternoon. Faint melodic voices weave between trunks — just below comprehension. Temperature drops 10°F inside the tree line.",
    notes: "Sacred Grove chain — step 2 of 3. 10 Dryads observe silently from within. DC 15 Perception spots movement in branches.",
    clues: "Speaking with respectful intent causes the voices to harmonise and guide listeners eastward. Leads to GP13 (Sacred Grove)." },
  GP13: { name: "Sacred Grove",                type: "Encounter — Boss",                 theme: "sacred_grove",
    description: "A sunlit clearing dominated by a massive ancient oak whose canopy blocks the sky. The air smells of honey and distant lightning. Ten Dryads emerge from the trees. Two Guardian Nagas rise from the root-pool. A Young Adult Copper Dragon descends with slow wingbeats.",
    notes: "10 Dryads (MM p.121), 2 Guardian Nagas (MM p.234), 1 Young Adult Copper Dragon (MM p.112). Dragon will parley before fighting.",
    clues: "Dragon carries a Cloak of Elvenkind. Nagas each hold a key to a sealed vault beneath the oak roots." },
  GP16: { name: "Swashbuckler Pirate Swamp",   type: "Encounter",                        theme: "pirate",
    description: "A brackish swamp where a 40-foot pirate sloop sits beached in the reeds, mast snapped by an old storm. Lanterns still glow below deck. Three Swashbucklers demand a toll from all who pass.",
    notes: "3 Swashbucklers (MM p.217). If two are defeated, the third negotiates. Loot: 400gp, Sending Stone, rolled treasure map.",
    clues: "Treasure map points to a stash near GP19. One pirate mutters about 'acid burns up north — something big is eating the elk'." },
  GP18: { name: "Distant Roar",                type: "Wilderness",                       theme: "dragon",
    description: "An earth-shaking roar rolls across the open plain from the south-west, low enough to feel in the chest. Birds flush from every tree within a quarter-mile. A faint chemical edge — sharp and acidic.",
    notes: "Dragon chain — step 1 of 4. Mounts make DC 13 Animal Handling or bolt. The roar repeats every 1d6 hours.",
    clues: "Sound and acid smell both originate from the south-west. Leads toward GP19 (Dissolved Elk)." },
  GP19: { name: "Dissolved Elk",               type: "Wilderness",                       theme: "dragon",
    description: "The carcass of a massive 12-point elk, bones already half-dissolved by potent acid. The ground within 15 feet is scorched black and cratered where acid pooled and burned through sod.",
    notes: "Dragon chain — step 2 of 4. DC 12 Nature identifies acid as Green Dragon. Pirate treasure stash buried 20ft north-east: 150gp + Potion of Acid Resistance.",
    clues: "A continuous acid trail leads south-west. Leads to GP20 (Acid Scarred Meadow)." },
  GP20: { name: "Acid Scarred Meadow",         type: "Wilderness",                       theme: "dragon",
    description: "A wide meadow reduced to grey-brown ash. Dozens of acid craters bubble and steam. A distinctive winged silhouette circles lazily overhead, impossibly large against the evening sky.",
    notes: "Dragon chain — step 3 of 4. Vyrathex visible from here. DC 14 Perception confirms Green Dragon. DC 12 Stealth required to move without being spotted.",
    clues: "The dragon's shadow descends toward a fog-shrouded hill to the south-west. Leads to GP21 (Vyrathex's Lair)." },
  GP21: { name: "Vyrathex's Lair",             type: "Encounter — Adult Green Dragon",   theme: "boss",
    description: "A fog-shrouded hill riddled with caverns, the largest entrance framed by two enormous claw-gouged oaks. The air reeks of acid and old bone. Vyrathex coils atop a mound of coins, bones, and stolen trophies.",
    notes: "Adult Green Dragon (MM p.94). AC 19, HP 207, CR 15. Lair actions active. Poisonous gas cloud trap at entrance (DC 15 Con, 4d6 poison). Prefers manipulation — charms and bargains first.",
    clues: "Hoard: 9,000gp, 4,200sp, Gem of Seeing, Staff of the Woodlands, Ring of Feather Falling, letter from unknown patron." },
  GP22: { name: "Galeb Duhr Ambush",           type: "Encounter",                        theme: "galeb",
    description: "The trail narrows between shoulders of bedrock flanked by large boulders. As the last party member passes the midpoint, four boulders split apart — four Galeb Duhr block both directions demanding tribute.",
    notes: "Galeb Duhr chain — final step. 4 Galeb Duhr (MM p.139). Accept gems worth 200gp, a magic item, or fight. Defeated ones regrow over 1d6 months.",
    clues: "A defeated Galeb Duhr rasps: 'The deep one sleeps below... we are only its fingers.'" },
  GP23: { name: "Living Boulder",              type: "Wilderness",                       theme: "galeb",
    description: "An enormous boulder sits alone in the meadow — no cliff, no rockfall, no geological reason for it. On close inspection it breathes: a slow, deep expansion every two to three minutes.",
    notes: "Galeb Duhr chain — step 2 of 3. Single Galeb Duhr elder in deep meditation. Disturbance causes it to retreat underground, leaving a 5ft sinkhole.",
    clues: "Ground vibrates rhythmically after it submerges. Vibration trail leads west toward GP22 (Galeb Duhr Ambush)." },
  GP24: { name: "Stone Footprints",            type: "Trail Sign",                       theme: "galeb",
    description: "A line of enormous circular depressions in the sod, each roughly a yard across and eight inches deep, stretching east to west across the full width of the map. Grass around each is crushed flat.",
    notes: "Galeb Duhr chain — step 1 of 3. DC 13 Nature confirms no known creature leaves this track. Weight beyond any normal animal. Prints are fresh — within 24 hours.",
    clues: "Trail leads west toward a solitary boulder. Leads to GP23 (Living Boulder)." },
  VM10: { name: "Earth Elemental Battlefield", type: "Encounter",                        theme: "boss",
    description: "A plateau of shattered obsidian where two rival Earth Elementals are locked in grinding combat. The ground heaves and buckles. Razor-edged obsidian shards rain on anyone who approaches.",
    notes: "2 Earth Elementals (MM p.124), CR 5 each. Fighting over a star-metal vein 20ft below. Bypass by waiting (1d8h), negotiating (DC 18 Persuasion, Primordial), or fighting through.",
    clues: "Star-metal vein worth 2,000gp to a smith or 3,500gp to a wizard. The elementals serve opposing volcanic spirits." },
  WB2:  { name: "Druid Symbols",              type: "Border Marker",                    theme: "sacred_grove",
    description: "Carved stone faces peer from the rock face along the border path, each worked with intricate leaf-and-vine patterns. Fresh moss offerings and woven grass rings sit at their bases.",
    notes: "West Border — Druid territory marker. DC 12 Religion/Nature identifies these as active markers of a druidic circle. Removing offerings triggers patrol within 1d4 hours.",
    clues: "The carvings face east. Style matches the standing stone at GP8 (Druid Party)." },
  WB3:  { name: "Ranger Signs",               type: "Border Marker",                    theme: "mark",
    description: "Three wooden posts bearing carved directional arrows with runic ranger script. A prominent signpost reads 'Camp — 2 leagues'. Another: 'Wastelands — Hostile'. A third has been snapped off and faces downward.",
    notes: "West Border — Ranger territory marker. Broken post is a deliberate distress signal. DC 11 Survival reads the runic script.",
    clues: "Signs originate from GP9 (Ranger Camp). The broken post points toward the Icy Wastelands — someone went north without permission." },
};

// ─────────────────────────────────────────────────────────────────────────────
// GRID LAYOUT  (11 × 11, row-major)
// ─────────────────────────────────────────────────────────────────────────────

export interface CellDef {
  id: string | null;
  region: string;
  cssBase: string;
}

export function resolveCellDef(row: number, col: number): CellDef {
  if (row === 5 && col === 5) return { id: null, region: "corner", cssBase: "corner" };
  if (col === 5 && row >= 0 && row <= 4) return { id: `NB${5 - row}`, region: "North Border", cssBase: "border" };
  if (col === 5 && row >= 6 && row <= 10) return { id: `SB${row - 5}`, region: "South Border", cssBase: "border" };
  if (row === 5 && col >= 0 && col <= 4) return { id: `WB${5 - col}`, region: "West Border", cssBase: "border" };
  if (row === 5 && col >= 6 && col <= 10) return { id: `EB${col - 5}`, region: "East Border", cssBase: "border" };
  if (row <= 4 && col <= 4) return { id: `IW${row * 5 + col + 1}`, region: "Icy Wastelands", cssBase: "iw" };
  if (row <= 4 && col >= 6) return { id: `VM${row * 5 + (col - 5)}`, region: "Volcanic Mountains", cssBase: "vm" };
  if (row >= 6 && col <= 4) return { id: `GP${(row - 6) * 5 + col + 1}`, region: "Grassy Plains", cssBase: "gp" };
  if (row >= 6 && col >= 6) return { id: `DD${(row - 6) * 5 + (col - 5)}`, region: "Dry Desert", cssBase: "dd" };
  return { id: null, region: "unknown", cssBase: "corner" };
}

export const GRID_CELLS: CellDef[] = [];
for (let r = 0; r < 11; r++)
  for (let c = 0; c < 11; c++)
    GRID_CELLS.push(resolveCellDef(r, c));

// ─────────────────────────────────────────────────────────────────────────────
// REGION PALETTE
// ─────────────────────────────────────────────────────────────────────────────

export const REGION_PALETTE: Record<string, { bg: string; border: string; text: string; accent: string }> = {
  iw:     { bg: "#071d36", border: "#0f3a6b", text: "#93c5fd", accent: "#3b82f6" },
  vm:     { bg: "#2a0a00", border: "#6b1a00", text: "#fca5a5", accent: "#ef4444" },
  gp:     { bg: "#052005", border: "#0f4a0f", text: "#86efac", accent: "#22c55e" },
  dd:     { bg: "#1e1500", border: "#4a3500", text: "#fcd34d", accent: "#f59e0b" },
  border: { bg: "#12101e", border: "#2d2b4a", text: "#a5b4fc", accent: "#818cf8" },
  corner: { bg: "#080a0e", border: "#080a0e", text: "#222",    accent: "#222"    },
};

// ─────────────────────────────────────────────────────────────────────────────
// DATA HELPERS
// ─────────────────────────────────────────────────────────────────────────────

export const STORAGE_KEY = "cwp_v4";

export function mkEmpty(id: string, region: string): MapEntry {
  return {
    id,
    region,
    name: "",
    type: "",
    description: "",
    notes: "",
    clues: "",
    explorationState: "not_viewed",
    isRestingLocation: false,
    coverType: "none",
    restType: "none",
    theme: "",
  };
}

export function buildDefaults(): MapStore {
  const store: MapStore = {};
  const push = (prefix: string, count: number, region: string) => {
    for (let i = 1; i <= count; i++) {
      const id = `${prefix}${i}`;
      store[id] = mkEmpty(id, region);
    }
  };
  push("IW", 25, "Icy Wastelands");
  push("VM", 25, "Volcanic Mountains");
  push("GP", 25, "Grassy Plains");
  push("DD", 25, "Dry Desert");
  push("NB", 5, "North Border");
  push("SB", 5, "South Border");
  push("WB", 5, "West Border");
  push("EB", 5, "East Border");

  for (const [id, data] of Object.entries(ENCOUNTERS)) {
    if (store[id]) Object.assign(store[id], data);
  }
  return store;
}

export function loadStore(): MapStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // Also check old key for migration
    const rawOld = !raw ? localStorage.getItem("cwp_v3") : null;
    const source = raw ?? rawOld;
    if (source) {
      const saved: MapStore = JSON.parse(source);
      const defaults = buildDefaults();
      // Deep merge: saved overrides defaults field-by-field so new fields get defaults
      const result: MapStore = { ...defaults };
      for (const [id, savedEntry] of Object.entries(saved)) {
        if (result[id]) {
          result[id] = { ...result[id], ...savedEntry };
        } else {
          result[id] = { ...mkEmpty(id, savedEntry.region ?? ""), ...savedEntry };
        }
      }
      return result;
    }
  } catch (_) {}
  return buildDefaults();
}

export function hasContent(m: MapEntry): boolean {
  return !!(m.name || m.description || m.notes || m.clues || m.type);
}
