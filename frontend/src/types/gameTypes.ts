// Core type definitions for EcoHex: Cultivate & Thrive

export type TileType = 'EMPTY' | 'GRASS' | 'LAND' | 'FOREST' | 'FARM' | 'MOUNTAIN' | 'LAKE' | 'HOUSE';

export type HexProperty = 'ECOLOGY' | 'POLLUTION' | 'POPULATION';

export interface InfluenceEffect {
  property: HexProperty;
  value: number;
}

// New types for sprite generation
export type SpriteType = 'tree_pine' | 'tree_oak' | 'rock_small' | 'rock_large' | 'building_residential' | 'building_commercial' | 'water_puddle' | 'dirt_mound' | 'mountain_peak' | 'water_surface' | 'animal_deer' | 'animal_rabbit' | 'animal_fox' | 'grass_blade' | 'wheat_stalk';

export interface SpriteConfig {
  type: SpriteType;
  positionOffset?: [number, number, number]; // Relative to tile center
  rotation?: [number, number, number];
  scale?: [number, number, number];
}

export interface ProceduralSpriteConfig {
  spriteType: SpriteType;
  count: { min: number; max: number };
  scale: { min: number; max: number };
  positionVariance: number; // Max displacement from tile center
  rotationVariance: number; // Max Y-axis rotation variance
}

export interface TileDefinition {
  type: TileType;
  name: string;
  weight?: number; // Add weight for random tile generation
  description: string;
  visuals: {
    model: string;
    color: string;
    texture?: string;
    height?: number;
    proceduralSprites?: ProceduralSpriteConfig[];
    fixedSprites?: SpriteConfig[];
  };
  adjacencyBonuses: AdjacencyBonus[];
}

export interface AdjacencyBonus {
  appliesTo: TileType | 'ANY'; // Specific tile type or 'ANY'
  effects: InfluenceEffect[];
}
export interface HexState {
  q: number; // Axial coordinate
  r: number; // Axial coordinate
  type: TileType;
  properties: { [key in HexProperty]?: number };
}

export interface GameState {
  grid: Map<string, HexState>; // Key format: "q,r"
  currentScore: number;
  tilesRemaining: number;
  currentTileToPlace: TileDefinition | null;
  nextTile: TileDefinition | null;
  tileQueue: TileDefinition[];
  gridRadius: number;
}

// Utility function to create hex key for Map
export const getHexKey = (q: number, r: number): string => `${q},${r}`;

// Utility function to get axial coordinates from hex key
export const parseHexKey = (key: string): { q: number; r: number } => {
  const [q, r] = key.split(',').map(Number);
  return { q, r };
};
