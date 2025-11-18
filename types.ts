export enum ToolType {
  HAND = 'HAND', // For harvesting
  HOE = 'HOE',   // For plowing
  WATER = 'WATER', // For watering
  SEED = 'SEED', // For planting
}

export interface Crop {
  id: string;
  name: string;
  emoji: string;
  description: string;
  growthTimeMs: number; // Time in ms to fully grow
  sellPrice: number;
  buyPrice: number;
  isHybrid?: boolean;
}

export enum TileState {
  EMPTY = 'EMPTY',
  PLOWED = 'PLOWED',
}

export interface Tile {
  id: number;
  state: TileState;
  cropId: string | null;
  plantedAt: number | null; // Timestamp
  watered: boolean;
  progress: number; // 0 to 100
}

export interface GameState {
  money: number;
  tiles: Tile[];
  inventory: Record<string, number>; // cropId -> quantity (seeds)
  harvested: Record<string, number>; // cropId -> quantity (crops ready to sell)
  unlockedCrops: Crop[];
  selectedTool: ToolType;
  selectedSeedId: string | null;
}

export interface HybridRequest {
  parent1Id: string;
  parent2Id: string;
}