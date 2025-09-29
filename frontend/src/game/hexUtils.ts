import type { HexState, InfluenceEffect } from '../types/gameTypes';
import { getHexKey } from '../types/gameTypes';
import { getAdjacencyInfluenceEffects } from './scoringRules';

// Hexagonal grid utility functions using axial coordinates (q, r)

/**
 * Convert axial coordinates (q, r) to world position for proper hexagonal spacing
 */
export const axialToWorldPosition = (
  q: number, 
  r: number, 
  hexRadius: number = 0.45
): [number, number, number] => {
  // For proper edge-to-edge hexagon tessellation with flat-top orientation
  // The spacing needs to account for the hexagon's width and height
  const hexWidth = hexRadius * 2; // Full diameter
  const hexHeight = hexRadius * Math.sqrt(3); // Height of flat-top hexagon
  
  // Standard axial to world conversion for flat-top hexagons
  const x = hexWidth * 0.75 * q; // 3/4 of width for horizontal spacing
  const z = hexHeight * (r + q * 0.5); // Full height plus offset for alternating rows
  
  return [x, 0, z];
};

/**
 * Get all 6 adjacent hexagon coordinates for a given hex
 */
export const getAdjacentHexes = (q: number, r: number): Array<{ q: number; r: number }> => {
  // Axial coordinate neighbors (6 directions)
  const directions = [
    { q: 1, r: 0 },   // East
    { q: 1, r: -1 },  // Northeast
    { q: 0, r: -1 },  // Northwest
    { q: -1, r: 0 },  // West
    { q: -1, r: 1 },  // Southwest
    { q: 0, r: 1 },   // Southeast
  ];

  return directions.map(dir => ({
    q: q + dir.q,
    r: r + dir.r,
  }));
};

/**
 * Check if a hex coordinate is within the grid radius
 */
export const isValidHexPosition = (q: number, r: number, radius: number): boolean => {
  const distance = Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r));
  return distance <= radius;
};

/**
 * Generate all hex coordinates within a given radius
 */
export const generateHexGrid = (radius: number): Array<{ q: number; r: number }> => {
  const hexes: Array<{ q: number; r: number }> = [];
  
  for (let q = -radius; q <= radius; q++) {
    const r1 = Math.max(-radius, -q - radius);
    const r2 = Math.min(radius, -q + radius);
    
    for (let r = r1; r <= r2; r++) {
      hexes.push({ q, r });
    }
  }
  
  return hexes;
};

/**
 * Initialize empty game grid - start with just center tile for dynamic expansion
 */
export const initializeGrid = (): Map<string, HexState> => {
  const grid = new Map<string, HexState>();
  
  // Start with just the center hex
  const centerHex: HexState = {
    q: 0,
    r: 0,
    type: 'EMPTY',
    properties: {
      ECOLOGY: 0,
      POLLUTION: 0,
      POPULATION: 0,
    },
  };
  grid.set(getHexKey(0, 0), centerHex);
  
  return grid;
};

/**
 * Ensure a hex exists in the grid, creating it if necessary
 */
export const ensureHexExists = (grid: Map<string, HexState>, q: number, r: number): Map<string, HexState> => {
  const hexKey = getHexKey(q, r);
  
  if (!grid.has(hexKey)) {
    const newGrid = new Map(grid);
    const hexState: HexState = {
      q,
      r,
      type: 'EMPTY',
      properties: {
        ECOLOGY: 0,
        POLLUTION: 0,
        POPULATION: 0,
      },
    };
    newGrid.set(hexKey, hexState);
    return newGrid;
  }
  
  return grid;
};

/**
 * Dynamically expand grid to include all adjacent hexes around placed tiles
 */
export const expandGridAroundPlacedTiles = (grid: Map<string, HexState>): Map<string, HexState> => {
  let newGrid = new Map(grid);
  
  // Find all placed tiles (non-EMPTY)
  const placedTiles = Array.from(grid.values()).filter(hex => hex.type !== 'EMPTY');
  
  // For each placed tile, ensure all adjacent hexes exist
  placedTiles.forEach(placedTile => {
    const adjacentPositions = getAdjacentHexes(placedTile.q, placedTile.r);
    adjacentPositions.forEach(({ q, r }) => {
      newGrid = ensureHexExists(newGrid, q, r);
    });
  });
  
  return newGrid;
};

/**
 * Apply influence effects to a target hex
 */
export const applyInfluenceToHex = (
  hex: HexState,
  influences: InfluenceEffect[]
): HexState => {
  const updatedProperties = { ...hex.properties };
  
  influences.forEach(effect => {
    const currentValue = updatedProperties[effect.property] || 0;
    let newValue: number;

    // Pollution can go below 0, Ecology and Population are capped at 0
    if (effect.property === 'POLLUTION') {
      newValue = currentValue + effect.value;
    } else {
      newValue = Math.max(0, currentValue + effect.value);
    }
    updatedProperties[effect.property] = newValue;
  });
  
  return {
    ...hex,
    properties: updatedProperties,
  };
};

