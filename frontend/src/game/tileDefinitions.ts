import type { TileDefinition, TileType } from '../types/gameTypes';

// Extensible tile definitions for EcoHex: Cultivate & Thrive
// To add new tiles, simply add new TileDefinition objects to this array

export const TILE_DEFINITIONS: TileDefinition[] = [
  {
    type: 'GRASS',
    name: 'Grass Field',
    weight: 0.55, // 55% chance
    description: 'A lush grassy field. Attracts various small animals.',
    visuals: {
      model: 'hexagon',
      color: '#7CFC00', // Lawn Green
      height: 0.1,
      proceduralSprites: [
        {
          spriteType: 'grass_blade',
          count: { min: 20, max: 40 }, // Much more grass
          scale: { min: 0.1, max: 0.3 }, // Small scale for grass blades
          positionVariance: 0.4,
          rotationVariance: Math.PI,
        },
      ],
    },
    adjacencyBonuses: [
      {
        appliesTo: 'ANY',
        effects: [
          {
            property: 'ECOLOGY',
            value: 2,
          },
        ],
      },
    ],
  },
  {
    type: 'FOREST',
    name: 'Forest',
    weight: 0.1, // 10% chance
    description: 'Increases ecology and reduces pollution in surrounding areas.',
    visuals: {
      model: 'hexagon',
      color: '#228B22', // Forest green
      height: 0.1,
      proceduralSprites: [
        {
          spriteType: 'tree_pine',
          count: { min: 2, max: 4 },
          scale: { min: 0.6, max: 1.05 }, // Increased by 1.5
          positionVariance: 0.25,
          rotationVariance: Math.PI,
        },
        {
          spriteType: 'rock_small',
          count: { min: 0, max: 2 },
          scale: { min: 0.15, max: 0.45 }, // Increased by 1.5
          positionVariance: 0.3,
          rotationVariance: Math.PI,
        },
      ],
    },
    adjacencyBonuses: [
      {
        appliesTo: 'ANY',
        effects: [
          { property: 'ECOLOGY', value: 5 },
          { property: 'POLLUTION', value: -3 },
        ],
      },
    ],
  },
  {
    type: 'FARM',
    name: 'Farm',
    weight: 0.1, // 10% chance
    description: 'High ecological bonus, works best near water sources.',
    visuals: {
      model: 'hexagon',
      color: '#DAA520', // Goldenrod
      height: 0.1,
      proceduralSprites: [
        {
          spriteType: 'wheat_stalk',
          count: { min: 8, max: 15 }, // More wheat stalks
          scale: { min: 0.4, max: 0.6 }, // Larger scale for wheat
          positionVariance: 0.3,
          rotationVariance: Math.PI,
        },
        {
          spriteType: 'dirt_mound', // Keep some dirt mounds for variety
          count: { min: 1, max: 3 },
          scale: { min: 0.1, max: 0.2 },
          positionVariance: 0.4,
          rotationVariance: Math.PI,
        },
      ],
    },
    adjacencyBonuses: [
      {
        appliesTo: 'ANY',
        effects: [
          { property: 'ECOLOGY', value: 8 },
        ],
      },
      {
        appliesTo: 'LAKE',
        effects: [
          { property: 'ECOLOGY', value: 5 }, // Higher ecology when near water
        ],
      },
    ],
  },
  {
    type: 'HOUSE',
    name: 'House',
    weight: 0.1, // 10% chance - same as farm based on user feedback
    description: 'Provides housing for population. Benefits from nearby farms, but creates pollution.',
    visuals: {
      model: 'hexagon',
      color: '#A0522D', // Sienna
      height: 0.1,
      proceduralSprites: [
        {
          spriteType: 'building_residential',
          count: { min: 1, max: 2 },
          scale: { min: 0.4, max: 0.6 },
          positionVariance: 0.2,
          rotationVariance: Math.PI,
        },
      ],
    },
    adjacencyBonuses: [
      {
        appliesTo: 'ANY',
        effects: [
          { property: 'POPULATION', value: 2 },
          { property: 'POLLUTION', value: 1 },
        ],
      },
      {
        appliesTo: 'FARM',
        effects: [
          { property: 'POPULATION', value: 3 }, // Houses get more population when near farms
          { property: 'ECOLOGY', value: 2 }, // Farms also make houses more ecological
        ],
      },
    ],
  },
  {
    type: 'MOUNTAIN',
    name: 'Mountain',
    weight: 0.05, // 5% chance
    description: 'A towering mountain. Provides strategic elevation.',
    visuals: {
      model: 'hexagon',
      color: '#A9A9A9', // DarkGray
      height: 0.3, // Taller than other tiles
      proceduralSprites: [
        {
          spriteType: 'mountain_peak',
          count: { min: 1, max: 2 },
          scale: { min: 0.8, max: 1.5 },
          positionVariance: 0.1,
          rotationVariance: Math.PI,
        },
        {
          spriteType: 'rock_large',
          count: { min: 0, max: 1 },
          scale: { min: 0.7, max: 1.0 },
          positionVariance: 0.2,
          rotationVariance: Math.PI,
        },
      ],
    },
    adjacencyBonuses: [
      {
        appliesTo: 'ANY',
        effects: [
          { property: 'ECOLOGY', value: -5 }, // Mountains could reduce ecology
        ],
      },
      {
        appliesTo: 'HOUSE',
        effects: [
          { property: 'POLLUTION', value: -2 }, // Mountains reduce pollution from houses
        ],
      },
    ],
  },
  {
    type: 'LAKE',
    name: 'Lake',
    weight: 0.05, // 5% chance - reduced based on user feedback
    description: 'A serene lake surrounded by trees. Provides water and an ecological boost.',
    visuals: {
      model: 'hexagon',
      color: '#4A90E2', // Blue for water
      height: 0.1, // Lower height for water
      proceduralSprites: [
        {
          spriteType: 'water_surface', // A sprite to represent the water surface
          count: { min: 1, max: 1 },
          scale: { min: 1.0, max: 1.0 },
          positionVariance: 0,
          rotationVariance: Math.PI,
        },
        {
          spriteType: 'rock_small',
          count: { min: 0, max: 1 },
          scale: { min: 0.2, max: 0.5 },
          positionVariance: 0.4,
          rotationVariance: Math.PI,
        },
      ],
    },
    adjacencyBonuses: [
      {
        appliesTo: 'ANY',
        effects: [
          { property: 'ECOLOGY', value: 7 }, // Lakes can provide ecology
        ],
      },
    ],
  },
];

