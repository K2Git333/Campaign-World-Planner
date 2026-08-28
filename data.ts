export interface CellData {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  chain?: 'mark' | 'john' | 'dragon';
  imageUrl?: string;
  visibilityState?: 'unviewed' | 'viewed' | 'visited' | 'completed';
  coverType?: '0 Cover' | 'Half Cover' | '3/4 Cover';
  isResting?: boolean;
}

export const BORDER_LABELS = {
  north: "North Border",
  south: "South Border",
  east: "East Border",
  west: "West Border",
};

export const INITIAL_MAP_DATA: Record<string, CellData> = {
  "E3": { id: "E3", code: "E3", title: "Cornucopia", visibilityState: "viewed" },
};

export const REGION_PALETTE: Record<string, { bg: string; border: string; text: string }> = {
  default: { bg: "bg-slate-900/80", border: "border-slate-700", text: "text-slate-100" },
  mark: { bg: "bg-blue-950/80", border: "border-blue-500", text: "text-blue-100" },
  john: { bg: "bg-emerald-950/80", border: "border-emerald-500", text: "text-emerald-100" },
  dragon: { bg: "bg-amber-950/80", border: "border-amber-500", text: "text-amber-100" },
};

export function hasContent(entry: any): boolean {
  if (!entry) return false;
  return Boolean(
    entry.title ||
    entry.subtitle ||
    entry.description ||
    entry.notes ||
    entry.chain ||
    entry.imageUrl
  );
}

export function chainFor(code: string): string | undefined {
  return undefined;
}

export const THEMES: Record<string, { bg: string; border: string; text: string }> = REGION_PALETTE;

export const EXPLORATION_DEFS: Record<string, { label: string; color: string }> = {
  unviewed: { label: "Unviewed", color: "#000000" },
  viewed: { label: "Viewed", color: "#3b82f6" },
  visited: { label: "Visited", color: "#eab308" },
  completed: { label: "Completed", color: "#ef4444" },
};

export const STORAGE_KEY = "campaign_world_planner_data";

export function mkEmpty(code: string): Record<string, any> {
  return { id: code, code, title: "" };
}

export function buildDefaults(): Record<string, any> {
  return {};
}

export function loadStore(): Record<string, any> {
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to load map state from localStorage:", e);
  }
  return buildDefaults();
}

export const CHAINS: Array<{ label: string; ids: string[] }> = [
  { label: "❄ Icy Wastelands", ids: ["A1", "A2", "A3"] },
  { label: "🌋 Volcanic Mountains", ids: ["B1", "B2", "B3"] },
  { label: "🌿 Grassy Plains", ids: ["C1", "C2", "C3"] },
  { label: "🏜 Dry Desert", ids: ["D1", "D2", "D3"] },
  { label: "⬡ Borders", ids: ["E1", "E2", "E3"] },
];

export const GRID_CELLS: string[] = Array.from({ length: 81 }, (_, i) => {
  const col = String.fromCharCode(65 + (i % 9));
  const row = Math.floor(i / 9) + 1;
  return `${col}${row}`;
});
