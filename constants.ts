import { Crop, Tile, TileState, ToolType } from './types';

export const INITIAL_MONEY = 50;
export const GRID_SIZE = 25; // 5x5

export const INITIAL_CROPS: Crop[] = [
  {
    id: 'wheat',
    name: 'Wheat',
    emoji: '🌾',
    description: 'A basic staple crop. Reliable and quick.',
    growthTimeMs: 5000,
    sellPrice: 5,
    buyPrice: 2,
  },
  {
    id: 'corn',
    name: 'Corn',
    emoji: '🌽',
    description: 'Sweet and crunchy. Takes a bit longer.',
    growthTimeMs: 10000,
    sellPrice: 12,
    buyPrice: 5,
  },
  {
    id: 'carrot',
    name: 'Carrot',
    emoji: '🥕',
    description: 'Orange root vegetable. Good for vision.',
    growthTimeMs: 8000,
    sellPrice: 8,
    buyPrice: 3,
  },
];

export const INITIAL_TILES: Tile[] = Array.from({ length: GRID_SIZE }, (_, i) => ({
  id: i,
  state: TileState.EMPTY,
  cropId: null,
  plantedAt: null,
  watered: false,
  progress: 0,
}));

export const INITIAL_INVENTORY: Record<string, number> = {
  'wheat': 5,
  'corn': 0,
  'carrot': 0,
};

export const TOOLS = [
  { type: ToolType.HOE, emoji: '⛏️', name: 'Hoe', desc: 'Prepare soil' },
  { type: ToolType.WATER, emoji: '💧', name: 'Can', desc: 'Water crops' },
  { type: ToolType.SEED, emoji: '🌱', name: 'Plant', desc: 'Plant seeds' },
  { type: ToolType.HAND, emoji: '🖐️', name: 'Harvest', desc: 'Pick crops' },
];