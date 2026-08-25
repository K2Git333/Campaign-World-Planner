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