/**
 * Calculate influence spread when a tile is placed, considering adjacency bonuses.
 */
export const calculateInfluenceSpread = (
  grid: Map<string, HexState>,
  placedQ: number,
  placedR: number
): Map<string, HexState> => {
  const newGrid = new Map(grid);
  const placedHex = grid.get(getHexKey(placedQ, placedR));

  if (!placedHex) {
    return newGrid; // Should not happen if a tile was just placed
  }

  const placedTileType = placedHex.type;
  const adjacentPositions = getAdjacentHexes(placedQ, placedR);
  
  adjacentPositions.forEach(({ q, r }) => {
    const hexKey = getHexKey(q, r);
    const adjacentHex = newGrid.get(hexKey);
    
    if (adjacentHex) {
      const adjacentTileType = adjacentHex.type;
      // Get specific influence effects based on both the placed tile type and the adjacent tile type
      const influencesToApply = getAdjacencyInfluenceEffects(placedTileType, adjacentTileType);
      
      const updatedHex = applyInfluenceToHex(adjacentHex, influencesToApply);
      newGrid.set(hexKey, updatedHex);
    }
  });
  
  return newGrid;
};

/**
 * Calculate current game score (sum of fertility of all LAND hexes)
 */
export const calculateScore = (grid: Map<string, HexState>): {
  totalScore: number;
  totalEcology: number;
  totalPollution: number;
  totalPopulation: number;
} => {
  let totalEcology = 0;
  let totalPollution = 0;
  let totalPopulation = 0;

  grid.forEach(hex => {
    totalEcology += hex.properties.ECOLOGY || 0;
    totalPollution += hex.properties.POLLUTION || 0;
    totalPopulation += hex.properties.POPULATION || 0;
  });

  const POPULATION_NORMALIZATION_FACTOR = 10;
  const populationMultiplier = totalPopulation > 0 ? (totalPopulation / POPULATION_NORMALIZATION_FACTOR) : 1;

  const totalScore = (totalEcology - totalPollution) * populationMultiplier;

  return { totalScore, totalEcology, totalPollution, totalPopulation };
};

/**
 * Check if a tile can be placed at a given position
 */
export const canPlaceTile = (
  grid: Map<string, HexState>,
  q: number,
  r: number
): boolean => {
  const hexKey = getHexKey(q, r);
  const hex = grid.get(hexKey);
  
  // Must be a valid hex position
  if (!hex) return false;
  
  // Must be empty or land (not already occupied by a placeable tile)
  if (hex.type !== 'EMPTY' && hex.type !== 'LAND') return false;
  
  // First tile must be placed at center (0,0)
  const placedTiles = Array.from(grid.values()).filter(h => 
    h.type !== 'EMPTY' && h.type !== 'LAND'
  );
  if (placedTiles.length === 0) {
    return q === 0 && r === 0;
  }
  
  // Subsequent tiles must be adjacent to an existing tile
  const adjacentPositions = getAdjacentHexes(q, r);
  return adjacentPositions.some(({ q: adjQ, r: adjR }) => {
    const adjHex = grid.get(getHexKey(adjQ, adjR));
    return adjHex && (adjHex.type !== 'EMPTY');
  });
};

/**
 * Determine if a hex tile should be visible based on the game state
 */
export const shouldTileBeVisible = (
  grid: Map<string, HexState>,
  q: number,
  r: number
): boolean => {
  const hexKey = getHexKey(q, r);
  const hex = grid.get(hexKey);
  
  // Invalid hex positions are never visible
  if (!hex) return false;
  
  // Always show tiles that have been placed (non-EMPTY tiles)
  if (hex.type !== 'EMPTY') return true;
  
  // Check if any tiles have been placed
  const placedTiles = Array.from(grid.values()).filter(h => 
    h.type !== 'EMPTY' && h.type !== 'LAND'
  );
  
  // If no tiles placed, only show center (0,0)
  if (placedTiles.length === 0) {
    return q === 0 && r === 0;
  }
  
  // Show empty tiles that are adjacent to placed tiles (eligible for placement)
  const adjacentPositions = getAdjacentHexes(q, r);
  return adjacentPositions.some(({ q: adjQ, r: adjR }) => {
    const adjHex = grid.get(getHexKey(adjQ, adjR));
    return adjHex && (adjHex.type !== 'EMPTY');
  });
};

/**
 * Convert ecology value to color (brown to green gradient)
 */
export const getEcologyColor = (ecology: number): string => {
  // Normalize ecology (assuming max around 50 for color calculation)
  const normalizedEcology = Math.min(ecology / 50, 1);
  
  // Interpolate between brown (#8B4513) and green (#228B22)
  const brown = { r: 139, g: 69, b: 19 };
  const green = { r: 34, g: 139, b: 34 };
  
  const r = Math.round(brown.r + (green.r - brown.r) * normalizedEcology);
  const g = Math.round(brown.g + (green.g - brown.g) * normalizedEcology);
  const b = Math.round(brown.b + (green.b - brown.b) * normalizedEcology);
  
  return `rgb(${r}, ${g}, ${b})`;
};