// Utility function to get tile definition by type
export const getTileDefinition = (type: TileType): TileDefinition | undefined => {
  return TILE_DEFINITIONS.find(tile => tile.type === type);
};

// Get all placeable tiles (excludes EMPTY and LAND)
export const getPlaceableTiles = (): TileDefinition[] => {
  return TILE_DEFINITIONS.filter(tile => tile.type !== 'EMPTY' && tile.type !== 'LAND');
};


// Generate a randomized tile queue for the game with weighted distribution
export const generateRandomTileQueue = (queueSize: number = 15): TileDefinition[] => {
  const placeableTiles = getPlaceableTiles();
  if (placeableTiles.length === 0) {
    console.warn("No placeable tiles defined. Cannot generate tile queue.");
    return [];
  }

  // Calculate total weight for all placeable tiles
  const totalWeight = placeableTiles.reduce((sum, tile) => sum + (tile.weight || 0), 0);

  if (totalWeight === 0) {
    console.warn("Total weight of placeable tiles is zero. Cannot generate tile queue.");
    return [];
  }

  const queue: TileDefinition[] = [];
  for (let i = 0; i < queueSize; i++) {
    let random = Math.random() * totalWeight;
    for (const tile of placeableTiles) {
      if (tile.weight && random < tile.weight) {
        queue.push(tile);
        break;
      }
      if (tile.weight) {
        random -= tile.weight;
      }
    }
  }
  return queue;
};

// Get the next tile from queue and refill if needed
export const getNextTileFromQueue = (currentQueue: TileDefinition[]): { 
  nextTile: TileDefinition | null, 
  updatedQueue: TileDefinition[] 
} => {
  if (currentQueue.length === 0) {
    return { nextTile: null, updatedQueue: [] };
  }
  
  const [nextTile, ...remainingQueue] = currentQueue;
  
  // If queue is getting low, add more tiles
  let updatedQueue = remainingQueue;
  if (remainingQueue.length < 3) {
    const newTiles = generateRandomTileQueue(10);
    updatedQueue = [...remainingQueue, ...newTiles];
  }
  
  return { nextTile, updatedQueue };
};

// Default visual properties for special tile types
export const DEFAULT_VISUALS = {
  EMPTY: {
    model: 'hexagon',
    color: '#CCCCCC', // Light gray
    height: 0.1,
  },
  LAND: {
    model: 'hexagon',
    color: '#D2B48C', // Tan (dynamic coloring based on fertility will likely override this)
    height: 0.15,
  },
} as const;
